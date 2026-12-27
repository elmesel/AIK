import type { SquadGender } from './squad';

export type TransferDirection = 'in' | 'out';
export type FeeSourceType = 'official_report' | 'press_release' | 'estimate' | 'undisclosed';

export interface AnnualTransferSummary {
  year: number;
  squad: SquadGender;
  salesMsek: number | null; // Player sales (MSEK) per annual report
  purchasesMsek: number | null; // Player purchases / capitalizations (MSEK)
  netMsek: number | null; // salesMsek - purchasesMsek (or explicit net figure)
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
 * Annual transfer summary (MSEK).
 * Populate with verified figures from AIK Fotboll AB's annual reports.
 */
export const annualTransferSummaries: AnnualTransferSummary[] = [
  {
    year: 2024,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: null,
    sourceNote: 'Fill in from AIK Fotboll AB annual report 2024',
  },
  {
    year: 2025,
    squad: 'Herr',
    salesMsek: null,
    purchasesMsek: null,
    netMsek: null,
    sourceNote: 'Fill in from AIK Fotboll AB annual report 2025',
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
