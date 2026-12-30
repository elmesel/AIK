import type { Metadata } from 'next';
import Link from 'next/link';
import { aikMenSquad, aikWomenSquad, type SquadGender } from '../../data/squad';
import { annualTransferSummaries, transferRecords } from '../../data/transferHistory';
import { calculateSquadMetrics, calculateYouthContractMetrics } from '../../lib/squadMetrics';
import { TransferHistorySection } from '../../components/TransferHistorySection';
import { TransfersTableSection } from '../../components/TransfersTableSection';
import { ContractRiskPanel, type ContractRiskPlayer } from '../../components/ContractRiskSection';

export const metadata: Metadata = {
  title: 'Transfers',
  description: 'Officiell truppsammansättning, kontraktsstruktur, transfernetto och verifierade övergångar för AIK Fotboll AB.',
};

function formatMsek(value: number | null): string {
  if (value === null) return '–';
  return `${value.toLocaleString('sv-SE', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} MSEK`;
}

function getContractRiskPlayers(
  squad: readonly unknown[],
  squadGender: SquadGender,
  referenceDateIso: string,
): {
  atRiskCount: number | null;
  sampleSize: number;
  totalPlayers: number;
  players: ContractRiskPlayer[];
} {
  const totalPlayers = squad.length;
  const refDate = new Date(referenceDateIso);
  if (Number.isNaN(refDate.getTime())) {
    return { atRiskCount: null, sampleSize: 0, totalPlayers, players: [] };
  }

  const horizonMs = 365 * 24 * 60 * 60 * 1000;
  const dayMs = 24 * 60 * 60 * 1000;
  let sampleSize = 0;
  const players: ContractRiskPlayer[] = [];

  squad.forEach((player, index) => {
    if (!player || typeof player !== 'object') return;
    const record = player as Record<string, unknown>;
    const rawContract = record.contractUntil ?? record.contractEnd ?? record.contractExpires ?? record.contractYear ?? null;

    if (rawContract === null || rawContract === undefined) return;

    let endDate: Date | null = null;
    let normalizedIso = '';

    if (typeof rawContract === 'number' && Number.isFinite(rawContract)) {
      endDate = new Date(Date.UTC(rawContract, 11, 31));
      normalizedIso = `${rawContract}-12-31`;
    } else if (typeof rawContract === 'string') {
      const trimmed = rawContract.trim();
      const parsed = new Date(trimmed);
      if (!Number.isNaN(parsed.getTime())) {
        endDate = parsed;
        normalizedIso = trimmed.slice(0, 10);
      } else if (/^\d{4}$/.test(trimmed)) {
        endDate = new Date(Date.UTC(Number(trimmed), 11, 31));
        normalizedIso = `${trimmed}-12-31`;
      }
    }

    if (!endDate) return;
    sampleSize += 1;

    const diffMs = endDate.getTime() - refDate.getTime();
    if (diffMs <= horizonMs) {
      const name = typeof record.name === 'string' ? record.name : typeof record.playerName === 'string' ? record.playerName : `Spelare ${index + 1}`;
      const position = typeof record.position === 'string' ? record.position : typeof record.role === 'string' ? record.role : undefined;
      const id = typeof record.id === 'string' ? record.id : `${squadGender.toLowerCase()}-risk-${index}-${name}`;

      players.push({
        id,
        name,
        squad: squadGender,
        position,
        contractUntil: normalizedIso || endDate.toISOString().slice(0, 10),
        daysRemaining: Math.ceil(diffMs / dayMs),
      });
    }
  });

  players.sort((a, b) => a.daysRemaining - b.daysRemaining);

  if (sampleSize === 0) {
    return { atRiskCount: null, sampleSize: 0, totalPlayers, players: [] };
  }

  return { atRiskCount: players.length, sampleSize, totalPlayers, players };
}

export default function TransfersPage() {
  const menMetrics = calculateSquadMetrics(aikMenSquad);
  const womenMetrics = calculateSquadMetrics(aikWomenSquad);
  const menYouth = calculateYouthContractMetrics(aikMenSquad, { referenceDateIso: menMetrics.referenceDateIso });
  const womenYouth = calculateYouthContractMetrics(aikWomenSquad, { referenceDateIso: womenMetrics.referenceDateIso });
  const menContractRisk = getContractRiskPlayers(aikMenSquad, 'Herr', menMetrics.referenceDateIso);
  const womenContractRisk = getContractRiskPlayers(aikWomenSquad, 'Dam', womenMetrics.referenceDateIso);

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

  const latestNetFormatted = latestNet !== null ? `${latestNet >= 0 ? '+' : ''}${formatMsek(latestNet)}` : '–';
  const latestNetClassName = latestNet !== null && latestNet >= 0 ? 'text-accent' : 'text-rose-400';

  return (
    <div className='min-h-screen'>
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

        {/* KPI-rad + utfällbar kontraktsrisklista */}
        <ContractRiskPanel
          referenceDateIso={menMetrics.referenceDateIso}
          menPlayers={menContractRisk.players}
          womenPlayers={womenContractRisk.players}
          menCount={menContractRisk.atRiskCount}
          womenCount={womenContractRisk.atRiskCount}
          latestNetFormatted={latestNetFormatted}
          latestNetClassName={latestNetClassName}
          latestNetLabel={latestNetLabel}
          totalTransfersCount={sortedTransfers.length}
          verifiedSourcesCount={verifiedSourcesCount}
        />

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
        <TransfersTableSection
          title='Övergångar in / ut – Herr'
          subtitle='Kurerat urval av de mest relevanta affärerna (2024–2026) · belopp är uppskattningar'
          badgeVariant='men'
          transfers={menTransfers}
          initialLimit={8}
        />
        <TransfersTableSection
          title='Övergångar in / ut – Dam'
          subtitle='Kurerat urval av de mest relevanta affärerna (2024–2026) · övergångssummor är ej officiella'
          badgeVariant='women'
          transfers={womenTransfers}
          initialLimit={8}
        />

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
            Tabellerna för enskilda övergångar visar ett kurerat urval av de mest relevanta affärerna 2024–2026 (exkl. samtliga lån,
            akademiuppflyttningar och kontraktsavslut); herrbelopp är uppskattade bruttosummor och dambelopp saknar officiell redovisning. Spelare som
            saknar datum exkluderas automatiskt ur respektive snitt. För unga spelare under 18 år gäller svenska regler om max 3 års kontraktslängd
            samt FIFA:s artikel 19 som begränsar internationella övergångar för minderåriga (med EU/EES-undantag från 16 års ålder).
          </p>
        </footer>
      </div>
    </div>
  );
}
