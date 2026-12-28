'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { type ClubEquityHistory, type ClubStandingsHistory } from '@/data/economyData';

interface EquityBumpChartProps {
  equityData: ClubEquityHistory[];
  standingsData: ClubStandingsHistory[];
}

interface TooltipState {
  club: string;
  year: number;
  xPx: number;
  yPx: number;
}

function formatDecimal(value: number): string {
  return value.toFixed(1).replace('.', ',');
}

function normalizeClubKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(fotboll|ff|if|bk|sk|fk|ab)\b/g, '')
    .replace(/[^a-zåäö0-9]/g, '')
    .trim();
}

export default function EquityBumpChart({ equityData, standingsData }: EquityBumpChartProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingTooltipRef = useRef<TooltipState | null>(null);

  const [hoveredClubKey, setHoveredClubKey] = useState<string | null>(null);
  const [pinnedClubKey, setPinnedClubKey] = useState<string | null>(null);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const activeClubKey = pinnedClubKey ?? hoveredClubKey;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Gemensam lista med alla klubbar (matchat via normaliserad nyckel)
  const clubs = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        highlight: boolean;
        equityByYear: Map<number, number>;
        standingsByYear: Map<number, number>;
      }
    >();

    for (const c of equityData) {
      const key = normalizeClubKey(c.club) || c.club.toLowerCase();
      const existing = map.get(key) ?? {
        key,
        name: c.club,
        highlight: Boolean(c.highlight),
        equityByYear: new Map<number, number>(),
        standingsByYear: new Map<number, number>(),
      };
      existing.highlight = existing.highlight || Boolean(c.highlight);
      for (const p of c.history) {
        existing.equityByYear.set(p.year, p.equityMkr);
      }
      map.set(key, existing);
    }

    for (const c of standingsData) {
      const key = normalizeClubKey(c.club) || c.club.toLowerCase();
      const existing = map.get(key) ?? {
        key,
        name: c.club,
        highlight: Boolean(c.highlight),
        equityByYear: new Map<number, number>(),
        standingsByYear: new Map<number, number>(),
      };
      existing.highlight = existing.highlight || Boolean(c.highlight);
      for (const p of c.positions) {
        existing.standingsByYear.set(p.year, p.position);
      }
      map.set(key, existing);
    }

    return Array.from(map.values());
  }, [equityData, standingsData]);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const club of clubs) {
      for (const y of club.equityByYear.keys()) set.add(y);
      for (const y of club.standingsByYear.keys()) set.add(y);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [clubs]);

  const maxEquity = useMemo(() => {
    let max = 1;
    for (const club of clubs) {
      for (const val of club.equityByYear.values()) {
        if (val > max) max = val;
      }
    }
    return Math.ceil(max / 100) * 100;
  }, [clubs]);

  // Kapitalranking per år (1 = högst eget kapital)
  const equityRankByYear = useMemo(() => {
    const outer = new Map<number, { ranks: Map<string, number>; total: number }>();
    for (const year of years) {
      const entries: { key: string; value: number }[] = [];
      for (const club of clubs) {
        const val = club.equityByYear.get(year);
        if (val !== undefined) entries.push({ key: club.key, value: val });
      }
      entries.sort((a, b) => b.value - a.value);
      const ranks = new Map<string, number>();
      entries.forEach((e, idx) => ranks.set(e.key, idx + 1));
      outer.set(year, { ranks, total: entries.length });
    }
    return outer;
  }, [clubs, years]);

  const width = 840;
  const padLeft = 64;
  const padRight = 210;
  const plotWidth = width - padLeft - padRight;
  const xStep = years.length > 1 ? plotWidth / (years.length - 1) : 0;

  const yearToX = useMemo(() => {
    const map = new Map<number, number>();
    years.forEach((y, i) => map.set(y, padLeft + i * xStep));
    return map;
  }, [years, xStep]);

  const equityHeight = 260;
  const standingsHeight = 290;
  const padTop = 30;
  const padBottom = 26;

  const getEquityY = useCallback(
    (value: number) => {
      const plotH = equityHeight - padTop - padBottom;
      const clamped = Math.max(value, 0);
      return padTop + plotH - (clamped / maxEquity) * plotH;
    },
    [maxEquity],
  );

  const getStandingsY = useCallback((pos: number) => {
    const plotH = standingsHeight - padTop - padBottom;
    return padTop + ((pos - 1) / 15) * plotH;
  }, []);

  // Förberäknad geometri för båda graferna
  const geometry = useMemo(() => {
    return clubs.map((club) => {
      const eqPts = years
        .map((year) => {
          const val = club.equityByYear.get(year);
          if (val === undefined) return null;
          return { year, value: val, x: yearToX.get(year) ?? padLeft, y: getEquityY(val) };
        })
        .filter((p): p is { year: number; value: number; x: number; y: number } => p !== null);

      const stPts = years
        .map((year) => {
          const pos = club.standingsByYear.get(year);
          if (pos === undefined) return null;
          return { year, value: pos, x: yearToX.get(year) ?? padLeft, y: getStandingsY(pos) };
        })
        .filter((p): p is { year: number; value: number; x: number; y: number } => p !== null);

      const eqPath = eqPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
      const stPath = stPts
        .map((p, i) => {
          if (i === 0) return `M ${p.x} ${p.y}`;
          const prev = stPts[i - 1];
          const midX = (prev.x + p.x) / 2;
          return `C ${midX} ${prev.y}, ${midX} ${p.y}, ${p.x} ${p.y}`;
        })
        .join(' ');

      return {
        ...club,
        eqPts,
        stPts,
        eqPath,
        stPath,
        lastEq: eqPts[eqPts.length - 1] ?? null,
        lastSt: stPts[stPts.length - 1] ?? null,
      };
    });
  }, [clubs, years, yearToX, getEquityY, getStandingsY]);

  const scheduleTooltip = useCallback((clubKey: string, year: number, clientX: number, clientY: number) => {
    const host = containerRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const rawX = clientX - rect.left;
    const rawY = clientY - rect.top;
    const clampedX = Math.min(Math.max(rawX, 130), Math.max(rect.width - 130, 130));
    const clampedY = Math.max(rawY - 12, 16);

    pendingTooltipRef.current = { club: clubKey, year, xPx: clampedX, yPx: clampedY };
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        if (pendingTooltipRef.current) {
          setTooltip(pendingTooltipRef.current);
        }
      });
    }
  }, []);

  const clearHover = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingTooltipRef.current = null;
    setHoveredClubKey(null);
    setHoveredYear(null);
    setTooltip(null);
  }, []);

  const togglePin = useCallback((clubKey: string) => {
    setPinnedClubKey((prev) => (prev === clubKey ? null : clubKey));
  }, []);

  const clubByKey = useMemo(() => {
    const m = new Map<string, (typeof geometry)[number]>();
    for (const g of geometry) m.set(g.key, g);
    return m;
  }, [geometry]);

  const tooltipDetails = useMemo(() => {
    if (!tooltip) return null;
    const club = clubByKey.get(tooltip.club);
    if (!club) return null;

    const eq = club.equityByYear.get(tooltip.year);
    const pos = club.standingsByYear.get(tooltip.year);
    const rankInfo = equityRankByYear.get(tooltip.year);
    const eqRank = rankInfo?.ranks.get(club.key);
    const delta = eqRank !== undefined && pos !== undefined ? eqRank - pos : null;

    return {
      name: club.name,
      year: tooltip.year,
      equityLabel: eq !== undefined ? `${formatDecimal(eq)} Mkr` : '–',
      equityRankLabel: eqRank !== undefined && rankInfo ? `#${eqRank} av ${rankInfo.total}` : null,
      positionLabel: pos !== undefined ? `#${pos}` : '–',
      delta,
    };
  }, [tooltip, clubByKey, equityRankByYear]);

  const pinnedClubName = pinnedClubKey ? (clubByKey.get(pinnedClubKey)?.name ?? pinnedClubKey) : null;

  return (
    <section
      ref={containerRef}
      aria-label='Eget kapital och tabellplaceringar i Allsvenskan'
      className='relative w-full space-y-6 rounded-xl bg-anthracite p-6 text-white shadow-sm sm:p-10'
      onMouseLeave={clearHover}
    >
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
            Allsvenskan
          </span>
          <h2 className='mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>Eget kapital &amp; tabellplaceringar</h2>
          <p className='mt-1 text-xs text-white/55'>
            Hovra över en punkt för kapitalranking, tabellplacering och delta · Klicka på en klubb för att låsa
          </p>
        </div>

        {pinnedClubName && (
          <button
            type='button'
            onClick={() => setPinnedClubKey(null)}
            className='rounded-full bg-white/10 px-3 py-1 text-xs text-white/85 hover:bg-white/20'
          >
            Låst: <span className='font-semibold text-accent'>{pinnedClubName}</span> ×
          </button>
        )}
      </div>

      {/* Kombinerad tooltip */}
      {tooltip && tooltipDetails && (
        <div
          style={{
            transform: `translate3d(${tooltip.xPx}px, ${tooltip.yPx}px, 0) translate(-50%, -100%)`,
          }}
          className='pointer-events-none absolute top-0 left-0 z-20 rounded-lg border border-white/15 bg-[#121417]/95 px-3.5 py-2.5 text-xs shadow-xl will-change-transform'
        >
          <div className='flex items-center justify-between gap-5 border-b border-white/10 pb-1.5'>
            <span className='font-bold text-accent'>{tooltipDetails.name}</span>
            <span className='text-white/60 tabular-nums'>{tooltipDetails.year}</span>
          </div>
          <div className='mt-1.5 space-y-1 tabular-nums'>
            <div className='flex items-center justify-between gap-5'>
              <span className='text-white/70'>Eget kapital</span>
              <span className='font-semibold text-white'>
                {tooltipDetails.equityLabel}
                {tooltipDetails.equityRankLabel && <span className='ml-1.5 font-normal text-white/55'>({tooltipDetails.equityRankLabel})</span>}
              </span>
            </div>
            <div className='flex items-center justify-between gap-5'>
              <span className='text-white/70'>Tabellplacering</span>
              <span className='font-semibold text-white'>{tooltipDetails.positionLabel}</span>
            </div>
            {tooltipDetails.delta !== null && (
              <div className='flex items-center justify-between gap-5 border-t border-white/10 pt-1'>
                <span className='text-white/60'>vs. ekonomi</span>
                <span
                  className={`font-semibold ${
                    tooltipDetails.delta > 0 ? 'text-emerald-400' : tooltipDetails.delta < 0 ? 'text-rose-400' : 'text-white/75'
                  }`}
                >
                  {tooltipDetails.delta > 0
                    ? `+${tooltipDetails.delta} (överpresterar)`
                    : tooltipDetails.delta < 0
                      ? `${tooltipDetails.delta} (underpresterar)`
                      : '±0 (i linje)'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 1. Eget kapital (Mkr) */}
      <div className='w-full overflow-x-auto'>
        <p className='mb-2 text-xs font-semibold tracking-wide text-white/60 uppercase'>Eget kapital (Mkr)</p>
        <svg viewBox={`0 0 ${width} ${equityHeight}`} className='h-auto w-full min-w-165' role='img' aria-label='Eget kapital per år (Mkr)'>
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const tick = Math.round(maxEquity * t);
            const y = getEquityY(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft - 8}
                  y1={y}
                  x2={width - padRight + 8}
                  y2={y}
                  stroke={tick === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.08)'}
                  strokeDasharray={tick === 0 ? '4 4' : '3 3'}
                />
                <text x={padLeft - 14} y={y + 4} textAnchor='end' className='fill-white/55 text-[11px] tabular-nums'>
                  {tick}
                </text>
              </g>
            );
          })}

          {years.map((year) => {
            const x = yearToX.get(year) ?? padLeft;
            const active = hoveredYear === year;
            return (
              <g key={year} onMouseEnter={() => setHoveredYear(year)}>
                <line
                  x1={x}
                  y1={padTop - 8}
                  x2={x}
                  y2={equityHeight - padBottom + 6}
                  stroke={active ? 'rgba(250,204,21,0.55)' : 'rgba(255,255,255,0.08)'}
                  strokeDasharray='4 4'
                />
                <text x={x} y={14} textAnchor='middle' className={`text-xs font-semibold ${active ? 'fill-accent' : 'fill-white/70'}`}>
                  {year}
                </text>
              </g>
            );
          })}

          {geometry.map((club) => {
            if (club.eqPts.length === 0) return null;
            const isFocused = activeClubKey === club.key;
            const isDimmed = activeClubKey !== null && !isFocused;
            const isHighlighted = club.highlight || isFocused;

            return (
              <g
                key={club.key}
                onMouseEnter={() => setHoveredClubKey(club.key)}
                onClick={() => togglePin(club.key)}
                className='cursor-pointer'
                opacity={isDimmed ? 0.16 : 1}
              >
                <path d={club.eqPath} fill='none' stroke='transparent' strokeWidth={16} />
                <path
                  d={club.eqPath}
                  fill='none'
                  stroke={club.highlight ? '#facc15' : isFocused ? '#ffffff' : 'rgba(255,255,255,0.35)'}
                  strokeWidth={isHighlighted ? 3.5 : 2}
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                {club.eqPts.map((p) => (
                  <circle
                    key={p.year}
                    cx={p.x}
                    cy={p.y}
                    r={isHighlighted || hoveredYear === p.year ? 5 : 3.5}
                    fill={club.highlight ? '#facc15' : '#2a2e33'}
                    stroke={club.highlight ? '#facc15' : isFocused ? '#ffffff' : 'rgba(255,255,255,0.6)'}
                    strokeWidth={2}
                    onMouseMove={(e) => {
                      setHoveredClubKey(club.key);
                      setHoveredYear(p.year);
                      scheduleTooltip(club.key, p.year, e.clientX, e.clientY);
                    }}
                  />
                ))}
                {club.lastEq && (
                  <text
                    x={club.lastEq.x + 14}
                    y={club.lastEq.y + 4}
                    className={`text-xs tabular-nums ${
                      club.highlight ? 'fill-accent font-bold' : isFocused ? 'fill-white font-semibold' : 'fill-white/75'
                    }`}
                  >
                    {club.name} ({formatDecimal(club.lastEq.value)})
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* 2. Tabellplacering (delad X-axel) */}
      <div className='w-full overflow-x-auto'>
        <p className='mb-2 text-xs font-semibold tracking-wide text-white/60 uppercase'>Tabellplacering (1 = bäst)</p>
        <svg viewBox={`0 0 ${width} ${standingsHeight}`} className='h-auto w-full min-w-165' role='img' aria-label='Tabellplaceringar i Allsvenskan'>
          <rect
            x={padLeft - 8}
            y={getStandingsY(1)}
            width={plotWidth + 16}
            height={getStandingsY(3.5) - getStandingsY(1)}
            fill='rgba(250, 204, 21, 0.08)'
            rx={4}
          />
          <text x={width - padRight + 14} y={getStandingsY(2) + 3} className='fill-accent/65 text-[10px] font-semibold'>
            Topp 3 · Europa
          </text>

          <rect
            x={padLeft - 8}
            y={getStandingsY(13.5)}
            width={plotWidth + 16}
            height={getStandingsY(16) - getStandingsY(13.5)}
            fill='rgba(244, 63, 94, 0.10)'
            rx={4}
          />
          <text x={width - padRight + 14} y={getStandingsY(15) + 3} className='fill-rose-400/75 text-[10px] font-semibold'>
            Kval / Nedflyttning
          </text>

          {[1, 4, 8, 12, 16].map((tick) => {
            const y = getStandingsY(tick);
            return (
              <g key={tick}>
                <line x1={padLeft - 8} y1={y} x2={width - padRight + 8} y2={y} stroke='rgba(255,255,255,0.08)' strokeDasharray='3 3' />
                <text x={padLeft - 14} y={y + 4} textAnchor='end' className='fill-white/55 text-[11px] tabular-nums'>
                  {tick}
                </text>
              </g>
            );
          })}

          {years.map((year) => {
            const x = yearToX.get(year) ?? padLeft;
            const active = hoveredYear === year;
            return (
              <g key={year} onMouseEnter={() => setHoveredYear(year)}>
                <line
                  x1={x}
                  y1={padTop - 8}
                  x2={x}
                  y2={standingsHeight - padBottom + 6}
                  stroke={active ? 'rgba(250,204,21,0.55)' : 'rgba(255,255,255,0.08)'}
                  strokeDasharray='4 4'
                />
                <text x={x} y={14} textAnchor='middle' className={`text-xs font-semibold ${active ? 'fill-accent' : 'fill-white/70'}`}>
                  {year}
                </text>
              </g>
            );
          })}

          {geometry.map((club) => {
            if (club.stPts.length === 0) return null;
            const isFocused = activeClubKey === club.key;
            const isDimmed = activeClubKey !== null && !isFocused;
            const isHighlighted = club.highlight || isFocused;

            return (
              <g
                key={club.key}
                onMouseEnter={() => setHoveredClubKey(club.key)}
                onClick={() => togglePin(club.key)}
                className='cursor-pointer'
                opacity={isDimmed ? 0.16 : 1}
              >
                <path d={club.stPath} fill='none' stroke='transparent' strokeWidth={16} />
                <path
                  d={club.stPath}
                  fill='none'
                  stroke={club.highlight ? '#facc15' : isFocused ? '#ffffff' : 'rgba(255,255,255,0.35)'}
                  strokeWidth={isHighlighted ? 3.5 : 2}
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
                {club.stPts.map((p) => (
                  <circle
                    key={p.year}
                    cx={p.x}
                    cy={p.y}
                    r={isHighlighted || hoveredYear === p.year ? 5 : 3.5}
                    fill={club.highlight ? '#facc15' : '#2a2e33'}
                    stroke={club.highlight ? '#facc15' : isFocused ? '#ffffff' : 'rgba(255,255,255,0.6)'}
                    strokeWidth={2}
                    onMouseMove={(e) => {
                      setHoveredClubKey(club.key);
                      setHoveredYear(p.year);
                      scheduleTooltip(club.key, p.year, e.clientX, e.clientY);
                    }}
                  />
                ))}
                {club.lastSt && (
                  <text
                    x={club.lastSt.x + 14}
                    y={club.lastSt.y + 4}
                    className={`text-xs tabular-nums ${
                      club.highlight ? 'fill-accent font-bold' : isFocused ? 'fill-white font-semibold' : 'fill-white/75'
                    }`}
                  >
                    {club.lastSt.value}. {club.name}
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
