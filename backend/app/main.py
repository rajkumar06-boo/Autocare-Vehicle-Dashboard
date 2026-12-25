import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .diagnostics import diagnose
from .explanations import add_natural_language_explanation
from .schemas import DiagnosticRequest


app = FastAPI(
    title="AutoCare AI Diagnostic API",
    description="Rule-based automotive diagnostic decision support with an optional LLM explanation layer.",
    version="2.0.0",
)

origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:3000,http://localhost:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok", "service": "autocare-diagnostic-api", "version": "2.0.0"}


@app.post("/api/v1/diagnostics/analyze")
async def analyze_diagnostics(payload: DiagnosticRequest) -> dict:
    result = diagnose(payload)
    return await add_natural_language_explanation(result)
