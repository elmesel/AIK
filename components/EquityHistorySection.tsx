'use client';

import { useState } from 'react';
import type { EquityEntry } from '@/data/economyData';

interface EquityHistorySectionProps {
  data: EquityEntry[];
}

const INITIAL_VISIBLE = 5;

// Deterministic formatter to prevent SSR/client hydration mismatches
function formatMkr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} Mkr`;
}

export default function EquityHistorySection({ data }: EquityHistorySectionProps) {
  const [showAll, setShowAll] = useState(false);

  // Show newest years first in the table
  const sortedDesc = [...data].reverse();
  const visibleRows = showAll ? sortedDesc : sortedDesc.slice(0, INITIAL_VISIBLE);

  return (
    <section className='overflow-hidden rounded-xl border border-line bg-surface shadow-sm'>
      <div className='flex items-center justify-between border-b border-line px-6 py-4'>
        <h2 className='font-display text-lg font-bold text-ink'>Periodisk historik</h2>
        <span className='text-xs text-muted'>
          Visar {visibleRows.length} av {sortedDesc.length} perioder
        </span>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full text-left text-sm'>
          <thead className='border-b border-line bg-paper/70 text-[11px] font-semibold tracking-wider text-muted uppercase'>
            <tr>
              <th className='px-6 py-3.5'>Period</th>
              <th className='px-6 py-3.5'>Eget kapital</th>
              <th className='px-6 py-3.5'>Förändring &amp; Drivkrafter</th>
              <th className='px-6 py-3.5'>Källa</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-line/80'>
            {visibleRows.map((row) => (
              <tr key={row.period} className='transition-colors hover:bg-paper/50'>
                <td className='whitespace-nowrap px-6 py-4 font-semibold text-ink'>{row.period}</td>
                <td className='whitespace-nowrap px-6 py-4 font-medium tabular-nums text-ink'>{formatMkr(row.equityMkr)}</td>
                <td className='px-6 py-4 text-muted'>{row.note ?? '—'}</td>
                <td className='whitespace-nowrap px-6 py-4 text-xs text-muted'>{row.source ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sortedDesc.length > INITIAL_VISIBLE && (
        <div className='border-t border-line bg-surface px-6 py-4'>
          <button
            type='button'
            onClick={() => setShowAll((prev) => !prev)}
            className='w-full rounded-lg border border-line bg-paper/60 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-paper'
          >
            {showAll ? `Visa färre (${INITIAL_VISIBLE} senaste)` : `Visa alla (${sortedDesc.length} år)`}
          </button>
        </div>
      )}
    </section>
  );
}
