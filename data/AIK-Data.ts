export type AIKMapPlayer = {
  id: number;
  name: string;
  age: number;
  squad: 'Herr' | 'Dam';
  positionRole: 'Målvakt' | 'Försvarare' | 'Mittfältare' | 'Anfallare';
  originLabel: string;
  contractUntil?: string;
  coordinates: [number, number];
  imageUrl?: string;
  profileUrl?: string;
};

// Placeholder coordinates for layout and clustering; replace with real origins or venues.
export const AIKPlayers: AIKMapPlayer[] = [
  {
    id: 1,
    name: 'Kristoffer Nordfeldt',
    age: 37,
    squad: 'Herr',
    positionRole: 'Målvakt',
    originLabel: 'Strawberry Arena',
    contractUntil: '2027-12-31',
    coordinates: [59.3728, 18.0005],
  },
  {
    id: 2,
    name: 'Sotirios Papagiannopoulos',
    age: 36,
    squad: 'Herr',
    positionRole: 'Försvarare',
    originLabel: 'Stockholm',
    contractUntil: '2026-12-31',
    coordinates: [59.378, 18.012],
  },
  {
    id: 3,
    name: 'Johan Hove',
    age: 26,
    squad: 'Herr',
    positionRole: 'Mittfältare',
    originLabel: 'Bergen',
    contractUntil: '2028-12-31',
    coordinates: [59.355, 18.065],
  },
  {
    id: 4,
    name: 'Dino Beširović',
    age: 32,
    squad: 'Herr',
    positionRole: 'Mittfältare',
    originLabel: 'Stockholm',
    contractUntil: '2027-12-31',
    coordinates: [59.332, 18.064],
  },
  {
    id: 5,
    name: 'Kevin Filling',
    age: 18,
    squad: 'Herr',
    positionRole: 'Anfallare',
    originLabel: 'Karlberg',
    contractUntil: '2028-12-31',
    coordinates: [59.318, 18.058],
  },
  {
    id: 6,
    name: 'Jennie Nordin',
    age: 33,
    squad: 'Dam',
    positionRole: 'Försvarare',
    originLabel: 'Skytteholms IP',
    contractUntil: '2027-11-30',
    coordinates: [59.302, 18.035],
  },
];
