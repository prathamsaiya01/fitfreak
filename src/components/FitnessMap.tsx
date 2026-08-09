import { useEffect, useRef } from 'react';
import type { ActivityMode, GpsPoint } from '@/lib/tracking';
import { modeConfig } from '@/lib/tracking';
import type { CapturedTerritory } from '@/lib/territory';
import type { SimulationPlayer } from '@/lib/liveMapSimulation';

interface FitnessMapProps {
  points?: GpsPoint[];
  territories: CapturedTerritory[];
  mode: ActivityMode;
  follow: boolean;
  players?: SimulationPlayer[];
  activePlayerId?: string;
  onMapReady?: (map: unknown) => void;
}

const territoryColorMap: Record<string, { from: string; to: string }> = {
  blue: { from: '#4A90E2', to: '#2C5282' },
  green: { from: '#54C690', to: '#2F855A' },
  purple: { from: '#8B7CF6', to: '#5B47C4' },
  orange: { from: '#F6AD55', to: '#C05621' },
};

export function FitnessMap({
  points = [],
  territories,
  mode,
  follow,
  players = [],
  activePlayerId,
  onMapReady,
}: FitnessMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRefs = useRef<Record<string, any>>({});
  const trailRefs = useRef<Record<string, any>>({});
  const tempTrailRefs = useRef<Record<string, any>>({});
  const territoryLayersRef = useRef<any[]>([]);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let disposed = false;
    let script: HTMLScriptElement | null = null;
    let link: HTMLLinkElement | null = null;

    const initializeMap = () => {
      const leaflet = (window as Window & { L?: any }).L;
      if (!leaflet || !containerRef.current || disposed || mapRef.current) return;

      const map = leaflet.map(containerRef.current, {
        center: [19.076, 72.8777],
        zoom: 17,
        zoomControl: false,
        attributionControl: false,
      });

      leaflet.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 20,
        subdomains: 'abcd',
      }).addTo(map);

      leaflet.control.zoom({ position: 'bottomright' }).addTo(map);
      mapRef.current = map;
      onMapReady?.(map);
    };

    if (!(document.querySelector('link[data-leaflet-css="true"]'))) {
      link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.setAttribute('data-leaflet-css', 'true');
      document.head.appendChild(link);
    }

    if ((window as Window & { L?: any }).L) {
      initializeMap();
    } else {
      script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
      script.crossOrigin = '';
      script.onload = initializeMap;
      document.head.appendChild(script);
    }

    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRefs.current = {};
      trailRefs.current = {};
      tempTrailRefs.current = {};
      territoryLayersRef.current = [];
      if (script) script.onload = null;
    };
  }, [onMapReady]);

  useEffect(() => {
    const leaflet = (window as Window & { L?: any }).L;
    const map = mapRef.current;
    if (!leaflet || !map) return;

    territoryLayersRef.current.forEach((layer) => map.removeLayer(layer));
    territoryLayersRef.current = [];

    territories.forEach((territory) => {
      const colors = territoryColorMap[territory.color] ?? territoryColorMap.blue;
      const latlngs = territory.polygon.map((ring) => ring.map(([lng, lat]) => [lat, lng] as [number, number]));

      const polygon = leaflet.polygon(latlngs, {
        color: colors.from,
        weight: territory.ownerId === activePlayerId ? 2.5 : 2,
        opacity: 0.8,
        fillColor: colors.from,
        fillOpacity: territory.ownerId === activePlayerId ? 0.28 : 0.18,
        className: 'territory-polygon',
      }).addTo(map);

      territoryLayersRef.current.push(polygon);
    });
  }, [territories, activePlayerId]);

  useEffect(() => {
    const leaflet = (window as Window & { L?: any }).L;
    const map = mapRef.current;
    if (!leaflet || !map) return;

    const livePlayers = players.length > 0
      ? players
      : points.length > 0
        ? [{
          id: 'solo',
          name: 'You',
          color: { name: modeRef.current, from: modeConfig[modeRef.current].color, to: modeConfig[modeRef.current].color },
          isBot: false,
          position: points[points.length - 1],
          heading: 0,
          points,
          trail: [],
          distance: 0,
          steps: 0,
          currentSpeed: points[points.length - 1]?.speed ?? 0,
          lastMovementM: 0,
          lastUpdatedAt: Date.now(),
        }]
        : [];

    Object.keys(markerRefs.current).forEach((playerId) => {
      if (!livePlayers.some((player) => player.id === playerId)) {
        map.removeLayer(markerRefs.current[playerId]);
        delete markerRefs.current[playerId];
      }
    });

    Object.keys(trailRefs.current).forEach((playerId) => {
      if (!livePlayers.some((player) => player.id === playerId)) {
        map.removeLayer(trailRefs.current[playerId]);
        delete trailRefs.current[playerId];
      }
    });

    Object.keys(tempTrailRefs.current).forEach((playerId) => {
      if (!livePlayers.some((player) => player.id === playerId)) {
        map.removeLayer(tempTrailRefs.current[playerId]);
        delete tempTrailRefs.current[playerId];
      }
    });

    livePlayers.forEach((player) => {
      const latlng: [number, number] = [player.position.lat, player.position.lng];
      const color = territoryColorMap[player.color.name] ?? territoryColorMap.blue;

      if (!markerRefs.current[player.id]) {
        const icon = leaflet.divIcon({
          className: 'player-marker',
          html: `<div class="player-marker-inner" style="--marker-color: ${color.from}"><div class="player-marker-pulse"></div><div class="player-marker-dot"></div></div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        markerRefs.current[player.id] = leaflet.marker(latlng, { icon }).addTo(map);
      } else {
        markerRefs.current[player.id].setLatLng(latlng);
      }

      if (!trailRefs.current[player.id]) {
        trailRefs.current[player.id] = leaflet.polyline([], {
          color: color.from,
          weight: player.id === activePlayerId ? 4 : 3,
          opacity: 0.7,
          lineCap: 'round',
          lineJoin: 'round',
          className: 'neon-trail',
        }).addTo(map);
      }

      trailRefs.current[player.id].setLatLngs(
        player.points.map((point) => [point.lat, point.lng] as [number, number])
      );

      if (!tempTrailRefs.current[player.id]) {
        tempTrailRefs.current[player.id] = leaflet.polyline([], {
          color: color.to,
          weight: 3,
          opacity: 0.95,
          dashArray: '10 8',
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);
      }

      tempTrailRefs.current[player.id].setLatLngs(
        player.trail.map((point) => [point.lat, point.lng] as [number, number])
      );
    });

    const focusPlayer = livePlayers.find((player) => player.id === activePlayerId) ?? livePlayers[0];
    if (focusPlayer && follow) {
      map.panTo([focusPlayer.position.lat, focusPlayer.position.lng], { animate: true, duration: 0.8 });
    } else if (focusPlayer && livePlayers.length === 1 && focusPlayer.points.length === 1) {
      map.setView([focusPlayer.position.lat, focusPlayer.position.lng], 17);
    }
  }, [players, points, follow, activePlayerId]);

  return <div ref={containerRef} className="w-full h-full" />;
}
