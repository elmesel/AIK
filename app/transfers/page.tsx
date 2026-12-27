import { aikMenSquad, aikWomenSquad } from '../../data/squad';
import { annualTransferSummaries, transferRecords, type FeeSourceType } from '../../data/transferHistory';
import { calculateSquadMetrics } from '../../lib/squadMetrics';

const SOURCE_LABELS: Record<FeeSourceType, string> = {
  official_report: 'Årsredovisning',
  press_release: 'Pressmeddelande',
  estimate: 'Uppskattning',
  undisclosed: 'Ej officiell',
};

function formatMsek(value: number | null): string {
  if (value === null) return '–';
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MSEK`;
}

export default function TransfersPage() {
  const menMetrics = calculateSquadMetrics(aikMenSquad);
  const womenMetrics = calculateSquadMetrics(aikWomenSquad);

  const sortedSummaries = [...annualTransferSummaries].sort((a, b) => b.year - a.year);
  const sortedTransfers = [...transferRecords].sort((a, b) => b.date.localeCompare(a.date));

  // Grafdata sorterat äldst -> nyast (2019–2026)
  const chartData = [...annualTransferSummaries].filter((r) => r.netMsek !== null).sort((a, b) => a.year - b.year);

  const maxPositive = Math.max(1, ...chartData.map((d) => (d.netMsek && d.netMsek > 0 ? d.netMsek : 0)));
  const maxNegative = Math.max(1, ...chartData.map((d) => (d.netMsek && d.netMsek < 0 ? Math.abs(d.netMsek) : 0)));

  const POS_HEIGHT = 160;
  const NEG_HEIGHT = 40;

  return (
    <main className='mx-auto max-w-6xl space-y-8 px-4 py-8'>
      {/* Sidhuvud */}
      <header className='space-y-2'>
        <h1 className='text-3xl font-bold tracking-tight text-zinc-950'>Transfers &amp; Värdehistorik</h1>
        <p className='text-sm text-zinc-600'>Officiell truppsammansättning, kontraktsstruktur och verifierade transferuppgifter.</p>
      </header>

      {/* Herrtruppen */}
      <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
        <div className='mb-5 flex flex-wrap items-center gap-3'>
          <span className='rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'>Herrtruppen</span>
          <span className='text-sm text-zinc-400'>{menMetrics.totalPlayers} aktiva spelare</span>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Snittålder</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>{menMetrics.averageAge !== null ? `${menMetrics.averageAge} år` : '–'}</p>
            <p className='mt-1 text-xs text-zinc-400'>
              Baserat på {menMetrics.ageSampleSize} av {menMetrics.totalPlayers} spelare
            </p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Andel akademiprodukter</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>{menMetrics.academySharePct}%</p>
            <p className='mt-1 text-xs text-zinc-400'>
              {menMetrics.academyCount} av {menMetrics.totalPlayers} spelare
            </p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Återstående kontraktstid</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>
              {menMetrics.avgContractRemainingYears !== null ? `${menMetrics.avgContractRemainingYears} år` : '–'}
            </p>
            <p className='mt-1 text-xs text-zinc-400'>Baserat på {menMetrics.contractRemainingSampleSize} spelare</p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Snittkontrakt vid signering (≤ 21 år)</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>
              {menMetrics.avgYouthSigningTermYears !== null ? `${menMetrics.avgYouthSigningTermYears} år` : '–'}
            </p>
            <p className='mt-1 text-xs text-zinc-400'>Baserat på {menMetrics.youthSigningSampleSize} spelare</p>
          </div>
        </div>
      </section>

      {/* Damtruppen */}
      <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
        <div className='mb-5 flex flex-wrap items-center gap-3'>
          <span className='rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-bold text-white'>Damtruppen</span>
          <span className='text-sm text-zinc-400'>{womenMetrics.totalPlayers} aktiva spelare (exkl. utlånade)</span>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Aktiva spelare</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>{womenMetrics.totalPlayers}</p>
            <p className='mt-1 text-xs text-zinc-400'>Exkl. utlånade</p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Snittålder</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>{womenMetrics.averageAge !== null ? `${womenMetrics.averageAge} år` : '–'}</p>
            <p className='mt-1 text-xs text-zinc-400'>
              {womenMetrics.ageSampleSize === 0 ? 'Födelsedatum saknas' : `Baserat på ${womenMetrics.ageSampleSize} spelare`}
            </p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Andel akademiprodukter</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>{womenMetrics.academySharePct}%</p>
            <p className='mt-1 text-xs text-zinc-400'>
              {womenMetrics.academyCount} av {womenMetrics.totalPlayers} spelare
            </p>
          </div>

          <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
            <p className='text-xs font-medium text-zinc-400'>Återstående kontraktstid</p>
            <p className='mt-1.5 text-2xl font-bold text-white'>
              {womenMetrics.avgContractRemainingYears !== null ? `${womenMetrics.avgContractRemainingYears} år` : '–'}
            </p>
            <p className='mt-1 text-xs text-zinc-400'>
              {womenMetrics.contractRemainingSampleSize === 0
                ? 'Kontraktsdatum saknas'
                : `Baserat på ${womenMetrics.contractRemainingSampleSize} spelare`}
            </p>
          </div>
        </div>
      </section>

      {/* Transfernetto per år (Graf + Tabell) */}
      <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
        <div className='mb-5 flex flex-wrap items-center gap-3'>
          <span className='rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'>Transfernetto per år</span>
          <span className='text-sm text-zinc-400'>Källa: AIK Fotboll AB:s årsredovisningar</span>
        </div>

        {/* Stapeldiagram */}
        {chartData.length > 0 && (
          <div className='mb-8 rounded-xl border border-white/10 bg-white/5 p-5'>
            <div className='grid grid-cols-4 gap-3 sm:grid-cols-8'>
              {chartData.map((row) => {
                const value = row.netMsek ?? 0;
                const isPositive = value >= 0;
                const isOngoing = row.status === 'Pågående';

                const posBarPx = isPositive ? Math.max(4, Math.round((value / maxPositive) * POS_HEIGHT)) : 0;
                const negBarPx = !isPositive ? Math.max(4, Math.round((Math.abs(value) / maxNegative) * NEG_HEIGHT)) : 0;

                return (
                  <div key={row.year} className='flex flex-col items-center'>
                    {/* Positiv yta */}
                    <div className='flex w-full flex-col items-center justify-end' style={{ height: `${POS_HEIGHT + 24}px` }}>
                      {isPositive && (
                        <>
                          <span className='mb-1 text-[11px] font-semibold text-zinc-200'>
                            {value.toLocaleString('sv-SE', {
                              maximumFractionDigits: 1,
                            })}
                          </span>
                          <div
                            className={
                              isOngoing
                                ? 'w-full max-w-11 rounded-t-md border-2 border-dashed border-[#ffdf00] bg-[#ffdf00]/40'
                                : 'w-full max-w-11 rounded-t-md bg-[#ffdf00]'
                            }
                            style={{ height: `${posBarPx}px` }}
                            title={`${row.year}: ${value} MSEK`}
                          />
                        </>
                      )}
                    </div>

                    {/* Noll-linje */}
                    <div className='h-[1px] w-full bg-white/25' />

                    {/* Negativ yta */}
                    <div className='flex w-full flex-col items-center justify-start' style={{ height: `${NEG_HEIGHT + 24}px` }}>
                      {!isPositive && (
                        <>
                          <div
                            className='w-full max-w-[44px] rounded-b-md bg-rose-400/80'
                            style={{ height: `${negBarPx}px` }}
                            title={`${row.year}: ${value} MSEK`}
                          />
                          <span className='mt-1 text-[11px] font-semibold text-rose-300'>
                            {value.toLocaleString('sv-SE', {
                              maximumFractionDigits: 1,
                            })}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Årtal */}
                    <span className='mt-2 text-xs font-medium text-zinc-300'>
                      {row.year}
                      {isOngoing ? '*' : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className='mt-4 text-[11px] text-zinc-400'>* Pågående år (ackumulerat Q1–Q3). Alla belopp i MSEK.</p>
          </div>
        )}

        {/* Tabell */}
        <div className='overflow-x-auto'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-white/10 text-xs uppercase text-zinc-400'>
              <tr>
                <th className='py-3 pr-4 font-medium'>År</th>
                <th className='py-3 pr-4 font-medium'>Status</th>
                <th className='py-3 pr-4 font-medium'>Försäljningar</th>
                <th className='py-3 pr-4 font-medium'>Köp / aktiveringar</th>
                <th className='py-3 pr-4 font-medium'>Netto</th>
                <th className='py-3 font-medium'>Källa</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-white/10'>
              {sortedSummaries.map((row) => (
                <tr key={`${row.year}-${row.squad}`}>
                  <td className='py-3 pr-4 font-semibold text-white'>
                    {row.year}
                    {row.status === 'Pågående' ? '*' : ''}
                  </td>
                  <td className='py-3 pr-4 text-zinc-300'>{row.status ?? 'Helår'}</td>
                  <td className='py-3 pr-4 text-zinc-200'>{formatMsek(row.salesMsek)}</td>
                  <td className='py-3 pr-4 text-zinc-200'>{formatMsek(row.purchasesMsek)}</td>
                  <td
                    className={
                      row.netMsek !== null && row.netMsek < 0 ? 'py-3 pr-4 font-semibold text-rose-300' : 'py-3 pr-4 font-semibold text-[#ffdf00]'
                    }
                  >
                    {formatMsek(row.netMsek)}
                  </td>
                  <td className='py-3 text-xs text-zinc-400'>{row.sourceNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Enskilda övergångar */}
      <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
        <div className='mb-5 flex flex-wrap items-center gap-3'>
          <span className='rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-bold text-white'>Övergångar in / ut</span>
          <span className='text-sm text-zinc-400'>{sortedTransfers.length} registrerade affärer</span>
        </div>

        {sortedTransfers.length === 0 ? (
          <div className='rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-400'></div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='w-full text-left text-sm'>
              <thead className='border-b border-white/10 text-xs uppercase text-zinc-400'>
                <tr>
                  <th className='py-3 pr-4 font-medium'>Datum</th>
                  <th className='py-3 pr-4 font-medium'>Spelare</th>
                  <th className='py-3 pr-4 font-medium'>Riktning</th>
                  <th className='py-3 pr-4 font-medium'>Klubb</th>
                  <th className='py-3 pr-4 font-medium'>Belopp</th>
                  <th className='py-3 font-medium'>Källtyp</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-white/10'>
                {sortedTransfers.map((t) => (
                  <tr key={t.id}>
                    <td className='py-3 pr-4 text-zinc-300'>{t.date}</td>
                    <td className='py-3 pr-4 font-medium text-white'>{t.playerName}</td>
                    <td className='py-3 pr-4'>
                      <span
                        className={
                          t.direction === 'out'
                            ? 'rounded-full bg-[#ffdf00]/15 px-2.5 py-0.5 text-xs font-semibold text-[#ffdf00]'
                            : 'rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-200'
                        }
                      >
                        {t.direction === 'out' ? 'Ut' : 'In'}
                      </span>
                    </td>
                    <td className='py-3 pr-4 text-zinc-300'>{t.counterpartyClub}</td>
                    <td className='py-3 pr-4 text-zinc-200'>{formatMsek(t.feeMsek)}</td>
                    <td className='py-3 text-xs text-zinc-400'>{SOURCE_LABELS[t.feeSourceType]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Metod- & regelnot */}
      <footer className='rounded-2xl bg-anthracite p-5 text-xs leading-relaxed text-zinc-300'>
        <p className='font-semibold text-white'>Metod &amp; regelverk</p>
        <p className='mt-1.5'>
          Beräknat per {menMetrics.referenceDateIso}. Spelare som saknar datum exkluderas automatiskt ur respektive snitt. För unga spelare under 18
          år gäller svenska regler om max 3 års kontraktslängd samt FIFA:s artikel 19 som begränsar internationella övergångar för minderåriga (med
          EU/EES-undantag från 16 års ålder).
        </p>
      </footer>
    </main>
  );
}
