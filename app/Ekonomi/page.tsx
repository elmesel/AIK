import Link from 'next/link';
import EquityChart from '@/components/EquityChart';
import EquityBumpChart from '@/components/EquityBumpChart';
import { allsvenskanStandings, equityData, leagueEquityHistory } from '@/data/economyData';

function formatMkr(value: number): string {
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} Mkr`;
}

export default function EkonomiPage() {
  // Calculate summary KPIs directly from equityData (assumes oldest -> newest order)
  const latest = equityData[equityData.length - 1] ?? null;
  const previous = equityData.length >= 2 ? equityData[equityData.length - 2] : null;
  const changeFromPrev = latest && previous ? latest.equityMkr - previous.equityMkr : null;

  const peak = equityData.length > 0 ? equityData.reduce((max, row) => (row.equityMkr > max.equityMkr ? row : max)) : null;

  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-6xl space-y-8 px-6 py-12 pb-16 sm:py-16'>
        {/* Page header */}
        <div>
          <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Ekonomi</h1>
          <p className='mt-4 max-w-2xl text-lg text-muted'>
            Utvecklingen av AIK Fotboll AB:s egna kapital över tid och i jämförelse med Allsvenskan.
          </p>
        </div>

        {/* Summary KPI row */}
        {latest && (
          <section className='grid gap-4 sm:grid-cols-3'>
            <div className='rounded-lg border border-line bg-surface p-5 shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-muted uppercase'>Senaste egna kapital</p>
              <p className='mt-2 text-2xl font-bold text-ink'>{formatMkr(latest.equityMkr)}</p>
              <p className='mt-1 text-xs text-muted'>Period: {latest.period}</p>
            </div>

            <div className='rounded-lg border border-line bg-surface p-5 shadow-sm'>
              <p className='text-xs font-semibold tracking-wide text-muted uppercase'>Förändring mot föregående</p>
              <p className='mt-2 text-2xl font-bold text-ink'>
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

        {/* Equity chart */}
        <section>
          <EquityChart data={equityData} />
        </section>

        {/* Table below graph */}
        <section className='overflow-hidden rounded-lg border border-line bg-surface shadow-sm'>
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-line bg-paper text-xs font-semibold tracking-wide text-muted uppercase'>
                <tr>
                  <th className='px-6 py-3'>Period</th>
                  <th className='px-6 py-3'>Eget kapital</th>
                  <th className='px-6 py-3'>Notering</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-line'>
                {equityData.map((row) => (
                  <tr key={row.period} className='transition hover:bg-paper/60'>
                    <td className='px-6 py-4 font-semibold text-ink'>{row.period}</td>
                    <td className='px-6 py-4 text-ink'>{formatMkr(row.equityMkr)}</td>
                    <td className='px-6 py-4 text-muted'>{row.note ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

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
            Uppgifterna avser AIK Fotboll AB:s egna kapital i miljoner kronor (Mkr). Noteringar med &ldquo;—&rdquo; saknar särskild kommentar för
            perioden.
          </p>
        </footer>
      </div>
    </main>
  );
}
