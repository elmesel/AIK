'use client';

import { useRef, useState } from 'react';
import type { SquadGender } from '../data/squad';

export interface ContractRiskPlayer {
  id: string;
  name: string;
  squad: SquadGender;
  position?: string;
  contractUntil: string;
  daysRemaining: number;
}

export function ContractRiskKpiCard({
  menCount,
  womenCount,
  onSelectSquad,
}: {
  menCount: number | null;
  womenCount: number | null;
  onSelectSquad: (squad: 'all' | SquadGender) => void;
}) {
  return (
    <button
      type='button'
      onClick={() => onSelectSquad('all')}
      className='w-full rounded-xl border border-white/10 bg-anthracite p-5 text-left text-white shadow-sm transition hover:border-accent/60'
    >
      <div className='flex items-center justify-between gap-2'>
        <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Kontraktsrisk &lt; 12 mån</p>
        <span className='text-[11px] font-medium text-accent'>Klicka för lista ↓</span>
      </div>
      <div className='mt-2 space-y-1 text-sm tabular-nums'>
        <div className='flex items-baseline justify-between gap-2'>
          <span className='text-xs text-white/70'>Herr</span>
          <span className='text-lg font-bold text-white'>{menCount !== null ? `${menCount} spelare` : '–'}</span>
        </div>
        <div className='flex items-baseline justify-between gap-2'>
          <span className='text-xs text-white/70'>Dam</span>
          <span className='text-lg font-bold text-white'>{womenCount !== null ? `${womenCount} spelare` : '–'}</span>
        </div>
      </div>
    </button>
  );
}

export function ContractRiskPanel({
  referenceDateIso,
  menPlayers,
  womenPlayers,
  menCount,
  womenCount,
  latestNetFormatted,
  latestNetClassName,
  latestNetLabel,
  totalTransfersCount,
  verifiedSourcesCount,
}: {
  referenceDateIso: string;
  menPlayers: ContractRiskPlayer[];
  womenPlayers: ContractRiskPlayer[];
  menCount: number | null;
  womenCount: number | null;
  latestNetFormatted: string;
  latestNetClassName: string;
  latestNetLabel: string;
  totalTransfersCount: number;
  verifiedSourcesCount: number;
}) {
  const [openSquad, setOpenSquad] = useState<'all' | SquadGender | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  function handleOpen(squad: 'all' | SquadGender) {
    setOpenSquad((prev) => (prev === squad ? null : squad));
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  const totalCount = menPlayers.length + womenPlayers.length;
  const visibleGroups: Array<{ label: string; badgeClass: string; players: ContractRiskPlayer[] }> = [];

  if (openSquad === 'all' || openSquad === 'Herr') {
    visibleGroups.push({
      label: 'Herr',
      badgeClass: 'bg-[#ffdf00] text-zinc-950',
      players: menPlayers,
    });
  }
  if (openSquad === 'all' || openSquad === 'Dam') {
    visibleGroups.push({
      label: 'Dam',
      badgeClass: 'border border-white/20 bg-white/10 text-white',
      players: womenPlayers,
    });
  }

  return (
    <div className='space-y-6'>
      {/* KPI-rad */}
      <section className='grid gap-4 sm:grid-cols-3'>
        <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
          <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Senaste transfernetto</p>
          <p className={`mt-2 text-2xl font-bold tabular-nums ${latestNetClassName}`}>{latestNetFormatted}</p>
          <p className='mt-1 text-xs text-white/60'>{latestNetLabel}</p>
        </div>

        <ContractRiskKpiCard menCount={menCount} womenCount={womenCount} onSelectSquad={handleOpen} />

        <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
          <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Registrerade affärer</p>
          <p className='mt-2 text-2xl font-bold text-white tabular-nums'>{totalTransfersCount}</p>
          <p className='mt-1 text-xs text-white/60'>
            {totalTransfersCount === 0 ? 'Inga enskilda affärer inlagda' : `${verifiedSourcesCount} med verifierad källa`}
          </p>
        </div>
      </section>

      {/* Utfällbar lista */}
      <section ref={panelRef} id='kontraktsrisk' className='scroll-mt-24 rounded-2xl border border-white/10 bg-anthracite p-6 text-white shadow-sm'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div>
            <h2 className='font-display text-lg font-bold text-white'>Kontraktsrisk &lt; 12 månader</h2>
            <p className='mt-1 text-xs text-zinc-400'>Spelare med registrerat slutdatum inom 365 dagar från {referenceDateIso}.</p>
          </div>

          <div className='flex flex-wrap items-center gap-2'>
            <button
              type='button'
              onClick={() => setOpenSquad((prev) => (prev === 'all' ? null : 'all'))}
              className={
                openSquad === 'all'
                  ? 'rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-anthracite transition'
                  : 'rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10'
              }
            >
              Alla ({totalCount})
            </button>
            <button
              type='button'
              onClick={() => setOpenSquad((prev) => (prev === 'Herr' ? null : 'Herr'))}
              className={
                openSquad === 'Herr'
                  ? 'rounded-full bg-[#ffdf00] px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition'
                  : 'rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10'
              }
            >
              Herr ({menPlayers.length})
            </button>
            <button
              type='button'
              onClick={() => setOpenSquad((prev) => (prev === 'Dam' ? null : 'Dam'))}
              className={
                openSquad === 'Dam'
                  ? 'rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-anthracite transition'
                  : 'rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10'
              }
            >
              Dam ({womenPlayers.length})
            </button>
          </div>
        </div>

        {visibleGroups.length > 0 && (
          <div className='mt-5 grid gap-4 md:grid-cols-2'>
            {visibleGroups.map((group) => (
              <div key={group.label} className='rounded-xl border border-white/10 bg-white/5 p-4'>
                <div className='mb-3 flex items-center justify-between gap-2'>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${group.badgeClass}`}>{group.label}</span>
                  <span className='text-xs text-zinc-400 tabular-nums'>{group.players.length} spelare</span>
                </div>

                {group.players.length === 0 ? (
                  <p className='text-xs text-zinc-400'>Inga spelare med registrerat slutdatum inom 12 månader.</p>
                ) : (
                  <ul className='divide-y divide-white/10 text-sm'>
                    {group.players.map((player) => (
                      <li key={player.id} className='flex items-center justify-between gap-3 py-2'>
                        <div>
                          <p className='font-medium text-white'>{player.name}</p>
                          {player.position && <p className='text-xs text-zinc-400'>{player.position}</p>}
                        </div>
                        <div className='text-right tabular-nums'>
                          <p className='text-xs font-medium text-zinc-200'>{player.contractUntil}</p>
                          <p className='text-[11px] text-zinc-400'>
                            {player.daysRemaining <= 0 ? 'Utgånget / idag' : `${player.daysRemaining} dgr kvar`}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
