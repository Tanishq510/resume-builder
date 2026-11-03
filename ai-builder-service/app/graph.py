from langgraph.graph import END, START, StateGraph

from app.nodes.critique import critique
from app.nodes.enhance_bullets import enhance_bullets
from app.nodes.enhance_summary import enhance_summary
from app.nodes.finalize import finalize
from app.nodes.finalize_enhance import finalize_enhance
from app.nodes.gap_analysis import gap_analysis
from app.nodes.parse_jd import parse_jd
from app.nodes.rewrite_bullets import rewrite_bullets
from app.nodes.rewrite_summary import rewrite_summary
from app.nodes.skills_suggest import skills_suggest
from app.state import GraphState


def build_graph():
    graph = StateGraph(GraphState)

    graph.add_node("parse_jd", parse_jd)
    graph.add_node("gap_analysis", gap_analysis)
    graph.add_node("rewrite_summary", rewrite_summary)
    graph.add_node("rewrite_bullets", rewrite_bullets)
    graph.add_node("skills_suggest", skills_suggest)
    graph.add_node("critique", critique)
    graph.add_node("finalize", finalize)

    graph.add_edge(START, "parse_jd")
    graph.add_edge("parse_jd", "gap_analysis")

    # Fan out: these three are independent of each other.
    graph.add_edge("gap_analysis", "rewrite_summary")
    graph.add_edge("gap_analysis", "rewrite_bullets")
    graph.add_edge("gap_analysis", "skills_suggest")

    # Fan in: critique waits for all three drafts before fact-checking them.
    graph.add_edge("rewrite_summary", "critique")
    graph.add_edge("rewrite_bullets", "critique")
    graph.add_edge("skills_suggest", "critique")

    graph.add_edge("critique", "finalize")
    graph.add_edge("finalize", END)

    return graph.compile()


def build_enhance_graph():
    """No job description — just strengthen what's already on the resume. Reuses the
    same `critique` fact-checking node since it only compares drafts against the
    original resume, with no job-description dependency."""
    graph = StateGraph(GraphState)

    graph.add_node("enhance_summary", enhance_summary)
    graph.add_node("enhance_bullets", enhance_bullets)
    graph.add_node("critique", critique)
    graph.add_node("finalize_enhance", finalize_enhance)

    # Fan out: independent of each other.
    graph.add_edge(START, "enhance_summary")
    graph.add_edge(START, "enhance_bullets")

    # Fan in: critique waits for both drafts before fact-checking them.
    graph.add_edge("enhance_summary", "critique")
    graph.add_edge("enhance_bullets", "critique")

    graph.add_edge("critique", "finalize_enhance")
    graph.add_edge("finalize_enhance", END)

    return graph.compile()
