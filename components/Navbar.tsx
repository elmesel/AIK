'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

// Menu choices
const links = [
  { href: '/klubbstruktur', label: 'Klubbstruktur' },
  { href: '/ekonomi', label: 'Ekonomi' },
  { href: '/transfers', label: 'Transfers' },
  { href: '/trupper', label: 'Trupper' },
  { href: '/aik-i-varlden', label: 'AIK i världen' },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu with escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className='sticky top-0 z-50 border-b-4 border-accent bg-anthracite text-white'>
      <nav className='mx-auto flex max-w-6xl items-center justify-between px-6 py-4' aria-label='Huvudmeny'>
        <Link href='/' className='flex items-center gap-3'>
          <span className='bg-accent px-2 py-0.5 text-2xl font-extrabold tracking-tight text-ink'>AIK</span>
        </Link>

        {/* Desktop */}
        <ul className='hidden items-center gap-8 text-sm font-semibold md:flex'>
          {links.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`underline decoration-4 underline-offset-8 transition-colors ${
                    isActive ? 'text-accent decoration-accent' : 'decoration-transparent hover:decoration-accent'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Mobile burger menu */}
        <button
          type='button'
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls='mobilmeny'
          aria-label={open ? 'Stäng menyn' : 'Öppna menyn'}
          className='flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-md md:hidden'
        >
          <span className={`block h-0.5 w-6 bg-white transition-transform motion-reduce:transition-none ${open ? 'translate-y-2 rotate-45' : ''}`} />
          <span className={`block h-0.5 w-6 bg-white transition-opacity motion-reduce:transition-none ${open ? 'opacity-0' : ''}`} />
          <span
            className={`block h-0.5 w-6 bg-white transition-transform motion-reduce:transition-none ${open ? '-translate-y-2 -rotate-45' : ''}`}
          />
        </button>
      </nav>

      {open && (
        <ul id='mobilmeny' className='border-t border-white/15 px-6 pb-4 md:hidden'>
          {links.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <li key={link.href} className='border-b border-white/15 last:border-b-0'>
                <Link
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`block py-4 text-lg font-semibold ${isActive ? 'text-accent' : 'hover:text-accent'}`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </header>
  );
}
