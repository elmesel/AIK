export interface EquityEntry {
  period: string;
  equityMkr: number;
  note?: string;
}

// AIK Fotboll AB (publ), koncernens egna kapital i Mkr
export const equityData: EquityEntry[] = [
  { period: '2021', equityMkr: 73.4, note: 'Bokslut 31 dec 2021' },
  { period: '2022', equityMkr: 86.2, note: 'Bokslut 31 dec 2022' },
  { period: '2023', equityMkr: 65.2, note: 'Bokslut 31 dec 2023' },
  { period: '2024', equityMkr: 61.0, note: 'Bokslut 31 dec 2024' },
  { period: '2025', equityMkr: 38.7, note: 'Bokslut 31 dec 2025' },
  { period: 'Q3 2026', equityMkr: 137.3, note: 'Delårsrapport 30 sep 2026' },
];
