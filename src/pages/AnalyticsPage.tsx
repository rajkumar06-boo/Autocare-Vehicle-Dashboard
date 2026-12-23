import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { SensorReading, VehicleSettings } from '../types/autocare';
import { cToF, tempUnit } from '../utils/formatters';

interface AnalyticsPageProps {
  settings: VehicleSettings;
  history: SensorReading[];
}

export function AnalyticsPage({ settings, history }: AnalyticsPageProps) {
  const [windowSize, setWindowSize] = useState<20 | 40 | 60>(40);

  const chartData = useMemo(() => {
    return history.slice(-windowSize).map((r) => ({
      time: r.timeLabel,
      rpm: Math.round(r.rpm),
      coolant:
        settings.unitSystem === 'imperial'
          ? Number(cToF(r.coolantTemp).toFixed(1))
          : r.coolantTemp,
      battery: Number(r.batteryVoltage.toFixed(2)),
      load: Math.round(r.engineLoad),
    }));
  }, [history, windowSize, settings.unitSystem]);

  const coolantThreshold =
    settings.unitSystem === 'imperial'
      ? Number(cToF(settings.thresholds.coolantCriticalC).toFixed(1))
      : settings.thresholds.coolantCriticalC;

  const handleExportCsv = () => {
    const header = 'timestamp,time,rpm,coolant_c,battery_v,engine_load_pct,speed_kmh,intake_air_c';
    const rows = history.map(
      (r) =>
        `${r.timestamp},${r.timeLabel},${r.rpm},${r.coolantTemp},${r.batteryVoltage},${r.engineLoad},${r.speed},${r.intakeAirTemp}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `autocare-telemetry-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const tooltipStyle = {
    backgroundColor: '#121212',
    borderColor: 'rgba(255,255,255,0.12)',
    borderRadius: '10px',
    fontSize: '12px',
    color: '#F5F5F5',
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#171717] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            Telemetry Analytics
          </h2>
          <p className="mt-1 text-xs text-neutral-400">
            Interactive charts updating live from simulated OBD-II readings ({history.length}{' '}
            samples in buffer)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-1 rounded-lg border border-white/[0.06] bg-[#0D0D0D] p-1">
            {([20, 40, 60] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setWindowSize(size)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap ${
                  windowSize === size
                    ? 'bg-[#000D57] text-white'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                Last {size}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#1E1E1E] px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-[#262626] transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export CSV
          </button>
        </div>
      </section>

      {/* 2x2 Chart Grid */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* 1. Engine RPM over time */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Engine RPM Over Time
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">
                Warning threshold: {settings.thresholds.rpmHighWarning.toLocaleString()} RPM
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-[#8FA5FF] tabular-nums">
              {chartData[chartData.length - 1]?.rpm.toLocaleString() ?? '0'} RPM
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="rpmArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#5B7BFF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#5B7BFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#262626" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={26}
                />
                <YAxis
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 7000]}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={settings.thresholds.rpmHighWarning}
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  strokeOpacity={0.7}
                />
                <Area
                  type="monotone"
                  dataKey="rpm"
                  name="Engine RPM"
                  stroke="#5B7BFF"
                  strokeWidth={2}
                  fill="url(#rpmArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Coolant temperature over time */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Coolant Temperature Over Time
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">
                Critical overheating line: {coolantThreshold} {tempUnit(settings.unitSystem)}
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-amber-400 tabular-nums">
              {chartData[chartData.length - 1]?.coolant ?? '0'}{' '}
              {tempUnit(settings.unitSystem)}
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#262626" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={26}
                />
                <YAxis
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  domain={settings.unitSystem === 'imperial' ? [150, 260] : [65, 130]}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={coolantThreshold}
                  stroke="#EF4444"
                  strokeDasharray="4 4"
                  strokeOpacity={0.8}
                />
                <Line
                  type="monotone"
                  dataKey="coolant"
                  name={`Coolant (${tempUnit(settings.unitSystem)})`}
                  stroke="#E5A00D"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Battery voltage trends */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Battery Voltage Trends
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">
                Low voltage warning floor: {settings.thresholds.batteryLowWarningV.toFixed(1)} V
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
              {chartData[chartData.length - 1]?.battery.toFixed(2) ?? '0.00'} V
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid stroke="#262626" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={26}
                />
                <YAxis
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  domain={[10, 15.5]}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={settings.thresholds.batteryLowWarningV}
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  strokeOpacity={0.8}
                />
                <Line
                  type="monotone"
                  dataKey="battery"
                  name="Battery (V)"
                  stroke="#22C55E"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Engine load history */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Engine Load History
              </h3>
              <p className="mt-0.5 text-xs text-neutral-400">
                High engine load alert: {settings.thresholds.engineLoadWarningPct}%
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-neutral-200 tabular-nums">
              {chartData[chartData.length - 1]?.load ?? 0}%
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="loadArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94A3B8" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#94A3B8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#262626" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={26}
                />
                <YAxis
                  tick={{ fill: '#737373', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <ReferenceLine
                  y={settings.thresholds.engineLoadWarningPct}
                  stroke="#F59E0B"
                  strokeDasharray="4 4"
                  strokeOpacity={0.8}
                />
                <Area
                  type="monotone"
                  dataKey="load"
                  name="Engine Load (%)"
                  stroke="#CBD5E1"
                  strokeWidth={2}
                  fill="url(#loadArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
