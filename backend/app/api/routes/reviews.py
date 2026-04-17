from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from app.models.user import User
from app.models.review import Review
from app.models.pr import PullRequest
from app.services.review_service import create_review_job
from app.services.github_service import GitHubService
from app.services.groq_service import stream_review_diff
from app.api.deps import get_current_user
from pydantic import BaseModel

router = APIRouter(prefix="/reviews", tags=["reviews"])

class ReviewRequest(BaseModel):
    repo: str        # "owner/repo"
    pr_number: int
    title: str
    html_url: str
    head_sha: str

@router.post("/")
async def trigger_review(
    body: ReviewRequest,
    user: User = Depends(get_current_user)
):
    """Save PR metadata and enqueue async AI review."""
    pr = await PullRequest.find_one(
        PullRequest.repo_full_name == body.repo,
        PullRequest.pr_number == body.pr_number
    )
    if not pr:
        pr = PullRequest(
            user=user,
            repo_full_name=body.repo,
            pr_number=body.pr_number,
            title=body.title,
            html_url=body.html_url,
            head_sha=body.head_sha,
        )
        await pr.insert()

    review = await create_review_job(str(pr.id), user)
    return {"review_id": str(review.id), "status": review.status}

@router.get("/history/all")
async def review_history(user: User = Depends(get_current_user)):
    """Fetch all reviews for the logged-in user."""
    reviews = await Review.find(Review.user.id == user.id, fetch_links=True).to_list()
    return reviews

@router.get("/stream/{repo:path}/{pr_number}")
async def stream_review(
    repo: str,
    pr_number: int,
    user: User = Depends(get_current_user)
):
    """Server-sent events stream for real-time review output."""
    gh = GitHubService(user.github_access_token)
    diff = await gh.get_pr_diff(repo, pr_number)

    async def event_generator():
        async for chunk in stream_review_diff(diff):
            yield f"data: {chunk}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@router.get("/{review_id}")
async def get_review(
    review_id: str,
    user: User = Depends(get_current_user)
):
    """Poll review status and results."""
    review = await Review.get(review_id, fetch_links=True)
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")
    return review
