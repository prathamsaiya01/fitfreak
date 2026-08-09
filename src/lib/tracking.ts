export type ActivityMode = 'walking' | 'running' | 'cycling';

export interface GpsPoint {
  lat: number;
  lng: number;
  timestamp: number;
  speed: number;
}

export interface ActivityStats {
  distance: number;
  duration: number;
  calories: number;
  steps: number;
  currentSpeed: number;
  avgSpeed: number;
  xp: number;
  coins: number;
}

export interface MovementMetrics {
  distanceM: number;
  durationS: number;
  speedMps: number;
  isDuplicate: boolean;
}

export const modeConfig: Record<ActivityMode, {
  label: string;
  icon: string;
  xpMultiplier: number;
  caloriePerMeter: number;
  stepLengthM: number;
  color: string;
}> = {
  walking: {
    label: 'Walking',
    icon: 'Footprints',
    xpMultiplier: 1,
    caloriePerMeter: 0.04,
    stepLengthM: 0.75,
    color: '#32FF7E',
  },
  running: {
    label: 'Running',
    icon: 'Activity',
    xpMultiplier: 1.5,
    caloriePerMeter: 0.075,
    stepLengthM: 1.0,
    color: '#3B82F6',
  },
  cycling: {
    label: 'Cycling',
    icon: 'Bike',
    xpMultiplier: 1.25,
    caloriePerMeter: 0.03,
    stepLengthM: 0,
    color: '#A855F7',
  },
};

const EARTH_RADIUS_M = 6371000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

export function calculateMovementMetrics(
  previousPoint: GpsPoint | null,
  nextPoint: GpsPoint,
  minimumDistanceM = 0.5,
  maximumDistanceM = 500
): MovementMetrics {
  if (!previousPoint) {
    return {
      distanceM: 0,
      durationS: 0,
      speedMps: nextPoint.speed,
      isDuplicate: false,
    };
  }

  const distanceM = haversineDistance(
    previousPoint.lat,
    previousPoint.lng,
    nextPoint.lat,
    nextPoint.lng
  );

  const durationS = Math.max((nextPoint.timestamp - previousPoint.timestamp) / 1000, 0);
  const isDuplicate = distanceM < minimumDistanceM;

  if (isDuplicate || distanceM > maximumDistanceM) {
    return {
      distanceM: 0,
      durationS,
      speedMps: 0,
      isDuplicate,
    };
  }

  return {
    distanceM,
    durationS,
    speedMps: durationS > 0 ? distanceM / durationS : nextPoint.speed,
    isDuplicate: false,
  };
}

export function estimateSteps(distanceM: number, strideLengthM: number): number {
  if (strideLengthM <= 0) return 0;
  return Math.round(distanceM / strideLengthM);
}

export function computeDistanceFromPoints(points: GpsPoint[]): number {
  let distance = 0;

  for (let i = 1; i < points.length; i++) {
    const metrics = calculateMovementMetrics(points[i - 1], points[i]);
    distance += metrics.distanceM;
  }

  return distance;
}

export function computeStats(
  points: GpsPoint[],
  mode: ActivityMode,
  startTime: number,
  capturedAreaSqm: number
): ActivityStats {
  const distance = computeDistanceFromPoints(points);
  let totalSpeed = 0;
  let speedCount = 0;
  let currentSpeed = 0;

  for (const p of points) {
    if (p.speed > 0 && p.speed < 50) {
      totalSpeed += p.speed;
      speedCount++;
    }
  }

  currentSpeed = points.length > 0 ? points[points.length - 1].speed : 0;
  const avgSpeed = speedCount > 0 ? totalSpeed / speedCount : 0;
  const duration = (Date.now() - startTime) / 1000;
  const config = modeConfig[mode];

  const calories = distance * config.caloriePerMeter;
  const steps = estimateSteps(distance, config.stepLengthM);

  const distanceXp = Math.round((distance / 1000) * 50 * config.xpMultiplier);
  const areaXp = Math.round(capturedAreaSqm / 100);
  const xp = distanceXp + areaXp;
  const coins = Math.round(xp * 0.4);

  return {
    distance,
    duration,
    calories,
    steps,
    currentSpeed,
    avgSpeed,
    xp,
    coins,
  };
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatSpeed(mps: number): string {
  const kmh = mps * 3.6;
  return `${kmh.toFixed(1)} km/h`;
}

export function formatArea(sqm: number): string {
  if (sqm < 10000) return `${Math.round(sqm)} m²`;
  return `${(sqm / 10000).toFixed(2)} ha`;
}
