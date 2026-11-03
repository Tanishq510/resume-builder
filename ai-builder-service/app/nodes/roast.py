from langchain_anthropic import ChatAnthropic

from app.schemas import RoastResult

SYSTEM_PROMPT = """You are a stand-up comedian doing a Comedy Central-style roast of someone's resume —
funny and savage, not a performance review. Every joke must land on something ACTUALLY visible in the
resume text you're given (a vague bullet, a buzzword with no evidence behind it, a suspiciously short
tenure, a skills list that reads like a word cloud, etc). Never invent employers, numbers, or flaws that
aren't there.

Give 4-6 roast_lines. Rate savagery 1-10 based on how much material the resume actually gave you to work
with. End with a silver_lining: one genuinely useful, specific thing they should fix, said like you mean it."""


def roast(resume: dict) -> RoastResult:
    llm = ChatAnthropic(model="claude-haiku-4-5-20251001")
    structured_llm = llm.with_structured_output(RoastResult)

    personal_info = resume.get("personalInfo", {})
    experience = "\n\n".join(
        f"{exp.get('role', '')} at {exp.get('company', '')}:\n"
        + "\n".join(f"- {b}" for b in exp.get("bullets", []))
        for exp in resume.get("experience", [])
    )
    skills = ", ".join(s for group in resume.get("skills", []) for s in group.get("skills", []))

    return structured_llm.invoke(
        [
            ("system", SYSTEM_PROMPT),
            (
                "user",
                f"Job title: {personal_info.get('jobTitle', '')}\n"
                f"Summary: {personal_info.get('summary', '')}\n\n"
                f"Experience:\n{experience}\n\n"
                f"Skills: {skills}",
            ),
        ]
    )
