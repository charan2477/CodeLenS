from beanie import Document, Link
from typing import Optional
from datetime import datetime
from app.models.user import User

class PullRequest(Document):
    user: Link[User]
    repo_full_name: str               # e.g. "octocat/hello-world"
    pr_number: int
    title: str
    html_url: str
    head_sha: str
    created_at: datetime = datetime.utcnow()

    class Settings:
        name = "pull_requests"