export type LeaderStatus = 'current' | 'interim' | 'vacant';
export type SquadScope = 'herr' | 'dam' | 'gemensam';

export interface ClubRoleNode {
  id: string;
  eyebrow: string;
  role: string;
  person: string | null;
  status: LeaderStatus;
  description: string;
  asOf?: string;
  squad?: SquadScope;
}

export type ClubStructureKey =
  | 'board'
  | 'ceo'
  | 'strategy'
  | 'recruitment'
  | 'womensSportDirector'
  | 'headCoach'
  | 'assistants'
  | 'womensHeadCoach'
  | 'womensAssistants';

export const CLUB_STRUCTURE_AS_OF = '2026-12-29';

export const clubStructureNodes: Record<ClubStructureKey, ClubRoleNode> = {
  board: {
    id: 'board',
    eyebrow: 'Ytterst ansvarig',
    role: 'Styrelse',
    person: 'Andreas Sand (ordförande)',
    status: 'current',
    description: 'Ordförande & ledamöter',
    squad: 'gemensam',
  },
  ceo: {
    id: 'ceo',
    eyebrow: 'Operativ chef',
    role: 'VD / Klubbdirektör',
    person: 'Christer Abrahamsson',
    status: 'current',
    description: 'Leder den dagliga verksamheten',
    squad: 'gemensam',
  },
  strategy: {
    id: 'strategy',
    eyebrow: 'Head of Strategy',
    role: 'Strategichef',
    person: 'Jeremy Steele',
    status: 'current',
    description: 'Långsiktig sportslig strategi & metodik',
    squad: 'gemensam',
  },
  recruitment: {
    id: 'recruitment',
    eyebrow: 'Head of Recruitment',
    role: 'Rekryteringschef',
    person: 'Miika Takkula',
    status: 'current',
    description: 'Spelarrekrytering, scouting & akademi (herr)',
    squad: 'herr',
  },
  womensSportDirector: {
    id: 'womensSportDirector',
    eyebrow: 'Damfotboll',
    role: 'Sportchef',
    person: 'Zinar Spindari',
    status: 'current',
    description: 'Truppbygge, spelarrekrytering & dam/flick',
    squad: 'dam',
  },
  headCoach: {
    id: 'headCoach',
    eyebrow: 'Herrlaget',
    role: 'Chefstränare',
    person: null,
    status: 'vacant',
    description: 'Träning, taktik & matchcoachning',
    squad: 'herr',
  },
  assistants: {
    id: 'assistants',
    eyebrow: 'Stab · Herr',
    role: 'Assisterande tränare',
    person: 'Nils Heingård',
    status: 'current',
    description: 'Fler roller kan tillkomma i staben',
    squad: 'herr',
  },
  womensHeadCoach: {
    id: 'womensHeadCoach',
    eyebrow: 'Damlaget',
    role: 'Chefstränare',
    person: 'Lukas Syberyjski',
    status: 'current',
    description: 'Träning, taktik & matchcoachning',
    squad: 'dam',
  },
  womensAssistants: {
    id: 'womensAssistants',
    eyebrow: 'Stab · Dam',
    role: 'Assisterande tränare',
    person: 'Athanassios Papadopoulos',
    status: 'current',
    description: 'Fler roller kan tillkomma i staben',
    squad: 'dam',
  },
};
