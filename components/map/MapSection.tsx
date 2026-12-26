'use client';

import dynamic from 'next/dynamic';
import { type AIKMapPlayer } from '@/data/AIK-Data';

const MapApplication = dynamic(() => import('./MapApplication'), {
  ssr: false,
  loading: () => <div className='h-150 w-full animate-pulse rounded-2xl border border-white/10 bg-anthracite' />,
});

export default function MapSection({ players }: { players: AIKMapPlayer[] }) {
  return <MapApplication players={players} />;
}
