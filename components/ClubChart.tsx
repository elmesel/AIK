export default function ClubChart() {
  return (
    <section aria-label='AIK:s ledarhierarki' className='w-full rounded-xl bg-anthracite p-6 text-white shadow-sm sm:p-10'>
      <div className='mb-8 text-center'>
        <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
          Klubbstruktur
        </span>
        <h2 className='mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>Ledarhierarki i AIK Fotboll</h2>
        <p className='mx-auto mt-2 max-w-2xl text-sm text-white/70'>
          Förenklad översikt över ansvarskedjan från styrelse ner till den sportsliga ledningen och staben kring herrlaget.
        </p>
      </div>

      {/* Tree diagram */}
      <div className='mx-auto flex max-w-4xl flex-col items-center'>
        {/* Level 1: Styrelse */}
        <div className='w-full max-w-xs rounded-lg border border-accent bg-white/6 p-4 text-center ring-1 ring-accent/40'>
          <div className='text-[11px] font-semibold tracking-wider text-accent uppercase'>Ytterst ansvarig</div>
          <h3 className='mt-1 font-display text-lg font-bold text-white'>Styrelse</h3>
          <p className='mt-0.5 text-xs text-white/70'>Ordförande &amp; ledamöter</p>
        </div>

        {/* Line down */}
        <div className='flex flex-col items-center'>
          <div className='h-6 w-px bg-white/30' />
          <span className='rounded-full bg-anthracite px-2.5 py-0.5 text-[11px] text-white/60 ring-1 ring-white/15'>utser &amp; utvärderar</span>
          <div className='h-6 w-px bg-white/30' />
        </div>

        {/* Level 2: VD / Klubbdirektör */}
        <div className='w-full max-w-xs rounded-lg border border-white/25 bg-white/5 p-4 text-center'>
          <div className='text-[11px] font-semibold tracking-wider text-white/60 uppercase'>Operativ chef</div>
          <h3 className='mt-1 font-display text-lg font-bold text-white'>VD / Klubbdirektör</h3>
          <p className='mt-0.5 text-xs text-white/70'>Leder den dagliga verksamheten</p>
        </div>

        {/* Line down to 2 columns (desktop) */}
        <div className='h-6 w-px bg-white/30' />
        <div className='relative hidden h-px w-full max-w-md bg-white/30 sm:block' />

        {/* Level 3: Strategichef & Rekryteringschef */}
        <div className='grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-8'>
          <div className='flex flex-col items-center'>
            <div className='hidden h-6 w-px bg-white/30 sm:block' />
            <div className='w-full rounded-lg border border-white/15 bg-white/4 p-4 text-center transition hover:border-white/30'>
              <div className='text-[11px] font-medium text-accent/90'>Head of Strategy</div>
              <h3 className='mt-1 font-display text-base font-bold text-white'>Strategichef</h3>
              <p className='mt-1 text-xs text-white/65'>Långsiktig sportslig strategi &amp; metodik</p>
            </div>
          </div>

          <div className='flex flex-col items-center'>
            <div className='hidden h-6 w-px bg-white/30 sm:block' />
            <div className='w-full rounded-lg border border-white/15 bg-white/4 p-4 text-center transition hover:border-white/30'>
              <div className='text-[11px] font-medium text-accent/90'>Head of Recruitment</div>
              <h3 className='mt-1 font-display text-base font-bold text-white'>Rekryteringschef</h3>
              <p className='mt-1 text-xs text-white/65'>Spelarrekrytering, scouting &amp; akademi</p>
            </div>
          </div>
        </div>

        {/* Line down to Huvudtränare */}
        <div className='hidden w-full max-w-2xl grid-cols-2 gap-8 sm:grid'>
          <div className='flex justify-center'>
            <div className='h-6 w-px bg-white/30' />
          </div>
          <div className='flex justify-center'>
            <div className='h-6 w-px bg-white/30' />
          </div>
        </div>
        <div className='hidden h-px w-full max-w-md bg-white/30 sm:block' />
        <div className='h-6 w-px bg-white/30' />

        {/* Level 4: Huvudtränare */}
        <div className='w-full max-w-xs rounded-lg border border-white/25 bg-white/5 p-4 text-center'>
          <div className='text-[11px] font-semibold tracking-wider text-white/60 uppercase'>Herrlaget</div>
          <h3 className='mt-1 font-display text-lg font-bold text-white'>Huvudtränare</h3>
          <p className='mt-0.5 text-xs text-white/70'>Träning, taktik &amp; matchcoachning</p>
        </div>

        {/* Line down to Tränarstab */}
        <div className='h-6 w-px bg-white/30' />
        <div className='hidden h-px w-full max-w-xs bg-white/30 sm:block' />

        {/* Level 5: Tränarstab */}
        <div className='grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-6'>
          <div className='flex flex-col items-center'>
            <div className='hidden h-5 w-px bg-white/30 sm:block' />
            <div className='w-full rounded-lg border border-white/10 bg-white/3 px-4 py-3 text-center'>
              <div className='font-display text-sm font-semibold text-white'>Assisterande tränare</div>
            </div>
          </div>

          <div className='flex flex-col items-center'>
            <div className='hidden h-5 w-px bg-white/30 sm:block' />
            <div className='w-full rounded-lg border border-white/10 bg-white/3 px-4 py-3 text-center'>
              <div className='font-display text-sm font-semibold text-white'>Fys, målvakt &amp; övrig stab</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
