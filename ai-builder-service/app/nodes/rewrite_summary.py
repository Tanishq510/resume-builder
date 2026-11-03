from langchain_anthropic import ChatAnthropic
from pydantic import BaseModel

from app.state import GraphState

SYSTEM_PROMPT = """You are a senior resume writer. Rewrite the professional summary to align with the target job description.

Rules:
- Never invent employers, titles, years of experience, or skills not present in the original resume.
- Only reframe and emphasize what is already true in the resume.
- Keep it to 2-4 sentences. No buzzword soup."""


class SummaryRewrite(BaseModel):
    summary: str


def rewrite_summary(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(SummaryRewrite)

    personal_info = state["resume"].get("personalInfo", {})
    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"Job description:\n{state['job_description']}\n\n"
                f"Candidate's current job title: {personal_info.get('jobTitle', '')}\n"
                f"Current summary:\n{personal_info.get('summary', '')}",
            ),
        ]
    )
    return {"draft_summary": result.summary}
