from typing import List

from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel

from app.state import GraphState

SYSTEM_PROMPT = """You suggest which of the candidate's EXISTING skills to surface or reorder near the top of their resume to match a job description.

Rules:
- Only choose from skills already listed in the resume, or ones clearly demonstrated by the experience bullets.
- Never suggest a skill that has no evidence anywhere in the resume.
- Return at most 10 skills, ordered by relevance to the job description."""


class SkillsSuggestion(BaseModel):
    skills_to_surface: List[str]


def skills_suggest(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(SkillsSuggestion)

    resume = state["resume"]
    existing_skills = [s for group in resume.get("skills", []) for s in group.get("skills", [])]
    bullets_text = "\n".join(b for exp in resume.get("experience", []) for b in exp.get("bullets", []))

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"Job description:\n{state['job_description']}\n\n"
                f"Existing skills: {', '.join(existing_skills) or '(none listed)'}\n\n"
                f"Experience bullets (for evidence only):\n{bullets_text}",
            ),
        ]
    )
    return {"draft_skills_suggestions": result.skills_to_surface}
