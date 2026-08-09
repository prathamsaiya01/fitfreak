import { useCallback, useEffect, useRef, useState } from 'react';
import type { GpsPoint } from '@/lib/tracking';
import { haversineDistance } from '@/lib/tracking';

export type PermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface UseGeolocationOptions {
  enabled: boolean;
  onUpdate: (point: GpsPoint) => void;
}

export function useGeolocation({ enabled, onUpdate }: UseGeolocationOptions) {
  const [permission, setPermission] = useState<PermissionState>('prompt');
  const [simulating, setSimulating] = useState(false);
  const watchId = useRef<number | null>(null);
  const simInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const simPos = useRef<{ lat: number; lng: number; heading: number }>({
    lat: 37.7749,
    lng: -122.4194,
    heading: 0,
  });
  const lastPoint = useRef<GpsPoint | null>(null);
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  const startSimulation = useCallback(() => {
    setSimulating(true);
    if (simInterval.current) clearInterval(simInterval.current);
    simInterval.current = setInterval(() => {
      const pos = simPos.current;
      pos.heading += (Math.random() - 0.4) * 0.5;
      const speed = 1.2 + Math.random() * 0.6;
      const dLat = (Math.cos(pos.heading) * speed) / 111000;
      const dLng = (Math.sin(pos.heading) * speed) / (111000 * Math.cos((pos.lat * Math.PI) / 180));
      pos.lat += dLat;
      pos.lng += dLng;

      const point: GpsPoint = {
        lat: pos.lat,
        lng: pos.lng,
        timestamp: Date.now(),
        speed,
      };

      if (lastPoint.current) {
        const d = haversineDistance(lastPoint.current.lat, lastPoint.current.lng, point.lat, point.lng);
        if (d > 0.5 && d < 500) {
          point.speed = d / 3;
        }
      }
      lastPoint.current = point;
      onUpdateRef.current(point);
    }, 3000);
  }, []);

  const requestPermission = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      setPermission('unsupported');
      return;
    }

    try {
      const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      if (result.state === 'denied') {
        setPermission('denied');
        return;
      }
    } catch {
      // permissions API not available, try geolocation directly
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPermission('granted');
        const point: GpsPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          timestamp: Date.now(),
          speed: pos.coords.speed ?? 0,
        };
        simPos.current = { lat: point.lat, lng: point.lng, heading: 0 };
        lastPoint.current = point;
        onUpdateRef.current(point);
      },
      () => {
        setPermission('denied');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, []);

  useEffect(() => {
    if (!enabled) {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
      if (simInterval.current) {
        clearInterval(simInterval.current);
        simInterval.current = null;
      }
      setSimulating(false);
      return;
    }

    if (permission !== 'granted') return;

    if (!('geolocation' in navigator)) {
      startSimulation();
      return;
    }

    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const point: GpsPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          timestamp: Date.now(),
          speed: pos.coords.speed ?? 0,
        };
        if (lastPoint.current) {
          const d = haversineDistance(lastPoint.current.lat, lastPoint.current.lng, point.lat, point.lng);
          if (d > 0.5 && d < 500) {
            point.speed = d / Math.max((point.timestamp - lastPoint.current.timestamp) / 1000, 1);
          }
        }
        lastPoint.current = point;
        onUpdateRef.current(point);
      },
      () => {
        startSimulation();
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );

    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
        watchId.current = null;
      }
    };
  }, [enabled, permission, startSimulation]);

  useEffect(() => {
    return () => {
      if (simInterval.current) clearInterval(simInterval.current);
    };
  }, []);

  return { permission, simulating, requestPermission, startSimulation };
}
