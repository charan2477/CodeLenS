import asyncio
import logging
from datetime import datetime
from app.core.config import settings
from app.models.review import Review
from app.models.pr import PullRequest
from app.models.user import User
from app.services.github_service import GitHubService
from app.services.groq_service import review_diff

logger = logging.getLogger(__name__)


async def create_review_job(pr_id: str, user: User) -> Review:
    """Create a pending review record and trigger async job."""
    pr = await PullRequest.get(pr_id, fetch_links=True)
    review = Review(pr=pr, user=user, status="pending")
    await review.insert()

    from app.workers.celery_tasks import run_review_task

    try:
        run_review_task.delay(str(review.id), user.github_access_token)
        asyncio.create_task(schedule_fallback_review(str(review.id), user.github_access_token))
    except Exception:
        logger.exception("Celery dispatch failed, falling back to in-process review task")
        asyncio.create_task(execute_review(str(review.id), user.github_access_token))

    return review


async def schedule_fallback_review(review_id: str, github_token: str):
    """Run the review locally if no worker picks up the queued job in time."""
    await asyncio.sleep(settings.REVIEW_FALLBACK_DELAY_SECONDS)

    review = await Review.get(review_id)
    if not review or review.status != "pending":
        return

    logger.warning(
        "Review %s still pending after %s seconds; running in-process fallback",
        review_id,
        settings.REVIEW_FALLBACK_DELAY_SECONDS,
    )
    await execute_review(review_id, github_token)


async def execute_review(review_id: str, github_token: str):
    """Called by Celery worker or local fallback, fetches diff, calls Groq, and saves result."""
    review = await Review.get(review_id, fetch_links=True)
    if not review or review.status != "pending":
        return

    await review.set({Review.status: "running"})
    review.status = "running"

    try:
        gh = GitHubService(github_token)
        diff = await gh.get_pr_diff(
            review.pr.repo_full_name,
            review.pr.pr_number
        )
        result = await review_diff(diff)

        await review.set({
            Review.status: "done",
            Review.summary: result.get("summary"),
            Review.issues: result.get("issues", []),
            Review.suggestions: result.get("suggestions", []),
            Review.score: result.get("score"),
            Review.completed_at: datetime.utcnow(),
        })
    except Exception as e:
        await review.set({Review.status: "failed"})
        raise e
