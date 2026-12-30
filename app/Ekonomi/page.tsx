import type { Metadata } from 'next';
import Link from 'next/link';
import EquityChart from '@/components/EquityChart';
import EquityHistorySection from '@/components/EquityHistorySection';
import LeagueEconomyMatrix from '@/components/LeagueEconomyMatrix';
import { allsvenskanStandings, equityData, leaguePersonnelCostHistory, transferVsOperationsData } from '@/data/economyData';
import TransferVsOperationsChart from '@/components/TransfersVsOperationsChart';

export const metadata: Metadata = {
  title: 'Ekonomi',
  description: 'Utvecklingen av AIK Fotboll AB:s egna kapital över tid, transfernetto och jämförelser mot Allsvenskan.',
};

function formatMkr(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} Mkr`;
}

export default function EkonomiPage() {
  // Compute KPI metrics directly from equityData (ordered oldest -> newest)
  const latest = equityData[equityData.length - 1] ?? null;
  const previous = equityData.length >= 2 ? equityData[equityData.length - 2] : null;
  const changeFromPrev = latest && previous ? latest.equityMkr - previous.equityMkr : null;

  const peak = equityData.length > 0 ? equityData.reduce((max, row) => (row.equityMkr > max.equityMkr ? row : max)) : null;

  return (
    <div className='min-h-screen'>
      <div className='mx-auto max-w-6xl space-y-8 px-6 py-12 pb-16 sm:py-16'>
        {/* Page header */}
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Ekonomi</h1>
            <p className='mt-4 max-w-2xl text-lg text-muted'>
              Utvecklingen av AIK Fotboll AB:s egna kapital över tid och i jämförelse med Allsvenskan.
            </p>
          </div>
          <span className='inline-flex items-center gap-2 rounded-full bg-anthracite px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase'>
            <span className='h-2 w-2 rounded-full bg-accent' />
            AIK Fotboll AB · Ekonomi
          </span>
        </div>

        {/* KPI summary row */}
        {latest && (
          <section className='grid gap-4 sm:grid-cols-3'>
            <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Senaste egna kapital</p>
              <p className='mt-2 text-2xl font-bold text-accent tabular-nums'>{formatMkr(latest.equityMkr)}</p>
              <p className='mt-1 text-xs text-white/60'>Period: {latest.period}</p>
            </div>

            <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Förändring mot föregående</p>
              <p
                className={`mt-2 text-2xl font-bold tabular-nums ${
                  changeFromPrev !== null && changeFromPrev >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {changeFromPrev !== null ? `${changeFromPrev >= 0 ? '+' : ''}${formatMkr(changeFromPrev)}` : '–'}
              </p>
              <p className='mt-1 text-xs text-white/60'>{previous ? `Jämfört med ${previous.period}` : 'Saknar jämförelsetal'}</p>
            </div>

            <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Högsta notering</p>
              <p className='mt-2 text-2xl font-bold text-white tabular-nums'>{peak ? formatMkr(peak.equityMkr) : '–'}</p>
              <p className='mt-1 text-xs text-white/60'>{peak ? `Period: ${peak.period}` : '–'}</p>
            </div>
          </section>
        )}

        {/* Equity line chart */}
        <section>
          <EquityChart data={equityData} />
        </section>

        {/* Transfers Vs Operations chart */}
        <section>
          <TransferVsOperationsChart data={transferVsOperationsData} />
        </section>

        {/* Collapsible equity history table */}
        <EquityHistorySection data={equityData} />

        {/* Bridge card linking to /transfers */}
        <section className='flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:flex-row sm:items-center sm:px-8'>
          <div>
            <h2 className='font-display text-lg font-bold text-white'>Hur har spelarhandeln påverkat siffrorna?</h2>
            <p className='mt-1 text-sm text-white/70'>
              Se AIK Fotboll AB:s årliga transfernetto (2013–2026) och kontraktsstruktur på transfers-sidan.
            </p>
          </div>
          <Link
            href='/transfers'
            className='inline-flex shrink-0 items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-anthracite transition hover:bg-accent-dark'
          >
            Visa transfernetto →
          </Link>
        </section>

        {/* League comparison matrix */}
        <section>
          <LeagueEconomyMatrix personnelData={leaguePersonnelCostHistory} standingsData={allsvenskanStandings} />
        </section>

        {/* Footer note */}
        <footer className='rounded-xl border border-white/10 bg-anthracite p-5 text-xs leading-relaxed text-white/70'>
          <p className='font-semibold text-accent'>Om siffrorna</p>
          <p className='mt-1'>
            Uppgifterna avser AIK Fotboll AB:s egna kapital i miljoner kronor (Mkr). Baserat på officiella bokslutskommunikéer och delårsrapporter. Q3
            2026 avser ställningen per 30 sep 2026. Ligajämförelsen bygger på SvFF:s personalkostnadsunderlag (2021 exkl. avskrivningar på
            spelarförvärv; 2022–2025 inkl. avskrivningar).
          </p>
        </footer>
      </div>
    </div>
  );
}
