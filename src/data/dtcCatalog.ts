import { DtcDefinition } from '../types/autocare';

export const DTC_CATALOG: DtcDefinition[] = [
  {
    code: 'P0300',
    title: 'Random/Multiple Cylinder Misfire',
    system: 'Ignition & Combustion',
    severity: 'critical',
    description:
      'The simulated engine control module detected irregular crankshaft acceleration across more than one cylinder, indicating inconsistent combustion events.',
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
      'Excess air or insufficient fuel has been detected on Bank 1. Fuel trims exceed nominal correction thresholds during closed-loop operation.',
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
    relatedSensors: ['intakeAirTemp', 'engineLoad', 'rpm'],
    typicalSymptoms: 'Reduced fuel economy, slight surging at highway speeds, warm intake readings.',
  },
  {
    code: 'P0420',
    title: 'Catalyst System Efficiency Below Threshold',
    system: 'Emissions & Exhaust',
    severity: 'warning',
    description:
      'Downstream oxygen sensor waveform closely mirrors upstream readings, suggesting reduced oxygen storage capacity inside the catalytic converter.',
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
    relatedSensors: ['engineLoad', 'coolantTemp'],
    typicalSymptoms: 'Usually no drivability change; occasional sulfur odor or lowered efficiency.',
  },
  {
    code: 'P0115',
    title: 'Engine Coolant Temperature Circuit Malfunction',
    system: 'Thermal Management',
    severity: 'critical',
    description:
      'Coolant temperature reading is outside the expected electrical range or exceeds safe operating limits, risking improper fuel mixture and engine overheating.',
    possibleCauses: [
      'Failing ECT (Engine Coolant Temperature) sensor thermistor',
      'Corroded connector pins or damaged sensor wiring harness',
      'Stuck-closed thermostat or low coolant level',
      'Cooling fan relay malfunction or radiator airflow blockage',
    ],
    recommendedInspection: [
      'Allow engine to cool, then verify coolant level and mixture',
      'Inspect ECT sensor electrical connector for corrosion or looseness',
      'Test cooling fan activation temperature and thermostat opening',
      'Pressure-test the cooling system to rule out hidden leaks',
    ],
    relatedSensors: ['coolantTemp'],
    typicalSymptoms: 'High temperature reading, cooling fan running continuously, poor cold starts.',
  },
  {
    code: 'P0562',
    title: 'System Voltage Low',
    system: 'Charging & Electrical',
    severity: 'warning',
    description:
      'Simulated ECU supply voltage dropped below the nominal 11.8V operating floor, which can degrade ignition energy and electronic module stability.',
    possibleCauses: [
      'Weak or aging 12V lead-acid / AGM starter battery',
      'Alternator output degradation or failing voltage regulator',
      'Loose, slipping, or worn serpentine drive belt',
      'Corroded battery terminals or poor chassis ground strap',
    ],
    recommendedInspection: [
      'Perform a battery conductance and cold-cranking-amp load test',
      'Measure alternator charging voltage at 2,000 RPM (expect 13.5–14.7V)',
      'Clean and torque battery posts and inspect main ground cables',
      'Check serpentine belt tension and glazing condition',
    ],
    relatedSensors: ['batteryVoltage'],
    typicalSymptoms: 'Slow engine cranking, dimming cabin lights, erratic sensor readings.',
  },
];
