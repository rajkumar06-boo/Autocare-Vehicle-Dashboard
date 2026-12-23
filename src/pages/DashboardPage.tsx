import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { RadialHealthGauge } from '../components/RadialHealthGauge';
import { SensorCard } from '../components/SensorCard';
import { MaintenanceStatusText } from '../components/StatusText';
import {
  DiagnosticAlert,
  HealthScoreBreakdown,
  MaintenanceItem,
  NavSection,
  SensorKey,
  SensorReading,
  SeverityLevel,
  VehicleSettings,
} from '../types/autocare';
import { cToF, formatDistance, SENSOR_ORDER, tempUnit } from '../utils/formatters';

interface DashboardPageProps {
  settings: VehicleSettings;
  currentReading: SensorReading;
  history: SensorReading[];
  sensorStatuses: Record<SensorKey, SeverityLevel>;
  healthScore: HealthScoreBreakdown;
  activeAlerts: DiagnosticAlert[];
  maintenanceItems: MaintenanceItem[];
  isSimulating: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenNotifications: () => void;
}

const HERO_VEHICLE_SRC = '/src/assets/images/demo_vehicle_profile_1798040862324.jpg';

export function DashboardPage({
  settings,
  currentReading,
  history,
  sensorStatuses,
  healthScore,
  activeAlerts,
  maintenanceItems,
  isSimulating,
  onNavigate,
  onOpenNotifications,
}: DashboardPageProps) {
  const chartData = history.slice(-18).map((r) => ({
    time: r.timeLabel,
    rpm: r.rpm,
    coolant:
      settings.unitSystem === 'imperial'
        ? Number(cToF(r.coolantTemp).toFixed(1))
        : r.coolantTemp,
  }));

  const priorityMaintenance = maintenanceItems
    .filter((m) => m.status !== 'good')
    .concat(maintenanceItems.filter((m) => m.status === 'good'))
    .slice(0, 3);

  const criticalCount = activeAlerts.filter((a) => a.severity === 'critical').length;

  return (
    <div className="space-y-8">
      {/* Vehicle Overview Hero */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#171717]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Vehicle Profile & Metadata */}
          <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-8">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>{isSimulating ? 'Simulation Active' : 'Simulation Paused'}</span>
                <span aria-hidden="true">·</span>
                <span>OBD-II Educational Prototype</span>
              </div>

              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white">
                {settings.vehicleName}
              </h2>
              <p className="mt-1 text-sm text-neutral-400">
                {settings.vehicleModel} · {formatDistance(settings.odometerKm, settings.unitSystem)}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.06] pt-5">
                <div>
                  <div className="text-xs text-neutral-500">Connection Status</div>
                  <div className="mt-1 text-sm font-medium text-neutral-100">
                    {isSimulating ? 'Simulation Active' : 'Paused'}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500">Driving Profile</div>
                  <div className="mt-1 text-sm font-medium text-neutral-100 capitalize">
                    {settings.drivingProfile}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500">Active Faults</div>
                  <div
                    className={`mt-1 font-mono text-sm font-medium tabular-nums ${
                      criticalCount > 0
                        ? 'text-red-400'
                        : activeAlerts.length > 0
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {activeAlerts.length === 0 ? '0 detected' : `${activeAlerts.length} active`}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-neutral-500">Sample Interval</div>
                  <div className="mt-1 font-mono text-sm font-medium text-neutral-100 tabular-nums">
                    {(settings.refreshIntervalMs / 1000).toFixed(1)}s
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('live')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0B1B75] transition-colors whitespace-nowrap"
              >
                Open Live Telemetry
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('diagnostics')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2.5 text-sm font-medium text-neutral-200 hover:bg-[#262626] transition-colors whitespace-nowrap"
              >
                Run Diagnostics
              </button>
            </div>
          </div>

          {/* Generated Vehicle Render */}
          <div className="relative lg:col-span-4 min-h-[200px] lg:min-h-0 bg-[#0D0D0D] overflow-hidden flex items-center justify-center">
            <img
              src={HERO_VEHICLE_SRC}
              alt="Demo passenger sedan side profile studio render"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#171717] via-transparent to-[#171717]/80 hidden lg:block" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171717] via-transparent to-transparent lg:hidden" />
            <div className="sr-only">
              <Car />
            </div>
          </div>

          {/* Dynamic Vehicle Health Score */}
          <div className="lg:col-span-3 flex flex-col items-center justify-center border-t lg:border-t-0 lg:border-l border-white/[0.06] p-6 sm:p-8 text-center">
            <div className="text-xs font-medium text-neutral-400 mb-3">
              Vehicle Health Score
            </div>
            <RadialHealthGauge health={healthScore} size={150} />
            <div className="mt-4 w-full space-y-1.5 border-t border-white/[0.06] pt-3.5 text-xs">
              <div className="flex items-center justify-between text-neutral-400">
                <span>Sensor status</span>
                <span className="font-mono tabular-nums text-neutral-200">
                  {healthScore.sensorDeductions === 0
                    ? '0'
                    : `−${healthScore.sensorDeductions}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-400">
                <span>Active alerts</span>
                <span className="font-mono tabular-nums text-neutral-200">
                  {healthScore.alertDeductions === 0 ? '0' : `−${healthScore.alertDeductions}`}
                </span>
              </div>
              <div className="flex items-center justify-between text-neutral-400">
                <span>Service intervals</span>
                <span className="font-mono tabular-nums text-neutral-200">
                  {healthScore.maintenanceDeductions === 0
                    ? '0'
                    : `−${healthScore.maintenanceDeductions}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Sensor Monitoring (6 Required Metrics) */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Live Sensor Readings
            </h2>
            <p className="mt-0.5 text-xs text-neutral-400">
              Simulated OBD-II telemetry updating every{' '}
              {(settings.refreshIntervalMs / 1000).toFixed(1)} seconds
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('live')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8FA5FF] hover:text-white transition-colors"
          >
            Inspect live stream
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SENSOR_ORDER.map((key) => (
            <SensorCard
              key={key}
              sensorKey={key}
              reading={currentReading}
              status={sensorStatuses[key]}
              unitSystem={settings.unitSystem}
              thresholds={settings.thresholds}
              onSelect={() => onNavigate('analytics')}
            />
          ))}
        </div>
      </section>

      {/* Lower Split: Compact RPM & Thermal Trend + Alerts & Maintenance Summary */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Compact live telemetry chart */}
        <div className="xl:col-span-7 flex flex-col rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Recent RPM & Coolant Trend
              </h2>
              <p className="mt-0.5 text-xs text-neutral-400">
                Rolling last {chartData.length} simulated readings
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#8FA5FF] hover:text-white transition-colors whitespace-nowrap"
            >
              Full analytics
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashRpmFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B7BFF" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#5B7BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="time"
                  stroke="#525252"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                />
                <YAxis
                  yAxisId="rpm"
                  stroke="#525252"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  yAxisId="temp"
                  orientation="right"
                  hide
                  domain={settings.unitSystem === 'imperial' ? [150, 260] : [65, 130]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#121212',
                    borderColor: 'rgba(255,255,255,0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F5F5F5',
                  }}
                  labelStyle={{ color: '#A3A3A3', marginBottom: '4px', fontFamily: 'JetBrains Mono' }}
                />
                <Area
                  yAxisId="rpm"
                  type="monotone"
                  dataKey="rpm"
                  name="Engine RPM"
                  stroke="#5B7BFF"
                  strokeWidth={2}
                  fill="url(#dashRpmFill)"
                  isAnimationActive={false}
                />
                <Area
                  yAxisId="temp"
                  type="monotone"
                  dataKey="coolant"
                  name={`Coolant (${tempUnit(settings.unitSystem)})`}
                  stroke="#E5A00D"
                  strokeWidth={1.75}
                  fill="none"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex items-center gap-5 text-xs text-neutral-400">
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 bg-[#5B7BFF] inline-block" aria-hidden="true" />
              Engine RPM
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-0.5 w-4 bg-[#E5A00D] inline-block" aria-hidden="true" />
              Coolant Temp ({tempUnit(settings.unitSystem)})
            </span>
          </div>
        </div>

        {/* Right column: Active Alerts & Maintenance */}
        <div className="xl:col-span-5 flex flex-col gap-6">
          {/* Active fault panel */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-base font-semibold text-white">
                Fault Detection Status
              </h2>
              <button
                type="button"
                onClick={onOpenNotifications}
                className="text-xs font-medium text-[#8FA5FF] hover:text-white transition-colors"
              >
                View panel
              </button>
            </div>

            {activeAlerts.length === 0 ? (
              <div className="flex items-start gap-3 py-2">
                <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-neutral-100">
                    All simulated parameters nominal
                  </p>
                  <p className="mt-1 text-xs text-neutral-400 leading-relaxed">
                    No active threshold breaches detected. Use Live Monitoring to test simulated fault scenarios such as overheating or low voltage.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.06]">
                {activeAlerts.slice(0, 3).map((alert) => {
                  const isCrit = alert.severity === 'critical';
                  return (
                    <li key={alert.id} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-start gap-2.5">
                        {isCrit ? (
                          <AlertOctagon className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-white truncate">
                              {alert.title}
                            </span>
                            <span className="font-mono text-xs text-neutral-400 shrink-0">
                              {alert.code}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-400 line-clamp-2">
                            {alert.message}
                          </p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Upcoming maintenance */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-display text-base font-semibold text-white">
                Maintenance Preview
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('maintenance')}
                className="text-xs font-medium text-[#8FA5FF] hover:text-white transition-colors"
              >
                Full schedule
              </button>
            </div>

            <ul className="divide-y divide-white/[0.06]">
              {priorityMaintenance.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-neutral-100 truncate">
                      {item.name}
                    </div>
                    <div className="mt-0.5 text-xs text-neutral-500">
                      {item.intervalLabel} · Due {formatDistance(item.nextDueKm, settings.unitSystem)}
                    </div>
                  </div>
                  <MaintenanceStatusText status={item.status} />
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center gap-1.5 text-[11px] text-neutral-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-neutral-500 shrink-0" aria-hidden="true" />
              <span>Illustrative maintenance estimates persisted locally.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
