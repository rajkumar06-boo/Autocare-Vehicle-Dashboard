from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class DtcInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: str = Field(pattern=r"^[PpBbCcUu][0-9A-Fa-f]{4}$", description="A supplied standard OBD-II DTC.")
    status: Literal["current", "pending", "permanent", "unknown"] = "unknown"

    @field_validator("code")
    @classmethod
    def normalize_code(cls, value: str) -> str:
        return value.upper()


class SensorSnapshot(BaseModel):
    model_config = ConfigDict(extra="forbid")

    rpm: float | None = Field(default=None, ge=0, le=20000)
    coolant_temp_c: float | None = Field(default=None, ge=-40, le=250)
    system_voltage_v: float | None = Field(default=None, ge=0, le=32)
    engine_load_pct: float | None = Field(default=None, ge=0, le=100)
    vehicle_speed_kph: float | None = Field(default=None, ge=0, le=400)
    intake_air_temp_c: float | None = Field(default=None, ge=-40, le=150)


class VehicleContext(BaseModel):
    model_config = ConfigDict(extra="forbid")

    make: str | None = Field(default=None, max_length=80)
    model: str | None = Field(default=None, max_length=80)
    model_year: int | None = Field(default=None, ge=1950, le=2100)
    engine: str | None = Field(default=None, max_length=100)
    odometer_km: int | None = Field(default=None, ge=0, le=2_000_000)


class DiagnosticRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: Literal["obd_scan", "user_reported", "simulation"] = "user_reported"
    dtcs: list[DtcInput] = Field(default_factory=list, max_length=30)
    sensors: SensorSnapshot | None = None
    symptoms: list[str] = Field(default_factory=list, max_length=20)
    vehicle: VehicleContext | None = None

    @field_validator("symptoms")
    @classmethod
    def clean_symptoms(cls, values: list[str]) -> list[str]:
        return [value.strip()[:240] for value in values if value.strip()]
