'use client';

import { useMemo, useState } from 'react';
import type { FeeSourceType, TransferDirection, TransferRecord } from '../data/transferHistory';

type DirectionFilter = 'all' | TransferDirection;
type YearFilter = 'all' | string;

const SOURCE_LABELS: Record<FeeSourceType, string> = {
  official_report: 'Årsredovisning',
  press_release: 'Pressmeddelande',
  estimate: 'Uppskattning',
  undisclosed: 'Ej officiell',
};

function formatMsek(value: number | null): string {
  if (value === null) return '–';
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MSEK`;
}

function cleanSourceTitle(sourceNote?: string): string | undefined {
  if (!sourceNote) return undefined;
  return (
    sourceNote
      .replace(/AIK_(Dam_)?Overgangar_2024_2026\.xlsx\s*/i, '')
      .replace(/^\(|\)$/g, '')
      .trim() || undefined
  );
}

export function TransfersTableSection({
  title,
  subtitle,
  badgeVariant,
  transfers,
  initialLimit = 8,
}: {
  title: string;
  subtitle?: string;
  badgeVariant: 'men' | 'women';
  transfers: TransferRecord[];
  initialLimit?: number;
}) {
  const [showAll, setShowAll] = useState(false);
  const [directionFilter, setDirectionFilter] = useState<DirectionFilter>('all');
  const [yearFilter, setYearFilter] = useState<YearFilter>('all');

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(transfers.map((t) => t.date.slice(0, 4))));
    return years.sort((a, b) => b.localeCompare(a));
  }, [transfers]);

  const inCount = transfers.filter((t) => t.direction === 'in').length;
  const outCount = transfers.filter((t) => t.direction === 'out').length;
  const verifiedCount = transfers.filter((t) => t.feeSourceType === 'official_report' || t.feeSourceType === 'press_release').length;
  const undisclosedCount = transfers.filter((t) => t.feeSourceType === 'undisclosed' || t.feeMsek === null).length;

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      const matchesDirection = directionFilter === 'all' || t.direction === directionFilter;
      const matchesYear = yearFilter === 'all' || t.date.startsWith(yearFilter);
      return matchesDirection && matchesYear;
    });
  }, [transfers, directionFilter, yearFilter]);

  const hasMore = filteredTransfers.length > initialLimit;
  const visibleTransfers = showAll || !hasMore ? filteredTransfers : filteredTransfers.slice(0, initialLimit);

  function handleDirectionChange(next: DirectionFilter) {
    setDirectionFilter(next);
    setShowAll(false);
  }

  function handleYearChange(next: YearFilter) {
    setYearFilter(next);
    setShowAll(false);
  }

  return (
    <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
      <div className='mb-5 flex flex-wrap items-start justify-between gap-3'>
        <div>
          <div className='flex flex-wrap items-center gap-3'>
            <span
              className={
                badgeVariant === 'men'
                  ? 'rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'
                  : 'rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-bold text-white'
              }
            >
              {title}
            </span>
            <span className='text-sm text-zinc-400'>{transfers.length} registrerade affärer</span>
          </div>
          {subtitle && <p className='mt-2 text-xs text-zinc-400'>{subtitle}</p>}
        </div>

        {transfers.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 text-xs tabular-nums'>
            <span className='rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300'>{inCount} in</span>
            <span className='rounded-full bg-rose-500/15 px-3 py-1 text-rose-300'>{outCount} ut</span>
            <span className='rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300'>{verifiedCount} verifierade källor</span>
            {undisclosedCount > 0 && (
              <span className='rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-400'>{undisclosedCount} ej officiellt belopp</span>
            )}
          </div>
        )}
      </div>

      {transfers.length > 0 && (
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          {/* Riktningsfilter */}
          <div className='flex flex-wrap items-center gap-2'>
            {(
              [
                { key: 'all', label: `Alla (${transfers.length})` },
                { key: 'in', label: `In (${inCount})` },
                { key: 'out', label: `Ut (${outCount})` },
              ] as const
            ).map((tab) => {
              const active = directionFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type='button'
                  onClick={() => handleDirectionChange(tab.key)}
                  className={
                    active
                      ? 'rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-anthracite transition'
                      : 'rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Årsfilter (samma stil som LeagueEconomyMatrix) */}
          {availableYears.length > 1 && (
            <label className='flex items-center gap-2 text-xs text-white/70'>
              <span>Säsong</span>
              <div className='relative'>
                <select
                  aria-label={`Filtrera år för ${title}`}
                  value={yearFilter}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className='appearance-none rounded-lg border border-white/15 bg-white/5 py-1.5 pr-8 pl-3 text-xs font-semibold text-white transition focus:border-accent/60 focus:outline-none'
                >
                  <option value='all' className='bg-anthracite'>
                    Alla år
                  </option>
                  {availableYears.map((year) => (
                    <option key={year} value={year} className='bg-anthracite'>
                      {year}
                    </option>
                  ))}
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
            </label>
          )}
        </div>
      )}

      {filteredTransfers.length === 0 ? (
        <div className='rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-400'>Inga övergångar matchar det valda filtret.</div>
      ) : (
        <>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-white/10 text-xs text-zinc-400 uppercase'>
                <tr>
                  <th className='py-3 pr-4 font-medium'>Datum</th>
                  <th className='py-3 pr-4 font-medium'>Spelare</th>
                  <th className='py-3 pr-4 font-medium'>Riktning</th>
                  <th className='py-3 pr-4 font-medium'>Klubb</th>
                  <th className='py-3 pr-4 font-medium'>Belopp</th>
                  <th className='py-3 font-medium'>Källtyp</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-white/10'>
                {visibleTransfers.map((t) => {
                  const isUndisclosed = t.feeMsek === null || t.feeSourceType === 'undisclosed';
                  const feeTitle = cleanSourceTitle(t.sourceNote) || (isUndisclosed ? 'Övergångssumma ej officiellt redovisad' : undefined);

                  return (
                    <tr key={t.id}>
                      <td className='py-3 pr-4 text-zinc-300 tabular-nums'>{t.date}</td>
                      <td className='py-3 pr-4 font-medium text-white'>{t.playerName}</td>
                      <td className='py-3 pr-4'>
                        <span
                          className={
                            t.direction === 'in'
                              ? 'rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300'
                              : 'rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-300'
                          }
                        >
                          {t.direction === 'in' ? 'In' : 'Ut'}
                        </span>
                      </td>
                      <td className='py-3 pr-4 text-zinc-300'>{t.counterpartyClub}</td>
                      <td className='py-3 pr-4 text-zinc-200 tabular-nums' title={feeTitle}>
                        {isUndisclosed ? (
                          <span className='inline-flex rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300'>
                            Ej officiellt
                          </span>
                        ) : t.direction === 'in' ? (
                          `${formatMsek(t.feeMsek)} (brutto)`
                        ) : (
                          formatMsek(t.feeMsek)
                        )}
                      </td>
                      <td className='py-3 text-xs text-zinc-400'>{isUndisclosed ? '–' : SOURCE_LABELS[t.feeSourceType]}</td>{' '}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMore && (
            <div className='mt-4 flex justify-center'>
              <button
                type='button'
                onClick={() => setShowAll((prev) => !prev)}
                className='rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10'
              >
                {showAll ? 'Visa färre' : `Visa alla ${filteredTransfers.length} affärer`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
