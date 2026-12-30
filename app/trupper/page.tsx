import type { Metadata } from 'next';
import Link from 'next/link';
import { aikMenSquad, aikWomenSquad } from '@/data/squad';
import {
  calculateNationalityContractComparison,
  calculateSquadMetrics,
  calculateYouthContractMetrics,
  DEFAULT_REFERENCE_DATE_ISO,
} from '@/lib/squadMetrics';
import { SquadTable } from '@/components/SquadTable';

export const metadata: Metadata = {
  title: 'Trupper',
  description: 'Truppstruktur, akademiandel, kontraktslägen, uppskattade marknadsvärden och spelarlistor för AIK Fotboll AB.',
};

function formatEurMillions(value: number): string {
  return `${(value / 1_000_000).toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} M€`;
}

export default function TrupperPage() {
  const referenceDateIso = DEFAULT_REFERENCE_DATE_ISO;

  const menMetrics = calculateSquadMetrics(aikMenSquad, { referenceDateIso });
  const womenMetrics = calculateSquadMetrics(aikWomenSquad, { referenceDateIso });

  const menNationalityContracts = calculateNationalityContractComparison(aikMenSquad, { referenceDateIso });
  const womenNationalityContracts = calculateNationalityContractComparison(aikWomenSquad, { referenceDateIso });

  const menYouth = calculateYouthContractMetrics(aikMenSquad, { referenceDateIso });
  const womenYouth = calculateYouthContractMetrics(aikWomenSquad, { referenceDateIso });

  const menMarketValueSum = aikMenSquad.reduce((sum, p) => sum + (p.marketValueEur ?? 0), 0);
  const womenMarketValueSum = aikWomenSquad.reduce((sum, p) => sum + (p.marketValueEur ?? 0), 0);

  const menNationalityRows = [menNationalityContracts.swedenOnly, menNationalityContracts.dualWithSweden, menNationalityContracts.nonSwedish];
  const womenNationalityRows = [womenNationalityContracts.swedenOnly, womenNationalityContracts.dualWithSweden, womenNationalityContracts.nonSwedish];

  return (
    <div className='min-h-screen'>
      <div className='mx-auto max-w-6xl space-y-8 px-6 py-12 pb-16 sm:py-16'>
        {/* Sidhuvud */}
        <header className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Trupper</h1>
            <p className='mt-4 max-w-2xl text-lg text-muted'>
              Truppstruktur, akademiandel, kontraktslägen och positionsindelade spelarlistor för AIK Fotboll AB.
            </p>
          </div>
          <span className='inline-flex items-center gap-2 rounded-full bg-anthracite px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase'>
            <span className='h-2 w-2 rounded-full bg-accent' />
            AIK Fotboll AB · Trupper
          </span>
        </header>

        {/* KPI-rad */}
        <section className='grid gap-4 sm:grid-cols-3'>
          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Herrtruppen</p>
            <p className='mt-2 text-2xl font-bold text-accent tabular-nums'>{menMetrics.totalPlayers} spelare</p>
            <p className='mt-1 text-xs text-white/60'>
              Snittålder {menMetrics.averageAge !== null ? `${menMetrics.averageAge} år` : '–'} · {menMetrics.academySharePct}% akademi
            </p>
          </div>

          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Uppsk. truppvärde</p>
            <div className='mt-2 space-y-1 text-sm tabular-nums'>
              <div className='flex items-baseline justify-between gap-2'>
                <span className='text-xs text-white/70'>Herr (TM)</span>
                <span className='text-lg font-bold text-white'>{formatEurMillions(menMarketValueSum)}</span>
              </div>
              <div className='flex items-baseline justify-between gap-2'>
                <span className='text-xs text-white/70'>Dam (SD)</span>
                <span className='text-lg font-bold text-white'>{formatEurMillions(womenMarketValueSum)}</span>
              </div>
            </div>
          </div>

          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Damtruppen</p>
            <p className='mt-2 text-2xl font-bold text-white tabular-nums'>{womenMetrics.totalPlayers} spelare</p>
            <p className='mt-1 text-xs text-white/60'>
              Snittålder {womenMetrics.averageAge !== null ? `${womenMetrics.averageAge} år` : '–'} · {womenMetrics.academySharePct}% akademi
            </p>
          </div>
        </section>

        {/* Herrtruppen */}
        <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
          <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <span className='rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'>Herrtruppen</span>
              <span className='text-sm text-zinc-400'>
                Återstående snittkontrakt: {menMetrics.avgContractRemainingYears !== null ? `${menMetrics.avgContractRemainingYears} år` : '–'}
              </span>
            </div>
            <span className='text-xs text-zinc-400'>Kontrakt med ≤ 18 månader kvar markeras i tabellen</span>
          </div>

          <div className='mb-5 grid gap-3 sm:grid-cols-4'>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Snittålder</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>{menMetrics.averageAge !== null ? `${menMetrics.averageAge} år` : '–'}</p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Akademiandel</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>{menMetrics.academySharePct}%</p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Snittkontrakt kvar</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>
                {menMetrics.avgContractRemainingYears !== null ? `${menMetrics.avgContractRemainingYears} år` : '–'}
              </p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Uppsk. värde</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>{formatEurMillions(menMarketValueSum)}</p>
            </div>
          </div>

          <div className='mb-6 grid gap-6 rounded-xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2 sm:p-5'>
            <div>
              <p className='mb-3 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Återstående kontrakt per pass</p>
              <div className='divide-y divide-white/10 text-sm'>
                {menNationalityRows.map((row) => (
                  <div key={row.label} className='flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0'>
                    <div>
                      <p className='font-medium text-zinc-200'>{row.label}</p>
                      <p className='text-xs text-zinc-400 tabular-nums'>
                        {row.count} spelare · {row.expiringWithin12Months} ≤ 12 mån kvar ({row.remainingSampleSize} med datum)
                      </p>
                    </div>
                    <span className='font-bold text-white tabular-nums'>{row.avgRemainingYears !== null ? `${row.avgRemainingYears} år` : '–'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className='sm:border-l sm:border-white/10 sm:pl-6'>
              <p className='mb-3 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Unga &amp; akademi</p>
              <div className='divide-y divide-white/10 text-sm'>
                <div className='flex items-center justify-between gap-3 py-2 first:pt-0'>
                  <div>
                    <p className='font-medium text-zinc-200'>Avtalslängd i data (&lt;18 vs 18–21)</p>
                    <p className='text-xs text-zinc-400'>Registrerat spann (18–21 år exkl. förlängningar)</p>
                  </div>
                  <div className='shrink-0 text-right tabular-nums'>
                    <span className='font-bold text-white'>
                      {menYouth.signingUnder18AvgYears !== null ? `${menYouth.signingUnder18AvgYears}` : '–'}
                    </span>
                    <span className='text-xs text-zinc-400'> / </span>
                    <span className='font-bold text-white'>
                      {menYouth.signing18PlusAvgYears !== null ? `${menYouth.signing18PlusAvgYears} år` : '–'}
                    </span>
                    <p className='text-[11px] text-zinc-400'>
                      n={menYouth.signingUnder18SampleSize} / n={menYouth.signing18PlusSampleSize}
                    </p>
                  </div>
                </div>

                <div className='flex items-center justify-between gap-3 py-2'>
                  <div>
                    <p className='font-medium text-zinc-200'>Kvar på unga (≤21 år)</p>
                    <p className='text-xs text-zinc-400 tabular-nums'>
                      {menYouth.expiringWithin12Months} ≤ 12 mån (n={menYouth.remainingSampleSize})
                    </p>
                  </div>
                  <span className='font-bold text-white tabular-nums'>
                    {menYouth.remainingAvgYears !== null ? `${menYouth.remainingAvgYears} år` : '–'}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-3 py-2 last:pb-0'>
                  <div>
                    <p className='font-medium text-zinc-200'>Akademi kvar i snitt</p>
                    <p className='text-xs text-zinc-400 tabular-nums'>n={menYouth.academyRemainingSampleSize} spelare</p>
                  </div>
                  <span className='font-bold text-white tabular-nums'>
                    {menYouth.academyRemainingAvgYears !== null ? `${menYouth.academyRemainingAvgYears} år` : '–'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <SquadTable players={aikMenSquad} referenceDateIso={referenceDateIso} showFinancials defaultGroupByPosition />
        </section>

        {/* Damtruppen */}
        <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
          <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <span className='rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-bold text-white'>Damtruppen</span>
              <span className='text-sm text-zinc-400'>
                Återstående snittkontrakt: {womenMetrics.avgContractRemainingYears !== null ? `${womenMetrics.avgContractRemainingYears} år` : '–'}
              </span>
            </div>
            <span className='text-xs text-zinc-400'>Marknadsvärden är externa referenser (ej officiella)</span>
          </div>

          <div className='mb-5 grid gap-3 sm:grid-cols-4'>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Snittålder</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>
                {womenMetrics.averageAge !== null ? `${womenMetrics.averageAge} år` : '–'}
              </p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Akademiandel</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>{womenMetrics.academySharePct}%</p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Snittkontrakt kvar</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>
                {womenMetrics.avgContractRemainingYears !== null ? `${womenMetrics.avgContractRemainingYears} år` : '–'}
              </p>
            </div>
            <div className='rounded-xl border border-white/10 bg-white/5 p-3.5'>
              <p className='text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Uppsk. värde</p>
              <p className='mt-1 text-lg font-bold text-white tabular-nums'>{formatEurMillions(womenMarketValueSum)}</p>
            </div>
          </div>

          <div className='mb-6 grid gap-6 rounded-xl border border-white/10 bg-white/5 p-4 sm:grid-cols-2 sm:p-5'>
            <div>
              <p className='mb-3 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Återstående kontrakt per pass</p>
              <div className='divide-y divide-white/10 text-sm'>
                {womenNationalityRows.map((row) => (
                  <div key={row.label} className='flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0'>
                    <div>
                      <p className='font-medium text-zinc-200'>{row.label}</p>
                      <p className='text-xs text-zinc-400 tabular-nums'>
                        {row.count} spelare · {row.expiringWithin12Months} ≤ 12 mån kvar ({row.remainingSampleSize} med datum)
                      </p>
                    </div>
                    <span className='font-bold text-white tabular-nums'>{row.avgRemainingYears !== null ? `${row.avgRemainingYears} år` : '–'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className='sm:border-l sm:border-white/10 sm:pl-6'>
              <p className='mb-3 text-[11px] font-semibold tracking-wide text-zinc-400 uppercase'>Unga &amp; akademi</p>
              <div className='divide-y divide-white/10 text-sm'>
                <div className='flex items-center justify-between gap-3 py-2 first:pt-0'>
                  <div>
                    <p className='font-medium text-zinc-200'>Avtalslängd i data (&lt;18 vs 18–21)</p>
                    <p className='text-xs text-zinc-400'>Registrerat spann (18–21 år exkl. förlängningar)</p>
                  </div>
                  <div className='shrink-0 text-right tabular-nums'>
                    <span className='font-bold text-white'>
                      {womenYouth.signingUnder18AvgYears !== null ? `${womenYouth.signingUnder18AvgYears}` : '–'}
                    </span>
                    <span className='text-xs text-zinc-400'> / </span>
                    <span className='font-bold text-white'>
                      {womenYouth.signing18PlusAvgYears !== null ? `${womenYouth.signing18PlusAvgYears} år` : '–'}
                    </span>
                    <p className='text-[11px] text-zinc-400'>
                      n={womenYouth.signingUnder18SampleSize} / n={womenYouth.signing18PlusSampleSize}
                    </p>
                  </div>
                </div>

                <div className='flex items-center justify-between gap-3 py-2'>
                  <div>
                    <p className='font-medium text-zinc-200'>Kvar på unga (≤21 år)</p>
                    <p className='text-xs text-zinc-400 tabular-nums'>
                      {womenYouth.expiringWithin12Months} ≤ 12 mån (n={womenYouth.remainingSampleSize})
                    </p>
                  </div>
                  <span className='font-bold text-white tabular-nums'>
                    {womenYouth.remainingAvgYears !== null ? `${womenYouth.remainingAvgYears} år` : '–'}
                  </span>
                </div>

                <div className='flex items-center justify-between gap-3 py-2 last:pb-0'>
                  <div>
                    <p className='font-medium text-zinc-200'>Akademi kvar i snitt</p>
                    <p className='text-xs text-zinc-400 tabular-nums'>n={womenYouth.academyRemainingSampleSize} spelare</p>
                  </div>
                  <span className='font-bold text-white tabular-nums'>
                    {womenYouth.academyRemainingAvgYears !== null ? `${womenYouth.academyRemainingAvgYears} år` : '–'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <SquadTable
            players={aikWomenSquad}
            referenceDateIso={referenceDateIso}
            showFinancials={true}
            financialsLabel='Uppsk. värde (Soccerdonna)'
            defaultGroupByPosition
          />
        </section>

        {/* Bryggkort till /transfers och /ekonomi */}
        <section className='flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:flex-row sm:items-center sm:px-8'>
          <div>
            <h2 className='font-display text-lg font-bold text-white'>Se hur truppen kopplar till transfernetto och bokslut</h2>
            <p className='mt-1 text-sm text-white/70'>
              Gå vidare till transferhistoriken för verifierade nettobelopp eller till ekonomisidan för eget kapital.
            </p>
          </div>
          <div className='flex flex-wrap gap-3'>
            <Link
              href='/transfers'
              className='inline-flex shrink-0 items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-anthracite transition hover:bg-accent-dark'
            >
              Till transfers →
            </Link>
            <Link
              href='/ekonomi'
              className='inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10'
            >
              Ekonomi
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className='rounded-xl border border-white/10 bg-anthracite p-5 text-xs leading-relaxed text-white/70'>
          <p className='font-semibold text-accent'>Om truppsiffrorna</p>
          <p className='mt-1'>
            Beräknat per {referenceDateIso}. Uppskattade marknadsvärden är externa referensuppgifter (ej bokförda värden). Kontrollera utgående
            kontrakt mot senaste officiella kommunikation.
          </p>
        </footer>
      </div>
    </div>
  );
}
