import {
  DiagnosticAlert,
  HealthScoreBreakdown,
  MaintenanceItem,
  SensorKey,
  SensorReading,
  SeverityLevel,
  ThresholdSettings,
  UnitSystem,
} from '../types/autocare';
import { cToF } from '../utils/formatters';

interface DetectedRule {
  ruleKey: string;
  code: string;
  title: string;
  sensor: SensorKey;
  severity: 'warning' | 'critical';
  message: string;
  suggestedAction: string;
  triggerValue: string;
}

export function getSensorStatus(
  sensor: SensorKey,
  reading: SensorReading,
  thresholds: ThresholdSettings
): SeverityLevel {
  switch (sensor) {
    case 'coolantTemp':
      if (reading.coolantTemp > thresholds.coolantCriticalC) return 'critical';
      if (reading.coolantTemp > thresholds.coolantWarningC) return 'warning';
      return 'normal';

    case 'batteryVoltage':
      if (reading.batteryVoltage < thresholds.batteryLowCriticalV) return 'critical';
      if (reading.batteryVoltage < thresholds.batteryLowWarningV) return 'warning';
      return 'normal';

    case 'engineLoad':
      if (reading.engineLoad > 96) return 'critical';
      if (reading.engineLoad > thresholds.engineLoadWarningPct) return 'warning';
      return 'normal';

    case 'rpm':
      if (reading.rpm > thresholds.rpmHighCritical || reading.rpm < 420) return 'critical';
      if (reading.rpm > thresholds.rpmHighWarning || reading.rpm < thresholds.rpmLowWarning)
        return 'warning';
      return 'normal';

    case 'intakeAirTemp':
      if (reading.intakeAirTemp > thresholds.intakeAirWarningC + 8) return 'critical';
      if (reading.intakeAirTemp > thresholds.intakeAirWarningC) return 'warning';
      return 'normal';

    case 'speed':
      if (reading.speed > 140) return 'warning';
      return 'normal';
  }
}

export function evaluateFaultRules(
  reading: SensorReading,
  thresholds: ThresholdSettings,
  unitSystem: UnitSystem
): DetectedRule[] {
  const rules: DetectedRule[] = [];

  const displayTemp = (c: number) =>
    unitSystem === 'imperial' ? `${cToF(c).toFixed(1)} °F` : `${c.toFixed(1)} °C`;

  // 1. Coolant overheating rule
  if (reading.coolantTemp > thresholds.coolantCriticalC) {
    rules.push({
      ruleKey: 'coolant_overheat',
      code: 'SIM-COOLANT-TEMP-HIGH',
      title: 'Critical Overheating Alert',
      sensor: 'coolantTemp',
      severity: 'critical',
      message: `Simulated coolant temperature (${displayTemp(reading.coolantTemp)}) exceeded the critical limit of ${displayTemp(thresholds.coolantCriticalC)}.`,
      suggestedAction:
        'In a real vehicle, safely pull over, switch off the engine, and inspect coolant level and cooling fan operation once cooled.',
      triggerValue: displayTemp(reading.coolantTemp),
    });
  } else if (reading.coolantTemp > thresholds.coolantWarningC) {
    rules.push({
      ruleKey: 'coolant_elevated',
      code: 'SIM-COOLANT-TEMP-HIGH',
      title: 'Elevated Coolant Temperature',
      sensor: 'coolantTemp',
      severity: 'warning',
      message: `Simulated coolant temperature (${displayTemp(reading.coolantTemp)}) is trending above normal operating range (${displayTemp(thresholds.coolantWarningC)}).`,
      suggestedAction:
        'Reduce sustained engine load, verify radiator airflow, and check thermostat cycling behavior.',
      triggerValue: displayTemp(reading.coolantTemp),
    });
  }

  // 2. Battery voltage low rule
  if (reading.batteryVoltage < thresholds.batteryLowCriticalV) {
    rules.push({
      ruleKey: 'battery_critical',
      code: 'SIM-SYSTEM-VOLTAGE-LOW',
      title: 'Critical Low System Voltage',
      sensor: 'batteryVoltage',
      severity: 'critical',
      message: `Simulated bus voltage dropped to ${reading.batteryVoltage.toFixed(2)} V, below critical floor (${thresholds.batteryLowCriticalV.toFixed(1)} V).`,
      suggestedAction:
        'Check alternator charging output immediately, turn off auxiliary electrical loads, and load-test the 12V battery.',
      triggerValue: `${reading.batteryVoltage.toFixed(2)} V`,
    });
  } else if (reading.batteryVoltage < thresholds.batteryLowWarningV) {
    rules.push({
      ruleKey: 'battery_low',
      code: 'SIM-SYSTEM-VOLTAGE-LOW',
      title: 'Low Battery Warning',
      sensor: 'batteryVoltage',
      severity: 'warning',
      message: `Simulated battery voltage (${reading.batteryVoltage.toFixed(2)} V) fell below ${thresholds.batteryLowWarningV.toFixed(1)} V.`,
      suggestedAction:
        'Inspect battery terminal cleanliness, test resting state-of-charge, and check serpentine belt tension.',
      triggerValue: `${reading.batteryVoltage.toFixed(2)} V`,
    });
  }

  // 3. Engine load warning
  if (reading.engineLoad > thresholds.engineLoadWarningPct) {
    rules.push({
      ruleKey: 'engine_load_high',
      code: 'SIM-ENGINE-LOAD-HIGH',
      title: 'High Engine Load Warning',
      sensor: 'engineLoad',
      severity: reading.engineLoad > 96 ? 'critical' : 'warning',
      message: `Simulated engine load reached ${Math.round(reading.engineLoad)}%, surpassing the ${thresholds.engineLoadWarningPct}% warning threshold.`,
      suggestedAction:
        'Downshift or ease throttle demand. Persistent high load can elevate exhaust and catalyst temperatures.',
      triggerValue: `${Math.round(reading.engineLoad)}%`,
    });
  }

  // 4. Abnormal RPM warning
  if (reading.rpm > thresholds.rpmHighCritical) {
    rules.push({
      ruleKey: 'rpm_overspeed',
      code: 'SIM-ENGINE-RPM-OUT-OF-RANGE',
      title: 'Engine Over-Speed / Abnormal RPM',
      sensor: 'rpm',
      severity: 'critical',
      message: `Simulated crankshaft speed peaked at ${Math.round(reading.rpm).toLocaleString()} RPM, exceeding the ${thresholds.rpmHighCritical.toLocaleString()} RPM critical ceiling.`,
      suggestedAction:
        'Reduce throttle immediately and inspect ignition timing, spark plugs, and transmission shift behavior.',
      triggerValue: `${Math.round(reading.rpm).toLocaleString()} RPM`,
    });
  } else if (reading.rpm > thresholds.rpmHighWarning) {
    rules.push({
      ruleKey: 'rpm_high',
      code: 'SIM-ENGINE-RPM-OUT-OF-RANGE',
      title: 'Engine Performance Warning (High RPM)',
      sensor: 'rpm',
      severity: 'warning',
      message: `Simulated RPM (${Math.round(reading.rpm).toLocaleString()}) is above the nominal ${thresholds.rpmHighWarning.toLocaleString()} RPM ceiling.`,
      suggestedAction: 'Monitor shift points and throttle response for irregular acceleration patterns.',
      triggerValue: `${Math.round(reading.rpm).toLocaleString()} RPM`,
    });
  } else if (reading.rpm < thresholds.rpmLowWarning) {
    rules.push({
      ruleKey: 'rpm_low',
      code: 'SIM-ENGINE-RPM-OUT-OF-RANGE',
      title: 'Engine Performance Warning (Low Idle RPM)',
      sensor: 'rpm',
      severity: reading.rpm < 420 ? 'critical' : 'warning',
      message: `Simulated idle speed dropped to ${Math.round(reading.rpm).toLocaleString()} RPM, below the ${thresholds.rpmLowWarning.toLocaleString()} RPM stability floor.`,
      suggestedAction:
        'Check for misfires, dirty throttle body, idle air control drift, or vacuum leaks in the intake manifold.',
      triggerValue: `${Math.round(reading.rpm).toLocaleString()} RPM`,
    });
  }

  // 5. Intake air temperature warning
  if (reading.intakeAirTemp > thresholds.intakeAirWarningC) {
    rules.push({
      ruleKey: 'intake_air_high',
      code: 'SIM-INTAKE-AIR-TEMP-HIGH',
      title: 'High Intake Air Temperature',
      sensor: 'intakeAirTemp',
      severity: reading.intakeAirTemp > thresholds.intakeAirWarningC + 8 ? 'critical' : 'warning',
      message: `Simulated intake charge temperature (${displayTemp(reading.intakeAirTemp)}) exceeded ${displayTemp(thresholds.intakeAirWarningC)}.`,
      suggestedAction:
        'Inspect engine air filter restriction and check heat-soak conditions around the intake ducting.',
      triggerValue: displayTemp(reading.intakeAirTemp),
    });
  }

  return rules;
}

export function reconcileAlerts(
  currentAlerts: DiagnosticAlert[],
  detected: DetectedRule[],
  timestamp: number
): DiagnosticAlert[] {
  const detectedByKey = new Map(detected.map((d) => [d.ruleKey, d]));
  const updated: DiagnosticAlert[] = [];
  const activeRuleKeys = new Set<string>();

  for (const alert of currentAlerts) {
    if (alert.status === 'active') {
      const stillActive = detectedByKey.get(alert.ruleKey);
      if (stillActive) {
        activeRuleKeys.add(alert.ruleKey);
        updated.push({
          ...alert,
          severity: stillActive.severity,
          message: stillActive.message,
          triggerValue: stillActive.triggerValue,
        });
      } else {
        updated.push({
          ...alert,
          status: 'historical',
          resolvedAt: timestamp,
        });
      }
    } else {
      updated.push(alert);
    }
  }

  for (const rule of detected) {
    if (!activeRuleKeys.has(rule.ruleKey)) {
      updated.unshift({
        id: `${rule.ruleKey}-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
        ruleKey: rule.ruleKey,
        code: rule.code,
        title: rule.title,
        sensor: rule.sensor,
        severity: rule.severity,
        message: rule.message,
        suggestedAction: rule.suggestedAction,
        triggerValue: rule.triggerValue,
        detectedAt: timestamp,
        status: 'active',
        acknowledged: false,
        isSimulated: true,
      });
    }
  }

  // Keep history bounded so localStorage stays lean
  const active = updated.filter((a) => a.status === 'active');
  const historical = updated.filter((a) => a.status === 'historical').slice(0, 40);
  return [...active, ...historical];
}

export function calculateHealthScore(
  reading: SensorReading,
  thresholds: ThresholdSettings,
  activeAlerts: DiagnosticAlert[],
  maintenanceItems: MaintenanceItem[]
): HealthScoreBreakdown {
  const sensors: SensorKey[] = [
    'rpm',
    'coolantTemp',
    'batteryVoltage',
    'engineLoad',
    'speed',
    'intakeAirTemp',
  ];

  let sensorDeductions = 0;
  let criticalCount = 0;
  let warningCount = 0;

  for (const key of sensors) {
    const status = getSensorStatus(key, reading, thresholds);
    if (status === 'critical') {
      sensorDeductions += 16;
      criticalCount += 1;
    } else if (status === 'warning') {
      sensorDeductions += 7;
      warningCount += 1;
    }
  }

  let alertDeductions = 0;
  for (const alert of activeAlerts) {
    alertDeductions += alert.severity === 'critical' ? 6 : 3;
  }
  alertDeductions = Math.min(20, alertDeductions);

  let maintenanceDeductions = 0;
  for (const item of maintenanceItems) {
    if (item.status === 'overdue') maintenanceDeductions += 5;
    else if (item.status === 'due_soon') maintenanceDeductions += 2;
  }
  maintenanceDeductions = Math.min(15, maintenanceDeductions);

  const score = Math.max(
    0,
    Math.min(100, Math.round(100 - sensorDeductions - alertDeductions - maintenanceDeductions))
  );

  let label: HealthScoreBreakdown['label'] = 'Optimal';
  if (score < 50 || criticalCount > 0) label = 'Critical';
  else if (score < 72) label = 'Attention Needed';
  else if (score < 88) label = 'Fair';

  return {
    score,
    label,
    sensorDeductions,
    alertDeductions,
    maintenanceDeductions,
    criticalCount,
    warningCount,
  };
}
