export type AIKLandmark = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  kind: 'arena' | 'rasunda' | 'stadion' | 'origin';
  coordinates: [number, number];
};

export const AIKLandmarks: AIKLandmark[] = [
  {
    id: 'strawberry-arena',
    name: 'Strawberry Arena',
    subtitle: 'Råsta Strandväg 1, Solna',
    description: 'AIK Fotbolls nuvarande hemmaarena.',
    kind: 'arena',
    coordinates: [59.3728, 18.0005],
  },
  {
    id: 'rasunda-stadion',
    name: 'Råsunda fotbollsstadion',
    subtitle: 'Mittfältsgatan 7, Solna (1937–2012)',
    description: 'Den legendariska nationalarenan och AIK:s hemmaplan i 75 år.',
    kind: 'rasunda',
    coordinates: [59.3627, 17.9963],
  },
  {
    id: 'stockholms-stadion',
    name: 'Stockholms stadion',
    subtitle: 'Lidingövägen 1, Östermalm (1912–1937)',
    description: 'OS-arenan från 1912 och AIK:s klassiska hemmaarena före Råsunda.',
    kind: 'stadion',
    coordinates: [59.3453, 18.0793],
  },
  {
    id: 'biblioteksgatan-8',
    name: 'Biblioteksgatan 8',
    subtitle: 'Stockholm · 15 februari 1891',
    description: 'Här på dåvarande adressen grundades Allmänna Idrottsklubben.',
    kind: 'origin',
    coordinates: [59.3338, 18.0731],
  },
];
