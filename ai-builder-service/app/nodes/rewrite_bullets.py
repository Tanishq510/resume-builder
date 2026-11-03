from typing import List

from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel

from app.state import GraphState

SYSTEM_PROMPT = """You are a senior resume writer specializing in ATS optimization.
Rewrite each experience entry's bullet points to better match the target job description.

Rules:
- Never invent metrics, employers, outcomes, or responsibilities not supported by the original bullets.
- You may rephrase, reorder emphasis, and surface relevant keywords from the job description IF the underlying fact is already present in the original bullet.
- If a bullet has no real connection to the job description, leave it close to the original rather than forcing a fake connection.
- Keep the same number of bullets per entry unless merging near-duplicates.
- Return exactly one entry per experience id provided, using that same id."""


class BulletRewrite(BaseModel):
    id: str
    bullets: List[str]


class BulletRewriteBatch(BaseModel):
    entries: List[BulletRewrite]


def _format_entries(experience: list) -> str:
    return "\n\n".join(
        f"id: {exp['id']}\nrole: {exp.get('role', '')} at {exp.get('company', '')}\nbullets:\n"
        + "\n".join(f"- {b}" for b in exp.get("bullets", []))
        for exp in experience
    )


def rewrite_bullets(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(BulletRewriteBatch)

    experience = state["resume"].get("experience", [])
    if not experience:
        return {"draft_experience": []}

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"Job description:\n{state['job_description']}\n\n"
                f"Experience entries:\n{_format_entries(experience)}",
            ),
        ]
    )
    return {"draft_experience": [e.model_dump() for e in result.entries]}
