'use client';

import { useMemo, useState } from 'react';
import type { TransferVsOperationsEntry } from '@/data/economyData';

interface TransferVsOperationsChartProps {
  data: TransferVsOperationsEntry[];
}

function formatMkr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} Mkr`;
}

export default function TransferVsOperationsChart({ data }: TransferVsOperationsChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const activeIdx = hoveredIdx ?? selectedIdx;

  const { minVal, maxVal, yTicks } = useMemo(() => {
    if (!data || data.length === 0) {
      return { minVal: -100, maxVal: 100, yTicks: [-100, -50, 0, 50, 100] };
    }

    let rawMin = 0;
    let rawMax = 0;
    data.forEach((d) => {
      rawMin = Math.min(rawMin, d.operatingResultMkr);
      rawMax = Math.max(rawMax, d.operatingResultMkr);
      if (typeof d.transferNetMkr === 'number') {
        rawMin = Math.min(rawMin, d.transferNetMkr);
        rawMax = Math.max(rawMax, d.transferNetMkr);
      }
    });

    const step = 25;
    const min = Math.min(0, Math.floor(rawMin / step) * step);
    const max = Math.max(50, Math.ceil(rawMax / step) * step);

    const ticks: number[] = [];
    for (let v = min; v <= max; v += step) {
      ticks.push(v);
    }

    return { minVal: min, maxVal: max, yTicks: ticks };
  }, [data]);

  if (!data || data.length === 0) return null;

  const width = 980;
  const height = 340;
  const padLeft = 68;
  const padRight = 28;
  const padTop = 36;
  const padBottom = 46;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const span = maxVal - minVal || 1;

  const getY = (val: number) => padTop + plotH - ((val - minVal) / span) * plotH;

  const zeroY = getY(0);
  const groupW = plotW / data.length;
  const barGap = 4;

  const activeEntry = activeIdx !== null ? data[activeIdx] : null;
  const activeCenterX = activeIdx !== null ? padLeft + activeIdx * groupW + groupW / 2 : 0;
  const activeHighVal = activeEntry
    ? Math.max(activeEntry.operatingResultMkr, typeof activeEntry.transferNetMkr === 'number' ? activeEntry.transferNetMkr : 0, 0)
    : 0;
  const activeAnchorY = activeEntry ? getY(activeHighVal) : zeroY;

  const activeLeftPct = (activeCenterX / width) * 100;
  const activeTopPct = (activeAnchorY / height) * 100;

  return (
    <section className='overflow-visible rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:p-8'>
      <div className='mb-5 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-accent uppercase'>
            Resultatdrivare · 2013–2026
          </span>
          <h2 className='mt-2 font-display text-xl font-bold text-white sm:text-2xl'>Transfernetto vs. drift (Mkr)</h2>
          <p className='mt-1 text-xs text-white/65'>
            Hovra eller klicka på en period för att se driftresultat, noteringar och eventuellt transfernetto
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-4 text-xs text-white/75'>
          <span className='inline-flex items-center gap-2'>
            <span className='h-3 w-3 rounded-sm bg-accent' />
            Transfernetto (när särredovisat)
          </span>
          <span className='inline-flex items-center gap-2'>
            <span className='h-3 w-3 rounded-sm bg-emerald-400' />
            Drift (+)
          </span>
          <span className='inline-flex items-center gap-2'>
            <span className='h-3 w-3 rounded-sm bg-rose-400' />
            Drift (−)
          </span>
        </div>
      </div>

      <div className='relative w-full overflow-x-clip'>
        <div className='relative min-w-180'>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className='h-auto w-full'
            role='img'
            aria-label='Jämförelse mellan transfernetto och driftresultat i miljoner kronor'
            onClick={() => setSelectedIdx(null)}
          >
            {/* Y-axis gridlines */}
            {yTicks.map((tick) => {
              const y = getY(tick);
              const isZero = tick === 0;
              return (
                <g key={tick}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke={isZero ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.09)'}
                    strokeDasharray={isZero ? undefined : '3 3'}
                    strokeWidth={isZero ? 1.25 : 1}
                  />
                  <text x={padLeft - 12} y={y + 4} textAnchor='end' fontSize='11' className='fill-white/55 tabular-nums'>
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* Grouped / single bars per period */}
            {data.map((entry, idx) => {
              const isActive = activeIdx === idx;
              const isDimmed = activeIdx !== null && !isActive;

              const groupX = padLeft + idx * groupW;
              const centerX = groupX + groupW / 2;

              const hasTransfer = typeof entry.transferNetMkr === 'number';
              const barW = hasTransfer ? Math.min(20, Math.max(10, groupW * 0.28)) : Math.min(28, Math.max(14, groupW * 0.42));

              const opsY = getY(entry.operatingResultMkr);
              const opsHeight = Math.abs(opsY - zeroY);
              const opsTop = Math.min(opsY, zeroY);
              const opsFill = entry.operatingResultMkr >= 0 ? '#34d399' : '#fb7185';

              const opsX = hasTransfer ? centerX + barGap / 2 : centerX - barW / 2;

              const transferX = centerX - barW - barGap / 2;
              const transferVal = hasTransfer ? entry.transferNetMkr! : 0;
              const transferY = getY(transferVal);
              const transferHeight = Math.abs(transferY - zeroY);
              const transferTop = Math.min(transferY, zeroY);

              const combined = hasTransfer ? transferVal + entry.operatingResultMkr : null;

              return (
                <g
                  key={entry.period}
                  className='cursor-pointer transition-opacity duration-150'
                  style={{ opacity: isDimmed ? 0.35 : 1 }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx((prev) => (prev === idx ? null : idx));
                  }}
                >
                  {/* Hover column hit target */}
                  <rect x={groupX} y={padTop} width={groupW} height={plotH} fill={isActive ? 'rgba(255,255,255,0.04)' : 'transparent'} rx={4} />

                  {/* Transfer net bar (only when verified/present) */}
                  {hasTransfer && <rect x={transferX} y={transferTop} width={barW} height={Math.max(2, transferHeight)} rx={3} fill='#ffe000' />}

                  {/* Operating result bar */}
                  <rect
                    x={opsX}
                    y={opsTop}
                    width={barW}
                    height={Math.max(2, opsHeight)}
                    rx={3}
                    fill={opsFill}
                    stroke={entry.isCumulative ? '#ffffff' : undefined}
                    strokeWidth={entry.isCumulative ? 1 : 0}
                    strokeDasharray={entry.isCumulative ? '2 2' : undefined}
                  />

                  {/* Period label */}
                  <text
                    x={centerX}
                    y={height - 16}
                    textAnchor='middle'
                    fontSize='11'
                    className={isActive ? 'fill-accent font-bold tabular-nums' : 'fill-white/65 tabular-nums'}
                  >
                    {entry.period}
                  </text>

                  {/* Subtle combined indicator above active group */}
                  {isActive && combined !== null && (
                    <text x={centerX} y={padTop - 12} textAnchor='middle' fontSize='10' className='fill-white/80 font-semibold tabular-nums'>
                      {`Summa: ${combined >= 0 ? '+' : ''}${formatMkr(combined)}`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Interactive hover / click popup */}
          {activeEntry &&
            (() => {
              const placeBelow = activeTopPct < 48;
              const clampedLeftPct = Math.min(80, Math.max(20, activeLeftPct));
              const transform = placeBelow ? 'translate(-50%, 16px)' : 'translate(-50%, calc(-100% - 16px))';

              const hasTransfer = typeof activeEntry.transferNetMkr === 'number';
              const combined = hasTransfer ? activeEntry.transferNetMkr! + activeEntry.operatingResultMkr : null;

              return (
                <div
                  role='dialog'
                  aria-label={`Detaljer för ${activeEntry.period}`}
                  style={{
                    left: `${clampedLeftPct}%`,
                    top: `${activeTopPct}%`,
                    transform,
                  }}
                  className={`absolute z-30 w-72 rounded-lg border border-accent/60 bg-[#1a1d21] p-3.5 text-xs text-white shadow-2xl ${
                    selectedIdx !== null ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  <div className='flex items-start justify-between gap-2'>
                    <div>
                      <div className='flex items-center gap-2'>
                        <p className='font-semibold text-accent'>{activeEntry.period}</p>
                        {activeEntry.isCumulative && <span className='rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-white/75'>Q1–Q3 ack.</span>}
                      </div>
                      {combined !== null && (
                        <p className='mt-0.5 text-sm font-bold text-white tabular-nums'>
                          Nettoeffekt: {combined >= 0 ? '+' : ''}
                          {formatMkr(combined)}
                        </p>
                      )}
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

                  <dl className='mt-2.5 space-y-1 border-t border-white/10 pt-2'>
                    <div className='flex justify-between gap-2'>
                      <dt className='text-white/65'>Drift</dt>
                      <dd className={`font-semibold tabular-nums ${activeEntry.operatingResultMkr >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {activeEntry.operatingResultMkr >= 0 ? '+' : ''}
                        {formatMkr(activeEntry.operatingResultMkr)}
                      </dd>
                    </div>
                    <div className='flex justify-between gap-2'>
                      <dt className='text-white/65'>Transfernetto</dt>
                      <dd className='font-semibold text-accent tabular-nums'>
                        {hasTransfer ? `${activeEntry.transferNetMkr! >= 0 ? '+' : ''}${formatMkr(activeEntry.transferNetMkr!)}` : 'Ej angivet'}
                      </dd>
                    </div>
                  </dl>

                  {activeEntry.note && <p className='mt-2 leading-relaxed text-white/80'>{activeEntry.note}</p>}

                  {activeEntry.source && <p className='mt-2 border-t border-white/10 pt-2 text-[11px] text-white/55'>Källa: {activeEntry.source}</p>}
                </div>
              );
            })()}
        </div>
      </div>
    </section>
  );
}
