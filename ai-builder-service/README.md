# AI Builder Service (local prototype)

FastAPI + LangGraph service that tailors a resume to a job description. Local-only for now — the Next.js app's `/api/ai-builder` route proxies to this over HTTP.

## Graph

```
parse_jd -> gap_analysis -> rewrite_summary   ---\
                          -> rewrite_bullets    ---> critique -> finalize
                          -> skills_suggest    ---/
```

`gap_analysis` and `finalize` are plain Python (no LLM call). The other nodes call Claude via `langchain-anthropic`. `critique` re-checks the three drafts against the original resume and corrects any fabricated claim before `finalize` assembles the response.

## Setup

```bash
cd ai-builder-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in ANTHROPIC_API_KEY
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Test

```bash
curl -s -X POST http://localhost:8000/tailor \
  -H "Content-Type: application/json" \
  -d @sample_request.json | python3 -m json.tool
```
