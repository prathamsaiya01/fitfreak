import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play, Pause, RotateCcw, Plus, Crosshair, ChevronDown, ChevronUp,
  MapPin, Activity, Footprints, Layers3, Users, Gauge, Navigation,
} from 'lucide-react';
import { FitnessMap } from '@/components/FitnessMap';
import { useGeolocation, type PermissionState } from '@/hooks/useGeolocation';
import { useSimulationEngine } from '@/hooks/useSimulationEngine';
import {
  computeStats,
  formatArea,
  formatDistance,
  formatSpeed,
  type ActivityMode,
  type GpsPoint,
} from '@/lib/tracking';
import {
  createTerritory,
  getRandomColor,
  largestTerritory,
  totalCapturedArea,
  tryDetectTerritory,
  type CapturedTerritory,
} from '@/lib/territory';
import { useToast } from '@/components/ui/Toast';
import { setTodayActivity } from '@/lib/activityStore';

export function MapPage() {
  const { toast } = useToast();
  const [mode] = useState<ActivityMode>('walking');
  const [follow, setFollow] = useState(true);
  const [simulationMode, setSimulationMode] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [permission, setPermission] = useState<PermissionState>('prompt');
  const [gpsPoints, setGpsPoints] = useState<GpsPoint[]>([]);
  const [gpsTerritories, setGpsTerritories] = useState<CapturedTerritory[]>([]);
  const [gpsStartTime, setGpsStartTime] = useState<number | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [debugOpen, setDebugOpen] = useState(true);

  const simulation = useSimulationEngine(mode);

  const handleGpsUpdate = (point: GpsPoint) => {
    setGpsPoints((previous) => {
      const last = previous[previous.length - 1];
      if (last && Math.abs(last.lat - point.lat) < 0.000005 && Math.abs(last.lng - point.lng) < 0.000005) {
        return previous;
      }
      return [...previous, point];
    });
  };

  const geo = useGeolocation({
    enabled: !simulationMode && tracking && !paused,
    onUpdate: handleGpsUpdate,
  });

  useEffect(() => {
    setPermission(geo.permission);
  }, [geo.permission]);

  useEffect(() => {
    if (simulationMode || !tracking || paused || gpsPoints.length < 8) return;

    const territoryResult = tryDetectTerritory(gpsPoints, gpsTerritories);
    if (!territoryResult) return;

    const territory = createTerritory(territoryResult.polygon, territoryResult.areaSqm, getRandomColor(), 'you', 'You');
    setGpsTerritories((previous) => [...previous, territory]);
    setGpsPoints([]);
    toast(`Territory captured: ${formatArea(territory.areaSqm)}`, 'reward');
  }, [gpsPoints, gpsTerritories, paused, simulationMode, toast, tracking]);

  const gpsStats = useMemo(() => {
    if (!gpsStartTime) return null;
    return computeStats(gpsPoints, mode, gpsStartTime, totalCapturedArea(gpsTerritories));
  }, [gpsPoints, gpsStartTime, gpsTerritories, mode]);

  const simulationStats = simulation.stats;
  const simulationActivePlayer = simulation.snapshot.players.find((player) => player.id === simulation.snapshot.activePlayerId)
    ?? simulation.snapshot.players[0];

  const activeStats = simulationMode ? simulationStats : gpsStats;
  const activeTerritories = simulationMode ? simulation.snapshot.territories : gpsTerritories;
  const activePoints = simulationMode ? [] : gpsPoints;
  const activePlayers = simulationMode ? simulation.snapshot.players : [];
  const territoryArea = simulationMode
    ? simulationStats.territoryAreaSqm
    : totalCapturedArea(gpsTerritories);

  const handleStartGps = async () => {
    await geo.requestPermission();
    setTracking(true);
    setPaused(false);
    setGpsPoints([]);
    setGpsTerritories([]);
    setGpsStartTime(Date.now());
  };

  const handleSimulationStart = () => {
    if (!simulationMode) {
      setSimulationMode(true);
    }
    if (simulation.snapshot.status === 'paused') {
      simulation.resume();
    } else {
      simulation.start();
    }
    setTracking(true);
    setPaused(false);
    toast('Simulation started with real coordinate tracking.', 'info');
  };

  const handlePause = () => {
    if (simulationMode) {
      if (simulation.snapshot.status === 'paused') {
        simulation.resume();
        setPaused(false);
      } else {
        simulation.pause();
        setPaused(true);
      }
      return;
    }

    setPaused((current) => !current);
  };

  const handleReset = () => {
    if (simulationMode) {
      simulation.reset();
      setTracking(false);
      setPaused(false);
      toast('Simulation reset to the initial territory state.', 'info');
      return;
    }

    setTracking(false);
    setPaused(false);
    setGpsPoints([]);
    setGpsTerritories([]);
    setGpsStartTime(null);
  };

  const handleAddBot = () => {
    simulation.addBot();
  };

  const handleSpeedChange = (value: number) => {
    setSpeedMultiplier(value);
    simulation.setSpeed(value);
  };

  const toggleSimulationMode = () => {
    const next = !simulationMode;
    setSimulationMode(next);
    setTracking(false);
    setPaused(false);
    setGpsPoints([]);
    setGpsTerritories([]);
    setGpsStartTime(null);
    simulation.reset();
  };

  const statusLabel = simulationMode
    ? simulation.snapshot.status.toUpperCase()
    : tracking
      ? paused ? 'PAUSED' : 'ACTIVE'
      : 'IDLE';

  const lastUpdateMs = simulationMode
    ? simulationStats.lastUpdateAgeMs
    : gpsPoints.length > 0
      ? Date.now() - gpsPoints[gpsPoints.length - 1].timestamp
      : 0;

  const debugCoordinates = simulationMode
    ? simulationStats.coordinates
    : gpsPoints.length > 0
      ? `${gpsPoints[gpsPoints.length - 1].lat.toFixed(4)}, ${gpsPoints[gpsPoints.length - 1].lng.toFixed(4)}`
      : '19.0760, 72.8777';

  const activeSpeedText = simulationMode
    ? formatSpeed(simulationStats.speedMps)
    : gpsStats
      ? formatSpeed(gpsStats.currentSpeed)
      : '0.0 km/h';

  useEffect(() => {
    if (!activeStats) return;

    setTodayActivity({
      steps: activeStats.steps,
      calories: Math.round('calories' in activeStats ? activeStats.calories : 0),
      distance: Number((activeStats.distance / 1000).toFixed(2)),
      xp: 'xp' in activeStats ? activeStats.xp : 0,
    });
    localStorage.setItem('fitfreak-territory-progress', String(Math.round(territoryArea)));
  }, [activeStats, territoryArea]);

  return (
    <div className="min-h-screen pt-20 px-4 sm:px-6 lg:px-8 pb-8">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold">Real-Time Fitness Map</h1>
            <p className="text-white/60 text-sm mt-1">
              {simulationMode
                ? 'Simulation Mode validates movement, distance, area capture, and local multiplayer.'
                : 'Live GPS tracking stays available exactly as before.'}
            </p>
          </div>

          <label className="glass px-4 py-3 flex items-center gap-3 text-sm">
            <span className={`w-2.5 h-2.5 rounded-full ${simulationMode ? 'bg-neon-green animate-pulse' : 'bg-white/30'}`} />
            <span className="font-semibold">Simulation Mode</span>
            <button
              onClick={toggleSimulationMode}
              className={`relative w-14 h-8 rounded-full transition-colors ${simulationMode ? 'bg-neon-green/40' : 'bg-white/10'}`}
              aria-label="Toggle simulation mode"
            >
              <span className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform ${simulationMode ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </label>
        </motion.div>

        {(permission === 'denied' && !simulationMode) ? (
          <div className="glass-card p-8 max-w-xl">
            <h2 className="text-2xl font-bold mb-3">Location access is blocked</h2>
            <p className="text-white/60 mb-4">GPS mode remains intact, but the browser is denying location updates right now. You can still use Simulation Mode to verify the full pipeline.</p>
            <button onClick={toggleSimulationMode} className="btn-outline">Switch to Simulation Mode</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative h-[460px] lg:h-[calc(100vh-220px)] rounded-3xl overflow-hidden glass-card"
            >
              <FitnessMap
                points={activePoints}
                players={activePlayers}
                territories={activeTerritories}
                mode={mode}
                follow={follow}
                activePlayerId={simulationMode ? simulation.snapshot.activePlayerId : 'you'}
              />

              <div className="absolute top-4 left-4 z-[500] flex flex-col gap-3">
                <button
                  onClick={() => setFollow((current) => !current)}
                  className={`w-10 h-10 rounded-xl glass flex items-center justify-center transition-all ${follow ? 'text-neon-green' : 'text-white/60'}`}
                  title="Toggle follow"
                >
                  <Crosshair className="w-5 h-5" />
                </button>

                {simulationMode && (
                  <div className="glass p-4 w-[260px] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-neon-green animate-pulse" />
                        SIMULATION MODE
                      </div>
                      <div className="text-xs text-white/60">{statusLabel}</div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-white/50">Distance</div>
                        <div className="font-bold">{formatDistance(simulationStats.distance)}</div>
                      </div>
                      <div>
                        <div className="text-white/50">Steps</div>
                        <div className="font-bold">{simulationStats.steps.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-white/50">Territory</div>
                        <div className="font-bold">{formatArea(simulationStats.territoryAreaSqm)}</div>
                      </div>
                      <div>
                        <div className="text-white/50">Players</div>
                        <div className="font-bold">{simulationStats.playerCount}</div>
                      </div>
                      <div>
                        <div className="text-white/50">Speed</div>
                        <div className="font-bold">{formatSpeed(simulationStats.speedMps)}</div>
                      </div>
                      <div>
                        <div className="text-white/50">Status</div>
                        <div className="font-bold">{statusLabel}</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={handleSimulationStart} className="flex-1 btn-neon px-4 py-2 text-sm">
                        <Play className="w-4 h-4 inline mr-2" />
                        Start
                      </button>
                      <button onClick={handlePause} className="flex-1 btn-outline px-4 py-2 text-sm">
                        <Pause className="w-4 h-4 inline mr-2" />
                        {simulation.snapshot.status === 'paused' ? 'Resume' : 'Pause'}
                      </button>
                      <button onClick={handleReset} className="btn-outline px-4 py-2 text-sm">
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-white/60 mb-2">
                        <span>Speed</span>
                        <span>{speedMultiplier.toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="3"
                        step="0.1"
                        value={speedMultiplier}
                        onChange={(event) => handleSpeedChange(Number(event.target.value))}
                        className="w-full accent-neon-green"
                      />
                    </div>

                    <button onClick={handleAddBot} className="btn-outline w-full px-4 py-2 text-sm">
                      <Plus className="w-4 h-4 inline mr-2" />
                      Add Bot Player
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              {!simulationMode && (
                <div className="glass-card p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-white/80">Live Map Controls</h3>
                  <p className="text-sm text-white/60">GPS mode still uses the existing browser location pipeline.</p>
                  <div className="flex gap-2">
                    <button onClick={handleStartGps} className="flex-1 btn-neon px-4 py-2 text-sm">
                      <Play className="w-4 h-4 inline mr-2" />
                      Start GPS
                    </button>
                    <button onClick={handlePause} disabled={!tracking} className="flex-1 btn-outline px-4 py-2 text-sm disabled:opacity-50">
                      <Pause className="w-4 h-4 inline mr-2" />
                      {paused ? 'Resume' : 'Pause'}
                    </button>
                    <button onClick={handleReset} className="btn-outline px-4 py-2 text-sm">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="glass-card p-4">
                <h3 className="text-sm font-semibold text-white/80 mb-3">Live Statistics</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: MapPin, label: 'Distance', value: activeStats ? formatDistance(activeStats.distance) : '0 m' },
                    { icon: Footprints, label: 'Steps', value: activeStats ? activeStats.steps.toLocaleString() : '0' },
                    { icon: Gauge, label: 'Speed', value: activeSpeedText },
                    { icon: Layers3, label: 'Territory', value: formatArea(territoryArea) },
                    { icon: Users, label: 'Players', value: simulationMode ? String(simulation.snapshot.players.length) : '1' },
                    { icon: Activity, label: 'Status', value: statusLabel },
                  ].map((item) => (
                    <div key={item.label} className="bg-white/[0.03] rounded-2xl p-3">
                      <div className="flex items-center gap-2 text-xs text-white/50 mb-1">
                        <item.icon className="w-3.5 h-3.5" />
                        {item.label}
                      </div>
                      <div className="text-lg font-bold">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {simulationMode && (
                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold text-white/80 mb-3">Players</h3>
                  <div className="space-y-3">
                    {simulation.snapshot.players.map((player) => {
                      const playerArea = totalCapturedArea(activeTerritories.filter((territory) => territory.ownerId === player.id));
                      return (
                        <div key={player.id} className="rounded-2xl bg-white/[0.03] p-3">
                          <div className="flex items-center justify-between mb-2">
                            <div className="font-semibold">{player.name.toUpperCase()}</div>
                            <div className="text-xs text-white/50">{player.isBot ? 'BOT' : 'YOU'}</div>
                          </div>
                          <div className="text-sm text-white/70 flex justify-between">
                            <span>Distance</span>
                            <span>{formatDistance(player.distance)}</span>
                          </div>
                          <div className="text-sm text-white/70 flex justify-between">
                            <span>Territory</span>
                            <span>{formatArea(playerArea)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="glass-card p-4">
                <button onClick={() => setDebugOpen((current) => !current)} className="w-full flex items-center justify-between text-sm font-semibold text-white/80">
                  <span>Simulation Debug</span>
                  {debugOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {debugOpen && (
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-white/50">GPS/Simulation Status</span><span>{statusLabel}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Coordinates</span><span>{debugCoordinates}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Last Movement</span><span>{simulationMode ? `${simulationStats.lastMovementM.toFixed(1)} m` : `${gpsPoints.length > 1 ? (gpsStats?.currentSpeed ?? 0).toFixed(1) : '0.0'} m/s`}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Total Distance</span><span>{activeStats ? formatDistance(activeStats.distance) : '0 m'}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Movement Points</span><span>{simulationMode ? simulationStats.pointsCount : gpsPoints.length}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Territory Points</span><span>{simulationMode ? simulationStats.territoryPointsCount : activeTerritories.reduce((sum, territory) => sum + territory.polygon[0].length, 0)}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Territory Area</span><span>{formatArea(territoryArea)}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Players</span><span>{simulationMode ? simulation.snapshot.players.length : 1}</span></div>
                    <div className="flex justify-between"><span className="text-white/50">Last Update</span><span>{lastUpdateMs} ms ago</span></div>
                    {simulationMode && simulationActivePlayer && (
                      <div className="flex justify-between"><span className="text-white/50">Largest Territory</span><span>{formatArea(largestTerritory(activeTerritories.filter((territory) => territory.ownerId === simulationActivePlayer.id)))}</span></div>
                    )}
                  </div>
                )}
              </div>

              <div className="glass-card p-4 text-sm text-white/65">
                <div className="mb-2 font-semibold text-white/80">Stride Length</div>
                <div>Simulation uses the same movement-derived distance pipeline and estimates steps from a 0.75 m stride length.</div>
                {simulationMode && (
                  <div className="mt-3 flex items-center justify-between text-white/80">
                    <span>Current player</span>
                    <span>{simulationActivePlayer?.name ?? 'You'}</span>
                  </div>
                )}
                {!simulationMode && (
                  <div className="mt-3 flex items-center justify-between text-white/80">
                    <span>Permission</span>
                    <span>{permission}</span>
                  </div>
                )}
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <Navigation className="w-4 h-4 text-neon-green" />
                  Existing navbar, auth flow, and surrounding FitFreak pages remain untouched.
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
