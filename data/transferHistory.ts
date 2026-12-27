import type { SquadGender } from './squad';

export type TransferDirection = 'in' | 'out';
export type FeeSourceType = 'official_report' | 'press_release' | 'estimate' | 'undisclosed';

export interface AnnualTransferSummary {
  year: number;
  squad: SquadGender;
  salesMsek: number | null; // Player sales (MSEK) per annual report
  purchasesMsek: number | null; // Player purchases / capitalizations (MSEK)
  netMsek: number | null; // Net transfer result (MSEK)
  status?: 'Helår' | 'Pågående';
  comment?: string; // Key events / context for the year
  sourceNote: string;
}

export interface TransferRecord {
  id: string;
  playerName: string;
  squad: SquadGender;
  direction: TransferDirection;
  date: string; // ISO YYYY-MM-DD
  window: 'Vinter' | 'Sommar';
  counterpartyClub: string;
  feeMsek: number | null; // null if the fee is unknown or undisclosed
  feeSourceType: FeeSourceType;
  isAcademyProduct?: boolean;
  sourceNote: string;
}

/**
 * Annual transfer summary (MSEK) for AIK Fotboll AB (2013-2026).
 * 2013-2025 are full-year figures; 2026 is accumulated Q1-Q3 (ongoing year).
 */
export const annualTransferSummaries: AnnualTransferSummary[] = [
  {
    year: 2013,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: -2.3,
    status: 'Helår',
    comment: 'Nettoeffekt efter avskrivningar och värvningar',
    sourceNote: 'AIK Fotboll AB presentation',
  },
  {
    year: 2014,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 29.5,
    status: 'Helår',
    comment: 'Bl.a. försäljningar av Robin Quaison och Ibrahim Moro',
    sourceNote: 'Bokslutskommuniké 2014',
  },
  {
    year: 2015,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 19.4,
    status: 'Helår',
    comment: 'Bl.a. försäljning av Alexander Milošević och Nabil Bahoui',
    sourceNote: 'Bokslutskommuniké 2015',
  },
  {
    year: 2016,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 5.6,
    status: 'Helår',
    comment: 'Låg försäljningsvolym före Isak-affären (som bokfördes 2017)',
    sourceNote: 'Bokslutskommuniké 2016',
  },
  {
    year: 2017,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 78.6,
    status: 'Helår',
    comment: 'Rekordår drivet av försäljningen av Alexander Isak',
    sourceNote: 'Bokslutskommuniké 2018 (jämförelsetal)',
  },
  {
    year: 2018,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: -6.1,
    status: 'Helår',
    comment: 'SM-guldår med fokus på att behålla och spetsa truppen',
    sourceNote: 'Bokslutskommuniké 2018',
  },
  {
    year: 2019,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 15.3,
    status: 'Helår',
    comment: 'Bl.a. försäljningar av Kristoffer Olsson och Sundgren',
    sourceNote: 'Bokslutskommuniké 2019',
  },
  {
    year: 2020,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: -1.3,
    status: 'Helår',
    comment: 'Pandemiår med kraftigt inbromsad transfermarknad',
    sourceNote: 'Bokslutskommuniké 2020',
  },
  {
    year: 2021,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 26.1,
    status: 'Helår',
    comment: 'Bl.a. försäljningar av Paulos Abraham och Eric Kahl',
    sourceNote: 'Bokslutskommuniké 2021',
  },
  {
    year: 2022,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 40.7,
    status: 'Helår',
    comment: 'Bl.a. vidareförsäljningsklausul på Alexander Isak',
    sourceNote: 'Bokslutskommuniké 2023 (jämförelsetal)',
  },
  {
    year: 2023,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 49.5,
    status: 'Helår',
    comment: 'Bl.a. försäljningar av Yasin Ayari och Bilal Hussein',
    sourceNote: 'Bokslutskommuniké 2023',
  },
  {
    year: 2024,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 70.0,
    status: 'Helår',
    comment: 'Bl.a. försäljningar av Jonah Kusi-Asare och Rui Modesto',
    sourceNote: 'Bokslutskommuniké 2024',
  },
  {
    year: 2025,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 19.5,
    status: 'Helår',
    comment: 'Lägre försäljningsnetto mellan de stora toppåren',
    sourceNote: 'Bokslutskommuniké 2025',
  },
  {
    year: 2026,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 164.8,
    status: 'Pågående',
    comment: 'Ackumulerat Q1–Q3 (rekord efter bl.a. Zadok Yohanna)',
    sourceNote: 'Delårsrapport Q3 2026',
  },
];

/**
 * Individual transfers (in/out).
 * Add verified deals here – leave feeMsek as null if the fee is not officially disclosed.
 */
export const transferRecords: TransferRecord[] = [];
