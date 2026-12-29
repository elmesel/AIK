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
            <span className='rounded-full bg-white/10 px-3 py-1 text-zinc-200'>{inCount} in</span>
            <span className='rounded-full bg-[#ffdf00]/15 px-3 py-1 text-[#ffdf00]'>{outCount} ut</span>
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

          {/* Årsfilter */}
          {availableYears.length > 1 && (
            <div className='flex flex-wrap items-center gap-1.5'>
              <button
                type='button'
                onClick={() => handleYearChange('all')}
                className={
                  yearFilter === 'all'
                    ? 'rounded-full bg-white px-3 py-1 text-xs font-semibold text-anthracite transition'
                    : 'rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10'
                }
              >
                Alla år
              </button>
              {availableYears.map((year) => {
                const active = yearFilter === year;
                return (
                  <button
                    key={year}
                    type='button'
                    onClick={() => handleYearChange(year)}
                    className={
                      active
                        ? 'rounded-full bg-white px-3 py-1 text-xs font-semibold text-anthracite transition tabular-nums'
                        : 'rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/10 tabular-nums'
                    }
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {filteredTransfers.length === 0 ? (
        <div className='rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-400'>Inga övergångar matchar det valda filtret.</div>
      ) : (
        <>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-white/10 text-xs uppercase text-zinc-400'>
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
                {visibleTransfers.map((t) => (
                  <tr key={t.id}>
                    <td className='py-3 pr-4 text-zinc-300 tabular-nums'>{t.date}</td>
                    <td className='py-3 pr-4 font-medium text-white'>{t.playerName}</td>
                    <td className='py-3 pr-4'>
                      <span
                        className={
                          t.direction === 'out'
                            ? 'rounded-full bg-[#ffdf00]/15 px-2.5 py-0.5 text-xs font-semibold text-[#ffdf00]'
                            : 'rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-200'
                        }
                      >
                        {t.direction === 'out' ? 'Ut' : 'In'}
                      </span>
                    </td>
                    <td className='py-3 pr-4 text-zinc-300'>{t.counterpartyClub}</td>
                    <td className='py-3 pr-4 text-zinc-200 tabular-nums'>
                      {t.feeMsek !== null && t.direction === 'out' ? `${formatMsek(t.feeMsek)} (brutto)` : formatMsek(t.feeMsek)}
                    </td>
                    <td className='py-3 text-xs text-zinc-400'>{SOURCE_LABELS[t.feeSourceType]}</td>
                  </tr>
                ))}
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
