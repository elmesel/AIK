import type { SquadPlayer } from '../data/squad';

export const DEFAULT_REFERENCE_DATE_ISO = '2026-12-27';

export interface SquadMetrics {
  totalPlayers: number;
  averageAge: number | null;
  ageSampleSize: number;
  academySharePct: number;
  academyCount: number;
  avgContractRemainingYears: number | null;
  contractRemainingSampleSize: number;
  avgYouthSigningTermYears: number | null;
  youthSigningSampleSize: number;
  referenceDateIso: string;
}

export interface NationalityBucketSummary {
  label: string;
  count: number;
  avgRemainingYears: number | null;
  remainingSampleSize: number;
  expiringWithin12Months: number;
}

export interface NationalityContractComparison {
  swedenOnly: NationalityBucketSummary;
  dualWithSweden: NationalityBucketSummary;
  nonSwedish: NationalityBucketSummary;
  unknownNationality: number;
}

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

export function calculateSquadMetrics(
  players: SquadPlayer[],
  options: {
    referenceDate?: Date;
    includeOnLoan?: boolean;
    maxYouthSigningAge?: number;
  } = {},
): SquadMetrics {
  const { referenceDate = new Date(`${DEFAULT_REFERENCE_DATE_ISO}T00:00:00Z`), includeOnLoan = false, maxYouthSigningAge = 21 } = options;

  const filtered = includeOnLoan ? players : players.filter((p) => p.status !== 'on_loan');

  const ages: number[] = [];
  const remainingYears: number[] = [];
  const youthTerms: number[] = [];
  let academyCount = 0;

  for (const player of filtered) {
    if (player.academyProduct) academyCount++;

    if (player.birthDate) {
      const birth = new Date(player.birthDate);
      const age = (referenceDate.getTime() - birth.getTime()) / MS_PER_YEAR;
      if (Number.isFinite(age) && age > 0) ages.push(age);
    }

    if (player.contractUntil) {
      const until = new Date(player.contractUntil);
      const remaining = (until.getTime() - referenceDate.getTime()) / MS_PER_YEAR;
      if (Number.isFinite(remaining)) {
        remainingYears.push(Math.max(0, remaining));
      }
    }

    if (player.birthDate && player.contractSignedAt && player.contractUntil) {
      const birth = new Date(player.birthDate);
      const signed = new Date(player.contractSignedAt);
      const until = new Date(player.contractUntil);
      const ageAtSigning = (signed.getTime() - birth.getTime()) / MS_PER_YEAR;
      const termYears = (until.getTime() - signed.getTime()) / MS_PER_YEAR;

      if (ageAtSigning <= maxYouthSigningAge && termYears > 0) {
        youthTerms.push(termYears);
      }
    }
  }

  const avg = (arr: number[]) => (arr.length > 0 ? Number((arr.reduce((sum, n) => sum + n, 0) / arr.length).toFixed(1)) : null);

  return {
    totalPlayers: filtered.length,
    averageAge: avg(ages),
    ageSampleSize: ages.length,
    academySharePct: filtered.length > 0 ? Math.round((academyCount / filtered.length) * 100) : 0,
    academyCount,
    avgContractRemainingYears: avg(remainingYears),
    contractRemainingSampleSize: remainingYears.length,
    avgYouthSigningTermYears: avg(youthTerms),
    youthSigningSampleSize: youthTerms.length,
    referenceDateIso: referenceDate.toISOString().slice(0, 10),
  };
}

export function calculateNationalityContractComparison(
  players: SquadPlayer[],
  options: { referenceDate?: Date; includeOnLoan?: boolean } = {},
): NationalityContractComparison {
  const { referenceDate = new Date(`${DEFAULT_REFERENCE_DATE_ISO}T00:00:00Z`), includeOnLoan = false } = options;
  const filtered = includeOnLoan ? players : players.filter((p) => p.status !== 'on_loan');

  const buckets = {
    swedenOnly: { label: 'Enbart Sverige', count: 0, values: [] as number[], expiring: 0 },
    dualWithSweden: { label: 'Dubbelt (inkl. Sverige)', count: 0, values: [] as number[], expiring: 0 },
    nonSwedish: { label: 'Utan svenskt pass', count: 0, values: [] as number[], expiring: 0 },
  };
  let unknownNationality = 0;

  for (const player of filtered) {
    const nationalities = player.nationality?.filter(Boolean) ?? [];
    let target: typeof buckets.swedenOnly | null = null;

    if (nationalities.length === 0) {
      unknownNationality++;
    } else {
      const hasSweden = nationalities.includes('Sweden');
      if (hasSweden && nationalities.length === 1) target = buckets.swedenOnly;
      else if (hasSweden) target = buckets.dualWithSweden;
      else target = buckets.nonSwedish;
    }

    if (!target) continue;
    target.count++;

    if (player.contractUntil) {
      const until = new Date(player.contractUntil);
      const remaining = (until.getTime() - referenceDate.getTime()) / MS_PER_YEAR;
      if (Number.isFinite(remaining)) {
        const clamped = Math.max(0, remaining);
        target.values.push(clamped);
        if (clamped <= 1) target.expiring++;
      }
    }
  }

  const toSummary = (b: typeof buckets.swedenOnly): NationalityBucketSummary => ({
    label: b.label,
    count: b.count,
    avgRemainingYears: b.values.length > 0 ? Number((b.values.reduce((s, n) => s + n, 0) / b.values.length).toFixed(1)) : null,
    remainingSampleSize: b.values.length,
    expiringWithin12Months: b.expiring,
  });

  return {
    swedenOnly: toSummary(buckets.swedenOnly),
    dualWithSweden: toSummary(buckets.dualWithSweden),
    nonSwedish: toSummary(buckets.nonSwedish),
    unknownNationality,
  };
}
