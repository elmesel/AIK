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
      className={`w-full rounded-lg text-center transition ${compact ? 'border border-white/10 bg-white/3 px-4 py-3' : 'p-4'} ${
        emphasized
          ? 'border border-accent bg-white/6 ring-1 ring-accent/40'
          : !compact
            ? 'border border-white/20 bg-white/5 hover:border-white/30'
            : ''
      }`}
    >
      {!compact && (
        <div className={`text-[11px] font-semibold tracking-wider uppercase ${emphasized ? 'text-accent' : 'text-white/60'}`}>{node.eyebrow}</div>
      )}

      <h3 className={`font-display font-bold text-white ${compact ? 'text-sm' : 'mt-1 text-lg'}`}>{node.role}</h3>

      <div className='mt-1.5 flex flex-wrap items-center justify-center gap-1.5'>
        <span className={`text-xs font-semibold ${node.person ? 'text-accent' : 'text-white/50'}`}>{node.person ?? 'Ej tillsatt'}</span>
        <LeaderBadge node={node} />
      </div>

      <p className='mt-1 text-xs text-white/65'>{node.description}</p>
      {node.asOf && <p className='mt-1 text-[10px] text-white/45'>Status per {node.asOf}</p>}
    </div>
  );
}

export default function ClubChart() {
  const n = clubStructureNodes;

  return (
    <section aria-label='AIK:s ledarhierarki' className='w-full rounded-xl bg-anthracite p-6 text-white shadow-sm sm:p-10'>
      <div className='mb-8 text-center'>
        <span className='inline-block rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold tracking-wide text-accent uppercase'>
          Klubbstruktur · Snapshot {CLUB_STRUCTURE_AS_OF}
        </span>
        <h2 className='mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl'>Ledarhierarki i AIK Fotboll</h2>
        <p className='mx-auto mt-2 max-w-2xl text-sm text-white/70'>
          Förenklad översikt över ansvarskedjan från styrelse ner till den sportsliga ledningen och staben kring herrlaget.
        </p>
      </div>

      <div className='mx-auto flex max-w-4xl flex-col items-center'>
        <div className='w-full max-w-xs'>
          <RoleCard node={n.board} emphasized />
        </div>

        <div className='flex flex-col items-center'>
          <div className='h-6 w-px bg-white/30' />
          <span className='rounded-full bg-anthracite px-2.5 py-0.5 text-[11px] text-white/60 ring-1 ring-white/15'>utser &amp; utvärderar</span>
          <div className='h-6 w-px bg-white/30' />
        </div>

        <div className='w-full max-w-xs'>
          <RoleCard node={n.ceo} />
        </div>

        <div className='h-6 w-px bg-white/30' />
        <div className='relative hidden h-px w-full max-w-md bg-white/30 sm:block' />

        <div className='grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-8'>
          <div className='flex flex-col items-center'>
            <div className='hidden h-6 w-px bg-white/30 sm:block' />
            <RoleCard node={n.strategy} />
          </div>

          <div className='flex flex-col items-center'>
            <div className='hidden h-6 w-px bg-white/30 sm:block' />
            <RoleCard node={n.recruitment} />
          </div>
        </div>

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

        <div className='w-full max-w-xs'>
          <RoleCard node={n.headCoach} />
        </div>

        <div className='h-6 w-px bg-white/30' />

        <div className='w-full max-w-xs'>
          <RoleCard node={n.assistants} compact />
        </div>
      </div>
    </section>
  );
}
