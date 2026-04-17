from beanie import Document
from pydantic import EmailStr
from typing import Optional
from datetime import datetime

class User(Document):
    github_id: int
    username: str
    email: Optional[EmailStr] = None
    avatar_url: Optional[str] = None
    github_access_token: str          # encrypted in prod; plain here for brevity
    created_at: datetime = datetime.utcnow()

    class Settings:
        name = "users"