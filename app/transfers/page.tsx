import Link from 'next/link';
import { aikMenSquad, aikWomenSquad } from '../../data/squad';
import { annualTransferSummaries, transferRecords, type FeeSourceType, type TransferRecord } from '../../data/transferHistory';
import { calculateSquadMetrics, calculateYouthContractMetrics } from '../../lib/squadMetrics';
import { TransferHistorySection } from '../../components/TransferHistorySection';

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

function calculateContractRisk(
  squad: readonly unknown[],
  referenceDateIso: string,
): {
  atRiskCount: number | null;
  sampleSize: number;
  totalPlayers: number;
} {
  const totalPlayers = squad.length;
  const refDate = new Date(referenceDateIso);
  if (Number.isNaN(refDate.getTime())) {
    return { atRiskCount: null, sampleSize: 0, totalPlayers };
  }

  const horizonMs = 365 * 24 * 60 * 60 * 1000;
  let sampleSize = 0;
  let atRiskCount = 0;

  for (const player of squad) {
    if (!player || typeof player !== 'object') continue;
    const record = player as Record<string, unknown>;
    const rawContract = record.contractUntil ?? record.contractEnd ?? record.contractExpires ?? record.contractYear ?? null;

    if (rawContract === null || rawContract === undefined) continue;

    let endDate: Date | null = null;
    if (typeof rawContract === 'number' && Number.isFinite(rawContract)) {
      endDate = new Date(Date.UTC(rawContract, 11, 31));
    } else if (typeof rawContract === 'string') {
      const parsed = new Date(rawContract);
      if (!Number.isNaN(parsed.getTime())) {
        endDate = parsed;
      } else if (/^\d{4}$/.test(rawContract.trim())) {
        endDate = new Date(Date.UTC(Number(rawContract.trim()), 11, 31));
      }
    }

    if (!endDate) continue;
    sampleSize += 1;
    if (endDate.getTime() - refDate.getTime() <= horizonMs) {
      atRiskCount += 1;
    }
  }

  if (sampleSize === 0) {
    return { atRiskCount: null, sampleSize: 0, totalPlayers };
  }

  return { atRiskCount, sampleSize, totalPlayers };
}

function TransfersTableSection({ title, badgeVariant, transfers }: { title: string; badgeVariant: 'men' | 'women'; transfers: TransferRecord[] }) {
  const inCount = transfers.filter((t) => t.direction === 'in').length;
  const outCount = transfers.filter((t) => t.direction === 'out').length;
  const verifiedCount = transfers.filter((t) => t.feeSourceType === 'official_report' || t.feeSourceType === 'press_release').length;
  const undisclosedCount = transfers.filter((t) => t.feeSourceType === 'undisclosed' || t.feeMsek === null).length;

  return (
    <section className='rounded-2xl bg-anthracite p-6 text-white shadow-sm'>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-3'>
          <span
            className={
              badgeVariant === 'men'
                ? 'rounded-full bg-[#ffdf00] px-4 py-1 text-sm font-bold text-zinc-950'
                : 'rounded-full border border-white/20 bg-white/10 px-4 py-1 text-sm font-bold text-white'
            }
          >
            {title}
          </span>
          <span className='text-sm text-zinc-400'>{transfers.length} registrerade affärer</span>
        </div>

        {transfers.length > 0 && (
          <div className='flex flex-wrap items-center gap-2 text-xs tabular-nums'>
            <span className='rounded-full bg-white/10 px-3 py-1 text-zinc-200'>{inCount} in</span>
            <span className='rounded-full bg-[#ffdf00]/15 px-3 py-1 text-[#ffdf00]'>{outCount} ut</span>
            <span className='rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-300'>{verifiedCount} verifierade källor</span>
            {undisclosedCount > 0 && (
              <span className='rounded-full border border-white/10 bg-white/5 px-3 py-1 text-zinc-400'>{undisclosedCount} ej officiellt belopp</span>
            )}
          </div>
        )}
      </div>

      {transfers.length === 0 ? (
        <div className='rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-400'>Inga enskilda övergångar registrerade ännu.</div>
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
              {transfers.map((t) => (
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
  );
}

export default function TransfersPage() {
  const menMetrics = calculateSquadMetrics(aikMenSquad);
  const womenMetrics = calculateSquadMetrics(aikWomenSquad);
  const menYouth = calculateYouthContractMetrics(aikMenSquad, { referenceDateIso: menMetrics.referenceDateIso });
  const womenYouth = calculateYouthContractMetrics(aikWomenSquad, { referenceDateIso: womenMetrics.referenceDateIso });
  const menContractRisk = calculateContractRisk(aikMenSquad, menMetrics.referenceDateIso);
  const womenContractRisk = calculateContractRisk(aikWomenSquad, womenMetrics.referenceDateIso);

  const latestSummary = annualTransferSummaries[annualTransferSummaries.length - 1] ?? null;
  const latestNet = latestSummary?.netMsek ?? null;

  const sortedTransfers = [...transferRecords].sort((a, b) => b.date.localeCompare(a.date));
  const menTransfers = sortedTransfers.filter((t) => t.squad === 'Herr');
  const womenTransfers = sortedTransfers.filter((t) => t.squad === 'Dam');
  const verifiedSourcesCount = sortedTransfers.filter((t) => t.feeSourceType === 'official_report' || t.feeSourceType === 'press_release').length;

  const latestNetLabel = latestSummary
    ? latestSummary.status === 'Pågående'
      ? `${latestSummary.year} (Q1–Q3 underlag)`
      : `${latestSummary.year} (helår)`
    : 'Saknar period';

  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-6xl space-y-8 px-6 py-12 pb-16 sm:py-16'>
        {/* Sidhuvud */}
        <header className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Transfers</h1>
            <p className='mt-4 max-w-2xl text-lg text-muted'>
              Officiell truppsammansättning, kontraktsstruktur och verifierade transferuppgifter för AIK Fotboll AB.
            </p>
          </div>
          <span className='inline-flex items-center gap-2 rounded-full bg-anthracite px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase'>
            <span className='h-2 w-2 rounded-full bg-accent' />
            AIK Fotboll AB · Transfers
          </span>
        </header>

        {/* KPI-rad */}
        <section className='grid gap-4 sm:grid-cols-3'>
          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Senaste transfernetto</p>
            <p className={`mt-2 text-2xl font-bold tabular-nums ${latestNet !== null && latestNet >= 0 ? 'text-accent' : 'text-rose-400'}`}>
              {latestNet !== null ? `${latestNet >= 0 ? '+' : ''}${formatMsek(latestNet)}` : '–'}
            </p>
            <p className='mt-1 text-xs text-white/60'>{latestNetLabel}</p>
          </div>

          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Kontraktsrisk &lt; 12 mån</p>
            <div className='mt-2 space-y-1 text-sm tabular-nums'>
              <div className='flex items-baseline justify-between gap-2'>
                <span className='text-xs text-white/70'>Herr</span>
                <span className='text-lg font-bold text-white'>
                  {menContractRisk.atRiskCount !== null ? `${menContractRisk.atRiskCount} spelare` : '–'}
                </span>
              </div>
              <div className='flex items-baseline justify-between gap-2'>
                <span className='text-xs text-white/70'>Dam</span>
                <span className='text-lg font-bold text-white'>
                  {womenContractRisk.atRiskCount !== null ? `${womenContractRisk.atRiskCount} spelare` : '–'}
                </span>
              </div>
            </div>
          </div>

          <div className='rounded-xl border border-white/10 bg-anthracite p-5 text-white shadow-sm'>
            <p className='text-xs font-semibold tracking-wide text-white/60 uppercase'>Registrerade affärer</p>
            <p className='mt-2 text-2xl font-bold text-white tabular-nums'>{sortedTransfers.length}</p>
            <p className='mt-1 text-xs text-white/60'>
              {sortedTransfers.length === 0 ? 'Inga enskilda affärer inlagda' : `${verifiedSourcesCount} med verifierad källa`}
            </p>
          </div>
        </section>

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
              <p className='text-xs font-medium text-zinc-400'>Snittkontrakt vid signering (18–21 år)</p>
              <p className='mt-1.5 text-2xl font-bold text-white'>
                {menYouth.signing18PlusAvgYears !== null ? `${menYouth.signing18PlusAvgYears} år` : '–'}
              </p>
              <p className='mt-1 text-xs text-zinc-400'>
                {menYouth.signing18PlusSampleSize === 0
                  ? 'Signeringsdata saknas'
                  : `Baserat på ${menYouth.signing18PlusSampleSize} spelare (exkl. förlängningar)`}
              </p>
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
              <p className='text-xs font-medium text-zinc-400'>Snittålder</p>
              <p className='mt-1.5 text-2xl font-bold text-white'>{womenMetrics.averageAge !== null ? `${womenMetrics.averageAge} år` : '–'}</p>
              <p className='mt-1 text-xs text-zinc-400'>
                {womenMetrics.ageSampleSize === 0
                  ? 'Födelsedatum saknas'
                  : `Baserat på ${womenMetrics.ageSampleSize} av ${womenMetrics.totalPlayers} spelare`}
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

            <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
              <p className='text-xs font-medium text-zinc-400'>Snittkontrakt vid signering (18–21 år)</p>
              <p className='mt-1.5 text-2xl font-bold text-white'>
                {womenYouth.signing18PlusAvgYears !== null ? `${womenYouth.signing18PlusAvgYears} år` : '–'}
              </p>
              <p className='mt-1 text-xs text-zinc-400'>
                {womenYouth.signing18PlusSampleSize === 0
                  ? 'Signeringsdata saknas'
                  : `Baserat på ${womenYouth.signing18PlusSampleSize} spelare (exkl. förlängningar)`}
              </p>
            </div>
          </div>
        </section>

        {/* Transfernetto per år (Graf + Tabell med Visa alla) */}
        <TransferHistorySection summaries={annualTransferSummaries} />

        {/* Enskilda övergångar uppdelade på herr och dam */}
        <TransfersTableSection title='Övergångar in / ut – Herr' badgeVariant='men' transfers={menTransfers} />
        <TransfersTableSection title='Övergångar in / ut – Dam' badgeVariant='women' transfers={womenTransfers} />

        {/* Bryggkort tillbaka till /ekonomi */}
        <section className='flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-anthracite p-6 text-white shadow-sm sm:flex-row sm:items-center sm:px-8'>
          <div>
            <h2 className='font-display text-lg font-bold text-white'>Hur påverkar transfernettot helheten?</h2>
            <p className='mt-1 text-sm text-white/70'>Jämför transfernettot mot driftresultat, eget kapital och ligapositioner på ekonomisidan.</p>
          </div>
          <Link
            href='/ekonomi'
            className='inline-flex shrink-0 items-center justify-center rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-anthracite transition hover:bg-accent-dark'
          >
            Till ekonomi →
          </Link>
        </section>

        {/* Metod- & regelnot */}
        <footer className='rounded-xl border border-white/10 bg-anthracite p-5 text-xs leading-relaxed text-white/70'>
          <p className='font-semibold text-accent'>Metod &amp; regelverk</p>
          <p className='mt-1'>
            Beräknat per {menMetrics.referenceDateIso}. Årsserierna avser AIK Fotboll AB (2013–2025 helår; senaste rapportunderlag för 2026: Q1–Q3).
            Spelare som saknar datum exkluderas automatiskt ur respektive snitt. För unga spelare under 18 år gäller svenska regler om max 3 års
            kontraktslängd samt FIFA:s artikel 19 som begränsar internationella övergångar för minderåriga (med EU/EES-undantag från 16 års ålder).
          </p>
        </footer>
      </div>
    </main>
  );
}
