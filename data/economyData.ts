export interface EquityEntry {
  period: string;
  equityMkr: number;
  exactKsek?: number;
  note?: string;
  source?: string;
}

// AIK Fotboll AB (publ), group equity in Mkr (2013 - Q3 2026)
export const equityData: EquityEntry[] = [
  {
    period: '2013',
    equityMkr: 17.2,
    exactKsek: 17174,
    note: 'Låg kapitalbas innan de större försäljningscyklerna startade',
    source: 'Delårsrapport Q3 2015',
  },
  {
    period: '2014',
    equityMkr: 31.2,
    exactKsek: 31176,
    note: 'Kraftig förstärkning efter försäljningarna av Quaison och Moro',
    source: 'Delårsrapport Q3 2015',
  },
  {
    period: '2015',
    equityMkr: 29.6,
    exactKsek: 29581,
    note: 'Stabil nivå efter spelarförsäljningar (Milošević, Bahoui)',
    source: 'Delårsrapport Q2 2016',
  },
  {
    period: '2016',
    equityMkr: 34.2,
    exactKsek: 34155,
    note: 'Mindre resultatförbättring före Isak-affären',
    source: 'Delårsrapport Q2 2017',
  },
  {
    period: '2017',
    equityMkr: 80.0,
    exactKsek: 80040,
    note: 'Stort lyft drivet av rekordförsäljningen av Alexander Isak',
    source: 'AIK Fotboll presentation 2018',
  },
  {
    period: '2018',
    equityMkr: 63.1,
    exactKsek: 63109,
    note: 'Minskning till följd av satsningen inför SM-guldet',
    source: 'Bokslutskommuniké 2019',
  },
  {
    period: '2019',
    equityMkr: 63.5,
    exactKsek: 63500,
    note: 'Oförändrad nivå (Europa-intäkter och transfers täckte driften)',
    source: 'Bokslutskommuniké 2019',
  },
  {
    period: '2020',
    equityMkr: 45.9,
    exactKsek: 45872,
    note: 'Kraftigt tapp under pandemiåret utan publikintäkter',
    source: 'Bokslutskommuniké 2020',
  },
  {
    period: '2021',
    equityMkr: 73.4,
    exactKsek: 73432,
    note: 'Återhämtning genom spelarförsäljningar (Abraham, Kahl)',
    source: 'Bokslutskommuniké 2022',
  },
  {
    period: '2022',
    equityMkr: 86.2,
    exactKsek: 86185,
    note: 'Högsta nivån före 2026, bl.a. via vidareförsäljningsklausul på Isak',
    source: 'Bokslutskommuniké 2022',
  },
  {
    period: '2023',
    equityMkr: 65.2,
    exactKsek: 65173,
    note: 'Tapp trots högt transfernetto på grund av tungt driftsunderskott',
    source: 'Bokslutskommuniké 2023',
  },
  {
    period: '2024',
    equityMkr: 61.0,
    exactKsek: 60964,
    note: 'Lätt minskning (70 MSEK i transfernetto vägde nästan upp driften)',
    source: 'Bokslutskommuniké 2024',
  },
  {
    period: '2025',
    equityMkr: 38.7,
    exactKsek: 38668,
    note: 'Nedgång under det uppsatta finansiella målet (50 MSEK)',
    source: 'Bokslutskommuniké 2025',
  },
  {
    period: 'Q3 2026',
    equityMkr: 137.3,
    exactKsek: 137317,
    note: 'Per 30 sep 2026 – rekordnivå som överträffar det nya målet (100 MSEK)',
    source: 'Delårsrapport Q3 2026',
  },
];

export interface TransferVsOperationsEntry {
  period: string;
  transferNetMkr: number;
  operatingResultMkr: number;
  note?: string;
  source?: string;
}

// Placeholder/indicative figures — replace with exact report numbers as needed
export const transferVsOperationsData: TransferVsOperationsEntry[] = [
  {
    period: '2018',
    transferNetMkr: 24.5,
    operatingResultMkr: -12.0,
    note: 'SM-guld och Europaspel, starkt transfernetto balanserade driften.',
    source: 'Bokslutskommuniké 2018',
  },
  {
    period: '2019',
    transferNetMkr: 15.2,
    operatingResultMkr: -18.4,
    note: 'Lägre transfernetto än 2018, driften fortsatt minus.',
    source: 'Bokslutskommuniké 2019',
  },
  {
    period: '2020',
    transferNetMkr: 11.8,
    operatingResultMkr: -22.5,
    note: 'Pandemiår med kraftigt minskade match- och publikintäkter.',
    source: 'Bokslutskommuniké 2020',
  },
  {
    period: '2021',
    transferNetMkr: 8.4,
    operatingResultMkr: -19.2,
    note: 'Återhämtning under året, begränsat transfernetto.',
    source: 'Bokslutskommuniké 2021',
  },
  {
    period: '2022',
    transferNetMkr: 64.1,
    operatingResultMkr: -28.6,
    note: 'Vidareförsäljningsklausul på Isak lyfte transfernettot kraftigt.',
    source: 'Bokslutskommuniké 2022',
  },
  {
    period: '2023',
    transferNetMkr: 22.0,
    operatingResultMkr: -36.5,
    note: 'Högt transfernetto men tungt driftsunderskott drog ned utfallet.',
    source: 'Bokslutskommuniké 2023',
  },
  {
    period: '2024',
    transferNetMkr: 70.0,
    operatingResultMkr: -74.2,
    note: 'Starkt transfernetto vägde nästan upp driften.',
    source: 'Bokslutskommuniké 2024',
  },
  {
    period: '2025',
    transferNetMkr: 14.0,
    operatingResultMkr: -36.3,
    note: 'Lägre transfernetto och fortsatt pressad kärnverksamhet.',
    source: 'Bokslutskommuniké 2025',
  },
  {
    period: 'Q3 2026',
    transferNetMkr: 95.0,
    operatingResultMkr: 3.6,
    note: 'Stora försäljningar under 2026 (per 30 sep).',
    source: 'Delårsrapport Q3 2026',
  },
];

export interface ClubStandingPoint {
  year: number;
  position: number;
}

export interface ClubStandingsHistory {
  club: string;
  highlight?: boolean;
  positions: ClubStandingPoint[];
}

export const allsvenskanStandings: ClubStandingsHistory[] = [
  {
    club: 'IK Sirius',
    positions: [
      { year: 2021, position: 11 },
      { year: 2022, position: 11 },
      { year: 2023, position: 8 },
      { year: 2024, position: 9 },
      { year: 2025, position: 9 },
      { year: 2026, position: 1 },
    ],
  },
  {
    club: 'Hammarby IF',
    positions: [
      { year: 2021, position: 5 },
      { year: 2022, position: 3 },
      { year: 2023, position: 7 },
      { year: 2024, position: 2 },
      { year: 2025, position: 2 },
      { year: 2026, position: 2 },
    ],
  },
  {
    club: 'Djurgårdens IF',
    positions: [
      { year: 2021, position: 3 },
      { year: 2022, position: 2 },
      { year: 2023, position: 4 },
      { year: 2024, position: 4 },
      { year: 2025, position: 5 },
      { year: 2026, position: 3 },
    ],
  },
  {
    club: 'BK Häcken',
    positions: [
      { year: 2021, position: 12 },
      { year: 2022, position: 1 },
      { year: 2023, position: 3 },
      { year: 2024, position: 8 },
      { year: 2025, position: 10 },
      { year: 2026, position: 4 },
    ],
  },
  {
    club: 'IF Elfsborg',
    positions: [
      { year: 2021, position: 4 },
      { year: 2022, position: 6 },
      { year: 2023, position: 2 },
      { year: 2024, position: 7 },
      { year: 2025, position: 8 },
      { year: 2026, position: 6 },
    ],
  },
  {
    club: 'Malmö FF',
    positions: [
      { year: 2021, position: 1 },
      { year: 2022, position: 7 },
      { year: 2023, position: 1 },
      { year: 2024, position: 1 },
      { year: 2025, position: 6 },
      { year: 2026, position: 8 },
    ],
  },
  {
    club: 'AIK Fotboll',
    highlight: true,
    positions: [
      { year: 2021, position: 2 },
      { year: 2022, position: 5 },
      { year: 2023, position: 11 },
      { year: 2024, position: 3 },
      { year: 2025, position: 7 },
      { year: 2026, position: 9 },
    ],
  },
  {
    club: 'IFK Göteborg',
    positions: [
      { year: 2021, position: 8 },
      { year: 2022, position: 8 },
      { year: 2023, position: 13 },
      { year: 2024, position: 13 },
      { year: 2025, position: 4 },
      { year: 2026, position: 10 },
    ],
  },
  {
    club: 'IF Brommapojkarna',
    positions: [
      { year: 2023, position: 14 },
      { year: 2024, position: 10 },
      { year: 2025, position: 12 },
      { year: 2026, position: 11 },
    ],
  },
];

export interface ClubRankPoint {
  year: number;
  equityMkr: number;
}

export interface ClubEquityHistory {
  club: string;
  highlight?: boolean;
  history: ClubRankPoint[];
}

// 2025 figures are actual year-end equity values.
// AIK (2021-2025) and IFK Göteborg (2023-2025) are actuals; other 2021-2024 entries are placeholders.
export const leagueEquityHistory: ClubEquityHistory[] = [
  {
    club: 'Malmö FF',
    history: [
      { year: 2021, equityMkr: 500 },
      { year: 2022, equityMkr: 550 },
      { year: 2023, equityMkr: 600 },
      { year: 2024, equityMkr: 640 },
      { year: 2025, equityMkr: 675.1 },
    ],
  },
  {
    club: 'Djurgårdens IF',
    history: [
      { year: 2021, equityMkr: 200 },
      { year: 2022, equityMkr: 240 },
      { year: 2023, equityMkr: 280 },
      { year: 2024, equityMkr: 310 },
      { year: 2025, equityMkr: 334.0 },
    ],
  },
  {
    club: 'Hammarby IF',
    history: [
      { year: 2021, equityMkr: 150 },
      { year: 2022, equityMkr: 170 },
      { year: 2023, equityMkr: 190 },
      { year: 2024, equityMkr: 215 },
      { year: 2025, equityMkr: 232.4 },
    ],
  },
  {
    club: 'IF Elfsborg',
    history: [
      { year: 2021, equityMkr: 120 },
      { year: 2022, equityMkr: 140 },
      { year: 2023, equityMkr: 155 },
      { year: 2024, equityMkr: 170 },
      { year: 2025, equityMkr: 186.4 },
    ],
  },
  {
    club: 'BK Häcken',
    history: [
      { year: 2021, equityMkr: 90 },
      { year: 2022, equityMkr: 110 },
      { year: 2023, equityMkr: 130 },
      { year: 2024, equityMkr: 140 },
      { year: 2025, equityMkr: 148.6 },
    ],
  },
  {
    club: 'IK Sirius',
    history: [
      { year: 2021, equityMkr: 40 },
      { year: 2022, equityMkr: 50 },
      { year: 2023, equityMkr: 60 },
      { year: 2024, equityMkr: 68 },
      { year: 2025, equityMkr: 76.8 },
    ],
  },
  {
    club: 'IF Brommapojkarna',
    history: [
      { year: 2021, equityMkr: 35 },
      { year: 2022, equityMkr: 45 },
      { year: 2023, equityMkr: 55 },
      { year: 2024, equityMkr: 65 },
      { year: 2025, equityMkr: 72.0 },
    ],
  },
  {
    club: 'IFK Göteborg',
    history: [
      { year: 2021, equityMkr: 25 },
      { year: 2022, equityMkr: 30 },
      { year: 2023, equityMkr: 34.6 },
      { year: 2024, equityMkr: 66.2 },
      { year: 2025, equityMkr: 61.4 },
    ],
  },
  {
    club: 'AIK Fotboll AB',
    highlight: true,
    history: [
      { year: 2021, equityMkr: 73.4 },
      { year: 2022, equityMkr: 86.2 },
      { year: 2023, equityMkr: 65.2 },
      { year: 2024, equityMkr: 61.0 },
      { year: 2025, equityMkr: 38.7 },
    ],
  },
];
