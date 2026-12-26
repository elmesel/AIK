import MapSection from '@/components/map/MapSection';
import { AIKPlayers } from '@/data/AIK-Data';

export default function HomePage() {
  return (
    <main className='min-h-screen bg-[#1f2328] px-4 py-8 sm:px-8'>
      <div className='mx-auto max-w-7xl'>
        <MapSection players={AIKPlayers} />
      </div>
    </main>
  );
}
