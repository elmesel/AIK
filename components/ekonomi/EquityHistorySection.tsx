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
    <section className='overflow-hidden rounded-xl border border-white/10 bg-anthracite text-white shadow-sm'>
      <div className='flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-6 py-4 sm:px-8'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-accent uppercase'>
            Historik
          </span>
          <h2 className='mt-2 font-display text-xl font-bold text-white'>Periodisk historik</h2>
        </div>
        <span className='text-xs text-white/65 tabular-nums'>
          Visar {visibleRows.length} av {sortedDesc.length} perioder
        </span>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full text-left text-sm'>
          <thead className='border-b border-white/10 bg-white/4 text-[11px] font-semibold tracking-wider text-white/65 uppercase'>
            <tr>
              <th className='px-6 py-3.5 sm:px-8'>Period</th>
              <th className='px-6 py-3.5'>Eget kapital</th>
              <th className='px-6 py-3.5'>Förändring &amp; Drivkrafter</th>
              <th className='px-6 py-3.5 sm:px-8'>Källa</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-white/10'>
            {visibleRows.map((row) => (
              <tr key={row.period} className='transition-colors hover:bg-white/4'>
                <td className='whitespace-nowrap px-6 py-4 font-semibold text-accent sm:px-8'>{row.period}</td>
                <td className='whitespace-nowrap px-6 py-4 font-medium text-white tabular-nums'>{formatMkr(row.equityMkr)}</td>
                <td className='px-6 py-4 text-white/80'>{row.note ?? '—'}</td>
                <td className='whitespace-nowrap px-6 py-4 text-xs text-white/60 sm:px-8'>{row.source ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sortedDesc.length > INITIAL_VISIBLE && (
        <div className='border-t border-white/10 bg-white/2 px-6 py-4 sm:px-8'>
          <button
            type='button'
            onClick={() => setShowAll((prev) => !prev)}
            className='w-full rounded-lg border border-white/15 bg-white/6 py-2.5 text-xs font-semibold text-white transition-colors hover:border-accent/50 hover:bg-accent hover:text-anthracite'
          >
            {showAll ? `Visa färre (${INITIAL_VISIBLE} senaste)` : `Visa alla (${sortedDesc.length} år)`}
          </button>
        </div>
      )}
    </section>
  );
}
