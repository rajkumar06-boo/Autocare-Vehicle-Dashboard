import { SensorKey, SensorReading, ThresholdSettings, UnitSystem } from '../types/autocare';

export function cToF(c: number): number {
  return (c * 9) / 5 + 32;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function kmToMiles(km: number): number {
  return km * 0.621371;
}

export function formatTemp(celsius: number, unitSystem: UnitSystem): string {
  const val = unitSystem === 'imperial' ? cToF(celsius) : celsius;
  return val.toFixed(1);
}

export function tempUnit(unitSystem: UnitSystem): string {
  return unitSystem === 'imperial' ? '°F' : '°C';
}

export function formatSpeed(kmh: number, unitSystem: UnitSystem): string {
  const val = unitSystem === 'imperial' ? kmhToMph(kmh) : kmh;
  return Math.round(val).toString();
}

export function speedUnit(unitSystem: UnitSystem): string {
  return unitSystem === 'imperial' ? 'mph' : 'km/h';
}

export function formatDistance(km: number, unitSystem: UnitSystem): string {
  if (unitSystem === 'imperial') {
    return `${Math.round(kmToMiles(km)).toLocaleString()} mi`;
  }
  return `${Math.round(km).toLocaleString()} km`;
}

export function formatTimeShort(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export interface SensorMeta {
  key: SensorKey;
  label: string;
  shortLabel: string;
  pid: string;
  description: string;
  getValue: (reading: SensorReading, unitSystem: UnitSystem) => number;
  getFormatted: (reading: SensorReading, unitSystem: UnitSystem) => string;
  getUnit: (unitSystem: UnitSystem) => string;
  getNormalRangeLabel: (unitSystem: UnitSystem, thresholds: ThresholdSettings) => string;
  getBarBounds: (unitSystem: UnitSystem) => { min: number; max: number };
}

export const SENSOR_META: Record<SensorKey, SensorMeta> = {
  rpm: {
    key: 'rpm',
    label: 'Engine RPM',
    shortLabel: 'RPM',
    pid: '0x0C',
    description: 'Crankshaft rotational speed measured by the simulated engine speed sensor.',
    getValue: (r) => r.rpm,
    getFormatted: (r) => Math.round(r.rpm).toLocaleString(),
    getUnit: () => 'RPM',
    getNormalRangeLabel: (_u, t) => `${t.rpmLowWarning.toLocaleString()} – ${t.rpmHighWarning.toLocaleString()} RPM`,
    getBarBounds: () => ({ min: 0, max: 7000 }),
  },
  coolantTemp: {
    key: 'coolantTemp',
    label: 'Coolant Temperature',
    shortLabel: 'Coolant',
    pid: '0x05',
    description: 'Engine coolant temperature regulating thermal equilibrium and fan cycling.',
    getValue: (r, u) => (u === 'imperial' ? cToF(r.coolantTemp) : r.coolantTemp),
    getFormatted: (r, u) => formatTemp(r.coolantTemp, u),
    getUnit: (u) => tempUnit(u),
    getNormalRangeLabel: (u, t) =>
      u === 'imperial'
        ? `${Math.round(cToF(82))} – ${Math.round(cToF(t.coolantWarningC))} °F`
        : `82 – ${t.coolantWarningC} °C`,
    getBarBounds: (u) => (u === 'imperial' ? { min: 140, max: 260 } : { min: 60, max: 130 }),
  },
  batteryVoltage: {
    key: 'batteryVoltage',
    label: 'Battery Voltage',
    shortLabel: 'Battery',
    pid: '0x42',
    description: 'Control module electrical bus voltage supplied by battery and alternator.',
    getValue: (r) => r.batteryVoltage,
    getFormatted: (r) => r.batteryVoltage.toFixed(2),
    getUnit: () => 'V',
    getNormalRangeLabel: (_u, t) => `${t.batteryLowWarningV.toFixed(1)} – 14.6 V`,
    getBarBounds: () => ({ min: 10.0, max: 15.5 }),
  },
  engineLoad: {
    key: 'engineLoad',
    label: 'Engine Load',
    shortLabel: 'Load',
    pid: '0x04',
    description: 'Calculated percentage of peak available airflow/torque currently demanded.',
    getValue: (r) => r.engineLoad,
    getFormatted: (r) => Math.round(r.engineLoad).toString(),
    getUnit: () => '%',
    getNormalRangeLabel: (_u, t) => `15 – ${t.engineLoadWarningPct}%`,
    getBarBounds: () => ({ min: 0, max: 100 }),
  },
  speed: {
    key: 'speed',
    label: 'Vehicle Speed',
    shortLabel: 'Speed',
    pid: '0x0D',
    description: 'Simulated wheel/transmission output shaft ground speed.',
    getValue: (r, u) => (u === 'imperial' ? kmhToMph(r.speed) : r.speed),
    getFormatted: (r, u) => formatSpeed(r.speed, u),
    getUnit: (u) => speedUnit(u),
    getNormalRangeLabel: (u) => (u === 'imperial' ? '0 – 75 mph' : '0 – 120 km/h'),
    getBarBounds: (u) => (u === 'imperial' ? { min: 0, max: 100 } : { min: 0, max: 160 }),
  },
  intakeAirTemp: {
    key: 'intakeAirTemp',
    label: 'Intake Air Temp',
    shortLabel: 'Intake Air',
    pid: '0x0F',
    description: 'Temperature of incoming charge air measured inside the intake tract.',
    getValue: (r, u) => (u === 'imperial' ? cToF(r.intakeAirTemp) : r.intakeAirTemp),
    getFormatted: (r, u) => formatTemp(r.intakeAirTemp, u),
    getUnit: (u) => tempUnit(u),
    getNormalRangeLabel: (u, t) =>
      u === 'imperial'
        ? `${Math.round(cToF(15))} – ${Math.round(cToF(t.intakeAirWarningC))} °F`
        : `15 – ${t.intakeAirWarningC} °C`,
    getBarBounds: (u) => (u === 'imperial' ? { min: 40, max: 160 } : { min: 5, max: 75 }),
  },
};

export const SENSOR_ORDER: SensorKey[] = [
  'rpm',
  'coolantTemp',
  'batteryVoltage',
  'engineLoad',
  'speed',
  'intakeAirTemp',
];
