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
 * Annual transfer summary (MSEK) for AIK Fotboll AB.
 * 2019-2025 are full-year figures; 2026 is accumulated Q1-Q3 (ongoing year).
 */
export const annualTransferSummaries: AnnualTransferSummary[] = [
  {
    year: 2019,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 15.3,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2019',
  },
  {
    year: 2020,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: -1.3,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2020',
  },
  {
    year: 2021,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 26.1,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2021',
  },
  {
    year: 2022,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 40.7,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2022',
  },
  {
    year: 2023,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 49.5,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2023',
  },
  {
    year: 2024,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 70.0,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2024',
  },
  {
    year: 2025,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 19.5,
    status: 'Helår',
    sourceNote: 'AIK Fotboll AB årsredovisning 2025',
  },
  {
    year: 2026,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: 164.8,
    status: 'Pågående',
    sourceNote: 'Ackumulerat Q1–Q3 2026 (pågående år)',
  },
];

/**
 * Individual transfers (in/out).
 * Add verified deals here – leave feeMsek as null if the fee is not officially disclosed.
 */
export const transferRecords: TransferRecord[] = [
  // Example (replace or remove):
  // {
  //   id: 'example-player-2025',
  //   playerName: 'Player Name',
  //   squad: 'Herr',
  //   direction: 'out',
  //   date: '2025-07-15',
  //   window: 'Sommar',
  //   counterpartyClub: 'Buying Club',
  //   feeMsek: null,
  //   feeSourceType: 'undisclosed',
  //   isAcademyProduct: true,
  //   sourceNote: 'AIK Fotboll press release',
  // },
];
