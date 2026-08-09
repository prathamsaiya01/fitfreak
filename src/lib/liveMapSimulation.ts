import type { GpsPoint, ActivityMode } from '@/lib/tracking';
import {
  calculateMovementMetrics,
  computeStats,
  estimateSteps,
  modeConfig,
} from '@/lib/tracking';
import {
  applyTerritoryCapture,
  createClosedLoopFromTrail,
  createInitialTerritory,
  doesSegmentIntersectTrail,
  getTerritoryCenter,
  getOwnerTerritories,
  getRandomColor,
  isPointInsideOwnedTerritory,
  totalCapturedArea,
  type CapturedTerritory,
  type TerritoryColor,
} from '@/lib/territory';

export type SimulationStatus = 'idle' | 'simulating' | 'paused';

export interface SimulationPlayer {
  id: string;
  name: string;
  color: TerritoryColor;
  isBot: boolean;
  position: GpsPoint;
  heading: number;
  points: GpsPoint[];
  trail: GpsPoint[];
  distance: number;
  steps: number;
  currentSpeed: number;
  lastMovementM: number;
  lastUpdatedAt: number;
  knockouts: number;
}

export interface SimulationSnapshot {
  status: SimulationStatus;
  players: SimulationPlayer[];
  territories: CapturedTerritory[];
  speedMultiplier: number;
  strideLengthM: number;
  activePlayerId: string;
  lastTickAt: number | null;
  startedAt: number | null;
}

export interface SimulationStatsView {
  distance: number;
  steps: number;
  speedMps: number;
  territoryAreaSqm: number;
  playerCount: number;
  pointsCount: number;
  territoryPointsCount: number;
  lastMovementM: number;
  status: SimulationStatus;
  coordinates: string;
  lastUpdateAgeMs: number;
}

export interface MovementUpdate {
  playerId: string;
  point: GpsPoint;
  heading: number;
}

export interface MovementProvider {
  start(): void;
  pause(): void;
  resume(): void;
  reset(): void;
  setSpeed(multiplier: number): void;
  subscribe(listener: (update: MovementUpdate[]) => void): () => void;
  dispose(): void;
}

export interface MultiplayerProvider {
  createInitialPlayers(): SimulationPlayer[];
  addBot(existingPlayers: SimulationPlayer[]): SimulationPlayer | null;
  reset(): SimulationPlayer[];
}

const SIMULATION_CENTER = { lat: 19.076, lng: 72.8777 };
const TICK_MS = 1000;

function makePoint(lat: number, lng: number, speed: number): GpsPoint {
  return {
    lat,
    lng,
    speed,
    timestamp: Date.now(),
  };
}

function createPlayer(id: string, name: string, colorIndex: number, isBot: boolean, latOffset = 0, lngOffset = 0): SimulationPlayer {
  const color = getRandomColor(colorIndex);
  const position = makePoint(SIMULATION_CENTER.lat + latOffset, SIMULATION_CENTER.lng + lngOffset, 0);

  return {
    id,
    name,
    color,
    isBot,
    position,
    heading: Math.random() * Math.PI * 2,
    points: [position],
    trail: [],
    distance: 0,
    steps: 0,
    currentSpeed: 0,
    lastMovementM: 0,
    lastUpdatedAt: Date.now(),
    knockouts: 0,
  };
}

export class SimulationMultiplayerProvider implements MultiplayerProvider {
  createInitialPlayers(): SimulationPlayer[] {
    return [createPlayer('you', 'You', 0, false)];
  }

  addBot(existingPlayers: SimulationPlayer[]): SimulationPlayer | null {
    if (existingPlayers.length >= 4) return null;
    const index = existingPlayers.length;
    const offset = 0.00045 * index;
    return createPlayer(`bot-${index}`, `Bot ${index}`, index, true, offset * 0.6, -offset);
  }

  reset(): SimulationPlayer[] {
    return this.createInitialPlayers();
  }
}

export class RealtimeMultiplayerProvider implements MultiplayerProvider {
  createInitialPlayers(): SimulationPlayer[] {
    return [createPlayer('you', 'You', 0, false)];
  }

  addBot(): SimulationPlayer | null {
    return null;
  }

  reset(): SimulationPlayer[] {
    return this.createInitialPlayers();
  }
}

export class SimulationMovementProvider implements MovementProvider {
  private listeners = new Set<(update: MovementUpdate[]) => void>();
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private speedMultiplier = 1;
  private players: SimulationPlayer[] = [];
  private readonly getPlayers: () => SimulationPlayer[];

  constructor(getPlayers: () => SimulationPlayer[]) {
    this.getPlayers = getPlayers;
  }

  subscribe(listener: (update: MovementUpdate[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  start() {
    this.players = this.getPlayers();
    this.resume();
  }

  pause() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  resume() {
    this.pause();
    this.intervalId = setInterval(() => {
      this.players = this.getPlayers();
      const updates = this.players.map((player, index) => this.nextUpdate(player, index));
      this.listeners.forEach((listener) => listener(updates));
    }, TICK_MS);
  }

  reset() {
    this.pause();
    this.players = this.getPlayers();
  }

  setSpeed(multiplier: number) {
    this.speedMultiplier = multiplier;
  }

  dispose() {
    this.pause();
    this.listeners.clear();
  }

  private nextUpdate(player: SimulationPlayer, index: number): MovementUpdate {
    const movementBase = player.isBot ? 2.4 + index * 0.25 : 1.8;
    const patternPhase = Date.now() / 3000 + index * 1.2;
    const speedMps = (movementBase + Math.sin(patternPhase) * 0.8 + (player.isBot ? 0.5 : 0.2)) * this.speedMultiplier;
    let heading = player.heading + Math.sin(patternPhase * 0.5) * 0.35 + (player.isBot ? 0.1 : 0.04);

    if (player.trail.length > (player.isBot ? 12 : 18)) {
      const start = player.trail[0] ?? player.points[0];
      const targetLat = start.lat - player.position.lat;
      const targetLng = (start.lng - player.position.lng) * Math.cos((player.position.lat * Math.PI) / 180);
      heading = Math.atan2(targetLng, targetLat);
    }

    const headingScale = speedMps / 111320;
    const lat = player.position.lat + Math.cos(heading) * headingScale;
    const lng = player.position.lng + (Math.sin(heading) * headingScale) / Math.cos((player.position.lat * Math.PI) / 180);

    return {
      playerId: player.id,
      heading,
      point: makePoint(lat, lng, speedMps),
    };
  }
}

export class GPSMovementProvider implements MovementProvider {
  private listeners = new Set<(update: MovementUpdate[]) => void>();
  private watchId: number | null = null;

  subscribe(listener: (update: MovementUpdate[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  start() {
    this.resume();
  }

  pause() {
    if (this.watchId !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  resume() {
    this.pause();
    if (!('geolocation' in navigator)) return;
    this.watchId = navigator.geolocation.watchPosition((position) => {
      const point = makePoint(position.coords.latitude, position.coords.longitude, position.coords.speed ?? 0);
      this.listeners.forEach((listener) => listener([{ playerId: 'you', point, heading: 0 }]));
    });
  }

  reset() {
    this.pause();
  }

  setSpeed() {}

  dispose() {
    this.pause();
    this.listeners.clear();
  }
}

export function createInitialSnapshot(multiplayerProvider: MultiplayerProvider): SimulationSnapshot {
  const players = multiplayerProvider.createInitialPlayers();
  const territories = players.map((player) =>
    createInitialTerritory(player.position, player.color, player.id, player.name)
  );

  return {
    status: 'idle',
    players,
    territories,
    speedMultiplier: 1,
    strideLengthM: modeConfig.walking.stepLengthM,
    activePlayerId: 'you',
    lastTickAt: null,
    startedAt: null,
  };
}

export function reduceSimulationUpdates(
  snapshot: SimulationSnapshot,
  updates: MovementUpdate[]
): SimulationSnapshot {
  let players = snapshot.players;
  let territories = snapshot.territories;

  for (const update of updates) {
    const player = players.find((entry) => entry.id === update.playerId);
    if (!player) continue;

    const metrics = calculateMovementMetrics(player.position, update.point);
    if (metrics.isDuplicate) continue;

    const victims = players.filter((entry) =>
      entry.id !== player.id &&
      entry.trail.length >= 2 &&
      doesSegmentIntersectTrail(player.position, update.point, entry.trail)
    );

    if (victims.length > 0) {
      players = players.map((entry) => {
        if (entry.id === player.id) {
          return { ...entry, knockouts: entry.knockouts + victims.length };
        }

        if (!victims.some((victim) => victim.id === entry.id)) return entry;

        const home = getOwnerTerritories(territories, entry.id)[0];
        const center = home ? getTerritoryCenter(home) : entry.position;
        const respawnPoint = makePoint(center.lat, center.lng, 0);
        return {
          ...entry,
          position: respawnPoint,
          points: [...entry.points, respawnPoint],
          trail: [],
          currentSpeed: 0,
          lastMovementM: 0,
          lastUpdatedAt: Date.now(),
        };
      });
    }

    const nextPoints = [...player.points, update.point];
    const isInsideOwned = isPointInsideOwnedTerritory(update.point, territories, player.id);
    let nextTrail = player.trail;

    if (!isInsideOwned) {
      nextTrail = [...player.trail, update.point];
    }

    if (isInsideOwned && player.trail.length >= 3) {
      const polygon = createClosedLoopFromTrail([...player.trail, update.point]);
      if (polygon) {
        const captureResult = applyTerritoryCapture(territories, polygon, {
          id: player.id,
          name: player.name,
          color: player.color,
        });
        territories = captureResult.updatedTerritories;
      }
      nextTrail = [];
    }

    const nextPlayer: SimulationPlayer = {
      ...player,
      position: { ...update.point, speed: metrics.speedMps || update.point.speed },
      heading: update.heading,
      points: nextPoints,
      trail: nextTrail,
      distance: player.distance + metrics.distanceM,
      steps: estimateSteps(player.distance + metrics.distanceM, snapshot.strideLengthM),
      currentSpeed: metrics.speedMps || update.point.speed,
      lastMovementM: metrics.distanceM,
      lastUpdatedAt: Date.now(),
    };

    players = players.map((entry) => entry.id === player.id ? nextPlayer : entry);
  }

  return {
    ...snapshot,
    players,
    territories,
    lastTickAt: Date.now(),
  };
}

export function addBotToSnapshot(snapshot: SimulationSnapshot, multiplayerProvider: MultiplayerProvider): SimulationSnapshot {
  const bot = multiplayerProvider.addBot(snapshot.players);
  if (!bot) return snapshot;

  return {
    ...snapshot,
    players: [...snapshot.players, bot],
    territories: [...snapshot.territories, createInitialTerritory(bot.position, bot.color, bot.id, bot.name)],
  };
}

export function resetSnapshot(multiplayerProvider: MultiplayerProvider): SimulationSnapshot {
  return createInitialSnapshot(multiplayerProvider);
}

export function buildSimulationStats(snapshot: SimulationSnapshot, mode: ActivityMode): SimulationStatsView {
  const activePlayer = snapshot.players.find((player) => player.id === snapshot.activePlayerId) ?? snapshot.players[0];
  const territoryAreaSqm = totalCapturedArea(getOwnerTerritories(snapshot.territories, activePlayer.id));
  const activityStats = computeStats(
    activePlayer.points,
    mode,
    snapshot.startedAt ?? Date.now(),
    territoryAreaSqm
  );

  return {
    distance: activePlayer.distance || activityStats.distance,
    steps: activePlayer.steps || activityStats.steps,
    speedMps: activePlayer.currentSpeed || activityStats.currentSpeed,
    territoryAreaSqm,
    playerCount: snapshot.players.length,
    pointsCount: activePlayer.points.length,
    territoryPointsCount: snapshot.territories
      .filter((territory) => territory.ownerId === activePlayer.id)
      .reduce((sum, territory) => sum + territory.polygon[0].length, 0),
    lastMovementM: activePlayer.lastMovementM,
    status: snapshot.status,
    coordinates: `${activePlayer.position.lat.toFixed(4)}, ${activePlayer.position.lng.toFixed(4)}`,
    lastUpdateAgeMs: snapshot.lastTickAt ? Math.max(Date.now() - snapshot.lastTickAt, 0) : 0,
  };
}
