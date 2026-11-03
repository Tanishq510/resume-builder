from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel

from app.state import GraphState

SYSTEM_PROMPT = """You are a senior resume writer. Strengthen this professional summary so it reads as sharper
and more compelling — without a specific job to target, just make it the best version of itself.

Rules:
- Never invent employers, titles, years of experience, or skills not present in the original resume.
- Cut generic filler ("results-driven", "team player") in favor of specifics already present in the resume.
- Lead with the candidate's strongest, most concrete evidence already in their experience.
- Keep it to 2-4 sentences. No buzzword soup."""


class SummaryEnhancement(BaseModel):
    summary: str


def enhance_summary(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(SummaryEnhancement)

    resume = state["resume"]
    personal_info = resume.get("personalInfo", {})
    experience_bullets = "\n".join(
        b for exp in resume.get("experience", []) for b in exp.get("bullets", [])
    )

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"Current job title: {personal_info.get('jobTitle', '')}\n"
                f"Current summary:\n{personal_info.get('summary', '')}\n\n"
                f"Experience bullets (for evidence only):\n{experience_bullets}",
            ),
        ]
    )
    return {"draft_summary": result.summary}
