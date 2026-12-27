'use client';

import type { EquityEntry } from '@/data/economyData';

interface EquityChartProps {
  data: EquityEntry[];
}

export default function EquityChart({ data }: EquityChartProps) {
  if (!data || data.length === 0) return null;

  const width = 920;
  const height = 280;
  const padLeft = 56;
  const padRight = 28;
  const padTop = 28;
  const padBottom = 40;

  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxVal = Math.max(150, Math.ceil(Math.max(...data.map((d) => d.equityMkr)) / 50) * 50);
  const yTicks = [0, 50, 100, maxVal].filter((v, i, arr) => arr.indexOf(v) === i);

  const getX = (index: number) => (data.length === 1 ? padLeft + chartW / 2 : padLeft + (index / (data.length - 1)) * chartW);

  const getY = (val: number) => padTop + chartH - (Math.max(0, val) / maxVal) * chartH;

  const points = data.map((d, i) => ({
    x: getX(i),
    y: getY(d.equityMkr),
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(
    1,
  )} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;

  return (
    <div className='rounded-lg border border-line bg-surface p-6 shadow-sm'>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-2'>
        <div>
          <h2 className='text-base font-bold text-ink'>Eget kapital över tid (Mkr)</h2>
          <p className='mt-1 flex items-center gap-2 text-xs text-muted'>
            <span className='inline-block h-2.5 w-2.5 rounded-full border-2 border-[#ffdf00] bg-zinc-900' />
            Eget kapital · AIK Fotboll AB
          </p>
        </div>
        <span className='text-xs text-muted'>Q3 2026 avser per 30 sep</span>
      </div>

      <div className='w-full overflow-x-auto'>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className='h-auto w-full min-w-160'
          role='img'
          aria-label='Linjegraf över AIK Fotboll AB:s egna kapital 2013 till Q3 2026'
        >
          <defs>
            <linearGradient id='equityAreaGrad' x1='0' y1='0' x2='0' y2='1'>
              <stop offset='0%' stopColor='#18181b' stopOpacity='0.14' />
              <stop offset='100%' stopColor='#18181b' stopOpacity='0.01' />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines and Y-axis labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke='currentColor' strokeOpacity='0.1' strokeWidth='1' />
                <text x={padLeft - 12} y={y + 4} textAnchor='end' fontSize='11' fill='currentColor' fillOpacity='0.55'>
                  {tick} Mkr
                </text>
              </g>
            );
          })}

          {/* Shaded area under the line */}
          <path d={areaPath} fill='url(#equityAreaGrad)' />

          {/* Main equity line */}
          <path d={linePath} fill='none' stroke='#18181b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round' />

          {/* Data points with AIK-yellow halo */}
          {points.map((p, i) => (
            <g key={p.period}>
              <circle cx={p.x} cy={p.y} r='7' fill='#ffdf00' fillOpacity='0.35' />
              <circle cx={p.x} cy={p.y} r='4' fill='#18181b' stroke='#ffdf00' strokeWidth='1.5'>
                <title>
                  {p.period}:{' '}
                  {p.equityMkr.toLocaleString('sv-SE', {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}{' '}
                  Mkr{p.note ? ` – ${p.note}` : ''}
                </title>
              </circle>

              {/* Show evenly spaced X-axis labels plus key milestone years */}
              {(i % 2 === 0 || i === points.length - 1 || p.period === '2017' || p.period === 'Q3 2026') && (
                <text x={p.x} y={height - 14} textAnchor='middle' fontSize='11' fill='currentColor' fillOpacity='0.65'>
                  {p.period}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
