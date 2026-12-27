'use client';

import { useMemo, useState } from 'react';
import { type ClubEquityHistory, type ClubStandingsHistory } from '@/data/economyData';

type ViewMode = 'equity' | 'standings';

interface EquityBumpChartProps {
  equityData: ClubEquityHistory[];
  standingsData: ClubStandingsHistory[];
}

function formatDecimal(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

export default function EquityBumpChart({ equityData, standingsData }: EquityBumpChartProps) {
  const [mode, setMode] = useState<ViewMode>('equity');
  const [hoveredClub, setHoveredClub] = useState<string | null>(null);

  // Collect unique years for the active view mode
  const years = useMemo(() => {
    const yearSet = new Set<number>();
    if (mode === 'equity') {
      equityData.forEach((c) => c.history.forEach((p) => yearSet.add(p.year)));
    } else {
      standingsData.forEach((c) => c.positions.forEach((p) => yearSet.add(p.year)));
    }
    return Array.from(yearSet).sort((a, b) => a - b);
  }, [mode, equityData, standingsData]);

  // Compute Y-axis upper bound in Mkr mode
  const maxEquity = useMemo(() => {
    let max = 1;
    equityData.forEach((c) =>
      c.history.forEach((p) => {
        if (p.equityMkr > max) max = p.equityMkr;
      }),
    );
    return Math.ceil(max / 100) * 100;
  }, [equityData]);

  const width = 840;
  const height = 400;
  const padLeft = 56;
  const padRight = 205;
  const padTop = 48;
  const padBottom = 36;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;
  const xStep = years.length > 1 ? plotWidth / (years.length - 1) : 0;

  const getX = (yearIdx: number) => padLeft + yearIdx * xStep;

  const getY = (value: number) => {
    if (mode === 'equity') {
      const clamped = Math.max(value, 0);
      return padTop + plotHeight - (clamped / maxEquity) * plotHeight;
    }
    // League standings from 1 (top) to 16 (bottom)
    return padTop + ((value - 1) / 15) * plotHeight;
  };

  const yTicks = mode === 'equity' ? [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxEquity * t)) : [1, 4, 8, 12, 16];

  const lastYear = years[years.length - 1];

  // Normalize both datasets to a shared series structure for SVG rendering
  const series = useMemo(() => {
    if (mode === 'equity') {
      return equityData.map((club) => ({
        club: club.club,
        highlight: Boolean(club.highlight),
        points: club.history.map((p) => ({
          year: p.year,
          value: p.equityMkr,
          label: `${formatDecimal(p.equityMkr)} Mkr`,
        })),
      }));
    }
    return standingsData.map((club) => ({
      club: club.club,
      highlight: Boolean(club.highlight),
      points: club.positions.map((p) => ({
        year: p.year,
        value: p.position,
        label: `#${p.position}`,
      })),
    }));
  }, [mode, equityData, standingsData]);

  return (
    <section
      aria-label={mode === 'equity' ? 'Eget kapital per år (Mkr)' : 'Tabellplaceringar i Allsvenskan'}
      className='w-full rounded-xl bg-anthracite p-6 text-white shadow-sm sm:p-10'
    >
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
            {mode === 'equity' ? 'Belopp per år' : 'Allsvenskan'}
          </span>
          <h2 className='mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>
            {mode === 'equity' ? 'Eget kapital över tid' : 'Tabellplaceringar 2021–2026'}
          </h2>
        </div>

        {/* Toggle between annual equity amounts and league standings */}
        <div role='group' aria-label='Växla visningsläge' className='inline-flex self-start rounded-lg border border-white/15 bg-white/5 p-1'>
          <button
            type='button'
            onClick={() => {
              setMode('equity');
              setHoveredClub(null);
            }}
            aria-pressed={mode === 'equity'}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'equity' ? 'bg-accent text-anthracite shadow-sm' : 'text-white/75 hover:text-white'
            }`}
          >
            Belopp per år
          </button>
          <button
            type='button'
            onClick={() => {
              setMode('standings');
              setHoveredClub(null);
            }}
            aria-pressed={mode === 'standings'}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === 'standings' ? 'bg-accent text-anthracite shadow-sm' : 'text-white/75 hover:text-white'
            }`}
          >
            Tabellplacering
          </button>
        </div>
      </div>

      <div className='w-full overflow-x-auto'>
        <svg viewBox={`0 0 ${width} ${height}`} className='h-auto w-full min-w-165' role='img'>
          {/* Y-axis gridlines */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line x1={padLeft - 8} y1={y} x2={width - padRight + 8} y2={y} stroke='rgba(255,255,255,0.08)' strokeDasharray='3 3' />
                <text x={padLeft - 14} y={y + 4} textAnchor='end' className='fill-white/55 text-[11px] tabular-nums'>
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Year headers and vertical gridlines */}
          {years.map((year, i) => {
            const x = getX(i);
            return (
              <g key={year}>
                <line x1={x} y1={padTop - 8} x2={x} y2={height - padBottom + 8} stroke='rgba(255,255,255,0.08)' strokeDasharray='4 4' />
                <text x={x} y={20} textAnchor='middle' className='fill-white/70 text-xs font-semibold'>
                  {year}
                </text>
              </g>
            );
          })}

          {/* Club lines and data points */}
          {series.map((item) => {
            const isHovered = hoveredClub === item.club;
            const isDimmed = hoveredClub !== null && !isHovered;
            const isHighlighted = item.highlight || isHovered;

            const plotted = years
              .map((year, i) => {
                const pt = item.points.find((p) => p.year === year);
                if (!pt) return null;
                return {
                  x: getX(i),
                  y: getY(pt.value),
                  year,
                  value: pt.value,
                  label: pt.label,
                };
              })
              .filter((p): p is { x: number; y: number; year: number; value: number; label: string } => p !== null);

            if (plotted.length === 0) return null;

            const pathD = plotted
              .map((p, i) => {
                if (i === 0) return `M ${p.x} ${p.y}`;
                const prev = plotted[i - 1];
                const midX = (prev.x + p.x) / 2;
                return mode === 'standings' ? `C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}` : `L ${p.x} ${p.y}`;
              })
              .join(' ');

            const lastPoint = plotted[plotted.length - 1];

            return (
              <g
                key={item.club}
                onMouseEnter={() => setHoveredClub(item.club)}
                onMouseLeave={() => setHoveredClub(null)}
                className='cursor-pointer transition-opacity duration-200'
                style={{ opacity: isDimmed ? 0.2 : 1 }}
              >
                <path d={pathD} fill='none' stroke='transparent' strokeWidth={16} />

                <path
                  d={pathD}
                  fill='none'
                  stroke={item.highlight ? '#facc15' : isHovered ? '#ffffff' : 'rgba(255,255,255,0.35)'}
                  strokeWidth={isHighlighted ? 3.5 : 2}
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />

                {plotted.map((p) => (
                  <g key={p.year}>
                    <title>{`${item.club} (${p.year}): ${p.label}`}</title>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isHighlighted ? 6 : 4}
                      fill={item.highlight ? '#facc15' : '#2a2e33'}
                      stroke={item.highlight ? '#facc15' : isHovered ? '#ffffff' : 'rgba(255,255,255,0.6)'}
                      strokeWidth={2}
                    />
                    {(isHovered || item.highlight) && (
                      <text
                        x={p.x}
                        y={p.y - 11}
                        textAnchor='middle'
                        className={`text-[10px] font-semibold tabular-nums ${item.highlight ? 'fill-accent' : 'fill-white'}`}
                      >
                        {mode === 'equity' ? formatDecimal(p.value) : p.value}
                      </text>
                    )}
                  </g>
                ))}

                {lastPoint && lastPoint.year === lastYear && (
                  <text
                    x={lastPoint.x + 14}
                    y={lastPoint.y + 4}
                    className={`text-xs tabular-nums ${
                      item.highlight ? 'fill-accent font-bold' : isHovered ? 'fill-white font-semibold' : 'fill-white/75'
                    }`}
                  >
                    {mode === 'equity' ? `${item.club} (${formatDecimal(lastPoint.value)})` : `${lastPoint.value}. ${item.club}`}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
