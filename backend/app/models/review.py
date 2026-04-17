from beanie import Document, Link
from typing import Optional, Literal
from datetime import datetime
from app.models.pr import PullRequest
from app.models.user import User

class Review(Document):
    pr: Link[PullRequest]
    user: Link[User]
    status: Literal["pending", "running", "done", "failed"] = "pending"
    summary: Optional[str] = None
    issues: list[dict] = []           # [{file, line, severity, message}]
    suggestions: list[str] = []
    score: Optional[int] = None       # 0-100 quality score
    model_used: str = "llama-3.3-70b-versatile"
    created_at: datetime = datetime.utcnow()
    completed_at: Optional[datetime] = None

    class Settings:
        name = "reviews"