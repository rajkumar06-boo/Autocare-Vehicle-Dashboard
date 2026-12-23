import { MaintenanceItem, ServiceLogEntry, VehicleSettings } from '../types/autocare';

export const DEFAULT_SETTINGS: VehicleSettings = {
  vehicleName: 'Demo Vehicle',
  vehicleModel: 'Generic Passenger Car',
  odometerKm: 54280,
  unitSystem: 'metric',
  refreshIntervalMs: 2000,
  drivingProfile: 'city',
  thresholds: {
    coolantWarningC: 102,
    coolantCriticalC: 110,
    batteryLowWarningV: 11.8,
    batteryLowCriticalV: 11.2,
    engineLoadWarningPct: 90,
    rpmLowWarning: 550,
    rpmHighWarning: 4800,
    rpmHighCritical: 6000,
    intakeAirWarningC: 55,
  },
};

export const DEFAULT_MAINTENANCE_ITEMS: MaintenanceItem[] = [
  {
    id: 'engine-oil',
    name: 'Engine oil inspection',
    category: 'Powertrain',
    intervalLabel: 'Every 8,000 – 10,000 km',
    intervalKm: 10000,
    lastServiceKm: 45100,
    lastServiceDate: '2026-07-14',
    nextDueKm: 55100,
    status: 'due_soon',
    recommendedAction:
      'Check dipstick level and oil clarity. Schedule oil and filter replacement within the next 800 km.',
    notes: 'Illustrative synthetic 5W-30 service interval.',
    estimatedDuration: '45 min',
  },
  {
    id: 'battery-health',
    name: 'Battery health inspection',
    category: 'Electrical',
    intervalLabel: 'Every 12 months / 20,000 km',
    intervalKm: 20000,
    lastServiceKm: 36000,
    lastServiceDate: '2025-11-02',
    nextDueKm: 56000,
    status: 'due_soon',
    recommendedAction:
      'Test resting voltage, cold cranking capacity, and inspect terminals for sulfate buildup.',
    notes: 'Illustrative 12V AGM battery lifecycle estimate.',
    estimatedDuration: '20 min',
  },
  {
    id: 'coolant-system',
    name: 'Coolant system inspection',
    category: 'Thermal',
    intervalLabel: 'Every 40,000 km',
    intervalKm: 40000,
    lastServiceKm: 30000,
    lastServiceDate: '2025-05-19',
    nextDueKm: 70000,
    status: 'good',
    recommendedAction:
      'Inspect overflow reservoir level, radiator hoses for soft spots, and verify antifreeze protection.',
    notes: 'Illustrative long-life coolant check interval.',
    estimatedDuration: '30 min',
  },
  {
    id: 'air-filter',
    name: 'Air filter replacement',
    category: 'Intake',
    intervalLabel: 'Every 20,000 km',
    intervalKm: 20000,
    lastServiceKm: 32500,
    lastServiceDate: '2025-08-08',
    nextDueKm: 52500,
    status: 'overdue',
    recommendedAction:
      'Replace pleated engine air filter element and clear dust from the airbox housing to maintain airflow.',
    notes: 'Illustrative interval exceeded based on demo odometer.',
    estimatedDuration: '15 min',
  },
  {
    id: 'brake-system',
    name: 'Brake system inspection',
    category: 'Safety',
    intervalLabel: 'Every 15,000 – 25,000 km',
    intervalKm: 20000,
    lastServiceKm: 44800,
    lastServiceDate: '2026-06-29',
    nextDueKm: 64800,
    status: 'good',
    recommendedAction:
      'Measure front and rear pad thickness, check rotor surface wear, and verify brake fluid moisture level.',
    notes: 'Illustrative wear inspection cycle for city driving.',
    estimatedDuration: '40 min',
  },
];

export const DEFAULT_SERVICE_LOGS: ServiceLogEntry[] = [
  {
    id: 'log-1',
    itemId: 'engine-oil',
    itemName: 'Engine oil inspection',
    date: '2026-07-14',
    odometerKm: 45100,
    note: 'Simulated baseline oil & filter change recorded.',
  },
  {
    id: 'log-2',
    itemId: 'brake-system',
    itemName: 'Brake system inspection',
    date: '2026-06-29',
    odometerKm: 44800,
    note: 'Front pads 7 mm, rear pads 8 mm. Fluid clear (illustrative).',
  },
];
