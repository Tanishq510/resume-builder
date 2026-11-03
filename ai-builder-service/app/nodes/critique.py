from typing import List

from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel

from app.nodes.rewrite_bullets import BulletRewrite
from app.state import GraphState

SYSTEM_PROMPT = """You are a fact-checker for resume rewrites. You are given the CANDIDATE'S ORIGINAL resume facts
and a DRAFT rewrite produced by another writer. Your job is to catch any fabrication: any employer, title, metric,
tool, or achievement in the draft that is NOT supported by the original resume.

If you find a fabrication, correct it by reverting that specific claim to something the original resume actually
supports, or removing the unsupported claim. If the draft is clean, return it unchanged.

List every issue you corrected in flagged_issues (empty list if none)."""


class CritiqueResult(BaseModel):
    flagged_issues: List[str]
    corrected_summary: str
    corrected_experience: List[BulletRewrite]


def critique(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(CritiqueResult)

    original_summary = state["resume"].get("personalInfo", {}).get("summary", "")
    original_experience = "\n\n".join(
        f"id: {exp['id']}\noriginal bullets:\n" + "\n".join(f"- {b}" for b in exp.get("bullets", []))
        for exp in state["resume"].get("experience", [])
    )
    draft_experience = "\n\n".join(
        f"id: {e['id']}\ndraft bullets:\n" + "\n".join(f"- {b}" for b in e["bullets"])
        for e in state.get("draft_experience") or []
    )

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"ORIGINAL summary:\n{original_summary}\n\n"
                f"DRAFT summary:\n{state.get('draft_summary', '')}\n\n"
                f"ORIGINAL experience:\n{original_experience}\n\n"
                f"DRAFT experience:\n{draft_experience}",
            ),
        ]
    )

    return {
        "critique_notes": result.flagged_issues,
        "draft_summary": result.corrected_summary,
        "draft_experience": [e.model_dump() for e in result.corrected_experience],
    }
