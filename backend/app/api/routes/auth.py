from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import RedirectResponse
from app.core.config import settings
from app.core.security import create_access_token
from app.services.github_service import GitHubService
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["auth"])

@router.get("/github")
async def github_login():
    """Redirect user to GitHub OAuth."""
    url = (
        f"https://github.com/login/oauth/authorize"
        f"?client_id={settings.GITHUB_CLIENT_ID}"
        f"&scope=repo,user:email"
        f"&redirect_uri={settings.GITHUB_REDIRECT_URI}"
    )
    return RedirectResponse(url)

@router.get("/github/callback")
async def github_callback(code: str):
    """Handle GitHub OAuth callback, create/update user, return JWT."""
    try:
        access_token = await GitHubService.exchange_code(code)
        gh = GitHubService(access_token)
        gh_user = await gh.get_user()

        user = await User.find_one(User.github_id == gh_user["id"])
        if not user:
            user = User(
                github_id=gh_user["id"],
                username=gh_user["login"],
                email=gh_user.get("email"),
                avatar_url=gh_user.get("avatar_url"),
                github_access_token=access_token,
            )
            await user.insert()
        else:
            await user.set({User.github_access_token: access_token})

        jwt_token = create_access_token({"sub": str(user.id)})
        # Redirect to frontend with token in query param (SPA handles storage)
        return RedirectResponse(f"{settings.FRONTEND_URL}/auth/callback?token={jwt_token}")

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))