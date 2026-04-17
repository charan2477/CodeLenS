from groq import AsyncGroq
from app.core.config import settings

client = AsyncGroq(api_key=settings.GROQ_API_KEY)

REVIEW_SYSTEM_PROMPT = """You are an expert senior software engineer performing a thorough code review.
Analyze the provided git diff and return a JSON object with this exact structure:
{
  "summary": "2-3 sentence high-level summary of the changes",
  "score": <integer 0-100 representing code quality>,
  "issues": [
    {
      "file": "<filename>",
      "line": <line number or null>,
      "severity": "critical|warning|info",
      "message": "<concise, actionable description>"
    }
  ],
  "suggestions": [
    "<actionable improvement suggestion as a string>"
  ]
}
Focus on: bugs, security vulnerabilities, performance issues, code style, test coverage gaps.
Return ONLY the JSON object — no markdown, no explanation."""

async def review_diff(diff: str, context: str = "") -> dict:
    """Send diff to Groq and return structured review."""
    user_message = f"Review this pull request diff:\n\n```diff\n{diff[:12000]}\n```"
    if context:
        user_message += f"\n\nAdditional context: {context}"

    chat = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": REVIEW_SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        temperature=0.2,
        max_tokens=2048,
        response_format={"type": "json_object"},
    )

    import json
    return json.loads(chat.choices[0].message.content)

async def stream_review_diff(diff: str):
    """Stream review tokens for real-time UI updates."""
    user_message = f"Review this pull request diff and provide detailed feedback:\n\n```diff\n{diff[:12000]}\n```"
    stream = await client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a senior software engineer. Review the diff and give detailed, structured feedback."},
            {"role": "user", "content": user_message},
        ],
        temperature=0.3,
        max_tokens=2048,
        stream=True,
    )
    async for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta