import { type TimelineEvent } from '@/components/klubbstruktur/Timeline';

interface StatsSummaryProps {
  events: TimelineEvent[];
}

export default function StatsSummary({ events }: StatsSummaryProps) {
  const appointments = events.filter((e) => e.type === 'appointment');

  const coachCount = appointments.filter((e) => e.category === 'Huvudtränare').length;
  const ceoCount = appointments.filter((e) => e.category === 'Klubbledning').length;
  const sportingCount = appointments.filter((e) => e.category === 'Sportslig ledning').length;

  const stats = [
    { label: 'Tillsatta huvudtränare', value: coachCount },
    { label: 'Tillsatta VD:ar', value: ceoCount },
    { label: 'Tillsatta i Sportslig ledning', value: sportingCount },
  ];

  return (
    <div className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3'>
      {stats.map((stat) => (
        <div key={stat.label} className='rounded-xl border border-white/10 bg-anthracite p-5 text-center text-white shadow-sm'>
          <div className='font-display text-3xl font-bold text-accent tabular-nums'>{stat.value}</div>
          <div className='mt-1 text-xs font-medium tracking-wide text-white/60 uppercase'>{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
