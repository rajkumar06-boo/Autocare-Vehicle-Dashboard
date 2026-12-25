from collections import Counter
from typing import Any

from .schemas import DiagnosticRequest


DTC_LIBRARY: dict[str, dict[str, Any]] = {
    "P0300": {
        "title": "Random/Multiple Cylinder Misfire Detected",
        "system": "Ignition and combustion",
        "severity": "warning",
        "meaning": "The engine controller detected misfire activity affecting multiple cylinders or not isolated to one cylinder. The code does not identify the failed component.",
        "causes": [
            "Ignition components such as spark plugs or coils",
            "Fuel delivery or injector imbalance",
            "Unmetered intake air or vacuum leak",
            "Low compression or mechanical timing issue",
        ],
        "checks": [
            "Check misfire counters and freeze-frame data for the affected operating condition.",
            "Inspect spark plugs and ignition components using the vehicle-specific procedure.",
            "Review fuel trims and check for intake leaks before replacing parts.",
        ],
    },
    "P0171": {
        "title": "System Too Lean (Bank 1)",
        "system": "Fuel and air metering",
        "severity": "warning",
        "meaning": "Fuel-trim control indicates a lean condition on Bank 1. This code alone does not establish whether the cause is air leakage, fuel delivery, airflow measurement, or another fault.",
        "causes": [
            "Unmetered air entering through an intake or vacuum leak",
            "Low fuel pressure or restricted fuel delivery",
            "Contaminated or inaccurate mass-airflow measurement",
            "Exhaust leak or oxygen-sensor measurement issue",
        ],
        "checks": [
            "Compare short- and long-term fuel trims at idle and raised RPM.",
            "Inspect intake ducting, PCV hoses, and vacuum connections.",
            "Measure fuel pressure and verify airflow and oxygen-sensor data against OEM information.",
        ],
    },
    "P0420": {
        "title": "Catalyst System Efficiency Below Threshold (Bank 1)",
        "system": "Emissions and exhaust",
        "severity": "warning",
        "meaning": "The catalyst-monitor strategy detected efficiency below its calibrated threshold. This code does not by itself prove that the catalytic converter must be replaced.",
        "causes": [
            "Catalyst deterioration or thermal damage",
            "Exhaust leak affecting catalyst-monitor readings",
            "Upstream or downstream oxygen-sensor issue",
            "An unresolved misfire or fuelling problem",
        ],
        "checks": [
            "Check for exhaust leaks and other active engine-management codes first.",
            "Review upstream and downstream oxygen-sensor data under the OEM test conditions.",
            "Follow the manufacturer's catalyst-monitor diagnostic procedure before condemning the converter.",
        ],
    },
    "P0115": {
        "title": "Engine Coolant Temperature Sensor 1 Circuit",
        "system": "Engine management and sensors",
        "severity": "warning",
        "meaning": "The controller detected an electrical range or performance problem in the engine-coolant-temperature sensor circuit. P0115 is not, by itself, an overheating code.",
        "causes": [
            "Faulty coolant-temperature sensor",
            "Damaged wiring, poor connector contact, or corrosion",
            "Reference-voltage or sensor-ground problem",
        ],
        "checks": [
            "After a cold soak, compare scan-tool coolant temperature with ambient temperature.",
            "Inspect the sensor connector and harness for damage or corrosion.",
            "Test the circuit using the manufacturer's wiring diagram and procedure.",
            "If actual overheating is also present, diagnose the cooling system separately.",
        ],
    },
    "P0562": {
        "title": "System Voltage Low",
        "system": "Charging and electrical",
        "severity": "warning",
        "meaning": "The controller detected system voltage below its calibrated threshold. The correct test conditions and limits are vehicle-specific.",
        "causes": [
            "Weak or discharged 12-volt battery",
            "Charging-system or voltage-regulator fault",
            "Loose/corroded battery connections or poor ground",
            "Drive-belt or charging-circuit issue",
        ],
        "checks": [
            "Record battery voltage with engine state and electrical loads noted.",
            "Test battery condition and charging output to manufacturer specifications.",
            "Inspect battery terminals, main grounds, charging wiring, and belt condition.",
        ],
    },
}


def _finding_for_code(code: str, status: str) -> dict[str, Any]:
    reference = DTC_LIBRARY.get(code)
    if reference is None:
        return {
            "kind": "dtc",
            "code": code,
            "status": status,
            "title": "Unmapped diagnostic trouble code",
            "system": "Unclassified",
            "severity": "info",
            "evidence": f"The supplied scan/report contains {code} ({status}).",
            "interpretation": "The code is not in this starter reference set. Use a manufacturer-capable service source for the exact definition and diagnostic procedure.",
            "possible_causes": [],
            "next_checks": [
                "Confirm the code spelling and whether it is current, pending, or permanent.",
                "Retrieve the vehicle-specific definition and freeze-frame data.",
            ],
        }

    return {
        "kind": "dtc",
        "code": code,
        "status": status,
        "title": reference["title"],
        "system": reference["system"],
        "severity": reference["severity"],
        "evidence": f"The supplied scan/report contains {code} ({status}).",
        "interpretation": reference["meaning"],
        "possible_causes": reference["causes"],
        "next_checks": reference["checks"],
    }


def _sensor_observations(request: DiagnosticRequest) -> list[dict[str, Any]]:
    if request.sensors is None:
        return []

    values = request.sensors.model_dump(exclude_none=True)
    observations: list[dict[str, Any]] = []

    # These are deliberately screening observations, not universal OEM pass/fail limits.
    coolant = values.get("coolant_temp_c")
    if coolant is not None and coolant >= 110:
        observations.append({
            "kind": "sensor_observation",
            "code": None,
            "title": "High reported coolant temperature",
            "severity": "critical",
            "evidence": f"Reported coolant temperature: {coolant:.1f} °C.",
            "interpretation": "This is a high-temperature screening flag, not a DTC and not a substitute for the vehicle manufacturer's specification. Confirm the reading and actual engine condition.",
            "next_checks": [
                "If the vehicle is showing an over-temperature warning, steam, or loss of coolant, stop safely and do not open a hot cooling system.",
                "Verify the temperature reading and inspect the cooling system only when safe and cool.",
            ],
        })

    voltage = values.get("system_voltage_v")
    if voltage is not None and voltage < 11.8:
        observations.append({
            "kind": "sensor_observation",
            "code": None,
            "title": "Low reported system voltage",
            "severity": "warning",
            "evidence": f"Reported system voltage: {voltage:.2f} V.",
            "interpretation": "This is a low-voltage screening observation. Battery state, engine-running state, temperature, and electrical load are needed before interpreting it.",
            "next_checks": [
                "Record whether the engine was off, idling, or running under load.",
                "Test battery condition and charging output to the manufacturer's specifications.",
            ],
        })

    load = values.get("engine_load_pct")
    if load is not None and load >= 90:
        observations.append({
            "kind": "sensor_observation",
            "code": None,
            "title": "High reported engine load",
            "severity": "info",
            "evidence": f"Reported calculated engine load: {load:.1f}%.",
            "interpretation": "High load can be normal during acceleration, climbing, or towing. It does not establish an emissions or engine fault and does not generate an OBD-II DTC.",
            "next_checks": ["Interpret this value with vehicle speed, RPM, throttle demand, and the driving condition."],
        })

    intake = values.get("intake_air_temp_c")
    if intake is not None and intake >= 60:
        observations.append({
            "kind": "sensor_observation",
            "code": None,
            "title": "High reported intake-air temperature",
            "severity": "info",
            "evidence": f"Reported intake-air temperature: {intake:.1f} °C.",
            "interpretation": "Heat soak and ambient conditions can influence this value. It is not sufficient to diagnose a lean mixture or airflow fault.",
            "next_checks": ["Compare with ambient temperature and operating conditions, then consult vehicle-specific data."],
        })

    return observations


def _correlations(codes: list[str]) -> list[dict[str, str]]:
    code_set = set(codes)
    correlations: list[dict[str, str]] = []

    if {"P0300", "P0171"}.issubset(code_set):
        correlations.append({
            "title": "Misfire and lean-condition overlap",
            "interpretation": "An intake leak or fuel-delivery problem could contribute to both findings, but the combination does not prove a shared cause. Compare fuel trims and misfire data under the same operating conditions.",
        })

    if {"P0420", "P0300"}.issubset(code_set):
        correlations.append({
            "title": "Misfire may affect catalyst diagnosis",
            "interpretation": "Resolve and verify the misfire condition before concluding that the catalytic converter is the root cause of the catalyst-efficiency code.",
        })

    if "P0115" in code_set:
        correlations.append({
            "title": "Separate sensor-circuit fault from actual overheating",
            "interpretation": "P0115 points to the coolant-temperature sensor circuit. Confirm temperature plausibility and investigate any actual overheating symptoms as a separate safety issue.",
        })

    if "P0562" in code_set:
        correlations.append({
            "title": "Check shared electrical supply",
            "interpretation": "Low system voltage can affect multiple control modules and sensor readings. Verify battery, charging, connections, and grounds before interpreting secondary electrical symptoms.",
        })

    return correlations


def diagnose(request: DiagnosticRequest) -> dict[str, Any]:
    codes = [item.code for item in request.dtcs]
    counts = Counter(codes)
    findings = [
        _finding_for_code(item.code, item.status)
        for item in request.dtcs
    ]
    findings.extend(_sensor_observations(request))
    correlations = _correlations(codes)

    symptom_text = " ".join(request.symptoms).lower()
    severe_misfire_signs = any(
        phrase in symptom_text
        for phrase in ("flashing check engine", "flashing mil", "severe shaking", "strong fuel smell")
    )
    if severe_misfire_signs and "P0300" in codes:
        for finding in findings:
            if finding.get("code") == "P0300":
                finding["severity"] = "critical"
                finding["interpretation"] += " The reported severe symptom raises urgency; avoid continued driving until assessed."

    severities = [finding["severity"] for finding in findings]
    if "critical" in severities:
        urgency = "urgent"
    elif findings or correlations:
        urgency = "prompt_inspection"
    else:
        urgency = "insufficient_data"

    if counts:
        summary = f"Reviewed {len(request.dtcs)} supplied DTC record(s) across {len(counts)} unique code(s)."
    elif request.sensors:
        summary = "Reviewed the supplied sensor snapshot. Observations are screening clues, not confirmed faults."
    else:
        summary = "No DTCs or sensor readings were supplied. Add scan results or vehicle symptoms to begin."

    return {
        "source": request.source,
        "vehicle": request.vehicle.model_dump(exclude_none=True) if request.vehicle else None,
        "summary": summary,
        "urgency": urgency,
        "findings": findings,
        "correlations": correlations,
        "symptoms_reported": request.symptoms,
        "sensor_values_received": request.sensors.model_dump(exclude_none=True) if request.sensors else {},
        "limitations": [
            "This is preliminary decision support, not a confirmed diagnosis or repair instruction.",
            "DTC definitions, test conditions, and acceptable sensor ranges can vary by vehicle and market.",
            "Only codes and values supplied in this request were analysed; no vehicle, ECU, or OBD-II adapter was contacted.",
            "Generic sensor screening observations do not create or imply standard OBD-II trouble codes.",
        ],
        "explanation": summary,
        "explanation_mode": "deterministic",
    }
