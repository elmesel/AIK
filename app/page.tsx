import Timeline, { type TimelineEvent } from '@/components/Timeline';
import { timelineEvents } from '@/data/timelineEvents';

export default function Home() {
  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-5xl px-6 py-12 sm:py-16'>
        <h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>Tidslinje AIK 2021-2026</h1>
        <p className='mt-4 max-w-2xl text-lg text-gray-600'>Här presenteras betydande ledarförändringar inom AIK fotboll herr från 2021 och framåt</p>
        <section>
          <div className='mt-8'>
            <Timeline events={timelineEvents} startYear={2021} yearsCount={6} />
          </div>
        </section>
      </div>
    </main>
  );
}
