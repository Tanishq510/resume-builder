from app.state import GraphState


def finalize_enhance(state: GraphState) -> dict:
    """Pure assembly, no LLM call — shapes the collected draft fields into EnhanceResult."""
    return {
        "result": {
            "summary": state.get("draft_summary", ""),
            "experience": state.get("draft_experience", []),
            "notes": state.get("critique_notes", []),
        }
    }
