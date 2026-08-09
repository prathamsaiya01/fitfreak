import * as turf from '@turf/turf';
import type { Feature, MultiPolygon, Polygon, Position } from 'geojson';
import type { GpsPoint } from './tracking';

export interface CapturedTerritory {
  id: string;
  ownerId: string;
  ownerName: string;
  polygon: number[][][];
  areaSqm: number;
  color: string;
  xp: number;
  coins: number;
  createdAt: number;
}

export interface TerritoryColor {
  name: string;
  from: string;
  to: string;
}

export interface TerritoryCaptureResult {
  updatedTerritories: CapturedTerritory[];
  gainedAreaSqm: number;
  stolenAreaSqmByOwner: Record<string, number>;
  createdTerritories: CapturedTerritory[];
}

const TERRITORY_COLORS: TerritoryColor[] = [
  { name: 'blue', from: '#4A90E2', to: '#2C5282' },
  { name: 'purple', from: '#8B7CF6', to: '#5B47C4' },
  { name: 'green', from: '#54C690', to: '#2F855A' },
  { name: 'orange', from: '#F6AD55', to: '#C05621' },
];

const DEFAULT_MIN_CAPTURE_AREA = 90;

function normalizePolygonRing(ring: Position[]): number[][] {
  return ring.map(([lng, lat]) => [lng, lat]);
}

function featureToTerritories(
  feature: Feature<Polygon | MultiPolygon>,
  ownerId: string,
  ownerName: string,
  color: string,
  createdAt: number
): CapturedTerritory[] {
  if (feature.geometry.type === 'Polygon') {
    const polygon = feature.geometry.coordinates as number[][][];
    const areaSqm = turf.area(feature);

    if (areaSqm < 1) return [];

    return [{
      id: `terr-${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
      ownerId,
      ownerName,
      polygon,
      areaSqm,
      color,
      xp: Math.round(areaSqm / 100),
      coins: Math.round(areaSqm / 250),
      createdAt,
    }];
  }

  return feature.geometry.coordinates.flatMap((polygonCoords, index) => {
    const polygonFeature = turf.polygon(polygonCoords);
    return featureToTerritories(
      polygonFeature,
      ownerId,
      ownerName,
      color,
      createdAt + index
    );
  });
}

function combineFeatures(features: Array<Feature<Polygon | MultiPolygon>>): Feature<Polygon | MultiPolygon> | null {
  if (features.length === 0) return null;

  let combined = features[0];
  for (let index = 1; index < features.length; index++) {
    const unionResult = turf.union(turf.featureCollection([combined, features[index]]));
    if (unionResult) {
      combined = unionResult as Feature<Polygon | MultiPolygon>;
    }
  }

  return combined;
}

export function getRandomColor(index = 0): TerritoryColor {
  return TERRITORY_COLORS[index % TERRITORY_COLORS.length];
}

export function pointsToTurfLineString(points: GpsPoint[]) {
  return turf.lineString(points.map((point) => [point.lng, point.lat]));
}

export function createTerritory(
  polygon: number[][][],
  areaSqm: number,
  color: TerritoryColor,
  ownerId = 'solo',
  ownerName = 'You'
): CapturedTerritory {
  const createdAt = Date.now();

  return {
    id: `terr-${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId,
    ownerName,
    polygon,
    areaSqm,
    color: color.name,
    xp: Math.round(areaSqm / 100),
    coins: Math.round(areaSqm / 250),
    createdAt,
  };
}

export function totalCapturedArea(territories: CapturedTerritory[]): number {
  return territories.reduce((sum, territory) => sum + territory.areaSqm, 0);
}

export function largestTerritory(territories: CapturedTerritory[]): number {
  return territories.length > 0 ? Math.max(...territories.map((territory) => territory.areaSqm)) : 0;
}

export function getOwnerTerritories(territories: CapturedTerritory[], ownerId: string) {
  return territories.filter((territory) => territory.ownerId === ownerId);
}

export function isPointInsideTerritory(point: Pick<GpsPoint, 'lat' | 'lng'>, territory: CapturedTerritory): boolean {
  try {
    return turf.booleanPointInPolygon(
      turf.point([point.lng, point.lat]),
      turf.polygon(territory.polygon)
    );
  } catch {
    return false;
  }
}

export function isPointInsideOwnedTerritory(
  point: Pick<GpsPoint, 'lat' | 'lng'>,
  territories: CapturedTerritory[],
  ownerId: string
): boolean {
  return territories.some((territory) => territory.ownerId === ownerId && isPointInsideTerritory(point, territory));
}

export function doesSegmentIntersectTrail(
  previousPoint: Pick<GpsPoint, 'lat' | 'lng'>,
  nextPoint: Pick<GpsPoint, 'lat' | 'lng'>,
  trail: GpsPoint[]
): boolean {
  if (trail.length < 2) return false;

  try {
    const movementLine = turf.lineString([
      [previousPoint.lng, previousPoint.lat],
      [nextPoint.lng, nextPoint.lat],
    ]);
    const exposedTrail = pointsToTurfLineString(trail);
    return turf.booleanIntersects(movementLine, exposedTrail);
  } catch {
    return false;
  }
}

export function getTerritoryCenter(territory: CapturedTerritory): Pick<GpsPoint, 'lat' | 'lng'> {
  try {
    const center = turf.centerOfMass(turf.polygon(territory.polygon)).geometry.coordinates;
    return { lng: center[0], lat: center[1] };
  } catch {
    const first = territory.polygon[0]?.[0] ?? [0, 0];
    return { lng: first[0], lat: first[1] };
  }
}

export function createInitialTerritory(
  center: Pick<GpsPoint, 'lat' | 'lng'>,
  color: TerritoryColor,
  ownerId: string,
  ownerName: string,
  sizeM = 11.2
): CapturedTerritory {
  const latDelta = sizeM / 111320;
  const lngDelta = sizeM / (111320 * Math.cos((center.lat * Math.PI) / 180));
  const polygon: number[][][] = [[
    [center.lng - lngDelta, center.lat - latDelta],
    [center.lng + lngDelta, center.lat - latDelta],
    [center.lng + lngDelta, center.lat + latDelta],
    [center.lng - lngDelta, center.lat + latDelta],
    [center.lng - lngDelta, center.lat - latDelta],
  ]];

  return createTerritory(polygon, turf.area(turf.polygon(polygon)), color, ownerId, ownerName);
}

export function createClosedLoopFromTrail(trail: GpsPoint[]): Feature<Polygon> | null {
  if (trail.length < 3) return null;

  const coordinates = trail.map((point) => [point.lng, point.lat] as Position);
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  const closed = [...coordinates];

  if (first[0] !== last[0] || first[1] !== last[1]) {
    closed.push(first);
  }

  try {
    const polygon = turf.polygon([normalizePolygonRing(closed)]);
    const areaSqm = turf.area(polygon);
    if (areaSqm < DEFAULT_MIN_CAPTURE_AREA) return null;
    return polygon;
  } catch {
    return null;
  }
}

export function tryDetectTerritory(
  points: GpsPoint[],
  existingTerritories: CapturedTerritory[],
  proximityThresholdM = 30,
  minPoints = 8
): { polygon: number[][][]; areaSqm: number } | null {
  if (points.length < minPoints) return null;

  const recent = points.slice(-60);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const closeDist = turf.distance(
    turf.point([first.lng, first.lat]),
    turf.point([last.lng, last.lat]),
    { units: 'meters' }
  );

  if (closeDist > proximityThresholdM) return null;

  const polygon = createClosedLoopFromTrail(recent);
  if (!polygon) return null;

  const areaSqm = turf.area(polygon);
  if (existingTerritories.some((territory) => {
    try {
      const intersection = turf.intersect(
        turf.featureCollection([polygon, turf.polygon(territory.polygon)])
      );
      return !!intersection && turf.area(intersection) > areaSqm * 0.5;
    } catch {
      return false;
    }
  })) {
    return null;
  }

  return {
    polygon: polygon.geometry.coordinates as number[][][],
    areaSqm,
  };
}

export function applyTerritoryCapture(
  territories: CapturedTerritory[],
  capturePolygon: Feature<Polygon | MultiPolygon>,
  owner: { id: string; name: string; color: TerritoryColor }
): TerritoryCaptureResult {
  const createdAt = Date.now();
  const ownerTerritories = territories.filter((territory) => territory.ownerId === owner.id);
  const ownerFeature = combineFeatures(ownerTerritories.map((territory) => turf.polygon(territory.polygon)));
  let claimableFeature: Feature<Polygon | MultiPolygon> | null = capturePolygon;

  if (ownerFeature) {
    const difference = turf.difference(turf.featureCollection([capturePolygon, ownerFeature]));
    claimableFeature = difference as Feature<Polygon | MultiPolygon> | null;
  }

  if (!claimableFeature || turf.area(claimableFeature) < DEFAULT_MIN_CAPTURE_AREA) {
    return {
      updatedTerritories: territories,
      gainedAreaSqm: 0,
      stolenAreaSqmByOwner: {},
      createdTerritories: [],
    };
  }

  const stolenAreaSqmByOwner: Record<string, number> = {};
  const updatedTerritories: CapturedTerritory[] = [];

  for (const territory of territories) {
    if (territory.ownerId === owner.id) {
      updatedTerritories.push(territory);
      continue;
    }

    try {
      const existingFeature = turf.polygon(territory.polygon);
      const intersection = turf.intersect(turf.featureCollection([existingFeature, claimableFeature]));
      if (intersection) {
        stolenAreaSqmByOwner[territory.ownerId] = (stolenAreaSqmByOwner[territory.ownerId] ?? 0) + turf.area(intersection);
        const remainder = turf.difference(turf.featureCollection([existingFeature, claimableFeature]));
        if (remainder) {
          updatedTerritories.push(
            ...featureToTerritories(remainder as Feature<Polygon | MultiPolygon>, territory.ownerId, territory.ownerName, territory.color, territory.createdAt)
          );
        }
      } else {
        updatedTerritories.push(territory);
      }
    } catch {
      updatedTerritories.push(territory);
    }
  }

  const createdTerritories = featureToTerritories(
    claimableFeature,
    owner.id,
    owner.name,
    owner.color.name,
    createdAt
  );

  return {
    updatedTerritories: [...updatedTerritories, ...createdTerritories],
    gainedAreaSqm: createdTerritories.reduce((sum, territory) => sum + territory.areaSqm, 0),
    stolenAreaSqmByOwner,
    createdTerritories,
  };
}
