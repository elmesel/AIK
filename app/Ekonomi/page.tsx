import Link from 'next/link';
import EquityChart from '@/components/EquityChart';
import EquityHistorySection from '@/components/EquityHistorySection';
import EquityBumpChart from '@/components/EquityBumpChart';
import { allsvenskanStandings, equityData, leagueEquityHistory } from '@/data/economyData';

function formatMkr(value: number): string {
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} Mkr`;
}

export default function EkonomiPage() {
  // Compute KPI metrics directly from equityData (ordered oldest -> newest)
  const latest = equityData[equityData.length - 1] ?? null;
  const previous = equityData.length >= 2 ? equityData[equityData.length - 2] : null;
  const changeFromPrev = latest && previous ? latest.equityMkr - previous.equityMkr : null;

  const peak = equityData.length > 0 ? equityData.reduce((max, row) => (row.equityMkr > max.equityMkr ? row : max)) : null;

  return (
    <main className='min-h-screen'>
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
            <span className='h-2 w-2 rounded-full bg-[#ffdf00]' />
            AIK Fotboll AB · Ekonomi
          </span>
        </div>

        {/* KPI summary row */}
        {latest && (
          <section className='grid gap-4 sm:grid-cols-3'>
            <div className='rounded-lg border border-line bg-surface p-5 shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-muted uppercase'>Senaste egna kapital</p>
              <p className='mt-2 text-2xl font-bold text-ink'>{formatMkr(latest.equityMkr)}</p>
              <p className='mt-1 text-xs text-muted'>Period: {latest.period}</p>
            </div>

            <div className='rounded-lg border border-line bg-surface p-5 shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-muted uppercase'>Förändring mot föregående</p>
              <p className={`mt-2 text-2xl font-bold ${changeFromPrev !== null && changeFromPrev >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {changeFromPrev !== null ? `${changeFromPrev >= 0 ? '+' : ''}${formatMkr(changeFromPrev)}` : '–'}
              </p>
              <p className='mt-1 text-xs text-muted'>{previous ? `Jämfört med ${previous.period}` : 'Saknar jämförelsetal'}</p>
            </div>

            <div className='rounded-lg border border-line bg-surface p-5 shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-muted uppercase'>Högsta notering</p>
              <p className='mt-2 text-2xl font-bold text-ink'>{peak ? formatMkr(peak.equityMkr) : '–'}</p>
              <p className='mt-1 text-xs text-muted'>{peak ? `Period: ${peak.period}` : '–'}</p>
            </div>
          </section>
        )}

        {/* Equity line chart */}
        <section>
          <EquityChart data={equityData} />
        </section>

        {/* Collapsible equity history table */}
        <EquityHistorySection data={equityData} />

        {/* Bridge card linking to /transfers */}
        <section className='flex flex-col justify-between gap-4 rounded-lg border border-line bg-surface p-6 shadow-sm sm:flex-row sm:items-center'>
          <div>
            <h2 className='text-base font-bold text-ink'>Hur har spelarhandeln påverkat siffrorna?</h2>
            <p className='mt-1 text-sm text-muted'>Se AIK Fotboll AB:s årliga transfernetto (2013–2026) och kontraktsstruktur på transfers-sidan.</p>
          </div>
          <Link
            href='/transfers'
            className='inline-flex shrink-0 items-center justify-center rounded-full bg-anthracite px-5 py-2.5 text-sm font-semibold text-[#ffdf00] transition hover:opacity-90'
          >
            Visa transfernetto →
          </Link>
        </section>

        {/* League comparison bump chart */}
        <section>
          <EquityBumpChart equityData={leagueEquityHistory} standingsData={allsvenskanStandings} />
        </section>

        {/* Footer note */}
        <footer className='rounded-lg border border-line bg-paper p-4 text-xs leading-relaxed text-muted'>
          <p className='font-semibold text-ink'>Om siffrorna</p>
          <p className='mt-1'>
            Uppgifterna avser AIK Fotboll AB:s egna kapital i miljoner kronor (Mkr). Baserat på officiella bokslutskommunikéer och delårsrapporter. Q3
            2026 avser ställningen per 30 sep 2026.
          </p>
        </footer>
      </div>
    </main>
  );
}
