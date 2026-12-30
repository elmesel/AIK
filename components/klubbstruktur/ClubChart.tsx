import { CLUB_STRUCTURE_AS_OF, clubStructureNodes, type ClubRoleNode } from '@/data/clubStructure';

function LeaderBadge({ node }: { node: ClubRoleNode }) {
  if (node.status === 'vacant') {
    return (
      <span className='inline-flex items-center rounded-full border border-amber-400/35 bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200'>
        Vakant
      </span>
    );
  }

  if (node.status === 'interim') {
    return (
      <span className='inline-flex items-center rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80'>
        Tf.
      </span>
    );
  }

  return null;
}

function RoleCard({ node, emphasized = false, compact = false }: { node: ClubRoleNode; emphasized?: boolean; compact?: boolean }) {
  return (
    <div
      className={`flex h-full w-full flex-col justify-between rounded-lg text-center transition ${
        compact ? 'border border-white/10 bg-white/3 px-3.5 py-2' : 'px-4 py-2.5'
      } ${
        emphasized
          ? 'border border-accent bg-white/6 ring-1 ring-accent/40'
          : !compact
            ? 'border border-white/20 bg-white/5 hover:border-white/30'
            : ''
      }`}
    >
      <div>
        {!compact && (
          <div className={`text-[10px] font-semibold tracking-wider uppercase ${emphasized ? 'text-accent' : 'text-white/60'}`}>{node.eyebrow}</div>
        )}

        <h3 className={`font-display font-bold text-white ${compact ? 'text-sm' : 'mt-0.5 text-base sm:text-lg'}`}>{node.role}</h3>

        <div className='mt-1 flex min-h-5 flex-wrap items-center justify-center gap-1.5'>
          <span className={`text-xs font-semibold ${node.person ? 'text-accent' : 'text-white/50'}`}>{node.person ?? 'Ej tillsatt'}</span>
          <LeaderBadge node={node} />
        </div>
      </div>

      <div>
        <p className='mt-0.5 text-[11px] leading-snug text-white/65'>{node.description}</p>
        {node.asOf && <p className='mt-0.5 text-[10px] text-white/45'>Status per {node.asOf}</p>}
      </div>
    </div>
  );
}

export default function ClubChart() {
  const n = clubStructureNodes;

  return (
    <section aria-label='AIK:s ledarhierarki' className='w-full rounded-xl bg-anthracite p-5 text-white shadow-sm sm:p-7'>
      <div className='mb-5 text-center'>
        <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-0.5 text-[11px] font-semibold tracking-wide text-accent uppercase'>
          Klubbstruktur · Snapshot {CLUB_STRUCTURE_AS_OF}
        </span>
        <h2 className='mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>Ledarhierarki i AIK Fotboll</h2>
        <p className='mx-auto mt-1.5 max-w-3xl text-sm text-white/70'>
          Ansvarskedjan från styrelse och VD vidare till gemensam strategi samt parallella grenar för herr- och damlaget.
        </p>
      </div>

      <div className='mx-auto flex max-w-5xl flex-col items-center'>
        <div className='w-full max-w-xs'>
          <RoleCard node={n.board} emphasized />
        </div>

        <div className='flex flex-col items-center'>
          <div className='h-3.5 w-px bg-white/30' />
          <span className='rounded-full bg-anthracite px-2.5 py-0.5 text-[10px] text-white/60 ring-1 ring-white/15'>utser &amp; utvärderar</span>
          <div className='h-3.5 w-px bg-white/30' />
        </div>

        <div className='w-full max-w-xs'>
          <RoleCard node={n.ceo} />
        </div>

        <div className='h-4 w-px bg-white/30' />
        <div className='hidden h-px w-full max-w-3xl bg-white/30 sm:block' />

        {/* Tre pelare: Rekrytering, Strategi, Sportchef Dam */}
        <div className='grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-3 sm:gap-5'>
          <div className='flex h-full flex-col items-center'>
            <div className='hidden h-4 w-px bg-white/30 sm:block' />
            <div className='flex w-full flex-1'>
              <RoleCard node={n.recruitment} />
            </div>
          </div>

          <div className='flex h-full flex-col items-center'>
            <div className='hidden h-4 w-px bg-white/30 sm:block' />
            <div className='flex w-full flex-1'>
              <RoleCard node={n.strategy} emphasized />
            </div>
          </div>

          <div className='flex h-full flex-col items-center'>
            <div className='hidden h-4 w-px bg-white/30 sm:block' />
            <div className='flex w-full flex-1'>
              <RoleCard node={n.womensSportDirector} />
            </div>
          </div>
        </div>

        {/* Koppling ner till två likvärdiga A-lagsgrenar */}
        <div className='mt-3 hidden w-full grid-cols-3 gap-5 sm:mt-0 sm:grid'>
          <div className='flex justify-center'>
            <div className='h-4 w-px bg-white/30' />
          </div>
          <div className='flex justify-center'>
            <div className='h-4 w-px border-l border-dashed border-accent/60' />
          </div>
          <div className='flex justify-center'>
            <div className='h-4 w-px bg-white/30' />
          </div>
        </div>
        <div className='hidden h-px w-full max-w-3xl bg-white/30 sm:block' />

        <div className='mt-3 grid w-full grid-cols-1 items-stretch gap-4 sm:mt-0 sm:grid-cols-2 sm:gap-7'>
          {/* Herrgren */}
          <div className='flex h-full flex-col items-center'>
            <div className='hidden h-4 w-px bg-white/30 sm:block' />
            <div className='flex w-full flex-1'>
              <RoleCard node={n.headCoach} />
            </div>
            <div className='h-3.5 w-px bg-white/30' />
            <div className='w-full'>
              <RoleCard node={n.assistants} compact />
            </div>
          </div>

          {/* Damgren */}
          <div className='flex h-full flex-col items-center'>
            <div className='hidden h-4 w-px bg-white/30 sm:block' />
            <div className='flex w-full flex-1'>
              <RoleCard node={n.womensHeadCoach} />
            </div>
            <div className='h-3.5 w-px bg-white/30' />
            <div className='w-full'>
              <RoleCard node={n.womensAssistants} compact />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
