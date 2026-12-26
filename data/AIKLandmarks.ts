export type AIKLandmark = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  kind: 'arena' | 'rasunda' | 'stadion' | 'origin' | 'skytteholm';
  coordinates: [number, number];
};

export const AIKLandmarks: AIKLandmark[] = [
  {
    id: 'strawberry-arena',
    name: 'Strawberry Arena',
    kind: 'arena',
    subtitle: 'Solna · Hemmaarena',
    description: 'Nuvarande hemmaarena för AIK Fotboll Herr.',
    coordinates: [59.3728, 18.0005],
  },
  {
    id: 'skytteholms-ip',
    name: 'Skytteholms IP',
    kind: 'skytteholm',
    subtitle: 'Solna · Huvudstagatan 2D',
    description: 'Hemvist för AIK Fotboll Dam med den välvda läktaren.',
    coordinates: [59.3595, 17.9919],
  },
  {
    id: 'rasunda',
    name: 'Råsunda stadion',
    kind: 'rasunda',
    subtitle: 'Solna · 1937–2012',
    description: 'Klassisk hemmaarena i över sju decennier.',
    coordinates: [59.3628, 17.9963],
  },
  {
    id: 'stockholms-stadion',
    name: 'Stockholms stadion',
    kind: 'stadion',
    subtitle: 'Östermalm · 1912–1937',
    description: 'Historisk OS- och AIK-arena.',
    coordinates: [59.3452, 18.0785],
  },
  {
    id: 'biblioteksgatan-8',
    name: 'Biblioteksgatan 8',
    kind: 'origin',
    subtitle: 'Stockholm · 1891',
    description: 'Platsen där AIK bildades.',
    coordinates: [59.3338, 18.0731],
  },
];
