'use client';

import { useMemo, useState } from 'react';
import type { TransferRecord } from '../data/transferHistory';

function formatFeeMsek(value: number | null): string {
  if (value === null) return '–';
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MSEK`;
}

function getTransferYear(t: TransferRecord): string {
  return t.date.slice(0, 4);
}

export function TransfersTableSection({
  title,
  subtitle,
  badgeVariant,
  transfers,
  initialLimit = 8,
}: {
  title: string;
  subtitle: string;
  badgeVariant: 'men' | 'women';
  transfers: TransferRecord[];
  initialLimit?: number;
}) {
  const [directionFilter, setDirectionFilter] = useState<'all' | 'in' | 'out'>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [showAll, setShowAll] = useState(false);

  const years = useMemo(() => {
    const unique = Array.from(new Set(transfers.map(getTransferYear)));
    return unique.sort((a, b) => Number(b) - Number(a));
  }, [transfers]);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (directionFilter !== 'all' && t.direction !== directionFilter) return false;
      if (yearFilter !== 'all' && getTransferYear(t) !== yearFilter) return false;
      return true;
    });
  }, [transfers, directionFilter, yearFilter]);

  const summary = useMemo(() => {
    let feeSum = 0;
    let feeCount = 0;
    let undisclosedCount = 0;
    let inCount = 0;
    let outCount = 0;

    for (const t of filteredTransfers) {
      if (t.direction === 'in') inCount += 1;
      if (t.direction === 'out') outCount += 1;

      if (t.feeMsek === null || t.feeSourceType === 'undisclosed') {
        undisclosedCount += 1;
      } else {
        feeSum += t.feeMsek;
        feeCount += 1;
      }
    }

    return {
      total: filteredTransfers.length,
      inCount,
      outCount,
      feeSum,
      feeCount,
      undisclosedCount,
    };
  }, [filteredTransfers]);

  const visibleTransfers = showAll ? filteredTransfers : filteredTransfers.slice(0, initialLimit);
  const hasMore = filteredTransfers.length > initialLimit;
  const hasActiveFilter = directionFilter !== 'all' || yearFilter !== 'all';

  const badgeClass = badgeVariant === 'men' ? 'bg-[#ffdf00] text-zinc-950' : 'border border-white/20 bg-white/10 text-white';

  const directionLabel = directionFilter === 'all' ? 'Alla riktningar' : directionFilter === 'in' ? 'In' : 'Ut';
  const yearLabel = yearFilter === 'all' ? 'Alla år' : yearFilter;

  return (
    <section className='rounded-2xl border border-white/10 bg-anthracite p-6 text-white shadow-sm'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div>
          <div className='flex flex-wrap items-center gap-3'>
            <span className={`rounded-full px-3.5 py-1 text-xs font-bold ${badgeClass}`}>{badgeVariant === 'men' ? 'Herr' : 'Dam'}</span>
            <h2 className='font-display text-xl font-bold text-white'>{title}</h2>
          </div>
          <p className='mt-2 text-xs text-zinc-400'>{subtitle}</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <div className='inline-flex rounded-full border border-white/15 bg-white/5 p-0.5 text-xs'>
            {(
              [
                { id: 'all', label: 'Alla' },
                { id: 'in', label: 'In' },
                { id: 'out', label: 'Ut' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type='button'
                onClick={() => {
                  setDirectionFilter(opt.id);
                  setShowAll(false);
                }}
                className={
                  directionFilter === opt.id
                    ? 'rounded-full bg-accent px-3 py-1 font-semibold text-anthracite transition'
                    : 'rounded-full px-3 py-1 text-zinc-300 transition hover:text-white'
                }
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            aria-label={`Filtrera år för ${title}`}
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setShowAll(false);
            }}
            className='rounded-full border border-white/15 bg-zinc-900 px-3.5 py-1.5 text-xs text-zinc-200 focus:border-accent focus:outline-none'
          >
            <option value='all'>Alla år</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filtersummering */}
      <div className='mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-zinc-300'>
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums'>
          <span>
            <strong className='font-semibold text-white'>{summary.total}</strong> träffar
            {hasActiveFilter ? ` (${directionLabel} · ${yearLabel})` : ''}
          </span>
          <span className='text-zinc-400'>
            In: {summary.inCount} · Ut: {summary.outCount}
          </span>
        </div>

        <div className='flex flex-wrap items-center gap-3 tabular-nums'>
          {badgeVariant === 'men' ? (
            <span>
              Summerat belopp (uppsk. brutto):{' '}
              <strong className='font-semibold text-white'>{summary.feeCount > 0 ? formatFeeMsek(summary.feeSum) : '–'}</strong>
            </span>
          ) : (
            <span className='rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-zinc-200'>
              Ej officiellt i {summary.undisclosedCount} av {summary.total}
            </span>
          )}

          {hasActiveFilter && (
            <button
              type='button'
              onClick={() => {
                setDirectionFilter('all');
                setYearFilter('all');
                setShowAll(false);
              }}
              className='text-[11px] font-medium text-accent underline-offset-2 hover:underline'
            >
              Rensa filter
            </button>
          )}
        </div>
      </div>

      {/* Tabell */}
      <div className='mt-4 overflow-x-auto'>
        <table className='w-full min-w-160 border-collapse text-left text-sm'>
          <thead>
            <tr className='border-b border-white/10 text-xs tracking-wide text-zinc-400 uppercase'>
              <th className='py-2.5 pr-4 font-semibold'>Datum</th>
              <th className='py-2.5 pr-4 font-semibold'>Spelare</th>
              <th className='py-2.5 pr-4 font-semibold'>Riktning</th>
              <th className='py-2.5 pr-4 font-semibold'>Motpart</th>
              <th className='py-2.5 text-right font-semibold'>Belopp</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-white/10'>
            {visibleTransfers.length === 0 ? (
              <tr>
                <td colSpan={5} className='py-8 text-center text-xs text-zinc-400'>
                  Inga övergångar matchar valt filter.
                </td>
              </tr>
            ) : (
              visibleTransfers.map((t) => {
                const isUndisclosed = t.feeMsek === null || t.feeSourceType === 'undisclosed';
                const feeTitle = t.sourceNote || (isUndisclosed ? 'Övergångssumma ej officiellt redovisad' : undefined);

                return (
                  <tr key={t.id} className='transition hover:bg-white/3'>
                    <td className='py-3 pr-4 text-xs text-zinc-400 tabular-nums whitespace-nowrap'>
                      {t.date} · {t.window}
                    </td>
                    <td className='py-3 pr-4 font-medium text-white'>
                      <div>{t.playerName}</div>
                      {t.sourceNote && <div className='mt-0.5 text-[11px] text-zinc-400'>{t.sourceNote}</div>}
                    </td>
                    <td className='py-3 pr-4 whitespace-nowrap'>
                      <span
                        className={
                          t.direction === 'in'
                            ? 'inline-flex rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300'
                            : 'inline-flex rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-300'
                        }
                      >
                        {t.direction === 'in' ? 'In' : 'Ut'}
                      </span>
                    </td>
                    <td className='py-3 pr-4 text-zinc-300'>{t.counterpartyClub}</td>
                    <td className='py-3 text-right tabular-nums whitespace-nowrap' title={feeTitle}>
                      {isUndisclosed ? (
                        <span className='inline-flex rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300'>
                          Ej officiellt
                        </span>
                      ) : (
                        <span className='font-medium text-white'>{formatFeeMsek(t.feeMsek)}</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className='mt-4 flex justify-end'>
          <button
            type='button'
            onClick={() => setShowAll((prev) => !prev)}
            className='rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10'
          >
            {showAll ? `Visa färre (första ${initialLimit})` : `Visa alla (${filteredTransfers.length})`}
          </button>
        </div>
      )}
    </section>
  );
}
