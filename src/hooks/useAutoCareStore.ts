import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_MAINTENANCE_ITEMS,
  DEFAULT_SERVICE_LOGS,
  DEFAULT_SETTINGS,
} from '../data/maintenanceDefaults';
import {
  calculateHealthScore,
  evaluateFaultRules,
  getSensorStatus,
  reconcileAlerts,
} from '../services/faultDetector';
import { generateNextReading, seedInitialHistory } from '../services/sensorSimulator';
import {
  DiagnosticAlert,
  DrivingProfile,
  FaultInjection,
  MaintenanceItem,
  MaintenanceStatus,
  SensorKey,
  SensorReading,
  ServiceLogEntry,
  SeverityLevel,
  ThresholdSettings,
  VehicleSettings,
} from '../types/autocare';

const STORAGE_KEYS = {
  settings: 'autocare_settings_v1',
  maintenance: 'autocare_maintenance_v1',
  serviceLogs: 'autocare_service_logs_v1',
  alertHistory: 'autocare_alert_history_v1',
};

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

function deriveMaintenanceStatus(item: MaintenanceItem, odometerKm: number): MaintenanceStatus {
  const remaining = item.nextDueKm - odometerKm;
  if (remaining <= 0) return 'overdue';
  if (remaining <= Math.max(1500, item.intervalKm * 0.15)) return 'due_soon';
  return 'good';
}

const INITIAL_HISTORICAL_ALERTS: DiagnosticAlert[] = [
  {
    id: 'seed-p0562',
    ruleKey: 'battery_low',
    code: 'P0562',
    title: 'Low Battery Warning',
    sensor: 'batteryVoltage',
    severity: 'warning',
    message: 'Simulated cold-start voltage briefly dipped to 11.65 V before alternator stabilization.',
    suggestedAction: 'Inspect battery terminals and plan a routine conductance test.',
    triggerValue: '11.65 V',
    detectedAt: Date.now() - 1000 * 60 * 48,
    resolvedAt: Date.now() - 1000 * 60 * 46,
    status: 'historical',
    acknowledged: true,
    isSimulated: true,
  },
  {
    id: 'seed-p0171',
    ruleKey: 'intake_air_high',
    code: 'P0171',
    title: 'High Intake Air Temperature',
    sensor: 'intakeAirTemp',
    severity: 'warning',
    message: 'Simulated stop-and-go heat soak raised intake air reading to 56.4 °C.',
    suggestedAction: 'Check air filter cleanliness during next scheduled inspection.',
    triggerValue: '56.4 °C',
    detectedAt: Date.now() - 1000 * 60 * 140,
    resolvedAt: Date.now() - 1000 * 60 * 135,
    status: 'historical',
    acknowledged: true,
    isSimulated: true,
  },
];

export function useAutoCareStore() {
  const [settings, setSettings] = useState<VehicleSettings>(() => {
    const saved = safeReadStorage<Partial<VehicleSettings>>(STORAGE_KEYS.settings, {});
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      thresholds: {
        ...DEFAULT_SETTINGS.thresholds,
        ...(saved.thresholds || {}),
      },
    };
  });

  const [maintenanceItems, setMaintenanceItems] = useState<MaintenanceItem[]>(() =>
    safeReadStorage<MaintenanceItem[]>(STORAGE_KEYS.maintenance, DEFAULT_MAINTENANCE_ITEMS)
  );

  const [serviceLogs, setServiceLogs] = useState<ServiceLogEntry[]>(() =>
    safeReadStorage<ServiceLogEntry[]>(STORAGE_KEYS.serviceLogs, DEFAULT_SERVICE_LOGS)
  );

  const [alerts, setAlerts] = useState<DiagnosticAlert[]>(() =>
    safeReadStorage<DiagnosticAlert[]>(STORAGE_KEYS.alertHistory, INITIAL_HISTORICAL_ALERTS)
  );

  const [history, setHistory] = useState<SensorReading[]>(() =>
    seedInitialHistory(24, settings.refreshIntervalMs, settings.drivingProfile)
  );

  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [faultInjection, setFaultInjection] = useState<FaultInjection>('none');
  const [lastUpdated, setLastUpdated] = useState<number>(Date.now());
  const [lastScanAt, setLastScanAt] = useState<number | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  const latestRef = useRef<SensorReading>(history[history.length - 1]);
  latestRef.current = history[history.length - 1];

  // Persist user preferences and records in localStorage
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.settings, settings);
  }, [settings]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.maintenance, maintenanceItems);
  }, [maintenanceItems]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.serviceLogs, serviceLogs);
  }, [serviceLogs]);

  useEffect(() => {
    // Persist historical alerts plus current active snapshot
    safeWriteStorage(STORAGE_KEYS.alertHistory, alerts.slice(0, 40));
  }, [alerts]);

  // Step the OBD-II simulation on configured interval (default 2s)
  const stepSimulation = useCallback(
    (overrideInjection?: FaultInjection) => {
      const activeInjection = overrideInjection ?? faultInjection;
      const now = Date.now();
      const next = generateNextReading(
        latestRef.current,
        settings.drivingProfile,
        activeInjection,
        now
      );

      setHistory((prev) => {
        const updated = [...prev, next];
        return updated.length > 60 ? updated.slice(updated.length - 60) : updated;
      });
      setLastUpdated(now);

      const detected = evaluateFaultRules(next, settings.thresholds, settings.unitSystem);
      setAlerts((prev) => reconcileAlerts(prev, detected, now));
    },
    [faultInjection, settings.drivingProfile, settings.thresholds, settings.unitSystem]
  );

  useEffect(() => {
    if (!isSimulating) return;
    const id = window.setInterval(() => {
      stepSimulation();
    }, settings.refreshIntervalMs);
    return () => window.clearInterval(id);
  }, [isSimulating, settings.refreshIntervalMs, stepSimulation]);

  // Re-evaluate maintenance statuses when odometer changes
  const computedMaintenance = useMemo(
    () =>
      maintenanceItems.map((item) => ({
        ...item,
        status: deriveMaintenanceStatus(item, settings.odometerKm),
      })),
    [maintenanceItems, settings.odometerKm]
  );

  const currentReading = history[history.length - 1];

  const sensorStatuses = useMemo<Record<SensorKey, SeverityLevel>>(
    () => ({
      rpm: getSensorStatus('rpm', currentReading, settings.thresholds),
      coolantTemp: getSensorStatus('coolantTemp', currentReading, settings.thresholds),
      batteryVoltage: getSensorStatus('batteryVoltage', currentReading, settings.thresholds),
      engineLoad: getSensorStatus('engineLoad', currentReading, settings.thresholds),
      speed: getSensorStatus('speed', currentReading, settings.thresholds),
      intakeAirTemp: getSensorStatus('intakeAirTemp', currentReading, settings.thresholds),
    }),
    [currentReading, settings.thresholds]
  );

  const activeAlerts = useMemo(
    () => alerts.filter((a) => a.status === 'active'),
    [alerts]
  );

  const historicalAlerts = useMemo(
    () => alerts.filter((a) => a.status === 'historical'),
    [alerts]
  );

  const unacknowledgedCount = useMemo(
    () => activeAlerts.filter((a) => !a.acknowledged).length,
    [activeAlerts]
  );

  const healthScore = useMemo(
    () =>
      calculateHealthScore(
        currentReading,
        settings.thresholds,
        activeAlerts,
        computedMaintenance
      ),
    [currentReading, settings.thresholds, activeAlerts, computedMaintenance]
  );

  // Actions
  const toggleSimulation = useCallback(() => {
    setIsSimulating((prev) => !prev);
  }, []);

  const triggerFaultInjection = useCallback(
    (mode: FaultInjection) => {
      setFaultInjection(mode);
      // Push two rapid ticks so the user sees immediate realistic sensor shift & alert trigger
      const now = Date.now();
      const first = generateNextReading(latestRef.current, settings.drivingProfile, mode, now - 400);
      const second = generateNextReading(first, settings.drivingProfile, mode, now);
      setHistory((prev) => {
        const next = [...prev, first, second];
        return next.length > 60 ? next.slice(next.length - 60) : next;
      });
      setLastUpdated(now);
      const detected = evaluateFaultRules(second, settings.thresholds, settings.unitSystem);
      setAlerts((prev) => reconcileAlerts(prev, detected, now));
    },
    [settings.drivingProfile, settings.thresholds, settings.unitSystem]
  );

  const setDrivingProfile = useCallback((drivingProfile: DrivingProfile) => {
    setSettings((prev) => ({ ...prev, drivingProfile }));
  }, []);

  const updateSettings = useCallback((partial: Partial<VehicleSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateThresholds = useCallback((partial: Partial<ThresholdSettings>) => {
    setSettings((prev) => ({
      ...prev,
      thresholds: { ...prev.thresholds, ...partial },
    }));
  }, []);

  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
  }, []);

  const acknowledgeAllAlerts = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, acknowledged: true })));
  }, []);

  const resolveAlert = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: 'historical', resolvedAt: Date.now(), acknowledged: true }
          : a
      )
    );
  }, []);

  const clearAlertHistory = useCallback(() => {
    setAlerts((prev) => prev.filter((a) => a.status === 'active'));
  }, []);

  const runDiagnosticScan = useCallback(() => {
    setIsScanning(true);
    window.setTimeout(() => {
      const now = Date.now();
      const detected = evaluateFaultRules(
        latestRef.current,
        settings.thresholds,
        settings.unitSystem
      );
      setAlerts((prev) => reconcileAlerts(prev, detected, now));
      setLastScanAt(now);
      setIsScanning(false);
    }, 950);
  }, [settings.thresholds, settings.unitSystem]);

  const markMaintenanceComplete = useCallback(
    (itemId: string, note: string, serviceOdometerKm?: number) => {
      const odo = serviceOdometerKm ?? settings.odometerKm;
      const dateStr = new Date().toISOString().slice(0, 10);

      setMaintenanceItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          return {
            ...item,
            lastServiceKm: odo,
            lastServiceDate: dateStr,
            nextDueKm: odo + item.intervalKm,
            status: 'good',
            notes: note.trim() || item.notes,
          };
        })
      );

      const target = maintenanceItems.find((m) => m.id === itemId);
      if (target) {
        const entry: ServiceLogEntry = {
          id: `log-${Date.now()}`,
          itemId: target.id,
          itemName: target.name,
          date: dateStr,
          odometerKm: odo,
          note: note.trim() || 'Marked completed in AutoCare maintenance planner.',
        };
        setServiceLogs((prev) => [entry, ...prev]);
      }
    },
    [maintenanceItems, settings.odometerKm]
  );

  const addCustomMaintenanceItem = useCallback(
    (payload: {
      name: string;
      category: string;
      intervalKm: number;
      recommendedAction: string;
      estimatedDuration: string;
    }) => {
      const newItem: MaintenanceItem = {
        id: `custom-${Date.now()}`,
        name: payload.name,
        category: payload.category,
        intervalLabel: `Every ${payload.intervalKm.toLocaleString()} km`,
        intervalKm: payload.intervalKm,
        lastServiceKm: settings.odometerKm,
        lastServiceDate: new Date().toISOString().slice(0, 10),
        nextDueKm: settings.odometerKm + payload.intervalKm,
        status: 'good',
        recommendedAction: payload.recommendedAction,
        notes: 'Custom maintenance item added by user (illustrative).',
        estimatedDuration: payload.estimatedDuration,
      };
      setMaintenanceItems((prev) => [...prev, newItem]);
    },
    [settings.odometerKm]
  );

  const deleteCustomMaintenanceItem = useCallback((id: string) => {
    setMaintenanceItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const resetAllSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setFaultInjection('none');
  }, []);

  const resetMaintenanceDefaults = useCallback(() => {
    setMaintenanceItems(DEFAULT_MAINTENANCE_ITEMS);
    setServiceLogs(DEFAULT_SERVICE_LOGS);
  }, []);

  return {
    settings,
    currentReading,
    history,
    sensorStatuses,
    alerts,
    activeAlerts,
    historicalAlerts,
    unacknowledgedCount,
    healthScore,
    maintenanceItems: computedMaintenance,
    serviceLogs,
    isSimulating,
    faultInjection,
    lastUpdated,
    lastScanAt,
    isScanning,
    toggleSimulation,
    triggerFaultInjection,
    setDrivingProfile,
    updateSettings,
    updateThresholds,
    acknowledgeAlert,
    acknowledgeAllAlerts,
    resolveAlert,
    clearAlertHistory,
    runDiagnosticScan,
    markMaintenanceComplete,
    addCustomMaintenanceItem,
    deleteCustomMaintenanceItem,
    resetAllSettings,
    resetMaintenanceDefaults,
  };
}
