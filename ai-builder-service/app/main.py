from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.graph import build_enhance_graph, build_graph
from app.nodes.roast import roast as run_roast
from app.schemas import (
    EnhanceRequest,
    EnhanceResult,
    RoastRequest,
    RoastResult,
    TailorRequest,
    TailorResult,
)

app = FastAPI(title="AI Resume Builder Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

_graph = build_graph()
_enhance_graph = build_enhance_graph()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/tailor", response_model=TailorResult)
def tailor(request: TailorRequest):
    try:
        final_state = _graph.invoke(
            {
                "resume": request.resume.model_dump(),
                "job_description": request.job_description,
            }
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return final_state["result"]


@app.post("/enhance", response_model=EnhanceResult)
def enhance(request: EnhanceRequest):
    try:
        final_state = _enhance_graph.invoke({"resume": request.resume.model_dump()})
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return final_state["result"]


@app.post("/roast", response_model=RoastResult)
def roast(request: RoastRequest):
    try:
        return run_roast(request.resume.model_dump())
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
