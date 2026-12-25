import json
import os
from typing import Any

import httpx


SYSTEM_PROMPT = """You are the explanation layer for an automotive diagnostic decision-support tool.
Rewrite the supplied structured findings into a concise, understandable explanation for a driver or technician.
Treat the supplied JSON as the complete evidence. Do not add DTCs, measurements, causes, test results, vehicle specifications, or certainty that are not present.
Do not override the urgency field or the safety guidance. Make clear that possible causes are hypotheses, not confirmed failures.
Return plain text only. Do not recommend replacing a part solely because a DTC is present."""


async def add_natural_language_explanation(result: dict[str, Any]) -> dict[str, Any]:
    """Use an optional OpenAI-compatible chat-completions endpoint; safely fall back offline."""
    api_key = os.getenv("LLM_API_KEY")
    if not api_key:
        return result

    endpoint = os.getenv(
        "LLM_API_URL",
        "https://api.openai.com/v1/chat/completions",
    )
    model = os.getenv("LLM_MODEL", "gpt-4o-mini")
    payload = {
        "model": model,
        "temperature": 0.2,
        "max_tokens": 350,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": json.dumps(result, ensure_ascii=False)},
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                endpoint,
                headers={"Authorization": f"Bearer {api_key}"},
                json=payload,
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            if isinstance(content, str) and content.strip():
                result["explanation"] = content.strip()[:3000]
                result["explanation_mode"] = "llm"
    except (httpx.HTTPError, KeyError, IndexError, TypeError, ValueError):
        # A provider outage must not make the deterministic diagnostic API unavailable.
        result["explanation_mode"] = "deterministic_fallback"

    return result
