import asyncio
from celery import Celery
from app.core.config import settings

celery_app = Celery(
    "codelens",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL
)

@celery_app.task(name="run_review_task", bind=True, max_retries=3)
def run_review_task(self, review_id: str, github_token: str):
    """Sync Celery task that runs the async review coroutine."""
    from app.core.database import init_db
    from app.services.review_service import execute_review

    async def _run():
        await init_db()
        await execute_review(review_id, github_token)

    try:
        asyncio.run(_run())
    except Exception as exc:
        raise self.retry(exc=exc, countdown=10)