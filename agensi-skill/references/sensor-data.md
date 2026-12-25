# Sensor-data interpretation

The original AutoCare dashboard simulates six values. Those values and alerts are not real ECU measurements. Interpret real readings only when supplied by the user or returned by an authorised connected tool.

## Required context
- Vehicle make/model/year/engine/market.
- Exact PID name and units.
- Engine off/cold/warm, idle, cruise, or load.
- Ambient conditions and recent operating state.
- Data source: scan tool, exported log, or simulated demo.

## PIDs represented in the dashboard
| PID | Parameter | Interpretation cautions |
|---|---|---|
| 0x0C | Engine RPM | Depends on engine and operating state. High RPM alone does not prove misfire. |
| 0x05 | Engine coolant temperature | Compare with manufacturer data and operating state. Rising temperature plus warning signs may be urgent. |
| 0x42 | Control-module voltage | Not always identical to direct battery-terminal voltage. Charging strategy and operating state matter. |
| 0x04 | Calculated engine load | High load may be normal during acceleration, hills, or towing. It is not a DTC. |
| 0x0D | Vehicle speed | Context-dependent; not a standalone engine fault indicator. |
| 0x0F | Intake-air temperature | Influenced by ambient temperature, heat soak, sensor location, and airflow. High IAT alone does not establish a lean condition. |

## Threshold discipline
Dashboard warning thresholds are configurable demo settings, not universal OEM limits. Do not apply them to a real vehicle without vehicle-specific service information. Describe a threshold crossing as an observation, not a confirmed fault.

Never invent fuel trims, oxygen-sensor waveforms, misfire counters, fuel pressure, coolant level, or battery load-test results.
