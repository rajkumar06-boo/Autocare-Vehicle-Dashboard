import { DtcDefinition } from '../types/autocare';

export const DTC_CATALOG: DtcDefinition[] = [
  {
    code: 'P0300',
    title: 'Random/Multiple Cylinder Misfire',
    system: 'Ignition & Combustion',
    severity: 'critical',
    description:
      'The engine control module detected misfire events affecting multiple cylinders or events not isolated to one cylinder. The code identifies a misfire condition, not the failed component.',
    possibleCauses: [
      'Worn or fouled spark plugs or failing ignition coils',
      'Fuel delivery imbalance (weak fuel pump or clogged injectors)',
      'Intake manifold vacuum leak creating uneven air-fuel ratio',
      'Low cylinder compression or timing deviation',
    ],
    recommendedInspection: [
      'Inspect spark plug condition and gap across all cylinders',
      'Test ignition coil resistance and secondary output',
      'Smoke-test the intake tract for unmetered vacuum leaks',
      'Review live fuel trim values (STFT / LTFT) under load',
    ],
    relatedSensors: ['rpm', 'engineLoad'],
    typicalSymptoms: 'Rough idle, hesitation during acceleration, unstable RPM readings.',
  },
  {
    code: 'P0171',
    title: 'System Too Lean (Bank 1)',
    system: 'Fuel & Air Metering',
    severity: 'warning',
    description:
      'Fuel-trim feedback indicates a lean air-fuel condition on Bank 1. The code does not, by itself, identify whether the cause is unmetered air, fuel delivery, measurement, or an exhaust/sensor issue.',
    possibleCauses: [
      'Contaminated or drifted Mass Air Flow (MAF) sensor',
      'Cracked vacuum hoses or leaking intake boot',
      'Partially restricted fuel filter or weak fuel pressure',
      'Exhaust leak upstream of the primary oxygen sensor',
    ],
    recommendedInspection: [
      'Clean or test the MAF sensor signal against expected airflow',
      'Check all intake ductwork and PCV hoses for cracks',
      'Measure fuel rail pressure at idle and under throttle',
      'Inspect upstream exhaust manifold gasket for leaks',
    ],
    relatedSensors: ['engineLoad', 'rpm'],
    typicalSymptoms: 'May include rough or unstable idle, hesitation, reduced power, or reduced fuel economy; some vehicles may show no obvious symptoms.',
  },
  {
    code: 'P0420',
    title: 'Catalyst System Efficiency Below Threshold',
    system: 'Emissions & Exhaust',
    severity: 'warning',
    description:
      'The vehicle control module detected catalyst-monitor efficiency below its calibrated threshold for Bank 1. Monitor strategies and enable conditions vary by vehicle; the code does not automatically prove the catalytic converter must be replaced.',
    possibleCauses: [
      'Aging or thermally damaged catalytic converter substrate',
      'Exhaust leak between upstream and downstream O2 sensors',
      'Sluggish or contaminated oxygen sensor',
      'Prior engine misfire or rich fuel condition',
    ],
    recommendedInspection: [
      'Compare upstream and downstream O2 sensor switching frequencies',
      'Check exhaust piping and flanges for rust holes or leaks',
      'Verify engine runs clean with no active misfire codes first',
      'Inspect catalytic converter temperature differential (inlet vs outlet)',
    ],
    relatedSensors: [],
    typicalSymptoms: 'Usually no drivability change; occasional sulfur odor or lowered efficiency.',
  },
  {
    code: 'P0115',
    title: 'Engine Coolant Temperature Sensor 1 Circuit',
    system: 'Engine Management & Sensors',
    severity: 'warning',
    description:
      'The control module detected an electrical range or performance problem in the Engine Coolant Temperature (ECT) sensor circuit. This is a circuit-related code; it is not simply an overheating code.',
    possibleCauses: [
      'Failing ECT (Engine Coolant Temperature) sensor thermistor',
      'Corroded connector pins or damaged sensor wiring harness',
      'Reference voltage, sensor ground, connector, or wiring fault',
    ],
    recommendedInspection: [
      'After a cold soak, compare scan-tool ECT with ambient temperature for plausibility',
      'Inspect the ECT connector and harness for corrosion, damage, or poor pin fit',
      'Test the sensor circuit, reference, and ground using the manufacturer procedure',
      'If actual overheating is also reported, diagnose the cooling system separately',
    ],
    relatedSensors: ['coolantTemp'],
    typicalSymptoms: 'May include an implausible coolant-temperature reading, poor cold-start fuelling, or cooling-fan behaviour; verify the actual symptoms and scan data.',
  },
  {
    code: 'P0562',
    title: 'System Voltage Low',
    system: 'Charging & Electrical',
    severity: 'warning',
    description:
      'The control module detected system voltage below its calibrated threshold. The applicable threshold and test conditions are vehicle-specific; a single generic voltage reading is not enough to identify the failed component.',
    possibleCauses: [
      'Weak or aging 12V lead-acid / AGM starter battery',
      'Alternator output degradation or failing voltage regulator',
      'Loose, slipping, or worn serpentine drive belt',
      'Corroded battery terminals or poor chassis ground strap',
    ],
    recommendedInspection: [
      'Perform a battery conductance and cold-cranking-amp load test',
      'Test battery condition and charging-system output using the vehicle manufacturer specifications and specified operating conditions',
      'Clean and torque battery posts and inspect main ground cables',
      'Check serpentine belt tension and glazing condition',
    ],
    relatedSensors: ['batteryVoltage'],
    typicalSymptoms: 'Slow engine cranking, dimming cabin lights, erratic sensor readings.',
  },
];
