import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: {
    absolute: 'AIK',
  },
  description: 'Enkel AIK-sida med klubbstruktur, ekonomi, transfers, trupper och spelarkarta.',
  openGraph: {
    title: 'AIK',
    description: 'Klubbstruktur, ekonomi, transfers, trupper och spelarkarta samlat på ett ställe.',
    url: '/',
  },
};

const sections = [
  {
    title: 'Klubbstruktur',
    tag: 'Organisation',
    description: 'Roller, ansvar och hur ledning och verksamhet hänger ihop.',
    href: '/klubbstruktur',
  },
  {
    title: 'Ekonomi',
    tag: 'Siffror',
    description: 'Eget kapital över tid, tabeller och läget mot Allsvenskan.',
    href: '/ekonomi',
  },
  {
    title: 'Transfers',
    tag: 'Fönster',
    description: 'Netto från rapporter och kurerade övergångar utan gissningar.',
    href: '/transfers',
  },
  {
    title: 'Trupper',
    tag: 'Spelare',
    description: 'Aktuella trupper och roller i laget.',
    href: '/trupper',
  },
  {
    title: 'AIK i världen',
    tag: 'Karta',
    description: 'Ursprung, ungdomsvägar, sköldkluster och platser kopplade till AIK.',
    href: '/aik-i-varlden',
  },
];

export default function HomePage() {
  return (
    <div className='mx-auto max-w-6xl px-6 py-12 sm:py-16'>
      <section className='relative overflow-hidden rounded-2xl border border-white/10 border-l-4 border-l-accent bg-anthracite p-7 text-white shadow-sm sm:p-12'>
        <div className='flex flex-wrap items-center gap-3'>
          <span className='rounded-md bg-accent px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-ink uppercase'>AIK</span>
          <span className='text-xs font-medium tracking-wider text-white/60 uppercase'>Inofficiell sida</span>
        </div>

        <h1 className='font-display mt-5 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl'>Siffror, trupper, transfers och karta.</h1>

        <p className='mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base'>
          Raka genomgångar byggda på rapporter, koordinater och egna noteringar.
        </p>

        <div className='mt-7 flex flex-wrap items-center gap-3'>
          <Link
            href='/aik-i-varlden'
            className='rounded-lg bg-accent px-5 py-2.5 text-sm font-extrabold text-ink transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          >
            Öppna spelarkartan
          </Link>
          <Link
            href='/ekonomi'
            className='rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          >
            Se ekonomi
          </Link>
        </div>

        <dl className='mt-10 grid grid-cols-1 gap-3 border-t border-white/15 pt-6 sm:grid-cols-3'>
          <div className='rounded-xl border border-white/10 bg-black/20 p-4'>
            <dt className='text-[11px] font-semibold tracking-wider text-white/55 uppercase'>Karta</dt>
            <dd className='mt-1 text-sm font-bold text-white'>Spelare &amp; 5 landmärken</dd>
          </div>
          <div className='rounded-xl border border-white/10 bg-black/20 p-4'>
            <dt className='text-[11px] font-semibold tracking-wider text-white/55 uppercase'>Ekonomi</dt>
            <dd className='mt-1 text-sm font-bold text-accent'>Rapportbaserat kapital</dd>
          </div>
          <div className='rounded-xl border border-white/10 bg-black/20 p-4'>
            <dt className='text-[11px] font-semibold tracking-wider text-white/55 uppercase'>Transfers</dt>
            <dd className='mt-1 text-sm font-bold text-white'>Netto utan påhitt</dd>
          </div>
        </dl>
      </section>

      <section aria-label='Sidor' className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {sections.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className='group flex flex-col justify-between rounded-xl border border-white/12 bg-anthracite p-5 text-white shadow-sm transition hover:-translate-y-0.5 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          >
            <div>
              <p className='text-[11px] font-semibold tracking-wider text-accent uppercase'>{item.tag}</p>
              <h2 className='mt-2 text-lg font-bold text-white'>{item.title}</h2>
              <p className='mt-2 text-sm leading-relaxed text-white/70'>{item.description}</p>
            </div>
            <span className='mt-5 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-white/80 uppercase transition-colors group-hover:text-accent'>
              Gå till sidan
              <span className='transition-transform group-hover:translate-x-1'>→</span>
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
