export type LeaderStatus = 'current' | 'interim' | 'vacant';

export interface ClubRoleNode {
  id: string;
  eyebrow: string;
  role: string;
  person: string | null;
  status: LeaderStatus;
  description: string;
  asOf?: string;
}

export const CLUB_STRUCTURE_AS_OF = '2026-12-29';

export const clubStructureNodes: Record<'board' | 'ceo' | 'strategy' | 'recruitment' | 'headCoach' | 'assistants', ClubRoleNode> = {
  board: {
    id: 'board',
    eyebrow: 'Ytterst ansvarig',
    role: 'Styrelse',
    person: 'Andreas Sand (ordförande)',
    status: 'current',
    description: 'Ordförande & ledamöter',
    asOf: 'nov 2026',
  },
  ceo: {
    id: 'ceo',
    eyebrow: 'Operativ chef',
    role: 'VD / Klubbdirektör',
    person: 'Christer Abrahamsson',
    status: 'current',
    description: 'Leder den dagliga verksamheten',
    asOf: 'nov 2026',
  },
  strategy: {
    id: 'strategy',
    eyebrow: 'Head of Strategy',
    role: 'Strategichef',
    person: 'Jeremy Steele',
    status: 'current',
    description: 'Långsiktig sportslig strategi & metodik',
  },
  recruitment: {
    id: 'recruitment',
    eyebrow: 'Head of Recruitment',
    role: 'Rekryteringschef',
    person: 'Miika Takkula',
    status: 'current',
    description: 'Spelarrekrytering, scouting & akademi',
  },
  headCoach: {
    id: 'headCoach',
    eyebrow: 'Herrlaget',
    role: 'Huvudtränare',
    person: null,
    status: 'vacant',
    description: 'Träning, taktik & matchcoachning',
    asOf: 'dec 2026',
  },
  assistants: {
    id: 'assistants',
    eyebrow: 'Stab',
    role: 'Assisterande tränare',
    person: 'Nils Heingård',
    status: 'current',
    description: 'Fler roller kan tillkomma i staben',
  },
};
