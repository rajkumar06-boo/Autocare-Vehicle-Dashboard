from fastapi.testclient import TestClient

from app.diagnostics import diagnose
from app.main import app
from app.schemas import DiagnosticRequest


client = TestClient(app)


def test_p0115_is_not_described_as_an_overheating_code() -> None:
    result = diagnose(DiagnosticRequest(dtcs=[{"code": "p0115", "status": "current"}]))
    finding = result["findings"][0]

    assert finding["code"] == "P0115"
    assert "sensor 1 circuit" in finding["title"].lower()
    assert "not, by itself, an overheating code" in finding["interpretation"]


def test_sensor_threshold_does_not_invent_a_dtc() -> None:
    result = diagnose(DiagnosticRequest(
        source="simulation",
        sensors={"engine_load_pct": 96},
    ))

    assert result["findings"][0]["kind"] == "sensor_observation"
    assert result["findings"][0]["code"] is None
    assert result["findings"][0]["title"] == "High reported engine load"


def test_misfire_and_lean_codes_include_cautious_correlation() -> None:
    result = diagnose(DiagnosticRequest(dtcs=[
        {"code": "P0300", "status": "current"},
        {"code": "P0171", "status": "pending"},
    ]))

    assert any(
        item["title"] == "Misfire and lean-condition overlap"
        for item in result["correlations"]
    )
    assert result["urgency"] == "prompt_inspection"


def test_empty_request_returns_insufficient_data() -> None:
    result = diagnose(DiagnosticRequest())

    assert result["urgency"] == "insufficient_data"
    assert result["findings"] == []


def test_api_health_and_analysis_endpoints() -> None:
    health = client.get("/health")
    analysis = client.post(
        "/api/v1/diagnostics/analyze",
        json={"dtcs": [{"code": "P0420", "status": "current"}]},
    )

    assert health.status_code == 200
    assert analysis.status_code == 200
    assert analysis.json()["findings"][0]["code"] == "P0420"


def test_invalid_dtc_is_rejected() -> None:
    response = client.post(
        "/api/v1/diagnostics/analyze",
        json={"dtcs": [{"code": "P42", "status": "current"}]},
    )

    assert response.status_code == 422
