'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L, { type Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaStar, FaRegStar, FaMapMarkerAlt } from 'react-icons/fa';
import { IoCloseOutline } from 'react-icons/io5';
import { type AIKMapPlayer } from '@/data/AIK-Data';
import FlyToMarker from './FlyToMarker';
import './styles.css';

interface MapApplicationProps {
  players: AIKMapPlayer[];
}

const STORAGE_KEY = 'aik_favorited_players_v1';
const DEFAULT_CENTER: [number, number] = [59.355, 18.035];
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

export default function MapApplication({ players }: MapApplicationProps) {
  const [selectedSquad, setSelectedSquad] = useState<(typeof SQUAD_FILTERS)[number]>('Alla');
  const [selectedRole, setSelectedRole] = useState<(typeof ROLE_FILTERS)[number]>('Alla');
  const [activePlayer, setActivePlayer] = useState<AIKMapPlayer | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [savedZoom, setSavedZoom] = useState<number>(11);
  const mapRef = useRef<LeafletMap | null>(null);

  // Hydrate saved IDs safely after mount to avoid SSR mismatches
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
      return matchesSquad && matchesRole;
    });
  }, [players, selectedSquad, selectedRole]);

  const favoritePlayers = useMemo(() => {
    return favorites.map((id) => players.find((player) => player.id === id)).filter((player): player is AIKMapPlayer => Boolean(player));
  }, [favorites, players]);

  const createPlayerIcon = (player: AIKMapPlayer, index: number) => {
    if (player.imageUrl) {
      return new L.Icon({
        iconUrl: player.imageUrl,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        className: 'aik-player-marker',
      });
    }

    const toneClass = activePlayer?.id === player.id || index % 2 === 0 ? 'aik-pin-marker--gold' : 'aik-pin-marker--dark';

    return L.divIcon({
      className: `aik-pin-marker ${toneClass}`,
      html: `<span>${getInitials(player.name)}</span>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });
  };

  const closeActivePlayer = () => {
    const map = mapRef.current;
    if (map && activePlayer) {
      map.closePopup();
      map.flyTo(DEFAULT_CENTER, savedZoom, { duration: 0.5 });
    }
    setActivePlayer(null);
  };

  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-12'>
      {/* Main map card */}
      <div className='flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-anthracite text-white shadow-sm lg:col-span-9'>
        <div className='flex flex-col gap-4 border-b border-white/10 p-6 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <span className='inline-block rounded-full bg-[#facc15] px-3 py-1 text-[11px] font-bold tracking-wider text-[#1f2328] uppercase'>
              AIK Truppkarta
            </span>
            <h1 className='mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl'>Spelare &amp; ursprung</h1>
          </div>

          <div className='flex flex-wrap gap-2.5'>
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
          </div>
        </div>

        <div className='h-130 w-full'>
          <MapContainer center={DEFAULT_CENTER} zoom={savedZoom} closePopupOnClick={false} ref={mapRef} className='h-full w-full'>
            {/* <TileLayer attribution='&copy; OpenStreetMap &copy; CARTO' url='https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' /> */}
            <TileLayer attribution='&copy; OpenStreetMap contributors' url='https://tile.openstreetmap.org/{z}/{x}/{y}.png' className='dark-tiles' />
            <MarkerClusterGroup chunkedLoading>
              {filteredPlayers.map((player, index) => (
                <Marker
                  key={player.id}
                  position={player.coordinates}
                  icon={createPlayerIcon(player, index)}
                  eventHandlers={{
                    click: () => {
                      if (mapRef.current) {
                        setSavedZoom(mapRef.current.getZoom());
                      }
                      setActivePlayer(player);
                    },
                  }}
                />
              ))}
            </MarkerClusterGroup>

            {activePlayer && (
              <Popup position={activePlayer.coordinates} closeButton={false} className='aik-popup'>
                <div className='relative min-w-55 p-4 text-white'>
                  <button
                    type='button'
                    onClick={closeActivePlayer}
                    aria-label='Stäng spelarkort'
                    className='absolute top-3 right-3 rounded p-1 text-white/65 transition hover:bg-white/10 hover:text-white'
                  >
                    <IoCloseOutline className='text-lg' />
                  </button>

                  <p className='text-xs font-semibold text-[#facc15]'>{activePlayer.positionRole}</p>
                  <h2 className='pr-6 text-base font-bold text-white'>{activePlayer.name}</h2>
                  <p className='mt-1 text-xs text-white/70'>
                    {activePlayer.age} år · {activePlayer.originLabel}
                  </p>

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

      {/* Saved players sidebar */}
      <aside className='flex flex-col rounded-2xl border border-white/10 bg-anthracite p-5 text-white shadow-sm lg:col-span-3'>
        <div className='mb-4 flex items-center gap-2.5'>
          <FaStar className='text-[#facc15]' />
          <h2 className='text-base font-bold text-white'>Sparade spelare</h2>
          <span className='rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold tabular-nums text-white/80'>{favoritePlayers.length}</span>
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
                  <p className='mt-1 flex items-center gap-1.5 text-xs text-white/65'>
                    <FaMapMarkerAlt className='text-[10px] text-[#facc15]' />
                    {player.positionRole} · {player.originLabel}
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
