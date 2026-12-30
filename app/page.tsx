import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Start',
  description: 'Översikt över AIK Fotboll med klubbstruktur, ekonomi, transfers, trupper och spelarkarta.',
};

const sections = [
  {
    title: 'Klubbstruktur',
    tag: 'Organisation',
    description: 'Roller, ansvar och hur klubbens sportsliga och administrativa ledning hänger ihop.',
    href: '/klubbstruktur',
  },
  {
    title: 'Ekonomi',
    tag: 'Rapporter',
    description: 'Eget kapital över tid, tabeller och jämförelser mot Allsvenskan.',
    href: '/ekonomi',
  },
  {
    title: 'Transfers',
    tag: 'Fönster & nettoklass',
    description: 'Verifierat transfernetto från rapporter kombinerat med kurerade övergångar.',
    href: '/transfers',
  },
  {
    title: 'AIK-spelare i världen',
    tag: 'Geografi',
    description: 'Tidigare AIK-spelares ursprung, AIK-ungdom, sköldkluster och historiska landmärken.',
    href: '/aik-i-varlden',
  },
];

export default function HomePage() {
  return (
    <div className='min-h-screen'>
      <div className='mx-auto max-w-6xl px-6 py-12 pb-16 sm:py-16'>
        <section className='rounded-2xl border border-white/10 bg-anthracite p-7 text-white shadow-sm sm:p-10'>
          <span className='inline-block rounded-full bg-[#facc15] px-3 py-1 text-[11px] font-bold tracking-wider text-[#1f2328] uppercase'>
            AIK · Arkiv &amp; analys
          </span>
          <h1 className='font-display mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl'>Spelare, ekonomi och platser i samma vy.</h1>
          <p className='mt-4 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base'>
            En oberoende, datadriven översikt byggd på klubbens rapporter, kartkoordinater och kurerade noteringar – utan påhittade prislappar.
          </p>

          <div className='mt-6 flex flex-wrap items-center gap-3'>
            <Link href='/karta' className='rounded-lg bg-[#facc15] px-4 py-2.5 text-sm font-bold text-[#1f2328] transition hover:brightness-105'>
              Öppna spelarkartan
            </Link>
            <Link
              href='/ekonomi'
              className='rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#facc15]/60 hover:text-[#facc15]'
            >
              Se ekonomi
            </Link>
          </div>

          <dl className='mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-6 sm:grid-cols-3'>
            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5'>
              <dt className='text-[11px] text-white/60 uppercase'>Karta</dt>
              <dd className='mt-1 text-sm font-bold text-white'>Spelare &amp; 5 landmärken</dd>
            </div>
            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5'>
              <dt className='text-[11px] text-white/60 uppercase'>Ekonomi</dt>
              <dd className='mt-1 text-sm font-bold text-[#facc15]'>Rapportbaserat kapital</dd>
            </div>
            <div className='rounded-xl border border-white/10 bg-[#1f2328]/70 p-3.5'>
              <dt className='text-[11px] text-white/60 uppercase'>Transfers</dt>
              <dd className='mt-1 text-sm font-bold text-white'>Netto &amp; transparens</dd>
            </div>
          </dl>
        </section>

        <section className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2'>
          {sections.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className='group rounded-xl border border-line bg-surface p-5 shadow-sm transition hover:border-ink/30'
            >
              <p className='text-[11px] font-semibold tracking-wider text-muted uppercase'>{item.tag}</p>
              <h2 className='mt-1.5 text-lg font-bold text-ink group-hover:underline'>{item.title}</h2>
              <p className='mt-2 text-sm leading-relaxed text-muted'>{item.description}</p>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
