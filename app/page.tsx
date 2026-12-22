import Timeline, { type TimelineEvent } from '@/components/Timeline';

const sampleEvents: TimelineEvent[] = [
  // 2021

  {
    id: '2021-1',
    year: 2021,
    date: '2021-06-30',
    title: 'Björn Wesström lämnar som vd och klubbdirektör',
    summary: 'Efter många år i ledande roller väljer Björn Wesström att avsluta sin tjänst som vd och klubbdirektör under sommaren.',
    category: 'Klubbledning',
  },
];

export default function Home() {
  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-5xl px-6 py-12 sm:py-16'>
        <h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>Tidslinje AIK 2021-2026</h1>
        <p className='mt-4 max-w-2xl text-lg text-gray-600'>Här presenteras betydande ledarförändringar inom AIK fotboll herr från 2021 och framåt</p>
        <section>
          <div className='mt-8'>
            <Timeline events={sampleEvents} startYear={2021} yearsCount={6} />
          </div>
        </section>
      </div>
    </main>
  );
}
