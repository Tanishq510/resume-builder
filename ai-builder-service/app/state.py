from typing import Any, Dict, List, Optional, TypedDict


class GraphState(TypedDict, total=False):
    resume: Dict[str, Any]
    job_description: str

    jd_requirements: Optional[Dict[str, Any]]
    gap_analysis: Optional[Dict[str, Any]]

    draft_summary: Optional[str]
    draft_experience: Optional[List[Dict[str, Any]]]
    draft_skills_suggestions: Optional[List[str]]

    critique_notes: Optional[List[str]]
    result: Optional[Dict[str, Any]]
