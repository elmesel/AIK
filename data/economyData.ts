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
  operatingResultMkr: number;
  transferNetMkr?: number | null;
  isCumulative?: boolean;
  note?: string;
  source?: string;
}

// Operating result series (2013–2026) paired with netMsek from data/transferHistory.ts.
export const transferVsOperationsData: TransferVsOperationsEntry[] = [
  {
    period: '2013',
    operatingResultMkr: -15.3,
    transferNetMkr: -2.3,
    note: 'Totalt rörelseresultat; nettoeffekt efter avskrivningar och värvningar.',
    source: 'Bokslutskommuniké 2013 / AIK Fotboll AB presentation',
  },
  {
    period: '2014',
    operatingResultMkr: -8.4,
    transferNetMkr: 29.5,
    note: 'Exkl. jämförelsestörande poster (-7,8 MSEK). Bl.a. Quaison och Moro.',
    source: 'Bokslutskommuniké 2014',
  },
  {
    period: '2015',
    operatingResultMkr: -4.1,
    transferNetMkr: 19.4,
    note: 'Exkl. jämförelsestörande poster (-16,0 MSEK). Bl.a. Milošević och Bahoui.',
    source: 'Bokslutskommuniké 2015',
  },
  {
    period: '2016',
    operatingResultMkr: -6.3,
    transferNetMkr: 5.6,
    note: 'Exkl. jämförelsestörande poster (-5,4 MSEK). Före Isak-affären.',
    source: 'Bokslutskommuniké 2016',
  },
  {
    period: '2017',
    operatingResultMkr: -20.2,
    transferNetMkr: 78.6,
    note: 'Inkl. sign-on (7,4 MSEK) och engångsposter (-0,1 MSEK). Rekordår för Isak.',
    source: 'Bokslutskommuniké 2018 (jämförelsetal)',
  },
  {
    period: '2018',
    operatingResultMkr: -14.3,
    transferNetMkr: -6.1,
    note: 'SM-guldår; belastat av 13,9 MSEK i sign-on-kostnader.',
    source: 'Bokslutskommuniké 2018',
  },
  {
    period: '2019',
    operatingResultMkr: -19.0,
    transferNetMkr: 15.3,
    note: 'Trots starka intäkter från Europakval och publik. Bl.a. Olsson och Sundgren.',
    source: 'Bokslutskommuniké 2019 / 2020',
  },
  {
    period: '2020',
    operatingResultMkr: -16.1,
    transferNetMkr: -1.3,
    note: 'Pandemiår utan publikintäkter, men med statliga stöd.',
    source: 'Bokslutskommuniké 2020',
  },
  {
    period: '2021',
    operatingResultMkr: -5.7,
    transferNetMkr: 26.1,
    note: 'Starkt år publikt och sportsligt (stora silvret). Bl.a. Abraham och Kahl.',
    source: 'Bokslutskommuniké 2021',
  },
  {
    period: '2022',
    operatingResultMkr: -24.0,
    transferNetMkr: 40.7,
    note: 'Tunga personalkostnader och Europakval; vidareförsäljningsklausul på Isak.',
    source: 'Bokslutskommuniké 2023 (jämförelsetal)',
  },
  {
    period: '2023',
    operatingResultMkr: -77.3,
    transferNetMkr: 49.5,
    note: 'Rekordunderskott efter dyr truppsatsning och uteblivet Europaspel.',
    source: 'Bokslutskommuniké 2023',
  },
  {
    period: '2024',
    operatingResultMkr: -76.8,
    transferNetMkr: 70.0,
    note: 'Fortsatt höga trupp- och personalkostnader. Bl.a. Kusi-Asare och Modesto.',
    source: 'Bokslutskommuniké 2024',
  },
  {
    period: '2025',
    operatingResultMkr: -45.9,
    transferNetMkr: 19.5,
    note: 'Tydlig förbättring via kostnadsbesparingar och Europakval.',
    source: 'Bokslutskommuniké 2025',
  },
  {
    period: '2026',
    operatingResultMkr: -56.2,
    transferNetMkr: 164.8,
    isCumulative: true,
    note: 'Ackumulerat Q1–Q3 2026 (pågående räkenskapsår).',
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
  {
    club: 'Mjällby AIF',
    positions: [
      { year: 2021, position: 9 },
      { year: 2022, position: 9 },
      { year: 2023, position: 10 },
      { year: 2024, position: 5 },
      { year: 2025, position: 1 },
      { year: 2026, position: 12 },
    ],
  },
  {
    club: 'IFK Norrköping',
    positions: [
      { year: 2021, position: 7 },
      { year: 2022, position: 12 },
      { year: 2023, position: 9 },
      { year: 2024, position: 11 },
      { year: 2025, position: 14 },
    ],
  },
  {
    club: 'GAIS',
    positions: [
      { year: 2024, position: 6 },
      { year: 2025, position: 3 },
      { year: 2026, position: 7 },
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
    club: 'AIK Fotboll',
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

export interface ClubPersonnelCostHistory {
  club: string;
  highlight?: boolean;
  history: { year: number; costMkr: number }[];
}

export const leaguePersonnelCostHistory: ClubPersonnelCostHistory[] = [
  {
    club: 'Malmö FF',
    history: [
      { year: 2021, costMkr: 241.2 },
      { year: 2022, costMkr: 278.3 },
      { year: 2023, costMkr: 249.1 },
      { year: 2024, costMkr: 331.9 },
      { year: 2025, costMkr: 353.2 },
    ],
  },
  {
    club: 'Djurgårdens IF',
    history: [
      { year: 2021, costMkr: 73.8 },
      { year: 2022, costMkr: 136.1 },
      { year: 2023, costMkr: 182.1 },
      { year: 2024, costMkr: 244.1 },
      { year: 2025, costMkr: 265.4 },
    ],
  },
  {
    club: 'BK Häcken',
    history: [
      { year: 2021, costMkr: 70.4 },
      { year: 2022, costMkr: 107.2 },
      { year: 2023, costMkr: 189.5 },
      { year: 2024, costMkr: 170.7 },
      { year: 2025, costMkr: 215.4 },
    ],
  },
  {
    club: 'AIK Fotboll',
    highlight: true,
    history: [
      { year: 2021, costMkr: 100.2 },
      { year: 2022, costMkr: 146.5 },
      { year: 2023, costMkr: 163.5 },
      { year: 2024, costMkr: 162.3 },
      { year: 2025, costMkr: 196.8 },
    ],
  },
  {
    club: 'Hammarby IF',
    history: [
      { year: 2021, costMkr: 81.7 },
      { year: 2022, costMkr: 121.6 },
      { year: 2023, costMkr: 132.0 },
      { year: 2024, costMkr: 133.2 },
      { year: 2025, costMkr: 167.2 },
    ],
  },
  {
    club: 'IF Elfsborg',
    history: [
      { year: 2021, costMkr: 59.4 },
      { year: 2022, costMkr: 78.5 },
      { year: 2023, costMkr: 96.8 },
      { year: 2024, costMkr: 126.5 },
      { year: 2025, costMkr: 146.1 },
    ],
  },
  {
    club: 'IFK Göteborg',
    history: [
      { year: 2021, costMkr: 75.4 },
      { year: 2022, costMkr: 78.4 },
      { year: 2023, costMkr: 90.8 },
      { year: 2024, costMkr: 102.9 },
      { year: 2025, costMkr: 121.7 },
    ],
  },
  {
    club: 'IFK Norrköping',
    history: [
      { year: 2021, costMkr: 83.8 },
      { year: 2022, costMkr: 104.8 },
      { year: 2023, costMkr: 105.2 },
      { year: 2024, costMkr: 111.9 },
      { year: 2025, costMkr: 90.9 },
    ],
  },
  {
    club: 'IK Sirius',
    history: [
      { year: 2021, costMkr: 40.5 },
      { year: 2022, costMkr: 46.7 },
      { year: 2023, costMkr: 47.0 },
      { year: 2024, costMkr: 63.6 },
      { year: 2025, costMkr: 79.9 },
    ],
  },
  {
    club: 'Mjällby AIF',
    history: [
      { year: 2021, costMkr: 32.9 },
      { year: 2022, costMkr: 35.8 },
      { year: 2023, costMkr: 45.1 },
      { year: 2024, costMkr: 48.8 },
      { year: 2025, costMkr: 70.6 },
    ],
  },
  {
    club: 'IF Brommapojkarna',
    history: [
      { year: 2023, costMkr: 56.8 },
      { year: 2024, costMkr: 67.1 },
      { year: 2025, costMkr: 67.1 },
    ],
  },
  {
    club: 'GAIS',
    history: [
      { year: 2024, costMkr: 28.9 },
      { year: 2025, costMkr: 40.7 },
    ],
  },
];
