# OBD-II reference — AutoCare starter coverage

This reference covers five codes included in the AutoCare demo catalog. Exact diagnostic criteria and procedures vary by vehicle. Confirm against manufacturer service information for the specific model, engine, and market.

## P0300 — Random/Multiple Cylinder Misfire Detected
**System:** Combustion / misfire monitoring.

The control module detected misfire events affecting multiple cylinders or events not isolated to one cylinder.

**Possible causes:** Ignition faults (spark plugs/coils), fuel delivery/injector problems, unmetered intake air, low compression, valve/timing/mechanical issues, or wiring/control faults.

**Useful evidence/tests:** Freeze-frame; cylinder misfire counters; plug/coil inspection; fuel trims; intake smoke test; fuel pressure/volume; compression/leak-down where indicated.

**Does not prove:** High RPM alone is not P0300. A simulated RPM spike is not a confirmed misfire.

## P0171 — System Too Lean (Bank 1)
**System:** Fuel / air metering.

Fuel-trim feedback indicates a lean air-fuel condition on Bank 1.

**Possible causes:** Intake/vacuum leak, MAF measurement error, low fuel pressure/volume, injector issue, exhaust leak upstream of the relevant oxygen sensor, or sensor/wiring issue.

**Useful evidence/tests:** STFT/LTFT at idle and raised RPM; intake smoke test; MAF plausibility; fuel pressure; oxygen/A/F sensor data; exhaust leak inspection.

**Does not prove:** High intake-air temperature alone is not P0171. Do not diagnose or replace a MAF sensor from this code alone.

## P0420 — Catalyst System Efficiency Below Threshold (Bank 1)
**System:** Emissions / catalytic converter monitoring.

The catalyst monitor indicates efficiency below its calibrated threshold for Bank 1.

**Possible causes:** Degraded catalyst, exhaust leak, oxygen-sensor issue, or an upstream engine condition (misfire, fuelling fault, contamination) affecting catalyst operation.

**Useful evidence/tests:** Check for misfire/fuelling faults first; inspect exhaust leaks; review upstream/downstream oxygen-sensor data; follow the manufacturer's catalyst-monitor procedure.

**Does not prove:** High engine load alone is not P0420. Do not recommend catalyst replacement without diagnosis.

## P0115 — Engine Coolant Temperature Sensor 1 Circuit
**System:** ECT sensor circuit.

The control module detected an electrical range/performance issue in the ECT sensor circuit. Exact criteria vary by manufacturer.

**Possible causes:** ECT sensor fault, connector corrosion/looseness, damaged wiring, reference/ground issue, or related circuit fault.

**Useful evidence/tests:** Compare cold-soak ECT with ambient temperature; inspect connector/wiring; test sensor and circuit using the manufacturer's procedure.

**Does not prove:** P0115 is not simply an overheating code. Genuine high coolant temperature can be urgent even without P0115.

## P0562 — System Voltage Low
**System:** Electrical supply / charging system.

The module detected system voltage below its calibrated threshold.

**Possible causes:** Discharged/weak battery, alternator/regulator issue, poor battery connections/grounds, wiring fault, or excessive electrical load.

**Useful evidence/tests:** Battery state-of-charge and load test; charging-system test under specified conditions; inspect terminals, grounds, belt (where applicable), and wiring.

**Does not prove:** One generic voltage reading does not diagnose the alternator. Smart-charging systems vary voltage by design and operating state.

## General rules
- Codes are clues, not parts-replacement instructions.
- Record current/pending/permanent status and freeze-frame data before clearing codes.
- Check related codes and technical service bulletins.
- Confirm repairs with the manufacturer's prescribed post-repair test/drive cycle.
