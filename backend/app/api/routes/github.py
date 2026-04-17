import httpx
from fastapi import APIRouter, Depends, HTTPException
from app.models.user import User
from app.services.github_service import GitHubService
from app.api.deps import get_current_user

router = APIRouter(prefix="/github", tags=["github"])


@router.get("/repos")
async def list_repos(user: User = Depends(get_current_user)):
    gh = GitHubService(user.github_access_token)

    try:
        async with httpx.AsyncClient(timeout=20.0, trust_env=False) as client:
            response = await client.get(
                "https://api.github.com/user/repos",
                headers=gh.headers,
                params={"sort": "pushed", "per_page": 50, "affiliation": "owner,collaborator"},
            )
            response.raise_for_status()
    except httpx.HTTPStatusError as exc:
        detail = "GitHub rejected the repository request. Please reconnect your GitHub account."
        try:
            payload = exc.response.json()
            detail = payload.get("message", detail)
        except Exception:
            pass
        raise HTTPException(status_code=exc.response.status_code, detail=detail) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not reach GitHub from the backend. Please try again in a moment.",
        ) from exc

    repos = response.json()
    if not isinstance(repos, list):
        raise HTTPException(status_code=502, detail="GitHub returned an unexpected repository response.")

    return repos


@router.get("/repos/{owner}/{repo}/pulls")
async def list_prs(owner: str, repo: str, user: User = Depends(get_current_user)):
    gh = GitHubService(user.github_access_token)
    try:
        return await gh.get_pull_requests(f"{owner}/{repo}")
    except httpx.HTTPStatusError as exc:
        detail = "Could not load pull requests from GitHub."
        try:
            payload = exc.response.json()
            detail = payload.get("message", detail)
        except Exception:
            pass
        raise HTTPException(status_code=exc.response.status_code, detail=detail) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=502,
            detail="Could not reach GitHub from the backend. Please try again in a moment.",
        ) from exc
