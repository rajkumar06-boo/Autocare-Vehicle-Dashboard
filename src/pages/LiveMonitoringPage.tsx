import {
  Activity,
  BatteryWarning,
  Flame,
  Gauge,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { SeverityStatus } from '../components/StatusText';
import {
  DrivingProfile,
  FaultInjection,
  SensorKey,
  SensorReading,
  SeverityLevel,
  VehicleSettings,
} from '../types/autocare';
import { formatSpeed, formatTemp, SENSOR_META, SENSOR_ORDER, speedUnit, tempUnit } from '../utils/formatters';

interface LiveMonitoringPageProps {
  settings: VehicleSettings;
  currentReading: SensorReading;
  history: SensorReading[];
  sensorStatuses: Record<SensorKey, SeverityLevel>;
  faultInjection: FaultInjection;
  isSimulating: boolean;
  onSetDrivingProfile: (profile: DrivingProfile) => void;
  onTriggerFault: (mode: FaultInjection) => void;
  onToggleSimulation: () => void;
}

const PROFILES: Array<{ id: DrivingProfile; label: string; desc: string }> = [
  { id: 'idle', label: 'Idle', desc: 'Stationary, warm idle' },
  { id: 'city', label: 'City', desc: 'Variable urban load' },
  { id: 'highway', label: 'Highway', desc: 'Steady cruising speed' },
  { id: 'stress', label: 'High Stress', desc: 'Elevated RPM & heat' },
];

const INJECTIONS: Array<{
  id: FaultInjection;
  label: string;
  desc: string;
  icon: typeof Flame;
}> = [
  { id: 'none', label: 'Reset Normal', desc: 'Clear injected fault', icon: RotateCcw },
  { id: 'overheat', label: 'Overheat (>110°C)', desc: 'Triggers P0115 alert', icon: Flame },
  { id: 'low_battery', label: 'Low Battery (<11.8V)', desc: 'Triggers P0562 alert', icon: BatteryWarning },
  { id: 'high_load', label: 'High Load (>90%)', desc: 'Triggers P0420 alert', icon: TrendingUp },
  { id: 'rpm_anomaly', label: 'RPM Anomaly', desc: 'Triggers P0300 alert', icon: Gauge },
];

export function LiveMonitoringPage({
  settings,
  currentReading,
  history,
  sensorStatuses,
  faultInjection,
  isSimulating,
  onSetDrivingProfile,
  onTriggerFault,
  onToggleSimulation,
}: LiveMonitoringPageProps) {
  const recentRows = [...history].reverse().slice(0, 12);

  const computeStats = (key: SensorKey) => {
    const meta = SENSOR_META[key];
    const values = history.map((r) => meta.getValue(r, settings.unitSystem));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((acc, v) => acc + v, 0) / Math.max(1, values.length);
    const decimals = key === 'batteryVoltage' ? 2 : key === 'coolantTemp' || key === 'intakeAirTemp' ? 1 : 0;
    return {
      min: min.toFixed(decimals),
      avg: avg.toFixed(decimals),
      max: max.toFixed(decimals),
      series: values.slice(-20).map((value, idx) => ({ idx, value })),
    };
  };

  return (
    <div className="space-y-8">
      {/* Control Toolbar: Driving Profile & Fault Simulation */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-5 rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Driving Profile
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Adjust target load and speed curves for simulated ECU readings
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleSimulation}
              className="text-xs font-medium text-[#8FA5FF] hover:text-white transition-colors whitespace-nowrap"
            >
              {isSimulating ? 'Pause stream' : 'Resume stream'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {PROFILES.map((p) => {
              const active = settings.drivingProfile === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSetDrivingProfile(p.id)}
                  className={`rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] ${
                    active
                      ? 'border-[#5B7BFF]/45 bg-[#000D57] text-white'
                      : 'border-white/[0.08] bg-[#1E1E1E] text-neutral-300 hover:bg-[#252525]'
                  }`}
                >
                  <div className="text-sm font-medium">{p.label}</div>
                  <div
                    className={`mt-0.5 text-xs ${
                      active ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {p.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-7 rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-white">
              Test Fault Detection Rules
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              Inject simulated abnormal conditions to verify real-time alerts and health scoring
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {INJECTIONS.map((inj) => {
              const Icon = inj.icon;
              const active = faultInjection === inj.id;
              const isReset = inj.id === 'none';

              return (
                <button
                  key={inj.id}
                  type="button"
                  onClick={() => onTriggerFault(inj.id)}
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] ${
                    active && !isReset
                      ? 'border-red-500/50 bg-red-950/30 text-white'
                      : active && isReset
                        ? 'border-emerald-500/35 bg-emerald-950/20 text-white'
                        : 'border-white/[0.08] bg-[#1E1E1E] text-neutral-300 hover:bg-[#252525]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      active && !isReset
                        ? 'text-red-400'
                        : active && isReset
                          ? 'text-emerald-400'
                          : 'text-neutral-400'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium leading-tight">{inj.label}</div>
                    <div className="mt-1 text-[11px] text-neutral-500">{inj.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Detailed Live Sensor Panels with Sparklines */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            Expanded Sensor Channels
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
            <Activity className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            {history.length} samples buffered
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SENSOR_ORDER.map((key) => {
            const meta = SENSOR_META[key];
            const status = sensorStatuses[key];
            const stats = computeStats(key);
            const strokeColor =
              status === 'critical'
                ? '#EF4444'
                : status === 'warning'
                  ? '#F59E0B'
                  : '#5B7BFF';

            return (
              <div
                key={key}
                className={`rounded-2xl border bg-[#171717] p-5 ${
                  status === 'critical'
                    ? 'border-red-500/40'
                    : status === 'warning'
                      ? 'border-amber-500/35'
                      : 'border-white/[0.08]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium text-neutral-100">{meta.label}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-neutral-500">
                      OBD-II PID {meta.pid}
                    </div>
                  </div>
                  <SeverityStatus status={status} />
                </div>

                <div className="mt-4 flex items-end justify-between gap-4">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-3xl font-semibold text-white tabular-nums leading-none">
                      {meta.getFormatted(currentReading, settings.unitSystem)}
                    </span>
                    <span className="font-mono text-xs text-neutral-400">
                      {meta.getUnit(settings.unitSystem)}
                    </span>
                  </div>

                  <div className="h-11 w-28 shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={stats.series}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={strokeColor}
                          strokeWidth={2}
                          dot={false}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-xs">
                  <div>
                    <span className="text-neutral-500 block">Min</span>
                    <span className="font-mono text-neutral-200 tabular-nums">{stats.min}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Avg</span>
                    <span className="font-mono text-neutral-200 tabular-nums">{stats.avg}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Max</span>
                    <span className="font-mono text-neutral-200 tabular-nums">{stats.max}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Streaming Telemetry Table */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-b border-white/[0.06]">
          <h2 className="font-display text-base font-semibold text-white">
            Recent Telemetry Frames
          </h2>
          <span className="text-xs text-neutral-400">
            Showing latest {recentRows.length} simulated frames
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-neutral-400 font-medium">
                <th className="px-6 py-3 whitespace-nowrap">Timestamp</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">RPM</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  Coolant ({tempUnit(settings.unitSystem)})
                </th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Battery (V)</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">Load (%)</th>
                <th className="px-4 py-3 text-right whitespace-nowrap">
                  Speed ({speedUnit(settings.unitSystem)})
                </th>
                <th className="px-6 py-3 text-right whitespace-nowrap">
                  Intake ({tempUnit(settings.unitSystem)})
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] font-mono tabular-nums">
              {recentRows.map((row, idx) => (
                <tr
                  key={`${row.timestamp}-${idx}`}
                  className={idx === 0 ? 'bg-white/[0.025] text-white' : 'text-neutral-300'}
                >
                  <td className="px-6 py-2.5 whitespace-nowrap text-neutral-400">
                    {row.timeLabel}
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    {Math.round(row.rpm).toLocaleString()}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right whitespace-nowrap ${
                      row.coolantTemp > settings.thresholds.coolantCriticalC
                        ? 'text-red-400 font-semibold'
                        : row.coolantTemp > settings.thresholds.coolantWarningC
                          ? 'text-amber-400'
                          : ''
                    }`}
                  >
                    {formatTemp(row.coolantTemp, settings.unitSystem)}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right whitespace-nowrap ${
                      row.batteryVoltage < settings.thresholds.batteryLowCriticalV
                        ? 'text-red-400 font-semibold'
                        : row.batteryVoltage < settings.thresholds.batteryLowWarningV
                          ? 'text-amber-400'
                          : ''
                    }`}
                  >
                    {row.batteryVoltage.toFixed(2)}
                  </td>
                  <td
                    className={`px-4 py-2.5 text-right whitespace-nowrap ${
                      row.engineLoad > settings.thresholds.engineLoadWarningPct
                        ? 'text-amber-400 font-semibold'
                        : ''
                    }`}
                  >
                    {Math.round(row.engineLoad)}
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    {formatSpeed(row.speed, settings.unitSystem)}
                  </td>
                  <td className="px-6 py-2.5 text-right whitespace-nowrap">
                    {formatTemp(row.intakeAirTemp, settings.unitSystem)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
