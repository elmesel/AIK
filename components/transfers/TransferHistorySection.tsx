'use client';

import { useState } from 'react';
import type { AnnualTransferSummary } from '@/data/transferHistory';

interface TransferHistorySectionProps {
  summaries: AnnualTransferSummary[];
}

const INITIAL_VISIBLE_COUNT = 7;

function formatMsek(value: number | null): string {
  if (value === null) return '–';
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MSEK`;
}

export function TransferHistorySection({ summaries }: TransferHistorySectionProps) {
  const [showAllRows, setShowAllRows] = useState(false);

  // Newest first for the table (e.g. 2026 -> 2013)
  const sortedDesc = [...summaries].sort((a, b) => b.year - a.year);
  const visibleRows = showAllRows ? sortedDesc : sortedDesc.slice(0, INITIAL_VISIBLE_COUNT);

  // Oldest first for the bar chart (2013 -> 2026), always on one single row
  const chartData = [...summaries].filter((r) => r.netMsek !== null).sort((a, b) => a.year - b.year);

  const maxPositive = Math.max(1, ...chartData.map((d) => (d.netMsek && d.netMsek > 0 ? d.netMsek : 0)));
  const maxNegative = Math.max(1, ...chartData.map((d) => (d.netMsek && d.netMsek < 0 ? Math.abs(d.netMsek) : 0)));

  const POS_HEIGHT = 160;
  const NEG_HEIGHT = 40;

  return (
    <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
      <div className='mb-5 flex flex-wrap items-center gap-3'>
        <span className='rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'>Transfernetto per år</span>
        <span className='text-sm text-zinc-400'>2013–2026 · AIK Fotboll AB</span>
      </div>

      {/* Bar chart – all years on a single row */}
      {chartData.length > 0 && (
        <div className='mb-8 overflow-x-auto rounded-xl border border-white/10 bg-white/5 p-5'>
          <div className='grid min-w-[784px] grid-cols-14 items-end gap-2'>
            {chartData.map((row) => {
              const value = row.netMsek ?? 0;
              const isPositive = value >= 0;
              const isOngoing = row.status === 'Pågående';

              const posBarPx = isPositive ? Math.max(4, Math.round((value / maxPositive) * POS_HEIGHT)) : 0;
              const negBarPx = !isPositive ? Math.max(4, Math.round((Math.abs(value) / maxNegative) * NEG_HEIGHT)) : 0;

              return (
                <div key={`${row.year}-${row.squad}`} className='flex min-w-0 flex-col items-center'>
                  {/* Positive area above zero line */}
                  <div className='flex w-full flex-col items-center justify-end' style={{ height: `${POS_HEIGHT + 24}px` }}>
                    {isPositive && (
                      <>
                        <span className='mb-1 whitespace-nowrap text-[10px] font-semibold tabular-nums text-zinc-200'>
                          {value.toLocaleString('sv-SE', {
                            maximumFractionDigits: 1,
                          })}
                        </span>
                        <div
                          className={
                            isOngoing
                              ? 'w-full max-w-9 rounded-t-md border-2 border-dashed border-[#ffdf00] bg-[#ffdf00]/40'
                              : 'w-full max-w-9 rounded-t-md bg-[#ffdf00]'
                          }
                          style={{ height: `${posBarPx}px` }}
                          title={`${row.year}: ${value} MSEK${row.comment ? ` – ${row.comment}` : ''}`}
                        />
                      </>
                    )}
                  </div>

                  {/* Zero line */}
                  <div className='h-px w-full bg-white/25' />

                  {/* Negative area below zero line */}
                  <div className='flex w-full flex-col items-center justify-start' style={{ height: `${NEG_HEIGHT + 24}px` }}>
                    {!isPositive && (
                      <>
                        <div
                          className='w-full max-w-9 rounded-b-md bg-rose-400/80'
                          style={{ height: `${negBarPx}px` }}
                          title={`${row.year}: ${value} MSEK${row.comment ? ` – ${row.comment}` : ''}`}
                        />
                        <span className='mt-1 whitespace-nowrap text-[10px] font-semibold tabular-nums text-rose-300'>
                          {value.toLocaleString('sv-SE', {
                            maximumFractionDigits: 1,
                          })}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Year label */}
                  <span className='mt-2 whitespace-nowrap text-[11px] font-medium text-zinc-300'>
                    {row.year}
                    {isOngoing ? '*' : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <p className='mt-4 text-[11px] text-zinc-400'>
            * Pågående år (ackumulerat Q1–Q3 2026). Alla belopp i MSEK. Håll pekaren över en stapel för större händelser.
          </p>
        </div>
      )}

      {/* Table */}
      <div className='overflow-x-auto'>
        <table className='w-full text-left text-sm'>
          <thead className='border-b border-white/10 text-xs uppercase text-zinc-400'>
            <tr>
              <th className='py-3 pr-4 font-medium'>År</th>
              <th className='py-3 pr-4 font-medium'>Netto</th>
              <th className='py-3 pr-4 font-medium'>Kommentar / Större händelser</th>
              <th className='py-3 font-medium'>Källa</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-white/10'>
            {visibleRows.map((row) => (
              <tr key={`${row.year}-${row.squad}`}>
                <td className='whitespace-nowrap py-3 pr-4 font-semibold text-white'>
                  {row.year}
                  {row.status === 'Pågående' ? '*' : ''}
                </td>
                <td
                  className={
                    row.netMsek !== null && row.netMsek < 0
                      ? 'whitespace-nowrap py-3 pr-4 font-semibold text-rose-300'
                      : 'whitespace-nowrap py-3 pr-4 font-semibold text-[#ffdf00]'
                  }
                >
                  {formatMsek(row.netMsek)}
                </td>
                <td className='py-3 pr-4 text-zinc-200'>{row.comment ?? '–'}</td>
                <td className='py-3 text-xs text-zinc-400'>{row.sourceNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Expand/collapse button placed directly below the table */}
      {sortedDesc.length > INITIAL_VISIBLE_COUNT && (
        <div className='mt-4 flex justify-center'>
          <button
            type='button'
            onClick={() => setShowAllRows((prev) => !prev)}
            className='rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20'
          >
            {showAllRows ? `Visa färre (${INITIAL_VISIBLE_COUNT} senaste)` : `Visa alla (${sortedDesc.length} år)`}
          </button>
        </div>
      )}
    </section>
  );
}
