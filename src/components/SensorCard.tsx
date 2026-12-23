import {
  Activity,
  BatteryCharging,
  Gauge,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import { SensorKey, SensorReading, SeverityLevel, ThresholdSettings, UnitSystem } from '../types/autocare';
import { SENSOR_META } from '../utils/formatters';
import { SeverityStatus } from './StatusText';

interface SensorCardProps {
  sensorKey: SensorKey;
  reading: SensorReading;
  status: SeverityLevel;
  unitSystem: UnitSystem;
  thresholds: ThresholdSettings;
  onSelect?: (sensorKey: SensorKey) => void;
  compact?: boolean;
}

function getSensorIcon(key: SensorKey) {
  switch (key) {
    case 'rpm':
      return Gauge;
    case 'coolantTemp':
      return Thermometer;
    case 'batteryVoltage':
      return BatteryCharging;
    case 'engineLoad':
      return Activity;
    case 'speed':
      return Zap;
    case 'intakeAirTemp':
      return Wind;
  }
}

export function SensorCard({
  sensorKey,
  reading,
  status,
  unitSystem,
  thresholds,
  onSelect,
  compact = false,
}: SensorCardProps) {
  const meta = SENSOR_META[sensorKey];
  const Icon = getSensorIcon(sensorKey);
  const numericValue = meta.getValue(reading, unitSystem);
  const formatted = meta.getFormatted(reading, unitSystem);
  const unit = meta.getUnit(unitSystem);
  const normalRange = meta.getNormalRangeLabel(unitSystem, thresholds);
  const bounds = meta.getBarBounds(unitSystem);
  const pct = Math.max(
    2,
    Math.min(100, ((numericValue - bounds.min) / (bounds.max - bounds.min)) * 100)
  );

  const barColor =
    status === 'critical'
      ? 'bg-red-500'
      : status === 'warning'
        ? 'bg-amber-400'
        : 'bg-[#5B7BFF]';

  const borderTone =
    status === 'critical'
      ? 'border-red-500/40'
      : status === 'warning'
        ? 'border-amber-500/35'
        : 'border-white/[0.08]';

  const Wrapper = onSelect ? 'button' : 'div';

  return (
    <Wrapper
      type={onSelect ? 'button' : undefined}
      onClick={onSelect ? () => onSelect(sensorKey) : undefined}
      className={`group flex w-full flex-col justify-between rounded-xl border bg-[#171717] ${
        compact ? 'p-4' : 'p-5'
      } text-left transition-colors duration-200 hover:bg-[#1C1C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] ${borderTone} ${
        onSelect ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Icon className="h-4 w-4 text-neutral-400 shrink-0" aria-hidden="true" />
          <span className="text-sm font-medium text-neutral-200 truncate">{meta.label}</span>
        </div>
        <SeverityStatus status={status} />
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums leading-none">
          {formatted}
        </span>
        <span className="font-mono text-xs text-neutral-400">{unit}</span>
      </div>

      <div className="mt-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
          <div
            className={`h-full rounded-full ${barColor} transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-neutral-400">
          <span className="truncate">Normal: {normalRange}</span>
          <span className="font-mono text-[11px] text-neutral-500 shrink-0">
            PID {meta.pid}
          </span>
        </div>
      </div>
    </Wrapper>
  );
}
