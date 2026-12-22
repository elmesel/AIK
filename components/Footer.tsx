const explore = [
  { href: '#nyheter', label: 'Nyheter' },
  { href: '#laget', label: 'Laget' },
  { href: '#matcher', label: 'Matcher' },
  { href: '#om-aik', label: 'Om AIK' },
];

export default function Footer() {
  return (
    <footer className='border-t-4 border-accent bg-anthracite text-white'>
      <div className='mx-auto flex max-w-5xl flex-col gap-10 px-6 py-12 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <p className='text-3xl font-extrabold tracking-tight text-accent'>AIK</p>
          <p className='mt-3 max-w-xs text-sm leading-relaxed text-white/70'>En fansida med nyheter, matcher och historia om AIK.</p>
        </div>

        <nav aria-label='Sidor'>
          <h2 className='font-semibold'>Sidor</h2>
          <ul className='mt-3 space-y-2 text-sm text-white/70'>
            {explore.map((item) => (
              <li key={item.label}>
                <a href={item.href} className='hover:text-accent'>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className='border-t border-white/15'>
        <p className='mx-auto max-w-5xl px-6 py-5 text-xs text-white/60'>© 2026 Inofficiell fansida. Inte kopplad till AIK Fotboll.</p>
      </div>
    </footer>
  );
}
