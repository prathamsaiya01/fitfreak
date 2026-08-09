import { useEffect, useMemo, useRef, useState } from 'react';
import type { ActivityMode } from '@/lib/tracking';
import {
  addBotToSnapshot,
  buildSimulationStats,
  createInitialSnapshot,
  reduceSimulationUpdates,
  resetSnapshot,
  SimulationMovementProvider,
  SimulationMultiplayerProvider,
  type MovementProvider,
  type MultiplayerProvider,
  type SimulationSnapshot,
} from '@/lib/liveMapSimulation';

export function useSimulationEngine(mode: ActivityMode) {
  const multiplayerProvider = useMemo<MultiplayerProvider>(() => new SimulationMultiplayerProvider(), []);
  const [snapshot, setSnapshot] = useState<SimulationSnapshot>(() => createInitialSnapshot(multiplayerProvider));
  const movementProviderRef = useRef<MovementProvider | null>(null);
  const playersRef = useRef(snapshot.players);
  playersRef.current = snapshot.players;

  useEffect(() => {
    const movementProvider = new SimulationMovementProvider(() => playersRef.current);
    movementProviderRef.current = movementProvider;
    const unsubscribe = movementProvider.subscribe((updates) => {
      setSnapshot((current) => reduceSimulationUpdates(current, updates, mode));
    });

    return () => {
      unsubscribe();
      movementProvider.dispose();
      movementProviderRef.current = null;
    };
  }, [mode]);

  const stats = useMemo(() => buildSimulationStats(snapshot, mode), [snapshot, mode]);

  return {
    snapshot,
    stats,
    start: () => {
      movementProviderRef.current?.start();
      setSnapshot((current) => ({
        ...current,
        status: 'simulating',
        startedAt: current.startedAt ?? Date.now(),
      }));
    },
    pause: () => {
      movementProviderRef.current?.pause();
      setSnapshot((current) => ({ ...current, status: 'paused' }));
    },
    resume: () => {
      movementProviderRef.current?.resume();
      setSnapshot((current) => ({
        ...current,
        status: 'simulating',
        startedAt: current.startedAt ?? Date.now(),
      }));
    },
    reset: () => {
      movementProviderRef.current?.reset();
      setSnapshot(resetSnapshot(multiplayerProvider));
    },
    addBot: () => {
      setSnapshot((current) => addBotToSnapshot(current, multiplayerProvider));
    },
    setSpeed: (multiplier: number) => {
      movementProviderRef.current?.setSpeed(multiplier);
      setSnapshot((current) => ({ ...current, speedMultiplier: multiplier }));
    },
  };
}
