import type { Metadata } from 'next';
import MapSection from '@/components/map/MapSection';
import { AIKPlayers } from '@/data/AIK-Data';

export const metadata: Metadata = {
  title: 'AIK-spelare i världen',
  description: 'Karta över tidigare AIK-spelares ursprung, AIK-ungdom och historiska landmärken.',
};

export default function AIKIVarldenPage() {
  return (
    <div className='min-h-screen px-4 py-8 sm:px-8'>
      <div className='mx-auto max-w-6xl px-6 py-12 sm:py-1'>
        <MapSection players={AIKPlayers} />
      </div>
    </div>
  );
}
