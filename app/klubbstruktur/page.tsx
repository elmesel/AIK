import type { Metadata } from 'next';
import ClubChart from '@/components/klubbstruktur/ClubChart';
import StatsSummary from '@/components/klubbstruktur/StatsSummary';
import Timeline from '@/components/klubbstruktur/Timeline';
import { timelineEvents } from '@/data/timelineEvents';

export const metadata: Metadata = {
  title: 'Klubbstruktur',
  description: 'Ansvarskedjan i AIK Fotboll följt av betydande ledarförändringar, tillsättningar och statistik 2021–2026.',
  openGraph: {
    title: 'Klubbstruktur AIK Fotboll',
    description: 'Ansvarskedjan i AIK Fotboll följt av betydande ledarförändringar, tillsättningar och statistik 2021–2026.',
  },
};

export default function KlubbstrukturPage() {
  return (
    <div className='min-h-screen scroll-smooth'>
      <div className='mx-auto max-w-6xl px-6'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Klubbstruktur AIK Fotboll</h1>
            <p className='mt-4 max-w-2xl text-lg text-muted'>
              Ansvarskedjan i AIK Fotboll följt av betydande ledarförändringar och tillsättningar 2021–2026.
            </p>
          </div>

          <a
            href='#tidslinje'
            className='shrink-0 rounded-md border border-ink bg-anthracite px-4 py-2 text-sm font-semibold text-accent shadow-sm transition hover:bg-ink'
          >
            Hoppa till tidslinje ↓
          </a>
        </div>

        <section className='mt-8'>
          <ClubChart />
        </section>

        <section id='tidslinje' className='mt-14 scroll-mt-24 space-y-6 sm:scroll-mt-28'>
          <div className='flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <h2 className='font-display text-3xl font-extrabold tracking-tight text-ink'>Tidslinje AIK 2021–2026</h2>
              <p className='mt-1.5 max-w-2xl text-sm text-muted'>
                Betydande ledarförändringar inom AIK Fotboll – herr, dam och gemensamt – från 2021 och framåt.
              </p>
            </div>
          </div>

          <Timeline events={timelineEvents} startYear={2021} yearsCount={6} />
          <StatsSummary events={timelineEvents} />
        </section>
      </div>
    </div>
  );
}
