# AutoCare AI v2 — Python diagnostic backend

This FastAPI service adds a deterministic diagnostic reasoning core and an optional LLM explanation adapter to the existing React/Vite dashboard.

## Current scope

- Accepts explicitly supplied OBD-II DTCs, code status, symptoms, vehicle context, and optional sensor readings.
- Interprets a starter reference set: P0300, P0171, P0420, P0115, and P0562.
- Adds cautious multi-code correlations and screening observations.
- Keeps simulated sensor alerts separate from standard OBD-II DTCs.
- Validates request data with Pydantic.
- Runs without an API key. If an OpenAI-compatible chat-completions endpoint is configured, it can rewrite structured findings into a driver-friendly explanation. If that provider is unavailable, deterministic results remain available.

This backend does not connect to an ECU, CAN bus, ELM327 adapter, or real vehicle. It does not read freeze-frame data, retrieve OEM specifications, store customer records, or confirm repairs.

## Run locally

From the repository root:

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
source .venv/bin/activate

pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

- Health check: http://127.0.0.1:8000/health
- Interactive API docs: http://127.0.0.1:8000/docs

## Optional LLM explanation

The API works without an LLM key. To enable the optional explanation adapter, set these server-side environment variables before starting the service:

- `LLM_API_KEY`: provider API key.
- `LLM_API_URL`: OpenAI-compatible `/v1/chat/completions` endpoint (defaults to OpenAI).
- `LLM_MODEL`: model name accepted by that endpoint (defaults to `gpt-4o-mini`).

Never place the key in React/Vite variables or commit it to Git. The backend sends the structured diagnostic request/result to the configured provider. Use only data you are authorised to share. Provider failures fall back to the deterministic explanation.

## API example

```bash
curl -X POST http://127.0.0.1:8000/api/v1/diagnostics/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "source": "obd_scan",
    "dtcs": [
      {"code": "P0300", "status": "current"},
      {"code": "P0171", "status": "pending"}
    ],
    "symptoms": ["rough idle"]
  }'
```

The response includes `findings`, `correlations`, `urgency`, `limitations`, `explanation`, and `explanation_mode`.

## Tests

From the repository root:

```bash
pip install -r backend/requirements.txt
pytest backend/tests
```

The tests cover DTC interpretation, the separation between sensor observations and standard DTCs, multi-code reasoning, request validation, and API endpoints.

## Next integration step

Connect the React Diagnostics page to `POST /api/v1/diagnostics/analyze` behind an explicit API service and loading/error states. Keep the current browser simulator working when the backend is offline. Real OBD-II adapter integration should be a separate, read-only project phase with hardware and vehicle-specific validation.
