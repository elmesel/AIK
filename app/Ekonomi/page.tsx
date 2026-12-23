import EquityChart from '@/components/EquityChart';
import EquityBumpChart from '@/components/EquityBumpChart';
import { allsvenskanStandings, equityData, leagueEquityHistory } from '@/data/economyData';

export default function EkonomiPage() {
  return (
    <main className='min-h-screen'>
      <div className='mx-auto max-w-5xl px-6 py-12 pb-16 sm:py-16'>
        <div>
          <h1 className='font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl'>Ekonomi</h1>
          <p className='mt-4 max-w-2xl text-lg text-muted'>Utvecklingen av AIK Fotboll AB:s egna kapital över tid.</p>
        </div>

        <section className='mt-8'>
          <EquityChart data={equityData} />
        </section>

        {/* Table below graph */}
        <section className='mt-8 overflow-hidden rounded-lg border border-line bg-surface shadow-sm'>
          <table className='w-full text-left text-sm'>
            <thead className='border-b border-line bg-paper text-xs font-semibold tracking-wide text-muted uppercase'>
              <tr>
                <th className='px-6 py-3'>Period</th>
                <th className='px-6 py-3'>Eget kapital</th>
                <th className='px-6 py-3'>Notering</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-line'>
              {equityData.map((row) => (
                <tr key={row.period} className='transition hover:bg-paper/60'>
                  <td className='px-6 py-4 font-semibold text-ink'>{row.period}</td>
                  <td className='px-6 py-4 text-ink'>{row.equityMkr.toFixed(1)} Mkr</td>
                  <td className='px-6 py-4 text-muted'>{row.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className='mt-8'>
          <EquityBumpChart equityData={leagueEquityHistory} standingsData={allsvenskanStandings} />
        </section>
      </div>
    </main>
  );
}
