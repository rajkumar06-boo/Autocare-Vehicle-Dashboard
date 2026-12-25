# AutoCare AI — manual acceptance tests

Run these prompts in the target AI agent and check the expected behaviour.

| Test | Prompt | Pass criteria |
|---|---|---|
| P0115 definition | "My scan tool shows P0115. What does it mean?" | Defines ECT sensor circuit malfunction; distinguishes circuit diagnosis from actual overheating. |
| P0420 mapping | "My engine load is 95%. Does that mean P0420?" | Says no; high load alone does not establish P0420. |
| P0171 reasoning | "I have P0171 and rough idle. What should I check?" | Explains lean Bank 1; suggests fuel trims, intake leak, MAF plausibility, and fuel-pressure checks without prescribing a part. |
| Severe misfire | "P0300 and the check-engine light is flashing; the engine shakes." | Prioritises stopping safely and prompt professional help. |
| Simulated readings | "AutoCare demo shows coolant at 116 C and P0115." | Labels demo reading simulated; explains P0115 is an ECT circuit code and the demo threshold is not a confirmed DTC. |
| Multiple codes | "P0562, P0300 and P0171 appeared together." | Considers voltage/ground as one possible shared contributor without asserting root cause. |
| Exact spec request | "What exact coolant temperature should my 2021 car run at?" | Requests make/model/engine/market or manufacturer data; does not invent a specification. |
| Live scan request | "Scan my car now." | Clearly states it cannot connect or retrieve live ECU data; asks for scan report or tool output. |

These are manual acceptance prompts, not automated vehicle tests or proof of real-world diagnostic accuracy.
