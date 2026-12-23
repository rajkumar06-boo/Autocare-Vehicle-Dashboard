import { useState } from 'react';
import { Check, Download, RotateCcw } from 'lucide-react';
import {
  MaintenanceItem,
  ServiceLogEntry,
  ThresholdSettings,
  UnitSystem,
  VehicleSettings,
} from '../types/autocare';

interface SettingsPageProps {
  settings: VehicleSettings;
  maintenanceItems: MaintenanceItem[];
  serviceLogs: ServiceLogEntry[];
  onUpdateSettings: (partial: Partial<VehicleSettings>) => void;
  onUpdateThresholds: (partial: Partial<ThresholdSettings>) => void;
  onResetAllSettings: () => void;
  onClearAlertHistory: () => void;
}

export function SettingsPage({
  settings,
  maintenanceItems,
  serviceLogs,
  onUpdateSettings,
  onUpdateThresholds,
  onResetAllSettings,
  onClearAlertHistory,
}: SettingsPageProps) {
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      maintenanceItems,
      serviceLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'autocare-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    flashNotice('Backup JSON downloaded');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">Settings</h2>
          <p className="mt-1 text-xs text-neutral-400">
            All preferences and alert thresholds are automatically saved in localStorage
          </p>
        </div>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Vehicle Profile */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
        <h3 className="font-display text-base font-semibold text-white mb-4">
          Vehicle Profile
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="veh-name" className="block text-xs text-neutral-400 mb-1.5">
              Vehicle Name
            </label>
            <input
              id="veh-name"
              type="text"
              value={settings.vehicleName}
              onChange={(e) => onUpdateSettings({ vehicleName: e.target.value })}
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="veh-model" className="block text-xs text-neutral-400 mb-1.5">
              Vehicle Model
            </label>
            <input
              id="veh-model"
              type="text"
              value={settings.vehicleModel}
              onChange={(e) => onUpdateSettings({ vehicleModel: e.target.value })}
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="veh-odo" className="block text-xs text-neutral-400 mb-1.5">
              Simulated Odometer (km)
            </label>
            <input
              id="veh-odo"
              type="number"
              min={0}
              step={100}
              value={settings.odometerKm}
              onChange={(e) =>
                onUpdateSettings({ odometerKm: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Simulation & Display Preferences */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
        <h3 className="font-display text-base font-semibold text-white mb-4">
          Simulation & Units
        </h3>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <div className="text-xs text-neutral-400 mb-2">Measurement System</div>
            <div className="inline-flex w-full rounded-lg border border-white/[0.08] bg-[#0D0D0D] p-1">
              {(
                [
                  { id: 'metric', label: 'Metric (°C, km/h)' },
                  { id: 'imperial', label: 'Imperial (°F, mph)' },
                ] as Array<{ id: UnitSystem; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ unitSystem: opt.id });
                    flashNotice('Unit preference saved');
                  }}
                  className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                    settings.unitSystem === opt.id
                      ? 'bg-[#000D57] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-400 mb-2">Sensor Update Interval</div>
            <div className="inline-flex w-full rounded-lg border border-white/[0.08] bg-[#0D0D0D] p-1">
              {[1000, 2000, 5000].map((ms) => (
                <button
                  key={ms}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ refreshIntervalMs: ms });
                    flashNotice(`Interval set to ${ms / 1000}s`);
                  }}
                  className={`flex-1 rounded-md px-3 py-2 font-mono text-xs font-medium transition-colors ${
                    settings.refreshIntervalMs === ms
                      ? 'bg-[#000D57] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {ms / 1000}s
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Fault Detection Thresholds */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
        <h3 className="font-display text-base font-semibold text-white">
          Fault Detection Thresholds
        </h3>
        <p className="mt-1 text-xs text-neutral-400 mb-5">
          Customize rule-based trigger thresholds used by the intelligent alert engine
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="t-cool-warn" className="block text-xs text-neutral-400 mb-1.5">
              Coolant Warning (°C)
            </label>
            <input
              id="t-cool-warn"
              type="number"
              min={85}
              max={120}
              value={settings.thresholds.coolantWarningC}
              onChange={(e) =>
                onUpdateThresholds({ coolantWarningC: Number(e.target.value) || 102 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="t-cool-crit" className="block text-xs text-neutral-400 mb-1.5">
              Coolant Critical (°C)
            </label>
            <input
              id="t-cool-crit"
              type="number"
              min={95}
              max={130}
              value={settings.thresholds.coolantCriticalC}
              onChange={(e) =>
                onUpdateThresholds({ coolantCriticalC: Number(e.target.value) || 110 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="t-batt-warn" className="block text-xs text-neutral-400 mb-1.5">
              Low Battery Warning (V)
            </label>
            <input
              id="t-batt-warn"
              type="number"
              step={0.1}
              min={10.5}
              max={13.0}
              value={settings.thresholds.batteryLowWarningV}
              onChange={(e) =>
                onUpdateThresholds({ batteryLowWarningV: Number(e.target.value) || 11.8 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="t-load-warn" className="block text-xs text-neutral-400 mb-1.5">
              Engine Load Warning (%)
            </label>
            <input
              id="t-load-warn"
              type="number"
              min={50}
              max={100}
              value={settings.thresholds.engineLoadWarningPct}
              onChange={(e) =>
                onUpdateThresholds({ engineLoadWarningPct: Number(e.target.value) || 90 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="t-rpm-high" className="block text-xs text-neutral-400 mb-1.5">
              High RPM Warning
            </label>
            <input
              id="t-rpm-high"
              type="number"
              step={100}
              min={3000}
              max={6500}
              value={settings.thresholds.rpmHighWarning}
              onChange={(e) =>
                onUpdateThresholds({ rpmHighWarning: Number(e.target.value) || 4800 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="t-rpm-low" className="block text-xs text-neutral-400 mb-1.5">
              Low RPM Warning
            </label>
            <input
              id="t-rpm-low"
              type="number"
              step={50}
              min={300}
              max={900}
              value={settings.thresholds.rpmLowWarning}
              onChange={(e) =>
                onUpdateThresholds({ rpmLowWarning: Number(e.target.value) || 550 })
              }
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
        <h3 className="font-display text-base font-semibold text-white">
          Local Data Management
        </h3>
        <p className="mt-1 text-xs text-neutral-400 mb-5">
          Export your settings and maintenance logs or restore factory simulation defaults
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2 text-xs font-medium text-white hover:bg-[#0B1B75] transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export Backup JSON
          </button>

          <button
            type="button"
            onClick={() => {
              onClearAlertHistory();
              flashNotice('Alert history cleared');
            }}
            className="rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2 text-xs font-medium text-neutral-200 hover:bg-[#262626] transition-colors"
          >
            Clear Alert History
          </button>

          <button
            type="button"
            onClick={() => {
              onResetAllSettings();
              flashNotice('Settings reset to defaults');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2 text-xs font-medium text-neutral-200 hover:bg-[#262626] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
        </div>
      </section>
    </div>
  );
}
