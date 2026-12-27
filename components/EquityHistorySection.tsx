'use client';

import { useState } from 'react';
import type { EquityEntry } from '@/data/economyData';

interface EquityHistorySectionProps {
  data: EquityEntry[];
}

const INITIAL_VISIBLE = 5;

export default function EquityHistorySection({ data }: EquityHistorySectionProps) {
  const [showAll, setShowAll] = useState(false);

  // Show newest years first in the table
  const sortedDesc = [...data].reverse();
  const visibleRows = showAll ? sortedDesc : sortedDesc.slice(0, INITIAL_VISIBLE);

  return (
    <section className='overflow-hidden rounded-lg border border-line bg-surface shadow-sm'>
      <div className='border-b border-line px-6 py-4'>
        <h2 className='text-base font-bold text-ink'>Periodisk historik</h2>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full text-left text-sm'>
          <thead className='border-b border-line bg-paper text-xs font-semibold tracking-wide text-muted uppercase'>
            <tr>
              <th className='px-6 py-3'>Period</th>
              <th className='px-6 py-3'>Eget kapital</th>
              <th className='px-6 py-3'>Förändring &amp; Drivkrafter</th>
              <th className='px-6 py-3'>Källa</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-line'>
            {visibleRows.map((row) => (
              <tr key={row.period} className='transition hover:bg-paper/60'>
                <td className='whitespace-nowrap px-6 py-4 font-semibold text-ink'>{row.period}</td>
                <td className='whitespace-nowrap px-6 py-4 font-medium text-ink'>
                  {row.equityMkr.toLocaleString('sv-SE', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}{' '}
                  Mkr
                </td>
                <td className='px-6 py-4 text-muted'>{row.note ?? '—'}</td>
                <td className='whitespace-nowrap px-6 py-4 text-xs text-muted'>{row.source ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sortedDesc.length > INITIAL_VISIBLE && (
        <div className='border-t border-line px-6 py-3'>
          <button
            type='button'
            onClick={() => setShowAll((prev) => !prev)}
            className='w-full rounded-md border border-line bg-paper py-2 text-xs font-semibold text-ink transition hover:bg-line/40'
          >
            {showAll ? `Visa färre (${INITIAL_VISIBLE} senaste)` : `Visa alla (${sortedDesc.length} år)`}
          </button>
        </div>
      )}
    </section>
  );
}
