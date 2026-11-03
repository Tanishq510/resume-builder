from app.state import GraphState


def finalize(state: GraphState) -> dict:
    """Pure assembly, no LLM call — just shapes the collected draft fields into TailorResult."""
    gap = state.get("gap_analysis") or {"matched_keywords": [], "missing_keywords": []}
    matched = gap["matched_keywords"]
    missing = gap["missing_keywords"]
    total = len(matched) + len(missing)
    match_score = round((len(matched) / total) * 100) if total else 0

    return {
        "result": {
            "match_score": match_score,
            "matched_keywords": matched,
            "missing_keywords": missing,
            "summary": state.get("draft_summary", ""),
            "experience": state.get("draft_experience", []),
            "skills_suggestions": state.get("draft_skills_suggestions", []),
            "notes": state.get("critique_notes", []),
        }
    }
