'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L, { type Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaStar, FaRegStar, FaMapMarkerAlt } from 'react-icons/fa';
import { IoCloseOutline } from 'react-icons/io5';
import { type AIKMapPlayer } from '@/data/AIK-Data';
import { AIKLandmarks, type AIKLandmark } from '@/data/AIKLandmarks';
import FlyToMarker from './FlyToMarker';
import './styles.css';

interface MapApplicationProps {
  players: AIKMapPlayer[];
}

const STORAGE_KEY = 'AIK_favorited_players_v1';
const DEFAULT_CENTER: [number, number] = [59.355, 18.035];
const DEFAULT_ZOOM = 5;
const SQUAD_FILTERS = ['Alla', 'Herr', 'Dam'] as const;
const ROLE_FILTERS = ['Alla', 'Målvakt', 'Försvarare', 'Mittfältare', 'Anfallare'] as const;

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

const createLandmarkIcon = (kind: AIKLandmark['kind']) => {
  const icons: Record<AIKLandmark['kind'], string> = {
    // Modern oval stadium (Strawberry Arena)
    arena: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="8.5" rx="8.5" ry="3.5"/><path d="M3.5 8.5v5.5c0 2 3.8 3.5 8.5 3.5s8.5-1.5 8.5-3.5V8.5"/><path d="M7.5 11.5v5.5"/><path d="M16.5 11.5v5.5"/><path d="M12 12v5.5"/></svg>`,
    // Classic Råsunda stadion silhouette with central tower, sloped roofs and cross-bracing
    rasunda: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 18.5h19"/><rect x="9.5" y="4.5" width="4.5" height="14" rx="0.5" fill="currentColor" fill-opacity="0.18"/><path d="M10.5 7.5h2.5M10.5 10.5h2.5M10.5 13.5h2.5"/><path d="M2.5 18.5v-6l7-2.5v8.5"/><path d="M2.5 14.5h7M5 13.5v5M7.2 12.7v5.8"/><path d="M14 10l7.5 2.5v6"/><path d="M14 14.2h7.5"/><path d="M14.5 14.2l3 4.3M17.5 14.2l-3 4.3M18 14.2l3 4.3M21 14.2l-3 4.3"/></svg>`,
    // Medieval brick castle facade + twin towers (Stockholms stadion)
    stadion: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 19h18"/><path d="M4 19V7h3v3h10V7h3v12"/><path d="M3 7h1v-1.5h1V7h1v-1.5h1V7"/><path d="M17 7h1v-1.5h1V7h1v-1.5h1V7"/><path d="M9 19v-3a3 3 0 0 1 6 0v3"/><path d="M7 13h10"/></svg>`,
    // Founding star (Biblioteksgatan 8)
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
  const [favorites, setFavorites] = useState<number[]>([]);
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setFavorites(parsed.filter((id): id is number => typeof id === 'number'));
      }
    } catch {
      setFavorites([]);
    }
  }, []);

  const persistFavorites = (next: number[]) => {
    setFavorites(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const toggleFavorite = (playerId: number) => {
    const next = favorites.includes(playerId) ? favorites.filter((id) => id !== playerId) : [playerId, ...favorites];
    persistFavorites(next);
  };

  const clearFavorites = () => {
    persistFavorites([]);
  };

  const filteredPlayers = useMemo(() => {
    return players.filter((player) => {
      const matchesSquad = selectedSquad === 'Alla' || player.squad === selectedSquad;
      const matchesRole = selectedRole === 'Alla' || player.positionRole === selectedRole;
      const matchesYouth = !onlyYouthPlayers || player.youthPlayer;
      return matchesSquad && matchesRole && matchesYouth;
    });
  }, [players, selectedSquad, selectedRole, onlyYouthPlayers]);

  const favoritePlayers = useMemo(() => {
    return favorites.map((id) => players.find((player) => player.id === id)).filter((player): player is AIKMapPlayer => Boolean(player));
  }, [favorites, players]);

  const createPlayerIcon = (player: AIKMapPlayer, index: number) => {
    const youthClass = player.youthPlayer ? 'AIK-pin-marker--youth' : '';

    if (player.imageUrl) {
      return new L.Icon({
        iconUrl: player.imageUrl,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        className: `AIK-player-marker ${youthClass}`.trim(),
      });
    }

    const toneClass = activePlayer?.id === player.id || index % 2 === 0 ? 'AIK-pin-marker--gold' : 'AIK-pin-marker--dark';

    return L.divIcon({
      className: `AIK-pin-marker ${toneClass} ${youthClass}`.trim(),
      html: `<span>${getInitials(player.name)}</span>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });
  };

  const closeActivePlayer = () => {
    mapRef.current?.closePopup();
    setActivePlayer(null);
  };

  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
      <div className='flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-anthracite text-white shadow-sm lg:col-span-9'>
        <div className='flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <span className='inline-block rounded-full bg-[#facc15] px-3 py-1 text-[11px] font-bold tracking-wider text-[#1f2328] uppercase'>
              AIK Truppkarta
            </span>
            <h1 className='mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl'>Spelare &amp; ursprung</h1>
          </div>

          <div className='flex flex-wrap items-center gap-2.5'>
            <select
              aria-label='Filtrera trupp'
              value={selectedSquad}
              onChange={(e) => setSelectedSquad(e.target.value as (typeof SQUAD_FILTERS)[number])}
              className='rounded-lg border border-white/15 bg-[#1f2328] px-3.5 py-2 text-sm text-white outline-none transition focus:border-[#facc15]'
            >
              {SQUAD_FILTERS.map((squad) => (
                <option key={squad} value={squad}>
                  {squad === 'Alla' ? 'Alla trupper' : squad}
                </option>
              ))}
            </select>

            <select
              aria-label='Filtrera position'
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as (typeof ROLE_FILTERS)[number])}
              className='rounded-lg border border-white/15 bg-[#1f2328] px-3.5 py-2 text-sm text-white outline-none transition focus:border-[#facc15]'
            >
              {ROLE_FILTERS.map((role) => (
                <option key={role} value={role}>
                  {role === 'Alla' ? 'Alla positioner' : role}
                </option>
              ))}
            </select>

            <label className='inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#1f2328] px-3.5 py-2 text-sm text-white transition hover:border-[#facc15]/60'>
              <input
                type='checkbox'
                checked={onlyYouthPlayers}
                onChange={(e) => setOnlyYouthPlayers(e.target.checked)}
                className='accent-[#facc15]'
              />
              AIK-ungdom
            </label>
          </div>
        </div>

        <div className='h-130 w-full'>
          <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} closePopupOnClick={false} ref={mapRef} className='h-full w-full'>
            <TileLayer attribution='&copy; OpenStreetMap contributors' url='https://tile.openstreetmap.org/{z}/{x}/{y}.png' className='dark-tiles' />

            {/* Historic and current AIK landmarks (always visible, never clustered) */}
            {AIKLandmarks.map((landmark) => (
              <Marker key={landmark.id} position={landmark.coordinates} icon={createLandmarkIcon(landmark.kind)}>
                <Popup className='AIK-popup'>
                  <div className='min-w-52.5 p-3.5 text-white'>
                    <p className='text-[11px] font-semibold tracking-wide text-[#facc15] uppercase'>
                      {landmark.kind === 'arena'
                        ? 'Hemmaarena'
                        : landmark.kind === 'rasunda'
                          ? 'Historisk arena · 1937–2012'
                          : landmark.kind === 'stadion'
                            ? 'Historisk arena · 1912–1937'
                            : 'AIK:s födelseplats'}
                    </p>
                    <h3 className='mt-0.5 text-sm font-bold text-white'>{landmark.name}</h3>
                    <p className='text-xs text-white/65'>{landmark.subtitle}</p>
                    <p className='mt-2 text-xs leading-relaxed text-white/80'>{landmark.description}</p>
                  </div>
                </Popup>
              </Marker>
            ))}

            <MarkerClusterGroup chunkedLoading maxClusterRadius={40}>
              {filteredPlayers.map((player, index) => (
                <Marker
                  key={player.id}
                  position={player.coordinates}
                  icon={createPlayerIcon(player, index)}
                  eventHandlers={{
                    click: () => setActivePlayer(player),
                  }}
                />
              ))}
            </MarkerClusterGroup>

            {activePlayer && (
              <Popup position={activePlayer.coordinates} closeButton={false} className='AIK-popup'>
                <div className='relative min-w-55 p-4 text-white'>
                  <button
                    type='button'
                    onClick={closeActivePlayer}
                    aria-label='Stäng spelarkort'
                    className='absolute top-3 right-3 rounded p-1 text-white/65 transition hover:bg-white/10 hover:text-white'
                  >
                    <IoCloseOutline className='text-lg' />
                  </button>

                  <div className='flex flex-wrap items-center gap-1.5 pr-6'>
                    <p className='text-xs font-semibold text-[#facc15]'>
                      {activePlayer.positionRole} · {activePlayer.squad}
                    </p>
                    {activePlayer.youthPlayer && (
                      <span className='rounded-full border border-[#facc15]/50 bg-[#facc15]/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#facc15] uppercase'>
                        AIK-ungdom
                      </span>
                    )}
                  </div>

                  <h2 className='mt-0.5 pr-6 text-base font-bold text-white'>{activePlayer.name}</h2>
                  <p className='mt-1 text-xs text-white/70'>
                    {activePlayer.age} år · {activePlayer.originLabel}
                  </p>
                  {activePlayer.contractUntil && <p className='mt-0.5 text-[11px] text-white/55'>Kontrakt till {activePlayer.contractUntil}</p>}

                  <div className='mt-3.5 flex items-center gap-3'>
                    <button
                      type='button'
                      onClick={() => toggleFavorite(activePlayer.id)}
                      className='inline-flex items-center gap-1.5 rounded-md bg-[#facc15] px-3 py-1.5 text-xs font-bold text-[#1f2328] transition hover:brightness-105'
                    >
                      {favorites.includes(activePlayer.id) ? (
                        <>
                          <FaStar /> Sparad
                        </>
                      ) : (
                        <>
                          <FaRegStar /> Spara
                        </>
                      )}
                    </button>

                    {activePlayer.profileUrl && (
                      <a
                        href={activePlayer.profileUrl}
                        target='_blank'
                        rel='noreferrer'
                        className='text-xs font-semibold text-[#facc15] underline underline-offset-2'
                      >
                        Profil
                      </a>
                    )}
                  </div>
                </div>
              </Popup>
            )}

            {activePlayer && <FlyToMarker position={activePlayer.coordinates} zoomLevel={12} />}
          </MapContainer>
        </div>
      </div>

      <aside className='flex flex-col rounded-2xl border border-white/10 bg-anthracite p-5 text-white shadow-sm lg:col-span-3'>
        <div className='mb-4 flex items-center gap-2.5'>
          <FaStar className='text-[#facc15]' />
          <h2 className='text-base font-bold text-white'>Sparade spelare</h2>
          <span className='rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-white/80 tabular-nums'>{favoritePlayers.length}</span>
        </div>

        {favoritePlayers.length === 0 ? (
          <p className='flex-1 rounded-xl border border-dashed border-white/15 p-4 text-xs leading-relaxed text-white/60'>
            Klicka på en spelare på kartan och välj <span className='font-semibold text-[#facc15]'>Spara</span> för att lägga till i listan.
          </p>
        ) : (
          <ul className='flex-1 space-y-3 overflow-y-auto'>
            {favoritePlayers.map((player) => (
              <li
                key={player.id}
                className='group flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5 transition hover:border-[#facc15]/60'
              >
                <button type='button' onClick={() => setActivePlayer(player)} className='flex-1 text-left'>
                  <p className='text-sm font-semibold text-white group-hover:text-[#facc15]'>{player.name}</p>
                  <p className='mt-1 flex flex-wrap items-center gap-1.5 text-xs text-white/65'>
                    <FaMapMarkerAlt className='text-[10px] text-[#facc15]' />
                    {player.positionRole} · {player.originLabel}
                    {player.youthPlayer && (
                      <span className='rounded bg-[#facc15]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#facc15]'>Ungdom</span>
                    )}
                  </p>
                </button>

                <button
                  type='button'
                  onClick={() => toggleFavorite(player.id)}
                  aria-label={`Ta bort ${player.name}`}
                  className='rounded p-1 text-white/55 transition hover:bg-white/10 hover:text-white'
                >
                  <IoCloseOutline className='text-base' />
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type='button'
          onClick={clearFavorites}
          disabled={favoritePlayers.length === 0}
          className='mt-4 w-full rounded-lg border border-white/15 px-3 py-2.5 text-xs font-semibold text-white/85 transition hover:border-[#facc15]/60 hover:text-[#facc15] disabled:cursor-not-allowed disabled:opacity-40'
        >
          Rensa lista
        </button>
      </aside>
    </div>
  );
}
