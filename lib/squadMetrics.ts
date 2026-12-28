import type { SquadPlayer } from '../data/squad';

export const DEFAULT_REFERENCE_DATE_ISO = '2026-12-28';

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

export interface YouthContractMetrics {
  signingUnder18AvgYears: number | null;
  signingUnder18SampleSize: number;
  signing18PlusAvgYears: number | null;
  signing18PlusSampleSize: number;
  remainingAvgYears: number | null;
  remainingSampleSize: number;
  expiringWithin12Months: number;
  academyRemainingAvgYears: number | null;
  academyRemainingSampleSize: number;
}

export type YouthAnomalyReason =
  | 'under18_exceeds_3_years'
  | 'contract_signed_after_until'
  | 'invalid_or_missing_dates'
  | 'age_at_signing_negative_or_implausible';

export interface YouthContractAuditItem {
  id: string;
  name: string;
  status?: SquadPlayer['status'];
  birthDate: string | null;
  contractSignedAt: string | null;
  contractUntil: string | null;
  ageAtSigningYears: number | null;
  termYears: number | null;
  bucket: 'under18' | '18_to_max' | 'above_max' | 'excluded';
  reasons: YouthAnomalyReason[];
}

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;
const MS_PER_MONTH = MS_PER_YEAR / 12;

function parseIsoUtc(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  return Number.isNaN(date.getTime()) ? null : date;
}

function yearsBetweenUtc(startIso: string, endIso: string): number | null {
  const start = parseIsoUtc(startIso);
  const end = parseIsoUtc(endIso);
  if (!start || !end) return null;
  return (end.getTime() - start.getTime()) / MS_PER_YEAR;
}

function isExtension(player: SquadPlayer): boolean {
  if (player.contractType === 'extension') return true;
  if (player.contractType) return false;
  const note = player.sourceNote?.toLowerCase() ?? '';
  return note.includes('förlängning');
}

export function monthsRemainingIso(contractUntilIso?: string | null, referenceDateIso = DEFAULT_REFERENCE_DATE_ISO): number | null {
  if (!contractUntilIso) return null;
  const years = yearsBetweenUtc(referenceDateIso, contractUntilIso);
  if (years === null) return null;
  return (years * MS_PER_YEAR) / MS_PER_MONTH;
}

export function calculateSquadMetrics(
  players: SquadPlayer[],
  options: {
    referenceDateIso?: string;
    includeOnLoan?: boolean;
    maxYouthSigningAge?: number;
  } = {},
): SquadMetrics {
  const { referenceDateIso = DEFAULT_REFERENCE_DATE_ISO, includeOnLoan = false, maxYouthSigningAge = 21 } = options;

  const filtered = includeOnLoan ? players : players.filter((p) => p.status !== 'on_loan');

  const ages: number[] = [];
  const remainingYears: number[] = [];
  const youthTerms: number[] = [];
  let academyCount = 0;

  for (const player of filtered) {
    if (player.academyProduct) academyCount++;

    if (player.birthDate) {
      const age = yearsBetweenUtc(player.birthDate, referenceDateIso);
      if (age !== null && Number.isFinite(age) && age > 0) ages.push(age);
    }

    if (player.contractUntil) {
      const remaining = yearsBetweenUtc(referenceDateIso, player.contractUntil);
      if (remaining !== null && Number.isFinite(remaining)) {
        remainingYears.push(Math.max(0, remaining));
      }
    }

    if (player.birthDate && player.contractSignedAt && player.contractUntil) {
      const ageAtSigning = yearsBetweenUtc(player.birthDate, player.contractSignedAt);
      const termYears = yearsBetweenUtc(player.contractSignedAt, player.contractUntil);

      if (ageAtSigning !== null && termYears !== null && ageAtSigning <= maxYouthSigningAge && termYears > 0) {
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
    referenceDateIso,
  };
}

export function calculateNationalityContractComparison(
  players: SquadPlayer[],
  options: { referenceDateIso?: string; includeOnLoan?: boolean } = {},
): NationalityContractComparison {
  const { referenceDateIso = DEFAULT_REFERENCE_DATE_ISO, includeOnLoan = false } = options;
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
      const remaining = yearsBetweenUtc(referenceDateIso, player.contractUntil);
      if (remaining !== null && Number.isFinite(remaining)) {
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

export function calculateYouthContractMetrics(
  players: SquadPlayer[],
  options: {
    referenceDateIso?: string;
    includeOnLoan?: boolean;
    maxYouthAge?: number;
  } = {},
): YouthContractMetrics {
  const { referenceDateIso = DEFAULT_REFERENCE_DATE_ISO, includeOnLoan = false, maxYouthAge = 21 } = options;

  const filtered = includeOnLoan ? players : players.filter((p) => p.status !== 'on_loan');

  const signingUnder18Terms: number[] = [];
  const signing18PlusTerms: number[] = [];
  const remainingYouthYears: number[] = [];
  const academyRemainingYears: number[] = [];
  let expiringWithin12Months = 0;

  for (const player of filtered) {
    const ageAtRef = player.birthDate ? yearsBetweenUtc(player.birthDate, referenceDateIso) : null;
    const isYoungNow = ageAtRef !== null && ageAtRef <= maxYouthAge;

    const ageAtSigning =
      player.ageAtSigning ?? (player.birthDate && player.contractSignedAt ? yearsBetweenUtc(player.birthDate, player.contractSignedAt) : null);

    if (player.contractSignedAt && player.contractUntil && ageAtSigning !== null) {
      const term = yearsBetweenUtc(player.contractSignedAt, player.contractUntil);
      if (term !== null && term > 0) {
        if (ageAtSigning < 18) {
          signingUnder18Terms.push(term);
        } else if (ageAtSigning <= maxYouthAge) {
          const isYouthExtension = ageAtSigning >= 18 && isExtension(player);
          if (!isYouthExtension) {
            signing18PlusTerms.push(term);
          }
        }
      }
    }

    const remainingRaw = player.contractUntil ? yearsBetweenUtc(referenceDateIso, player.contractUntil) : null;
    const remaining = remainingRaw !== null && Number.isFinite(remainingRaw) ? Math.max(0, remainingRaw) : null;

    if (isYoungNow && remaining !== null) {
      remainingYouthYears.push(remaining);
      if (remaining <= 1) expiringWithin12Months++;
    }

    if (player.academyProduct && remaining !== null) {
      academyRemainingYears.push(remaining);
    }
  }

  const avg = (arr: number[]) => (arr.length > 0 ? Number((arr.reduce((sum, n) => sum + n, 0) / arr.length).toFixed(1)) : null);

  return {
    signingUnder18AvgYears: avg(signingUnder18Terms),
    signingUnder18SampleSize: signingUnder18Terms.length,
    signing18PlusAvgYears: avg(signing18PlusTerms),
    signing18PlusSampleSize: signing18PlusTerms.length,
    remainingAvgYears: avg(remainingYouthYears),
    remainingSampleSize: remainingYouthYears.length,
    expiringWithin12Months,
    academyRemainingAvgYears: avg(academyRemainingYears),
    academyRemainingSampleSize: academyRemainingYears.length,
  };
}

export function auditYouthContractAnomalies(
  players: SquadPlayer[],
  options: { includeOnLoan?: boolean; maxYouthAge?: number; under18MaxYears?: number } = {},
): YouthContractAuditItem[] {
  const { includeOnLoan = false, maxYouthAge = 21, under18MaxYears = 3 } = options;
  const filtered = includeOnLoan ? players : players.filter((p) => p.status !== 'on_loan');

  const items: YouthContractAuditItem[] = [];

  for (const p of filtered) {
    const reasons: YouthAnomalyReason[] = [];
    const birthDate = p.birthDate ?? null;
    const signedAt = p.contractSignedAt ?? null;
    const until = p.contractUntil ?? null;

    const ageAtSigning = birthDate && signedAt ? yearsBetweenUtc(birthDate, signedAt) : null;
    const termYears = signedAt && until ? yearsBetweenUtc(signedAt, until) : null;

    let bucket: YouthContractAuditItem['bucket'] = 'excluded';
    if (!birthDate || !signedAt || !until || ageAtSigning === null || termYears === null) {
      reasons.push('invalid_or_missing_dates');
    } else {
      if (termYears <= 0) reasons.push('contract_signed_after_until');
      if (ageAtSigning < 0 || ageAtSigning > 60) reasons.push('age_at_signing_negative_or_implausible');

      if (ageAtSigning < 18) {
        bucket = 'under18';
        if (termYears > under18MaxYears) reasons.push('under18_exceeds_3_years');
      } else if (ageAtSigning <= maxYouthAge) {
        bucket = '18_to_max';
      } else {
        bucket = 'above_max';
      }
    }

    if (reasons.length > 0) {
      items.push({
        id: p.id,
        name: p.name,
        status: p.status,
        birthDate,
        contractSignedAt: signedAt,
        contractUntil: until,
        ageAtSigningYears: ageAtSigning !== null ? Number(ageAtSigning.toFixed(2)) : null,
        termYears: termYears !== null ? Number(termYears.toFixed(2)) : null,
        bucket,
        reasons,
      });
    }
  }

  return items;
}
