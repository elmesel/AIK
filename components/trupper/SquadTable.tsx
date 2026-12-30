'use client';

import { useMemo, useState } from 'react';
import type { PositionRole, SquadPlayer } from '@/data/squad';
import { monthsRemainingIso } from '@/lib/squadMetrics';
import { NationalityBadges } from '../CountryFlag';

type SortKey = 'position' | 'contractUntil' | 'marketValueEur' | 'name';

const POSITIONS: PositionRole[] = ['Målvakt', 'Försvarare', 'Mittfältare', 'Anfallare'];

function formatEur(value: number | null | undefined): string {
  if (value == null) return '–';
  if (value < 100_000) {
    return `${Math.round(value / 1_000).toLocaleString('sv-SE')} k€`;
  }
  return `${(value / 1_000_000).toLocaleString('sv-SE', {
    minimumFractionDigits: value < 1_000_000 ? 2 : 1,
    maximumFractionDigits: 2,
  })} M€`;
}

function calcAge(birthDate: string | null, referenceDateIso: string): number | null {
  if (!birthDate) return null;
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const [ry, rm, rd] = referenceDateIso.split('-').map(Number);
  if (!by || !bm || !bd || !ry || !rm || !rd) return null;

  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) age -= 1;
  return age;
}

interface SquadTableProps {
  players: SquadPlayer[];
  referenceDateIso: string;
  showFinancials?: boolean;
  financialsLabel?: string;
  defaultGroupByPosition?: boolean;
}

export function SquadTable({
  players,
  referenceDateIso,
  showFinancials = true,
  financialsLabel = 'Uppsk. värde',
  defaultGroupByPosition = true,
}: SquadTableProps) {
  const [selectedPosition, setSelectedPosition] = useState<'Alla' | PositionRole>('Alla');
  const [onlyAcademy, setOnlyAcademy] = useState(false);
  const [groupByPosition, setGroupByPosition] = useState(defaultGroupByPosition);
  const [sortBy, setSortBy] = useState<SortKey>('contractUntil');

  const filtered = useMemo(() => {
    const list = players.filter((p) => {
      if (selectedPosition !== 'Alla' && p.positionRole !== selectedPosition) return false;
      if (onlyAcademy && !p.academyProduct) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'sv');
      if (sortBy === 'marketValueEur') return (b.marketValueEur ?? -1) - (a.marketValueEur ?? -1);
      if (sortBy === 'position') {
        return POSITIONS.indexOf(a.positionRole) - POSITIONS.indexOf(b.positionRole) || a.name.localeCompare(b.name, 'sv');
      }
      const aDate = a.contractUntil ?? '9999-99-99';
      const bDate = b.contractUntil ?? '9999-99-99';
      return aDate.localeCompare(bDate) || a.name.localeCompare(b.name, 'sv');
    });
  }, [players, selectedPosition, onlyAcademy, sortBy]);

  const groups = useMemo(() => {
    if (!groupByPosition) return [{ role: null, rows: filtered }];
    const roles = selectedPosition === 'Alla' ? POSITIONS : [selectedPosition];
    return roles.map((role) => ({ role, rows: filtered.filter((p) => p.positionRole === role) })).filter((g) => g.rows.length > 0);
  }, [filtered, groupByPosition, selectedPosition]);

  return (
    <div className='space-y-5'>
      {/* Filter & kontroller */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap gap-1.5'>
          {(['Alla', ...POSITIONS] as const).map((pos) => (
            <button
              key={pos}
              type='button'
              onClick={() => setSelectedPosition(pos)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedPosition === pos ? 'bg-[#ffdf00] text-zinc-950' : 'border border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              {pos}
            </button>
          ))}
        </div>

        <div className='flex flex-wrap items-center gap-3 text-xs'>
          <label className='inline-flex cursor-pointer items-center gap-2 text-zinc-300'>
            <input
              type='checkbox'
              checked={onlyAcademy}
              onChange={(e) => setOnlyAcademy(e.target.checked)}
              className='rounded border-white/20 bg-white/10'
            />
            Endast akademi
          </label>

          <label className='inline-flex cursor-pointer items-center gap-2 text-zinc-300'>
            <input
              type='checkbox'
              checked={groupByPosition}
              onChange={(e) => setGroupByPosition(e.target.checked)}
              className='rounded border-white/20 bg-white/10'
            />
            Dela upp per lagdel
          </label>

          <div className='relative'>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className='appearance-none rounded-lg border border-white/15 bg-white/5 py-1.5 pr-8 pl-3 text-xs font-semibold text-white transition focus:border-accent/60 focus:outline-none'
              aria-label='Sortera spelare'
            >
              <option value='contractUntil' className='bg-anthracite'>
                Kontraktslut
              </option>
              <option value='marketValueEur' className='bg-anthracite'>
                Marknadsvärde (ej officiellt)
              </option>
              <option value='name' className='bg-anthracite'>
                Namn (A–Ö)
              </option>
              <option value='position' className='bg-anthracite'>
                Lagdel
              </option>
            </select>
            <svg
              aria-hidden='true'
              viewBox='0 0 20 20'
              fill='currentColor'
              className='pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-white/70'
            >
              <path
                fillRule='evenodd'
                d='M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z'
                clipRule='evenodd'
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Grupperade eller samlade tabeller */}
      {groups.map(({ role, rows }) => (
        <div key={role ?? 'all'} className='overflow-x-auto rounded-xl border border-white/10 bg-white/3'>
          {role && (
            <div className='flex items-center justify-between border-b border-white/10 bg-white/4 px-4 py-2.5'>
              <span className='text-xs font-bold tracking-wide text-white uppercase'>{role}</span>
              <span className='text-xs text-zinc-400'>{rows.length} spelare</span>
            </div>
          )}

          <table className='w-full text-left text-sm'>
            <thead className='border-b border-white/10 text-xs text-zinc-400 uppercase'>
              <tr>
                <th className='px-4 py-2.5 font-medium'>Spelare</th>
                {!role && <th className='px-4 py-2.5 font-medium'>Lagdel</th>}
                <th className='px-4 py-2.5 font-medium'>Ålder</th>
                <th className='px-4 py-2.5 font-medium'>Kontrakt till</th>
                {showFinancials && <th className='px-4 py-2.5 font-medium'>{financialsLabel}</th>}
                <th className='px-4 py-2.5 font-medium'>Status / Källa</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-white/10'>
              {rows.map((p) => {
                const age = calcAge(p.birthDate, referenceDateIso);
                const monthsLeft = monthsRemainingIso(p.contractUntil, referenceDateIso);
                const expiringSoon = monthsLeft !== null && monthsLeft <= 18;

                return (
                  <tr key={p.id} className='hover:bg-white/3'>
                    <td className='px-4 py-2.5 font-medium text-white'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <NationalityBadges nationalities={p.nationality} />
                        <span>{p.name}</span>
                        {p.academyProduct && (
                          <span className='rounded-full bg-[#ffdf00]/15 px-2 py-0.5 text-[11px] font-semibold text-[#ffdf00]'>Akademi</span>
                        )}
                      </div>
                    </td>
                    {!role && <td className='px-4 py-2.5 text-zinc-300'>{p.positionRole}</td>}
                    <td className='px-4 py-2.5 text-zinc-300 tabular-nums'>{age !== null ? `${age} år` : '–'}</td>
                    <td className='px-4 py-2.5 tabular-nums'>
                      <span className={expiringSoon ? 'font-medium text-amber-300' : 'text-zinc-300'}>{p.contractUntil ?? '–'}</span>
                    </td>
                    {showFinancials && <td className='px-4 py-2.5 text-zinc-200 tabular-nums'>{formatEur(p.marketValueEur)}</td>}
                    <td className='px-4 py-2.5 text-xs text-zinc-400'>
                      {p.status === 'on_loan' ? 'Utlånad · ' : ''}
                      {p.sourceNote ?? 'Trupplista'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
