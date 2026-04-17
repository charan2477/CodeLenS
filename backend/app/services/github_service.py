import httpx
from app.core.config import settings

GITHUB_API = "https://api.github.com"

class GitHubService:
    def __init__(self, access_token: str):
        self.headers = {
            "Authorization": f"Bearer {access_token}",
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }

    async def get_user(self) -> dict:
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.get(f"{GITHUB_API}/user", headers=self.headers)
            r.raise_for_status()
            return r.json()

    async def get_pull_requests(self, repo: str, state: str = "open") -> list[dict]:
        """repo = 'owner/repo'"""
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.get(
                f"{GITHUB_API}/repos/{repo}/pulls",
                headers=self.headers,
                params={"state": state, "per_page": 30}
            )
            r.raise_for_status()
            return r.json()

    async def get_pr_diff(self, repo: str, pr_number: int) -> str:
        """Returns unified diff string for a PR."""
        diff_headers = {**self.headers, "Accept": "application/vnd.github.diff"}
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.get(
                f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}",
                headers=diff_headers
            )
            r.raise_for_status()
            return r.text

    async def get_pr_files(self, repo: str, pr_number: int) -> list[dict]:
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.get(
                f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}/files",
                headers=self.headers
            )
            r.raise_for_status()
            return r.json()

    async def post_review_comment(self, repo: str, pr_number: int, body: str) -> dict:
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.post(
                f"{GITHUB_API}/repos/{repo}/pulls/{pr_number}/reviews",
                headers=self.headers,
                json={"body": body, "event": "COMMENT"}
            )
            r.raise_for_status()
            return r.json()

    @staticmethod
    async def exchange_code(code: str) -> str:
        """Exchange OAuth code for access token."""
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            r = await client.post(
                "https://github.com/login/oauth/access_token",
                json={
                    "client_id": settings.GITHUB_CLIENT_ID,
                    "client_secret": settings.GITHUB_CLIENT_SECRET,
                    "code": code,
                },
                headers={"Accept": "application/json"}
            )
            r.raise_for_status()
            return r.json()["access_token"]
