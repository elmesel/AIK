'use client';

import { type EquityEntry } from '@/data/economyData';

interface EquityChartProps {
  data: EquityEntry[];
}

export default function EquityChart({ data }: EquityChartProps) {
  const maxValue = Math.max(...data.map((d) => d.equityMkr), 1);

  return (
    <section aria-label='AIK Fotbolls egna kapital över tid' className='w-full rounded-xl bg-anthracite p-6 text-white shadow-sm sm:p-10'>
      <div className='mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
            AIK Fotboll AB
          </span>
          <h2 className='mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>Eget kapital över tid</h2>
        </div>
        <p className='text-xs text-white/60'>Belopp i miljoner kronor (Mkr)</p>
      </div>

      {/* Bar chart */}
      <div className='flex h-64 items-end justify-between gap-3 border-b border-white/20 pt-8 sm:gap-6'>
        {data.map((item) => {
          const heightPercent = Math.max((item.equityMkr / maxValue) * 100, 2);
          const isPositive = item.equityMkr >= 0;

          return (
            <div key={item.period} className='group flex h-full flex-1 flex-col items-center justify-end'>
              {/* Value above bar */}
              <span className='mb-2 text-xs font-semibold text-accent sm:text-sm'>{item.equityMkr.toFixed(1)}</span>

              {/* Bar */}
              <div
                style={{ height: `${heightPercent}%` }}
                className={`w-full max-w-18 rounded-t-md transition-all duration-300 ${
                  isPositive ? 'bg-accent/85 group-hover:bg-accent' : 'bg-red-400/80 group-hover:bg-red-400'
                }`}
                title={item.note ?? `${item.period}: ${item.equityMkr} Mkr`}
              />
            </div>
          );
        })}
      </div>

      {/* Years / Periods */}
      <div className='mt-3 flex justify-between gap-3 sm:gap-6'>
        {data.map((item) => (
          <div key={item.period} className='flex-1 text-center text-xs font-medium text-white/75 sm:text-sm'>
            {item.period}
          </div>
        ))}
      </div>
    </section>
  );
}
