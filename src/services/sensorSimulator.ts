import { DrivingProfile, FaultInjection, SensorReading } from '../types/autocare';
import { formatTimeShort } from '../utils/formatters';

interface ProfileTargets {
  rpm: [number, number];
  speed: [number, number];
  engineLoad: [number, number];
  coolantTemp: [number, number];
  batteryVoltage: [number, number];
  intakeAirTemp: [number, number];
}

const PROFILE_TARGETS: Record<DrivingProfile, ProfileTargets> = {
  idle: {
    rpm: [720, 860],
    speed: [0, 0],
    engineLoad: [16, 26],
    coolantTemp: [87, 94],
    batteryVoltage: [13.4, 14.1],
    intakeAirTemp: [28, 38],
  },
  city: {
    rpm: [1450, 2950],
    speed: [24, 62],
    engineLoad: [28, 62],
    coolantTemp: [88, 97],
    batteryVoltage: [13.6, 14.4],
    intakeAirTemp: [26, 40],
  },
  highway: {
    rpm: [2300, 3250],
    speed: [92, 118],
    engineLoad: [38, 64],
    coolantTemp: [89, 98],
    batteryVoltage: [13.8, 14.5],
    intakeAirTemp: [24, 36],
  },
  stress: {
    rpm: [4400, 5600],
    speed: [108, 142],
    engineLoad: [84, 96],
    coolantTemp: [103, 113],
    batteryVoltage: [12.1, 13.4],
    intakeAirTemp: [46, 61],
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function stepToward(
  current: number,
  targetMin: number,
  targetMax: number,
  pullFactor: number,
  jitter: number
): number {
  const target = randomBetween(targetMin, targetMax);
  return current + (target - current) * pullFactor + (Math.random() - 0.5) * jitter;
}

export function createBaselineReading(
  profile: DrivingProfile = 'city',
  timestamp: number = Date.now()
): SensorReading {
  const t = PROFILE_TARGETS[profile];
  return {
    timestamp,
    timeLabel: formatTimeShort(timestamp),
    rpm: Math.round(randomBetween(t.rpm[0], t.rpm[1])),
    coolantTemp: Number(randomBetween(t.coolantTemp[0], t.coolantTemp[1]).toFixed(1)),
    batteryVoltage: Number(randomBetween(t.batteryVoltage[0], t.batteryVoltage[1]).toFixed(2)),
    engineLoad: Math.round(randomBetween(t.engineLoad[0], t.engineLoad[1])),
    speed: Math.round(randomBetween(t.speed[0], t.speed[1])),
    intakeAirTemp: Number(randomBetween(t.intakeAirTemp[0], t.intakeAirTemp[1]).toFixed(1)),
  };
}

export function generateNextReading(
  prev: SensorReading,
  profile: DrivingProfile,
  injection: FaultInjection,
  timestamp: number = Date.now()
): SensorReading {
  const t = PROFILE_TARGETS[profile];

  let rpm = stepToward(prev.rpm, t.rpm[0], t.rpm[1], 0.35, 190);
  let speed = stepToward(prev.speed, t.speed[0], t.speed[1], 0.32, profile === 'idle' ? 0 : 8);
  let engineLoad = stepToward(prev.engineLoad, t.engineLoad[0], t.engineLoad[1], 0.38, 7);
  let coolantTemp = stepToward(prev.coolantTemp, t.coolantTemp[0], t.coolantTemp[1], 0.16, 1.1);
  let batteryVoltage = stepToward(
    prev.batteryVoltage,
    t.batteryVoltage[0],
    t.batteryVoltage[1],
    0.3,
    0.16
  );
  let intakeAirTemp = stepToward(
    prev.intakeAirTemp,
    t.intakeAirTemp[0],
    t.intakeAirTemp[1],
    0.18,
    1.2
  );

  // Subtle realistic correlation between speed and RPM when not idle
  if (profile === 'idle') {
    speed = 0;
  } else if (injection === 'none') {
    rpm = clamp(rpm + (speed - prev.speed) * 18, 650, 6200);
  }

  // Apply explicit educational fault injection scenarios so rule-based alerts can be demonstrated immediately
  if (injection === 'overheat') {
    coolantTemp = stepToward(prev.coolantTemp, 112.5, 118.5, 0.55, 1.2);
    intakeAirTemp = stepToward(prev.intakeAirTemp, 56, 63, 0.45, 1.5);
  } else if (injection === 'low_battery') {
    batteryVoltage = stepToward(prev.batteryVoltage, 10.9, 11.6, 0.6, 0.14);
  } else if (injection === 'high_load') {
    engineLoad = stepToward(prev.engineLoad, 92, 99, 0.6, 2.5);
    rpm = stepToward(prev.rpm, 4200, 5150, 0.5, 210);
  } else if (injection === 'rpm_anomaly') {
    // Alternating erratic misfire-like spike / dip
    const spike = Math.random() > 0.45;
    rpm = spike ? randomBetween(5950, 6650) : randomBetween(360, 510);
    engineLoad = stepToward(prev.engineLoad, 76, 92, 0.5, 6);
  }

  return {
    timestamp,
    timeLabel: formatTimeShort(timestamp),
    rpm: Math.round(clamp(rpm, 320, 6900)),
    coolantTemp: Number(clamp(coolantTemp, 65, 126).toFixed(1)),
    batteryVoltage: Number(clamp(batteryVoltage, 10.2, 15.2).toFixed(2)),
    engineLoad: Math.round(clamp(engineLoad, 8, 100)),
    speed: Math.round(clamp(speed, 0, 160)),
    intakeAirTemp: Number(clamp(intakeAirTemp, 10, 72).toFixed(1)),
  };
}

export function seedInitialHistory(
  count: number = 24,
  intervalMs: number = 2000,
  profile: DrivingProfile = 'city'
): SensorReading[] {
  const now = Date.now();
  const history: SensorReading[] = [];
  let prev = createBaselineReading(profile, now - (count - 1) * intervalMs);
  history.push(prev);

  for (let i = count - 2; i >= 0; i -= 1) {
    const ts = now - i * intervalMs;
    const next = generateNextReading(prev, profile, 'none', ts);
    history.push(next);
    prev = next;
  }

  return history;
}
