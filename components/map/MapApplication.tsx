'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L, { type Layer, type LayerGroup, type Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import { FaMapMarkerAlt } from 'react-icons/fa';
import { FiChevronDown } from 'react-icons/fi';
import { IoCloseOutline } from 'react-icons/io5';
import { type AIKMapPlayer } from '@/data/AIK-Data';
import { AIKLandmarks, type AIKLandmark } from '@/data/AIKLandmarks';
import './styles.css';

interface MapApplicationProps {
  players: AIKMapPlayer[];
}

interface MarkerClusterLike {
  getChildCount: () => number;
}

interface MarkerClusterGroupLayer extends LayerGroup {
  addLayers: (layers: Layer[]) => void;
}

type LeafletWithCluster = typeof L & {
  markerClusterGroup: (options?: Record<string, unknown>) => MarkerClusterGroupLayer;
};

const DEFAULT_CENTER: [number, number] = [55.355, 15.035];
const DEFAULT_ZOOM = 5;
const LANDMARK_ZOOM = 14;
const PLAYER_ZOOM = 12;
const SQUAD_FILTERS = ['Alla', 'Herr', 'Dam'] as const;
const ROLE_FILTERS = ['Alla', 'Målvakt', 'Försvarare', 'Mittfältare', 'Anfallare'] as const;

const STRAWBERRY_ARENA_COORDS: [number, number] = [59.3728, 18.0005];
const SKYTTEHOLMS_IP_COORDS: [number, number] = [59.3595, 17.9919];
const BIBLIOTEKSGATAN_8_COORDS: [number, number] = [59.3338, 18.0731];

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function distanceKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function getLandmarkCategoryLabel(kind: AIKLandmark['kind']): string {
  switch (kind) {
    case 'arena':
      return 'Hemmaarena · Herr';
    case 'skytteholm':
      return 'Hemmaarena · Dam';
    case 'rasunda':
      return 'Historisk arena · 1937–2012';
    case 'stadion':
      return 'Historisk arena · 1912–1937';
    case 'origin':
      return 'AIK:s födelseplats';
  }
}

const createLandmarkIcon = (kind: AIKLandmark['kind']) => {
  const icons: Record<AIKLandmark['kind'], string> = {
    arena: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="8.5" rx="8.5" ry="3.5"/><path d="M3.5 8.5v5.5c0 2 3.8 3.5 8.5 3.5s8.5-1.5 8.5-3.5V8.5"/><path d="M7.5 11.5v5.5"/><path d="M16.5 11.5v5.5"/><path d="M12 12v5.5"/></svg>`,
    skytteholm: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18"/><path d="M5 18v-5l4-2h6l4 2v5"/><path d="M8 14.5h8"/><path d="M6 11V5l5 2-5 2"/></svg>`,
    rasunda: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 18.5h19"/><rect x="9.5" y="4.5" width="4.5" height="14" rx="0.5" fill="currentColor" fill-opacity="0.18"/><path d="M10.5 7.5h2.5M10.5 10.5h2.5M10.5 13.5h2.5"/><path d="M2.5 18.5v-6l7-2.5v8.5"/><path d="M2.5 14.5h7M5 13.5v5M7.2 12.7v5.8"/><path d="M14 10l7.5 2.5v6"/><path d="M14 14.2h7.5"/><path d="M14.5 14.2l3 4.3M17.5 14.2l-3 4.3M18 14.2l3 4.3M21 14.2l-3 4.3"/></svg>`,
    stadion: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18"/><path d="M4 19V7h3v3h10V7h3v12"/><path d="M3 7h1v-1.5h1V7h1v-1.5h1V7"/><path d="M17 7h1v-1.5h1V7h1v-1.5h1V7"/><path d="M9 19v-3a3 3 0 0 1 6 0v3"/><path d="M7 13h10"/></svg>`,
    origin: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.35L12 17.04l-5.7 3 1.09-6.35L2.78 9.2l6.37-.93L12 2.5z"/></svg>`,
  };

  return L.divIcon({
    className: `AIK-landmark-marker AIK-landmark-marker--${kind}`,
    html: icons[kind],
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
};

export default function MapApplication({ players }: MapApplicationProps) {
  const [selectedSquad, setSelectedSquad] = useState<(typeof SQUAD_FILTERS)[number]>('Alla');
  const [selectedRole, setSelectedRole] = useState<(typeof ROLE_FILTERS)[number]>('Alla');
  const [onlyYouthPlayers, setOnlyYouthPlayers] = useState(false);
  const [activePlayer, setActivePlayer] = useState<AIKMapPlayer | null>(null);
  const [activeLandmark, setActiveLandmark] = useState<AIKLandmark | null>(null);
  const [savedZoom, setSavedZoom] = useState<number>(DEFAULT_ZOOM);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const landmarksLayerRef = useRef<LayerGroup | null>(null);
  const playersClusterRef = useRef<MarkerClusterGroupLayer | null>(null);

  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      const matchesSquad = selectedSquad === 'Alla' || player.squad === selectedSquad;
      const matchesRole = selectedRole === 'Alla' || player.positionRole === selectedRole;
      const matchesYouth = !onlyYouthPlayers || player.youthPlayer;
      return matchesSquad && matchesRole && matchesYouth;
    });
  }, [players, selectedSquad, selectedRole, onlyYouthPlayers]);

  const youthCount = useMemo(() => filteredPlayers.filter((player) => player.youthPlayer).length, [filteredPlayers]);
  const mensCount = useMemo(() => filteredPlayers.filter((player) => player.squad === 'Herr').length, [filteredPlayers]);
  const womensCount = useMemo(() => filteredPlayers.filter((player) => player.squad === 'Dam').length, [filteredPlayers]);

  const captureCurrentZoom = () => {
    if (mapRef.current) {
      setSavedZoom(mapRef.current.getZoom());
    }
  };

  const closeActivePlayer = () => {
    mapRef.current?.closePopup();
    setActivePlayer(null);
  };

  const resetSelectionToOverview = () => {
    mapRef.current?.closePopup();
    setActivePlayer(null);
    setActiveLandmark(null);
    mapRef.current?.flyTo(DEFAULT_CENTER, savedZoom, { duration: 0.5 });
  };

  const selectLandmark = useCallback((landmark: AIKLandmark, zoom = LANDMARK_ZOOM) => {
    if (mapRef.current) {
      setSavedZoom(mapRef.current.getZoom());
    }
    setActivePlayer(null);
    setActiveLandmark(landmark);
    mapRef.current?.flyTo(landmark.coordinates, zoom, { duration: 0.6 });
  }, []);

  const resetFilters = () => {
    setSelectedSquad('Alla');
    setSelectedRole('Alla');
    setOnlyYouthPlayers(false);
  };

  // Initiera ren Leaflet-karta med MarkerClusterGroup och städa bort strikt vid unmount
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const leafletContainer = container as HTMLDivElement & { _leaflet_id?: number };
    if (leafletContainer._leaflet_id) {
      delete leafletContainer._leaflet_id;
    }
    container.innerHTML = '';

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      closePopupOnClick: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const landmarksLayer = L.layerGroup().addTo(map);
    const leafletWithCluster = L as LeafletWithCluster;
    const playersCluster = leafletWithCluster
      .markerClusterGroup({
        chunkedLoading: true,
        maxClusterRadius: 40,
        showCoverageOnHover: false,
        iconCreateFunction: (cluster: MarkerClusterLike) => {
          const count = cluster.getChildCount();
          const size = count >= 20 ? 46 : count >= 8 ? 42 : 38;
          const tierClass = count >= 20 ? 'AIK-cluster-shield--large' : count >= 8 ? 'AIK-cluster-shield--medium' : 'AIK-cluster-shield--small';

          return L.divIcon({
            html: `<div class="AIK-cluster-shield ${tierClass}" style="width:${size}px;height:${size}px;"><span>${count}</span></div>`,
            className: 'AIK-cluster-wrapper',
            iconSize: [size, size],
            iconAnchor: [size / 2, size / 2],
          });
        },
      })
      .addTo(map);

    mapRef.current = map;
    landmarksLayerRef.current = landmarksLayer;
    playersClusterRef.current = playersCluster;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 50);

    return () => {
      window.clearTimeout(timer);
      try {
        landmarksLayer.clearLayers();
        playersCluster.clearLayers();
        map.remove();
      } catch {
        // Ignorera cleanup-fel vid snabb sidnavigering
      }
      mapRef.current = null;
      landmarksLayerRef.current = null;
      playersClusterRef.current = null;
      if (leafletContainer._leaflet_id) {
        delete leafletContainer._leaflet_id;
      }
      container.innerHTML = '';
    };
  }, []);

  // Uppdatera landmärken
  useEffect(() => {
    const layer = landmarksLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    AIKLandmarks.forEach((landmark) => {
      const marker = L.marker(landmark.coordinates, {
        icon: createLandmarkIcon(landmark.kind),
      });

      const popupHtml = `
        <div class="min-w-52.5 p-3.5 text-white">
          <p class="text-[11px] font-semibold tracking-wide text-[#facc15] uppercase">${escapeHtml(getLandmarkCategoryLabel(landmark.kind))}</p>
          <h3 class="mt-0.5 text-sm font-bold text-white">${escapeHtml(landmark.name)}</h3>
          <p class="text-xs text-white/65">${escapeHtml(landmark.subtitle)}</p>
          <p class="mt-2 text-xs leading-relaxed text-white/80">${escapeHtml(landmark.description)}</p>
        </div>
      `;

      marker.bindPopup(popupHtml, { className: 'AIK-popup' });
      marker.on('click', () => {
        selectLandmark(landmark);
      });
      marker.addTo(layer);
    });
  }, [selectLandmark]);

  // Uppdatera spelarmarkörer i klustergruppen
  useEffect(() => {
    const cluster = playersClusterRef.current;
    const map = mapRef.current;
    if (!cluster || !map) return;

    cluster.clearLayers();

    const markers: Layer[] = filteredPlayers.map((player, index) => {
      const youthClass = player.youthPlayer ? 'AIK-pin-marker--youth' : '';
      const icon = player.imageUrl
        ? new L.Icon({
            iconUrl: player.imageUrl,
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            className: `AIK-player-marker ${youthClass}`.trim(),
          })
        : L.divIcon({
            className:
              `AIK-pin-marker ${activePlayer?.id === player.id || index % 2 === 0 ? 'AIK-pin-marker--gold' : 'AIK-pin-marker--dark'} ${youthClass}`.trim(),
            html: `<span>${escapeHtml(getInitials(player.name))}</span>`,
            iconSize: [38, 38],
            iconAnchor: [19, 19],
          });

      const marker = L.marker(player.coordinates, { icon });
      marker.on('click', () => {
        captureCurrentZoom();
        setActiveLandmark(null);
        setActivePlayer(player);
        map.flyTo(player.coordinates, PLAYER_ZOOM, { duration: 0.6 });
      });
      return marker;
    });

    cluster.addLayers(markers);
  }, [filteredPlayers, activePlayer]);

  // Synka aktiv spelares popup
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.closePopup();
    if (!activePlayer) return;

    const badge = activePlayer.youthPlayer
      ? `<span class="rounded-full border border-[#facc15]/50 bg-[#facc15]/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#facc15] uppercase">AIK-ungdom</span>`
      : '';
    const contract = activePlayer.contractUntil
      ? `<p class="mt-0.5 text-[11px] text-white/55">Kontrakt till ${escapeHtml(activePlayer.contractUntil)}</p>`
      : '';
    const profileLink = activePlayer.profileUrl
      ? `<div class="mt-3"><a href="${escapeHtml(activePlayer.profileUrl)}" target="_blank" rel="noreferrer" class="text-xs font-semibold text-[#facc15] underline underline-offset-2">Profil</a></div>`
      : '';

    const html = `
      <div class="min-w-55 p-4 text-white">
        <div class="flex flex-wrap items-center gap-1.5">
          <p class="text-xs font-semibold text-[#facc15]">${escapeHtml(activePlayer.positionRole)} · ${escapeHtml(activePlayer.squad)}</p>
          ${badge}
        </div>
        <h2 class="mt-0.5 text-base font-bold text-white">${escapeHtml(activePlayer.name)}</h2>
        <p class="mt-1 text-xs text-white/70">${escapeHtml(String(activePlayer.age))} år · ${escapeHtml(activePlayer.originLabel)}</p>
        ${contract}
        ${profileLink}
      </div>
    `;

    L.popup({ className: 'AIK-popup', closeButton: true }).setLatLng(activePlayer.coordinates).setContent(html).openOn(map);
  }, [activePlayer]);

  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
      <div className='flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-anthracite text-white shadow-sm lg:col-span-9'>
        <div className='flex flex-col gap-3 border-b border-white/10 px-5 py-4 xl:flex-row xl:items-center xl:justify-between xl:gap-4'>
          <div className='flex min-w-0 flex-wrap items-center gap-2.5'>
            <span className='inline-block shrink-0 rounded-full bg-[#facc15] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#1f2328] uppercase'>
              AIK Spelarkarta
            </span>
            <h1 className='text-xl font-bold tracking-tight text-white sm:text-2xl'>Gamla AIK-spelare i världen</h1>
          </div>

          <div className='flex flex-wrap items-center gap-2 xl:shrink-0'>
            <div className='group relative'>
              <select
                aria-label='Filtrera trupp'
                value={selectedSquad}
                onChange={(e) => setSelectedSquad(e.target.value as (typeof SQUAD_FILTERS)[number])}
                className='h-9 appearance-none rounded-lg border border-white/15 bg-[#1f2328] pr-8 pl-3 text-xs text-white outline-none transition focus:border-[#facc15] sm:text-sm'
              >
                {SQUAD_FILTERS.map((squad) => (
                  <option key={squad} value={squad}>
                    {squad === 'Alla' ? 'Alla trupper' : squad}
                  </option>
                ))}
              </select>
              <FiChevronDown
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-white/60 transition group-focus-within:text-[#facc15]'
              />
            </div>

            <div className='group relative'>
              <select
                aria-label='Filtrera position'
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as (typeof ROLE_FILTERS)[number])}
                className='h-9 appearance-none rounded-lg border border-white/15 bg-[#1f2328] pr-8 pl-3 text-xs text-white outline-none transition focus:border-[#facc15] sm:text-sm'
              >
                {ROLE_FILTERS.map((role) => (
                  <option key={role} value={role}>
                    {role === 'Alla' ? 'Alla positioner' : role}
                  </option>
                ))}
              </select>
              <FiChevronDown
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-white/60 transition group-focus-within:text-[#facc15]'
              />
            </div>

            <label className='inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#1f2328] px-3 text-xs whitespace-nowrap text-white transition hover:border-[#facc15]/60 sm:text-sm'>
              <input
                type='checkbox'
                checked={onlyYouthPlayers}
                onChange={(e) => setOnlyYouthPlayers(e.target.checked)}
                className='h-4 w-4 accent-[#facc15]'
              />
              AIK-ungdom
            </label>
          </div>
        </div>

        <div className='aik-map-dark relative z-0 isolate h-130 w-full'>
          <div ref={mapContainerRef} className='h-full w-full bg-[#1f2328]' />
        </div>
      </div>

      <aside className='flex flex-col gap-4 rounded-2xl border border-white/10 bg-anthracite p-5 text-white shadow-sm lg:col-span-3'>
        <div className='flex items-center justify-between border-b border-white/10 pb-3'>
          <h2 className='text-base font-bold text-white'>Information</h2>
          {(activePlayer || activeLandmark) && (
            <button type='button' onClick={resetSelectionToOverview} className='text-xs font-semibold text-[#facc15] hover:underline'>
              Översikt
            </button>
          )}
        </div>

        {activePlayer ? (
          <div className='space-y-4'>
            <div>
              <div className='flex flex-wrap items-center gap-1.5'>
                <span className='text-xs font-semibold text-[#facc15]'>
                  {activePlayer.positionRole} · {activePlayer.squad}
                </span>
                {activePlayer.youthPlayer && (
                  <span className='rounded-full border border-[#facc15]/50 bg-[#facc15]/15 px-2 py-0.5 text-[10px] font-bold text-[#facc15] uppercase'>
                    AIK-ungdom
                  </span>
                )}
              </div>
              <h3 className='mt-1 text-lg font-bold text-white'>{activePlayer.name}</h3>
              <p className='text-xs text-white/70'>
                {activePlayer.age} år · {activePlayer.originLabel}
              </p>
              {activePlayer.contractUntil && <p className='mt-1 text-xs text-white/55'>Kontrakt till {activePlayer.contractUntil}</p>}
            </div>

            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5 text-xs text-white/75'>
              <p className='font-semibold text-white'>Avstånd till AIK-platser</p>
              <p className='mt-1.5'>
                Strawberry Arena:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activePlayer.coordinates, STRAWBERRY_ARENA_COORDS))} km
                </span>
              </p>
              <p className='mt-1'>
                Skytteholms IP:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activePlayer.coordinates, SKYTTEHOLMS_IP_COORDS))} km
                </span>
              </p>
              <p className='mt-1'>
                Biblioteksgatan 8:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activePlayer.coordinates, BIBLIOTEKSGATAN_8_COORDS))} km
                </span>
              </p>
            </div>

            {activePlayer.profileUrl && (
              <a
                href={activePlayer.profileUrl}
                target='_blank'
                rel='noreferrer'
                className='inline-flex w-full items-center justify-center rounded-lg bg-[#facc15] px-3 py-2 text-xs font-bold text-[#1f2328] transition hover:brightness-105'
              >
                Öppna spelarprofil
              </a>
            )}

            <button
              type='button'
              onClick={closeActivePlayer}
              className='inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/80 transition hover:border-white/30 hover:text-white'
            >
              <IoCloseOutline className='text-base' />
              Stäng spelarkort
            </button>
          </div>
        ) : activeLandmark ? (
          <div className='space-y-4'>
            <div>
              <p className='text-[11px] font-semibold tracking-wide text-[#facc15] uppercase'>{getLandmarkCategoryLabel(activeLandmark.kind)}</p>
              <h3 className='mt-1 text-lg font-bold text-white'>{activeLandmark.name}</h3>
              <p className='text-xs text-white/65'>{activeLandmark.subtitle}</p>
              <p className='mt-2 text-xs leading-relaxed text-white/80'>{activeLandmark.description}</p>
            </div>

            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5 text-xs text-white/75'>
              <p className='font-semibold text-white'>Platsfakta</p>
              <p className='mt-1.5 tabular-nums'>
                Koordinater:{' '}
                <span className='text-white'>
                  {activeLandmark.coordinates[0].toFixed(4)}, {activeLandmark.coordinates[1].toFixed(4)}
                </span>
              </p>
              <p className='mt-1.5'>
                Strawberry Arena:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activeLandmark.coordinates, STRAWBERRY_ARENA_COORDS))} km
                </span>
              </p>
              <p className='mt-1'>
                Skytteholms IP:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activeLandmark.coordinates, SKYTTEHOLMS_IP_COORDS))} km
                </span>
              </p>
              <p className='mt-1'>
                Biblioteksgatan 8:{' '}
                <span className='font-semibold text-[#facc15] tabular-nums'>
                  {Math.round(distanceKm(activeLandmark.coordinates, BIBLIOTEKSGATAN_8_COORDS))} km
                </span>
              </p>
            </div>

            <div className='space-y-2'>
              <button
                type='button'
                onClick={() => mapRef.current?.flyTo(activeLandmark.coordinates, 16, { duration: 0.6 })}
                className='w-full rounded-lg bg-[#facc15] px-3 py-2 text-xs font-bold text-[#1f2328] transition hover:brightness-105'
              >
                Zooma in på platsen
              </button>
              <button
                type='button'
                onClick={resetSelectionToOverview}
                className='w-full rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white/85 transition hover:border-[#facc15]/60 hover:text-[#facc15]'
              >
                Återställ kartvy
              </button>
            </div>
          </div>
        ) : (
          <div className='space-y-4'>
            <div className='grid grid-cols-2 gap-2.5'>
              <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3'>
                <p className='text-[11px] text-white/60'>Visade spelare</p>
                <p className='mt-1 text-xl font-bold tabular-nums'>{filteredPlayers.length}</p>
              </div>
              <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3'>
                <p className='text-[11px] text-white/60'>AIK-ungdom</p>
                <p className='mt-1 text-xl font-bold text-[#facc15] tabular-nums'>{youthCount}</p>
              </div>
            </div>

            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5 text-xs text-white/75'>
              <p className='font-semibold text-white'>Truppfördelning i filter</p>
              <p className='mt-1.5'>
                Herr: <span className='font-semibold text-white tabular-nums'>{mensCount}</span> · Dam:{' '}
                <span className='font-semibold text-white tabular-nums'>{womensCount}</span>
              </p>
            </div>

            {filteredPlayers.length === 0 && (
              <button
                type='button'
                onClick={resetFilters}
                className='w-full rounded-lg border border-[#facc15]/50 bg-[#facc15]/15 px-3 py-2 text-xs font-semibold text-[#facc15] transition hover:bg-[#facc15]/25'
              >
                Nollställ filter
              </button>
            )}

            <div>
              <p className='mb-2 text-[11px] font-semibold tracking-wide text-white/60 uppercase'>AIK-landmärken</p>
              <ul className='space-y-1.5'>
                {AIKLandmarks.map((landmark) => (
                  <li key={landmark.id}>
                    <button
                      type='button'
                      onClick={() => selectLandmark(landmark)}
                      className='flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#1f2328]/60 px-3 py-2 text-left text-xs transition hover:border-[#facc15]/60'
                    >
                      <span className='font-medium text-white'>{landmark.name}</span>
                      <FaMapMarkerAlt className='text-[10px] text-[#facc15]' />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
