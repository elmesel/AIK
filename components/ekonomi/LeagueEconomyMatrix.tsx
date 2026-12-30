'use client';

import { useMemo, useState } from 'react';
import { type ClubPersonnelCostHistory, type ClubStandingsHistory } from '@/data/economyData';

interface LeagueEconomyMatrixProps {
  personnelData: ClubPersonnelCostHistory[];
  standingsData: ClubStandingsHistory[];
}

type SortKey = 'position' | 'costRank' | 'costMkr' | 'delta';

function normalizeClubKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(fotboll|ff|if|bk|sk|fk|ab|aif)\b/g, '')
    .replace(/[^a-zåäö0-9]/g, '')
    .replace(/s$/, '')
    .trim();
}

function formatMkr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} Mkr`;
}

function getScopeNote(clubKey: string, year: number): string | null {
  if (year < 2022) return null;
  if (clubKey === 'djurgården' && year >= 2022) return 'Föreningskoncern fr.o.m. 2022';
  if (clubKey === 'hammarby' && year >= 2023) return 'Föreningskoncern fr.o.m. 2023';
  return null;
}

export default function LeagueEconomyMatrix({ personnelData, standingsData }: LeagueEconomyMatrixProps) {
  const years = useMemo(() => {
    const set = new Set<number>();
    personnelData.forEach((c) => c.history.forEach((p) => set.add(p.year)));
    standingsData.forEach((c) => c.positions.forEach((p) => set.add(p.year)));
    return Array.from(set).sort((a, b) => b - a);
  }, [personnelData, standingsData]);

  const [selectedYear, setSelectedYear] = useState<number>(() => (years.includes(2025) ? 2025 : (years[0] ?? 2025)));
  const [sortKey, setSortKey] = useState<SortKey>('position');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
      return;
    }
    setSortKey(key);
    setSortAsc(key === 'position' || key === 'costRank');
  };

  const { rows, maxCost, hasAnyCostForYear, summary } = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        highlight: boolean;
        costMkr: number | null;
        position: number | null;
      }
    >();

    for (const c of personnelData) {
      const key = normalizeClubKey(c.club) || c.club.toLowerCase();
      const pt = c.history.find((p) => p.year === selectedYear);
      map.set(key, {
        key,
        name: c.club,
        highlight: Boolean(c.highlight),
        costMkr: pt ? pt.costMkr : null,
        position: null,
      });
    }

    for (const c of standingsData) {
      const key = normalizeClubKey(c.club) || c.club.toLowerCase();
      const pt = c.positions.find((p) => p.year === selectedYear);
      const existing = map.get(key) ?? {
        key,
        name: c.club,
        highlight: Boolean(c.highlight),
        costMkr: null,
        position: null,
      };
      existing.highlight = existing.highlight || Boolean(c.highlight);
      existing.position = pt ? pt.position : null;
      map.set(key, existing);
    }

    const list = Array.from(map.values());
    const max = list.reduce((m, r) => (r.costMkr !== null && r.costMkr > m ? r.costMkr : m), 1);
    const hasCosts = list.some((r) => r.costMkr !== null);

    const rankedCost = [...list].filter((r) => r.costMkr !== null).sort((a, b) => (b.costMkr ?? 0) - (a.costMkr ?? 0));
    const rankByKey = new Map<string, number>();
    rankedCost.forEach((r, i) => rankByKey.set(r.key, i + 1));

    const enriched = list.map((r) => {
      const costRank = rankByKey.get(r.key) ?? null;
      const delta = costRank !== null && r.position !== null ? costRank - r.position : null;
      return { ...r, costRank, delta, scopeNote: getScopeNote(r.key, selectedYear) };
    });

    const sorted = [...enriched].sort((a, b) => {
      let cmp = 0;

      if (sortKey === 'position') {
        const av = a.position ?? Number.POSITIVE_INFINITY;
        const bv = b.position ?? Number.POSITIVE_INFINITY;
        cmp = av - bv;
      } else if (sortKey === 'costRank') {
        const av = a.costRank ?? Number.POSITIVE_INFINITY;
        const bv = b.costRank ?? Number.POSITIVE_INFINITY;
        cmp = av - bv;
      } else if (sortKey === 'costMkr') {
        const av = a.costMkr ?? Number.NEGATIVE_INFINITY;
        const bv = b.costMkr ?? Number.NEGATIVE_INFINITY;
        cmp = av - bv;
      } else if (sortKey === 'delta') {
        const av = a.delta ?? Number.NEGATIVE_INFINITY;
        const bv = b.delta ?? Number.NEGATIVE_INFINITY;
        cmp = av - bv;
      }

      if (cmp === 0) {
        cmp = (a.position ?? 999) - (b.position ?? 999) || (b.costMkr ?? -1) - (a.costMkr ?? -1);
      }

      return sortAsc ? cmp : -cmp;
    });

    const totalCostMkr = enriched.reduce((sum, r) => sum + (r.costMkr ?? 0), 0);
    const aikRow = enriched.find((r) => r.highlight || r.key.startsWith('aik')) ?? null;
    const bestOverperformer = [...enriched].filter((r) => r.delta !== null).sort((a, b) => (b.delta ?? -999) - (a.delta ?? -999))[0] ?? null;

    return {
      rows: sorted,
      maxCost: max,
      hasAnyCostForYear: hasCosts,
      summary: {
        totalCostMkr,
        aikCostRank: aikRow?.costRank ?? null,
        aikDelta: aikRow?.delta ?? null,
        bestOverperformer,
      },
    };
  }, [personnelData, standingsData, selectedYear, sortKey, sortAsc]);

  const is2021 = selectedYear === 2021;
  const isMissingCostSeason = selectedYear >= 2026 && !hasAnyCostForYear;

  const renderSortIndicator = (key: SortKey) => {
    if (sortKey !== key) return <span className='ml-1 text-white/30'>↕</span>;
    return <span className='ml-1 text-accent'>{sortAsc ? '↑' : '↓'}</span>;
  };

  return (
    <section
      aria-label='Ligajämförelse av personalkostnader och tabellplacering'
      className='w-full rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:p-8'
    >
      <div className='mb-5 flex flex-wrap items-end justify-between gap-4'>
        <div>
          <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
            Ligajämförelse
          </span>
          <h2 className='mt-2 font-display text-2xl font-bold tracking-tight text-white'>Personalkostnader mot tabellplacering</h2>
          <p className='mt-1 text-xs text-white/60'>
            Jämför klubbarnas personalkostnader, lönerank och allsvensk slutplacering per säsong. Klicka på en kolumn för att sortera.
          </p>
        </div>

        <label className='flex items-center gap-2 text-xs text-white/70'>
          <span>Säsong</span>
          <div className='relative'>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className='appearance-none rounded-lg border border-white/15 bg-white/5 py-1.5 pr-8 pl-3 text-xs font-semibold text-white transition focus:border-accent/60 focus:outline-none'
            >
              {years.map((y) => (
                <option key={y} value={y} className='bg-anthracite'>
                  {y}
                </option>
              ))}
            </select>
            <svg
              aria-hidden='true'
              viewBox='0 0 20 20'
              fill='currentColor'
              className='pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-white/70'
            >
              <path
                fillRule='evenodd'
                d='M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z'
                clipRule='evenodd'
              />
            </svg>
          </div>
        </label>
      </div>

      {/* Dashboard summary strip */}
      <div className='mb-5 grid gap-3 sm:grid-cols-3'>
        <div className='rounded-lg border border-white/10 bg-white/3 px-4 py-3'>
          <p className='text-[11px] font-medium tracking-wide text-white/55 uppercase'>AIK lönerank</p>
          <div className='mt-1 flex items-baseline gap-2'>
            <span className='text-lg font-bold text-accent tabular-nums'>{summary.aikCostRank !== null ? `#${summary.aikCostRank}` : '–'}</span>
            {summary.aikDelta !== null && (
              <span
                className={`text-xs font-semibold tabular-nums ${
                  summary.aikDelta > 0 ? 'text-emerald-400' : summary.aikDelta < 0 ? 'text-rose-400' : 'text-white/60'
                }`}
              >
                ({summary.aikDelta > 0 ? `+${summary.aikDelta}` : summary.aikDelta === 0 ? '±0' : summary.aikDelta} vs. ekonomi)
              </span>
            )}
          </div>
        </div>

        <div className='rounded-lg border border-white/10 bg-white/3 px-4 py-3'>
          <p className='text-[11px] font-medium tracking-wide text-white/55 uppercase'>Största överprestation</p>
          <div className='mt-1 flex items-baseline justify-between gap-2'>
            <span className='truncate text-sm font-semibold text-white'>{summary.bestOverperformer ? summary.bestOverperformer.name : '–'}</span>
            {summary.bestOverperformer?.delta !== null && summary.bestOverperformer?.delta !== undefined && (
              <span className='text-sm font-bold text-emerald-400 tabular-nums'>
                {summary.bestOverperformer.delta > 0 ? `+${summary.bestOverperformer.delta}` : summary.bestOverperformer.delta}
              </span>
            )}
          </div>
        </div>

        <div className='rounded-lg border border-white/10 bg-white/3 px-4 py-3'>
          <p className='text-[11px] font-medium tracking-wide text-white/55 uppercase'>Total kostnad i urvalet</p>
          <p className='mt-1 text-lg font-bold text-white tabular-nums'>{hasAnyCostForYear ? formatMkr(summary.totalCostMkr) : '–'}</p>
        </div>
      </div>

      {is2021 && (
        <div className='mb-4 rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs text-amber-200'>
          2021 redovisar enbart rena personalkostnader i SvFF:s underlag (utan avskrivningar på spelarförvärv) och är därför inte helt jämförbar med
          2022–2025.
        </div>
      )}

      {isMissingCostSeason && (
        <div className='mb-4 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs text-white/75'>
          Personalkostnader för {selectedYear} är ännu inte redovisade – endast tabellplacering visas för säsongen.
        </div>
      )}

      <div className='overflow-x-auto'>
        <table className='w-full border-collapse text-left text-sm tabular-nums'>
          <thead>
            <tr className='border-b border-white/10 text-xs text-white/55 uppercase'>
              <th className='py-2.5 pr-4'>Klubb</th>
              <th className='px-3 py-2.5 text-right'>
                <button type='button' onClick={() => handleSort('costMkr')} className='cursor-pointer hover:text-white'>
                  Personalkostnad{renderSortIndicator('costMkr')}
                </button>
              </th>
              <th className='hidden px-3 py-2.5 sm:table-cell'>Fördelning</th>
              <th className='px-3 py-2.5 text-right'>
                <button type='button' onClick={() => handleSort('costRank')} className='cursor-pointer hover:text-white'>
                  Lönerank{renderSortIndicator('costRank')}
                </button>
              </th>
              <th className='px-3 py-2.5 text-right'>
                <button type='button' onClick={() => handleSort('position')} className='cursor-pointer hover:text-white'>
                  Tabell{renderSortIndicator('position')}
                </button>
              </th>
              <th className='py-2.5 pl-3 text-right'>
                <button type='button' onClick={() => handleSort('delta')} className='cursor-pointer hover:text-white'>
                  vs. ekonomi{renderSortIndicator('delta')}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const barPct = r.costMkr !== null && r.costMkr > 0 ? Math.max(4, Math.round((r.costMkr / maxCost) * 100)) : 0;
              const missingCost = r.costMkr === null;

              return (
                <tr key={r.key} className={`border-b border-white/5 ${r.highlight ? 'bg-accent/10 font-semibold text-white' : 'text-white/85'}`}>
                  <td className='py-2.5 pr-4'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className={r.highlight ? 'text-accent' : ''}>{r.name}</span>
                      {r.scopeNote && (
                        <span title={r.scopeNote} className='rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-normal text-white/65'>
                          Koncern
                        </span>
                      )}
                      {missingCost && r.position === null && (
                        <span className='rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-normal text-white/45'>Ej Allsvenskan</span>
                      )}
                    </div>
                  </td>
                  <td className='px-3 py-2.5 text-right'>{r.costMkr !== null ? formatMkr(r.costMkr) : '–'}</td>
                  <td className='hidden w-36 px-3 py-2.5 sm:table-cell'>
                    <div className='h-2 w-full overflow-hidden rounded-full bg-white/10'>
                      <div className={`h-full rounded-full ${r.highlight ? 'bg-accent' : 'bg-white/45'}`} style={{ width: `${barPct}%` }} />
                    </div>
                  </td>
                  <td className='px-3 py-2.5 text-right text-white/70'>{r.costRank !== null ? `#${r.costRank}` : '–'}</td>
                  <td className='px-3 py-2.5 text-right'>{r.position !== null ? `#${r.position}` : '–'}</td>
                  <td className='py-2.5 pl-3 text-right'>
                    {r.delta === null ? (
                      <span className='text-white/40'>–</span>
                    ) : r.delta > 0 ? (
                      <span className='text-emerald-400'>+{r.delta}</span>
                    ) : r.delta < 0 ? (
                      <span className='text-rose-400'>{r.delta}</span>
                    ) : (
                      <span className='text-white/60'>±0</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className='mt-4 text-xs leading-relaxed text-white/55'>
        Delta = lönerank minus tabellplacering (positivt värde = bättre tabellplacering än lönerank). Standardordning: tabellplacering för{' '}
        {selectedYear}. Lönerank är beräknad internt inom det valda klubburvalet. Redovisningsförändringar: SvFF:s rapport för 2021 avser enbart rena
        personalkostnader, medan 2022–2025 inkluderar avskrivningar på spelarförvärv. Djurgården (fr.o.m. 2022) och Hammarby (fr.o.m. 2023) redovisar
        hela föreningskoncernen inklusive moderföreningen.
      </p>
    </section>
  );
}
