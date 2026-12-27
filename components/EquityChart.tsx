'use client';

import { useState } from 'react';
import type { EquityEntry } from '@/data/economyData';

interface EquityChartProps {
  data: EquityEntry[];
}

// Deterministic formatter to prevent SSR/client hydration mismatches
function formatMkr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} Mkr`;
}

export default function EquityChart({ data }: EquityChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  const activeIdx = hoveredIdx ?? selectedIdx;

  const width = 920;
  const height = 290;
  const padLeft = 64;
  const padRight = 32;
  const padTop = 32;
  const padBottom = 42;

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

  const activePoint = activeIdx !== null ? points[activeIdx] : null;
  const activeLeftPct = activePoint ? (activePoint.x / width) * 100 : 0;
  const activeTopPct = activePoint ? (activePoint.y / height) * 100 : 0;

  return (
    <div className='overflow-visible rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:p-8'>
      <div className='mb-5 flex flex-wrap items-end justify-between gap-3'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-accent uppercase'>
            2013–Q3 2026
          </span>
          <h2 className='mt-2 font-display text-xl font-bold text-white sm:text-2xl'>Eget kapital över tid (Mkr)</h2>
          <p className='mt-1 flex items-center gap-2 text-xs text-white/65'>
            <span className='inline-block h-2.5 w-2.5 rounded-full border-2 border-accent bg-anthracite' />
            Hovra eller klicka på en punkt för detaljer
          </p>
        </div>
        <span className='text-xs text-white/60'>Q3 2026 avser per 30 sep</span>
      </div>

      <div className='relative w-full overflow-x-clip'>
        <div className='relative min-w-[640px]'>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className='h-auto w-full'
            role='img'
            aria-label='Linjegraf över AIK Fotboll AB:s egna kapital 2013 till Q3 2026'
            onClick={() => setSelectedIdx(null)}
          >
            <defs>
              <linearGradient id='equityAreaGradDark' x1='0' y1='0' x2='0' y2='1'>
                <stop offset='0%' stopColor='#ffe000' stopOpacity='0.22' />
                <stop offset='100%' stopColor='#ffe000' stopOpacity='0.0' />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines and Y-axis labels */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              return (
                <g key={tick}>
                  <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke='rgba(255,255,255,0.1)' strokeDasharray='3 3' strokeWidth='1' />
                  <text x={padLeft - 12} y={y + 4} textAnchor='end' fontSize='11' className='fill-white/55 tabular-nums'>
                    {tick} Mkr
                  </text>
                </g>
              );
            })}

            {/* Vertical guide line for the active point */}
            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + chartH}
                stroke='rgba(255,224,0,0.35)'
                strokeDasharray='4 4'
                strokeWidth='1'
              />
            )}

            {/* Shaded area under the line */}
            <path d={areaPath} fill='url(#equityAreaGradDark)' />

            {/* Main equity line */}
            <path d={linePath} fill='none' stroke='#ffe000' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round' />

            {/* Data points */}
            {points.map((p, i) => {
              const isActive = activeIdx === i;
              return (
                <g
                  key={p.period}
                  className='cursor-pointer'
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx((prev) => (prev === i ? null : i));
                  }}
                >
                  {/* Invisible larger hit target for easier hovering/clicking */}
                  <circle cx={p.x} cy={p.y} r='16' fill='transparent' />

                  <circle cx={p.x} cy={p.y} r={isActive ? 10 : 7} fill='#ffe000' fillOpacity={isActive ? 0.28 : 0.14} />
                  <circle cx={p.x} cy={p.y} r={isActive ? 5.5 : 4} fill={isActive ? '#ffe000' : '#2a2e33'} stroke='#ffe000' strokeWidth='2' />

                  {/* Show evenly spaced X-axis labels plus key milestone years */}
                  {(i % 2 === 0 || i === points.length - 1 || p.period === '2017' || p.period === 'Q3 2026') && (
                    <text x={p.x} y={height - 14} textAnchor='middle' fontSize='11' className={isActive ? 'fill-accent font-bold' : 'fill-white/65'}>
                      {p.period}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive hover / click popup */}
          {activePoint &&
            (() => {
              const placeBelow = activeTopPct < 52;
              const clampedLeftPct = Math.min(80, Math.max(20, activeLeftPct));
              const transform = placeBelow ? 'translate(-50%, 16px)' : 'translate(-50%, calc(-100% - 16px))';

              return (
                <div
                  role='dialog'
                  aria-label={`Detaljer för ${activePoint.period}`}
                  style={{
                    left: `${clampedLeftPct}%`,
                    top: `${activeTopPct}%`,
                    transform,
                  }}
                  className={`absolute z-30 w-64 rounded-lg border border-accent/60 bg-[#1a1d21] p-3.5 text-xs text-white shadow-2xl ${
                    selectedIdx !== null ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <div className='flex items-start justify-between gap-2'>
                    <div>
                      <p className='font-semibold text-accent'>{activePoint.period}</p>
                      <p className='mt-0.5 text-base font-bold text-white tabular-nums'>{formatMkr(activePoint.equityMkr)}</p>
                    </div>
                    {selectedIdx !== null && (
                      <button
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIdx(null);
                        }}
                        className='rounded px-1.5 py-0.5 text-white/70 transition hover:bg-white/10 hover:text-white'
                        aria-label='Stäng popup'
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {activePoint.note && <p className='mt-2 leading-relaxed text-white/85'>{activePoint.note}</p>}

                  {activePoint.source && <p className='mt-2 border-t border-white/10 pt-2 text-[11px] text-white/60'>Källa: {activePoint.source}</p>}
                </div>
              );
            })()}
        </div>
      </div>
    </div>
  );
}
