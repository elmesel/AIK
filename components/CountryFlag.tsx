import type { ReactNode } from 'react';

const COUNTRY_TO_CODE: Record<string, string> = {
  Sweden: 'SE',
  Norway: 'NO',
  Denmark: 'DK',
  Finland: 'FI',
  Belgium: 'BE',
  Greece: 'GR',
  England: 'GB-ENG',
  'Bosnia-Herzegovina': 'BA',
  Portugal: 'PT',
  Kenya: 'KE',
  Chile: 'CL',
  Tunisia: 'TN',
  Ghana: 'GH',
  Colombia: 'CO',
  Senegal: 'SN',
  Liberia: 'LR',
  Somalia: 'SO',
  Iran: 'IR',
  Albania: 'AL',
  Poland: 'PL',
  Brazil: 'BR',
  "Côte d'Ivoire": 'CI',
  "Cote d'Ivoire": 'CI',
};

function renderFlagSvg(code: string): ReactNode {
  switch (code) {
    case 'SE':
      return (
        <svg viewBox='0 0 16 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='16' height='10' fill='#006AA7' />
          <rect x='5' width='2' height='10' fill='#FECC00' />
          <rect y='4' width='16' height='2' fill='#FECC00' />
        </svg>
      );
    case 'NO':
      return (
        <svg viewBox='0 0 22 16' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='22' height='16' fill='#BA0C2F' />
          <rect x='6' width='4' height='16' fill='#FFFFFF' />
          <rect y='6' width='22' height='4' fill='#FFFFFF' />
          <rect x='7' width='2' height='16' fill='#00205B' />
          <rect y='7' width='22' height='2' fill='#00205B' />
        </svg>
      );
    case 'DK':
      return (
        <svg viewBox='0 0 28 21' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='28' height='21' fill='#C8102E' />
          <rect x='8' width='3' height='21' fill='#FFFFFF' />
          <rect y='9' width='28' height='3' fill='#FFFFFF' />
        </svg>
      );
    case 'FI':
      return (
        <svg viewBox='0 0 18 11' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='18' height='11' fill='#FFFFFF' />
          <rect x='5' width='3' height='11' fill='#003580' />
          <rect y='4' width='18' height='3' fill='#003580' />
        </svg>
      );
    case 'BE':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='5' height='10' fill='#2D2926' />
          <rect x='5' width='5' height='10' fill='#FDDA24' />
          <rect x='10' width='5' height='10' fill='#EF3340' />
        </svg>
      );
    case 'GR':
      return (
        <svg viewBox='0 0 27 18' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='27' height='18' fill='#0D5EAF' />
          <rect y='2' width='27' height='2' fill='#FFFFFF' />
          <rect y='6' width='27' height='2' fill='#FFFFFF' />
          <rect y='10' width='27' height='2' fill='#FFFFFF' />
          <rect y='14' width='27' height='2' fill='#FFFFFF' />
          <rect width='10' height='10' fill='#0D5EAF' />
          <rect x='4' width='2' height='10' fill='#FFFFFF' />
          <rect y='4' width='10' height='2' fill='#FFFFFF' />
        </svg>
      );
    case 'GB-ENG':
      return (
        <svg viewBox='0 0 25 15' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='25' height='15' fill='#FFFFFF' />
          <rect x='10.5' width='4' height='15' fill='#CE1124' />
          <rect y='5.5' width='25' height='4' fill='#CE1124' />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='6' height='10' fill='#006600' />
          <rect x='6' width='9' height='10' fill='#FF0000' />
          <circle cx='6' cy='5' r='2.3' fill='#FFCC00' />
        </svg>
      );
    case 'PL':
      return (
        <svg viewBox='0 0 16 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='16' height='5' fill='#FFFFFF' />
          <rect y='5' width='16' height='5' fill='#DC143C' />
        </svg>
      );
    case 'CI':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='5' height='10' fill='#F77F00' />
          <rect x='5' width='5' height='10' fill='#FFFFFF' />
          <rect x='10' width='5' height='10' fill='#009E60' />
        </svg>
      );
    case 'BR':
      return (
        <svg viewBox='0 0 20 14' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='20' height='14' fill='#009B3A' />
          <polygon points='10,2 18,7 10,12 2,7' fill='#FFDF00' />
          <circle cx='10' cy='7' r='2.6' fill='#002776' />
        </svg>
      );
    case 'BA':
      return (
        <svg viewBox='0 0 20 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='20' height='10' fill='#002395' />
          <polygon points='5,0 15,0 15,10' fill='#FECB00' />
        </svg>
      );
    case 'GH':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect y='0' width='15' height='3.34' fill='#CE1126' />
          <rect y='3.34' width='15' height='3.33' fill='#FCD116' />
          <rect y='6.67' width='15' height='3.33' fill='#006B3F' />
          <polygon points='7.5,3.2 8.2,5.3 10.4,5.3 8.6,6.6 9.3,8.7 7.5,7.4 5.7,8.7 6.4,6.6 4.6,5.3 6.8,5.3' fill='#000000' />
        </svg>
      );
    case 'KE':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect y='0' width='15' height='3' fill='#000000' />
          <rect y='3' width='15' height='0.7' fill='#FFFFFF' />
          <rect y='3.7' width='15' height='2.6' fill='#BB0000' />
          <rect y='6.3' width='15' height='0.7' fill='#FFFFFF' />
          <rect y='7' width='15' height='3' fill='#006600' />
        </svg>
      );
    case 'SN':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='5' height='10' fill='#00853F' />
          <rect x='5' width='5' height='10' fill='#FDEF42' />
          <rect x='10' width='5' height='10' fill='#E31B23' />
          <polygon points='7.5,3.2 8,4.6 9.5,4.6 8.3,5.5 8.8,6.9 7.5,6 6.2,6.9 6.7,5.5 5.5,4.6 7,4.6' fill='#00853F' />
        </svg>
      );
    case 'LR':
      return (
        <svg viewBox='0 0 19 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='19' height='10' fill='#BF0A30' />
          <rect y='1.8' width='19' height='1.8' fill='#FFFFFF' />
          <rect y='5.4' width='19' height='1.8' fill='#FFFFFF' />
          <rect width='5' height='5.4' fill='#002868' />
        </svg>
      );
    case 'SO':
      return (
        <svg viewBox='0 0 18 12' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='18' height='12' fill='#4189DD' />
          <polygon points='9,2.2 10.1,5.3 13.4,5.3 10.7,7.2 11.7,10.3 9,8.4 6.3,10.3 7.3,7.2 4.6,5.3 7.9,5.3' fill='#FFFFFF' />
        </svg>
      );
    case 'TN':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='15' height='10' fill='#E70013' />
          <circle cx='7.5' cy='5' r='3' fill='#FFFFFF' />
          <circle cx='8' cy='5' r='2.1' fill='#E70013' />
        </svg>
      );
    case 'CL':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect y='0' width='15' height='5' fill='#FFFFFF' />
          <rect y='5' width='15' height='5' fill='#D52B1E' />
          <rect width='5' height='5' fill='#0039A6' />
        </svg>
      );
    case 'CO':
      return (
        <svg viewBox='0 0 15 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect y='0' width='15' height='5' fill='#FCD116' />
          <rect y='5' width='15' height='2.5' fill='#003893' />
          <rect y='7.5' width='15' height='2.5' fill='#CE1126' />
        </svg>
      );
    case 'AL':
      return (
        <svg viewBox='0 0 14 10' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect width='14' height='10' fill='#E41E20' />
          <circle cx='7' cy='5' r='2.1' fill='#111111' />
        </svg>
      );
    case 'IR':
      return (
        <svg viewBox='0 0 21 12' className='h-3.5 w-5 rounded-xs border border-white/15' aria-hidden='true'>
          <rect y='0' width='21' height='4' fill='#239F40' />
          <rect y='4' width='21' height='4' fill='#FFFFFF' />
          <rect y='8' width='21' height='4' fill='#DA0000' />
        </svg>
      );
    default:
      return (
        <span className='inline-flex h-3.5 min-w-5 items-center justify-center rounded-xs border border-white/15 bg-white/10 px-1 text-[9px] font-bold text-zinc-200'>
          {code}
        </span>
      );
  }
}

export function NationalityBadges({ nationalities }: { nationalities?: string[] | null }) {
  const list = nationalities?.filter(Boolean) ?? [];
  if (list.length === 0) {
    return <span className='text-xs text-zinc-500'>–</span>;
  }

  const visible = list.slice(0, 2);
  const extraCount = list.length - visible.length;

  return (
    <span className='inline-flex items-center gap-1.5' title={list.join(' / ')} aria-label={list.join(', ')}>
      {visible.map((country) => {
        const code = COUNTRY_TO_CODE[country] ?? country.slice(0, 2).toUpperCase();
        return <span key={country}>{renderFlagSvg(code)}</span>;
      })}
      {extraCount > 0 && <span className='text-[11px] font-medium text-zinc-400'>+{extraCount}</span>}
    </span>
  );
}
