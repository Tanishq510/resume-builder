import re

from app.state import GraphState


def _flatten_resume_text(resume: dict) -> str:
    parts = [resume.get("personalInfo", {}).get("summary", "")]
    for exp in resume.get("experience", []):
        parts.append(exp.get("role", ""))
        parts.extend(exp.get("bullets", []))
    for group in resume.get("skills", []):
        parts.extend(group.get("skills", []))
    for proj in resume.get("projects", []):
        parts.append(proj.get("name", ""))
        parts.extend(proj.get("bullets", []))
    return " ".join(parts).lower()


def gap_analysis(state: GraphState) -> dict:
    """Deterministic keyword matching — no LLM call needed for a set comparison."""
    resume_text = _flatten_resume_text(state["resume"])
    jd = state["jd_requirements"] or {}
    candidates = jd.get("keywords", []) + jd.get("required_skills", [])

    seen = set()
    matched, missing = [], []
    for kw in candidates:
        key = kw.strip().lower()
        if not key or key in seen:
            continue
        seen.add(key)
        pattern = rf"\b{re.escape(key)}\b"
        if re.search(pattern, resume_text):
            matched.append(kw)
        else:
            missing.append(kw)

    return {"gap_analysis": {"matched_keywords": matched, "missing_keywords": missing}}
