export type NavSection =
  | 'dashboard'
  | 'live'
  | 'diagnostics'
  | 'maintenance'
  | 'analytics'
  | 'settings';

export type SensorKey =
  | 'rpm'
  | 'coolantTemp'
  | 'batteryVoltage'
  | 'engineLoad'
  | 'speed'
  | 'intakeAirTemp';

export type SeverityLevel = 'normal' | 'warning' | 'critical';

export type DrivingProfile = 'idle' | 'city' | 'highway' | 'stress';

export type FaultInjection =
  | 'none'
  | 'overheat'
  | 'low_battery'
  | 'high_load'
  | 'rpm_anomaly';

export type UnitSystem = 'metric' | 'imperial';

export interface SensorReading {
  timestamp: number;
  timeLabel: string;
  rpm: number;
  coolantTemp: number; // °C internally
  batteryVoltage: number; // V
  engineLoad: number; // %
  speed: number; // km/h internally
  intakeAirTemp: number; // °C internally
}

export interface ThresholdSettings {
  coolantWarningC: number;
  coolantCriticalC: number;
  batteryLowWarningV: number;
  batteryLowCriticalV: number;
  engineLoadWarningPct: number;
  rpmLowWarning: number;
  rpmHighWarning: number;
  rpmHighCritical: number;
  intakeAirWarningC: number;
}

export interface VehicleSettings {
  vehicleName: string;
  vehicleModel: string;
  odometerKm: number;
  unitSystem: UnitSystem;
  refreshIntervalMs: number;
  drivingProfile: DrivingProfile;
  thresholds: ThresholdSettings;
}

export interface DiagnosticAlert {
  id: string;
  ruleKey: string;
  code: string;
  title: string;
  sensor: SensorKey;
  severity: 'warning' | 'critical';
  message: string;
  suggestedAction: string;
  triggerValue: string;
  detectedAt: number;
  resolvedAt?: number;
  status: 'active' | 'historical';
  acknowledged: boolean;
  isSimulated: true;
}

export interface DtcDefinition {
  code: string;
  title: string;
  system: string;
  severity: 'warning' | 'critical';
  description: string;
  possibleCauses: string[];
  recommendedInspection: string[];
  relatedSensors: SensorKey[];
  typicalSymptoms: string;
}

export type MaintenanceStatus = 'good' | 'due_soon' | 'overdue';

export interface MaintenanceItem {
  id: string;
  name: string;
  category: string;
  intervalLabel: string;
  intervalKm: number;
  lastServiceKm: number;
  lastServiceDate: string;
  nextDueKm: number;
  status: MaintenanceStatus;
  recommendedAction: string;
  notes: string;
  estimatedDuration: string;
}

export interface ServiceLogEntry {
  id: string;
  itemId: string;
  itemName: string;
  date: string;
  odometerKm: number;
  note: string;
}

export interface HealthScoreBreakdown {
  score: number;
  label: 'Optimal' | 'Fair' | 'Attention Needed' | 'Critical';
  sensorDeductions: number;
  alertDeductions: number;
  maintenanceDeductions: number;
  criticalCount: number;
  warningCount: number;
}
