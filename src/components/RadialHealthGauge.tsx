import { HealthScoreBreakdown } from '../types/autocare';

interface RadialHealthGaugeProps {
  health: HealthScoreBreakdown;
  size?: number;
}

export function RadialHealthGauge({ health, size = 148 }: RadialHealthGaugeProps) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.78;
  const arcLength = circumference * arcFraction;
  const progressLength = arcLength * (Math.max(0, Math.min(100, health.score)) / 100);
  const rotation = 130;

  let strokeColor = '#22C55E';
  let textColor = 'text-emerald-400';
  if (health.label === 'Critical') {
    strokeColor = '#EF4444';
    textColor = 'text-red-400';
  } else if (health.label === 'Attention Needed') {
    strokeColor = '#F59E0B';
    textColor = 'text-amber-400';
  } else if (health.label === 'Fair') {
    strokeColor = '#6683FF';
    textColor = 'text-[#8FA5FF]';
  }

  return (
    <div
      className="relative flex flex-col items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Vehicle health score ${health.score} out of 100, ${health.label}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#262626"
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
        />
        {/* Active progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={`${progressLength} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dasharray 500ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms ease',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-mono text-3xl font-semibold tracking-tight text-white tabular-nums leading-none">
          {health.score}
        </span>
        <span className="mt-1 text-[11px] text-neutral-400">/ 100</span>
        <span className={`mt-1.5 text-xs font-medium ${textColor}`}>{health.label}</span>
      </div>
    </div>
  );
}
