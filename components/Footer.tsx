import Link from 'next/link';

const primaryLinks = [
  { href: '/', label: 'Start' },
  { href: '/klubbstruktur', label: 'Klubbstruktur' },
  { href: '/trupper', label: 'Trupper' },
];

const dataLinks = [
  { href: '/ekonomi', label: 'Ekonomi' },
  { href: '/transfers', label: 'Transfers' },
  { href: '/aik-i-varlden', label: 'AIK-spelare i världen' },
];

export default function Footer() {
  return (
    <footer className='relative border-t-4 border-accent bg-anthracite text-white'>
      <div className='mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-12'>
        {/* Brand */}
        <div className='lg:col-span-5'>
          <Link
            href='/'
            className='group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent'
          >
            <span className='bg-accent px-2.5 py-0.5 text-2xl font-extrabold tracking-tight text-ink transition group-hover:brightness-105'>AIK</span>
          </Link>

          <p className='mt-4 max-w-sm text-sm leading-relaxed text-white/70'>En AIK-sida med siffror, trupper, transfers och AIK-karta.</p>

          <div className='mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70'>
            <span className='h-2 w-2 rounded-full bg-accent' />
            Inofficiellt bygge
          </div>
        </div>

        {/* Navigation 1 */}
        <nav aria-label='Klubb och trupp' className='lg:col-span-3'>
          <h2 className='text-xs font-semibold tracking-wider text-white/50 uppercase'>Klubb &amp; trupp</h2>
          <ul className='mt-4 space-y-2.5 text-sm text-white/80'>
            {primaryLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className='inline-flex items-center gap-2 transition hover:translate-x-0.5 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                >
                  <span className='h-1 w-1 rounded-full bg-accent/70' />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Navigation 2 */}
        <nav aria-label='Siffror och karta' className='lg:col-span-4'>
          <h2 className='text-xs font-semibold tracking-wider text-white/50 uppercase'>Siffror &amp; karta</h2>
          <ul className='mt-4 space-y-2.5 text-sm text-white/80'>
            {dataLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className='inline-flex items-center gap-2 transition hover:translate-x-0.5 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
                >
                  <span className='h-1 w-1 rounded-full bg-accent/70' />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className='border-t border-white/10 bg-black/20'>
        <div className='mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between'>
          <p>© 2026 Inofficiell fansida. Inte kopplad till AIK Fotboll.</p>
          <a
            href='#top'
            className='text-white/70 transition hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          >
            Till toppen ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
