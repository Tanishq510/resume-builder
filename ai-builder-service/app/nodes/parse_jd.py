from langchain_anthropic import ChatAnthropic

from app.schemas import JdRequirements
from app.state import GraphState

SYSTEM_PROMPT = """You are an expert technical recruiter. Extract structured requirements from a job description.
Only extract what is actually stated or strongly implied in the text — do not invent requirements that aren't there."""


def parse_jd(state: GraphState) -> dict:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(JdRequirements)

    result = structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            ("user", f"Job description:\n\n{state['job_description']}"),
        ]
    )
    return {"jd_requirements": result.model_dump()}
