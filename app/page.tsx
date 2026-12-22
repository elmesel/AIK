'use client';
import ClubChart from '@/components/ClubChart';
import StatsSummary from '@/components/StatsSummary';
import Timeline from '@/components/Timeline';
import { timelineEvents } from '@/data/timelineEvents';
import { useState } from 'react';

export default function Home() {
  const [open, setOpen] = useState(true);

  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-5xl px-6 py-12 sm:py-16'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div>
            <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>
              {open ? 'Tidslinje AIK 2021–2026' : 'Ledarstruktur AIK Fotboll'}
            </h1>{' '}
            <p className='mt-4 max-w-2xl text-lg text-muted'>
              {open
                ? 'Här presenteras betydande ledarförändringar inom AIK fotboll herr från 2021 och framåt'
                : 'Här presenteras ledarstrukturen för AIK fotboll herr'}
            </p>
          </div>

          <button
            type='button'
            onClick={() => setOpen((prev) => !prev)}
            className='shrink-0 rounded-md border border-ink bg-anthracite px-4 py-2 text-sm font-semibold text-accent shadow-sm transition hover:bg-ink'
          >
            {open ? 'Se AIKs ledarstruktur' : 'Se tidslinjen'}
          </button>
        </div>

        <section className='mt-8'>
          {open ? <Timeline events={timelineEvents} startYear={2021} yearsCount={6} /> : <ClubChart />}
          <StatsSummary events={timelineEvents} />
        </section>
      </div>
    </main>
  );
}
