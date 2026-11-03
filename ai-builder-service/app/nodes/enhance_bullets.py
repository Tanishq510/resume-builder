from langchain_anthropic import ChatAnthropic

from app.nodes.rewrite_bullets import BulletRewriteBatch, _format_entries
from app.state import GraphState

SYSTEM_PROMPT = """You are a senior resume writer specializing in ATS-friendly, high-impact writing.
Strengthen each experience entry's bullet points so they read as sharper and more compelling — there is
no specific job to target, just make each bullet the strongest version of itself.

Rules:
- Never invent metrics, employers, outcomes, or responsibilities not supported by the original bullet.
- Lead every bullet with a strong action verb; cut weak openers like "Responsible for" or "Worked on".
- If a bullet already states a number or outcome, keep it exact — do not round, inflate, or add new numbers.
- Cut vague filler words; make the existing achievement land harder with the facts already given.
- Keep the same number of bullets per entry unless merging a genuine near-duplicate.
- Return exactly one entry per experience id provided, using that same id."""


def enhance_bullets(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(BulletRewriteBatch)

    experience = state["resume"].get("experience", [])
    if not experience:
        return {"draft_experience": []}

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            ("user", f"Experience entries:\n{_format_entries(experience)}"),
        ]
    )
    return {"draft_experience": [e.model_dump() for e in result.entries]}
