'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

export type TimelineCategory = 'Klubbledning' | 'Huvudtränare' | 'Sportslig ledning' | 'Scouting' | 'Styrelse';
export type TimelineSquad = 'herr' | 'dam' | 'gemensam';

export interface TimelineEvent {
  id: string;
  year: number;
  date: string;
  title: string;
  summary: string;
  category: TimelineCategory;
  squad?: TimelineSquad;
  type?: 'appointment' | 'departure' | 'other';
}

interface TimelineProps {
  events: TimelineEvent[];
  startYear?: number;
  yearsCount?: number;
}

const CATEGORIES: Array<'Alla' | TimelineCategory> = ['Alla', 'Styrelse', 'Klubbledning', 'Sportslig ledning', 'Huvudtränare'];
const SQUAD_FILTERS: Array<{ value: 'Alla' | 'herr' | 'dam'; label: string }> = [
  { value: 'Alla', label: 'Alla' },
  { value: 'herr', label: 'Herr' },
  { value: 'dam', label: 'Dam' },
];

const SQUAD_LABEL: Record<Exclude<TimelineSquad, 'gemensam'>, string> = {
  herr: 'Herr',
  dam: 'Dam',
};

const emptySubscribe = () => () => {};

export default function Timeline({ events, startYear = 2021, yearsCount = 6 }: TimelineProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Alla' | TimelineCategory>('Alla');
  const [selectedSquad, setSelectedSquad] = useState<'Alla' | 'herr' | 'dam'>('Alla');
  const [activeYear, setActiveYear] = useState<number>(startYear);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const trackRef = useRef<HTMLDivElement | null>(null);
  const yearRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const years = useMemo(() => Array.from({ length: yearsCount }, (_, idx) => startYear + idx), [startYear, yearsCount]);

  const eventsByYear = useMemo(() => {
    const map = new Map<number, TimelineEvent[]>();
    for (const y of years) map.set(y, []);

    const filtered = events.filter((e) => {
      const matchesCategory = selectedCategory === 'Alla' || e.category === selectedCategory;
      const squad = e.squad ?? 'herr';
      const matchesSquad = selectedSquad === 'Alla' || squad === 'gemensam' || squad === selectedSquad;
      return matchesCategory && matchesSquad;
    });

    for (const ev of filtered) {
      if (!map.has(ev.year)) continue;
      map.get(ev.year)!.push(ev);
    }

    for (const [, list] of map) {
      list.sort((a, b) => a.date.localeCompare(b.date));
    }

    return map;
  }, [events, years, selectedCategory, selectedSquad]);

  useEffect(() => {
    if (!selectedEvent) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedEvent(null);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedEvent]);

  const scrollToYear = (year: number) => {
    setActiveYear(year);
    const container = trackRef.current;
    const target = yearRefs.current[year];
    if (!container || !target) return;

    container.scrollTo({
      left: Math.max(0, target.offsetLeft - 24),
      behavior: 'smooth',
    });
  };

  const scrollByAmount = (delta: number) => {
    trackRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <section className='w-full space-y-6 text-ink'>
      {/* Years and arrow buttons */}
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div className='flex flex-wrap items-center gap-1.5' role='tablist' aria-label='Hoppa till år'>
          {years.map((year) => {
            const count = eventsByYear.get(year)?.length ?? 0;
            const isActive = activeYear === year;
            return (
              <button
                key={year}
                type='button'
                onClick={() => scrollToYear(year)}
                className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'border-accent bg-accent font-semibold text-zinc-950'
                    : 'border-white/15 bg-anthracite text-white/90 hover:border-accent/50 hover:text-white'
                }`}
              >
                {year}
                <span className='ml-1.5 text-xs opacity-80'>({count})</span>
              </button>
            );
          })}
        </div>

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => scrollByAmount(-520)}
            className='cursor-pointer rounded-md border border-white/15 bg-anthracite px-3 py-1.5 text-sm font-medium text-white/95 transition hover:border-accent/60 hover:text-accent'
          >
            ← Bakåt
          </button>
          <button
            type='button'
            onClick={() => scrollByAmount(520)}
            className='cursor-pointer rounded-md border border-white/15 bg-anthracite px-3 py-1.5 text-sm font-medium text-white/95 transition hover:border-accent/60 hover:text-accent'
          >
            Framåt →
          </button>
        </div>
      </div>

      {/* Category-filter + compact squad switch on the same row */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex flex-wrap items-center gap-2'>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type='button'
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'border-accent bg-accent text-zinc-950'
                  : 'border-white/15 bg-anthracite text-white/90 hover:border-accent/50 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div role='group' aria-label='Filtrera på lag' className='inline-flex items-center rounded-full border border-white/15 bg-anthracite p-0.5'>
          {SQUAD_FILTERS.map((item) => {
            const active = selectedSquad === item.value;
            return (
              <button
                key={item.value}
                type='button'
                onClick={() => setSelectedSquad(item.value)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active ? 'bg-accent text-zinc-950' : 'text-white/85 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Horizontal timeline in anthracit */}
      <div ref={trackRef} className='relative overflow-x-auto rounded-xl bg-anthracite p-6 text-white shadow-sm'>
        <div className='relative flex min-w-max items-start gap-8 pb-4'>
          {/* Horizontal timeline-line */}
          <div aria-hidden='true' className='pointer-events-none absolute top-5 right-0 left-0 h-px bg-white/15' />

          {years.map((year) => {
            const yearEvents = eventsByYear.get(year) ?? [];
            const isActive = activeYear === year;

            return (
              <div
                key={year}
                ref={(el) => {
                  yearRefs.current[year] = el;
                }}
                onMouseEnter={() => setActiveYear(year)}
                className='relative flex w-80 shrink-0 flex-col gap-4'
              >
                {/* Years-node */}
                <div className='relative z-10 flex items-center gap-3'>
                  <span
                    className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-bold transition ${
                      isActive ? 'border-accent bg-accent text-zinc-950' : 'border-white/20 bg-anthracite text-white'
                    }`}
                  >
                    {year}
                  </span>
                  <span className='text-xs text-white/60'>
                    {yearEvents.length} {yearEvents.length === 1 ? 'händelse' : 'händelser'}
                  </span>
                </div>

                {/* Vertical staple for many events same year */}
                <div className='max-h-105 space-y-3 overflow-y-auto pr-1'>
                  {yearEvents.length === 0 ? (
                    <div className='rounded-lg border border-dashed border-white/15 bg-white/2 p-4 text-xs text-white/45'>
                      Inga händelser i detta filter.
                    </div>
                  ) : (
                    yearEvents.map((ev) => {
                      const isSelected = selectedEvent?.id === ev.id;
                      const squad = ev.squad ?? 'herr';
                      return (
                        <button
                          key={ev.id}
                          type='button'
                          onClick={() => setSelectedEvent(ev)}
                          className={`group block w-full cursor-pointer rounded-lg border p-3.5 text-left transition ${
                            isSelected
                              ? 'border-accent bg-white/10 ring-1 ring-accent'
                              : 'border-white/10 bg-white/4 hover:border-white/25 hover:bg-white/8'
                          }`}
                        >
                          <div className='flex items-center justify-between gap-2 text-[11px] text-white/65'>
                            <span>{ev.date}</span>
                            <div className='flex items-center gap-1.5'>
                              {squad === 'dam' && (
                                <span className='rounded border border-accent/40 bg-accent/15 px-1.5 py-0.5 font-semibold text-accent'>Dam</span>
                              )}
                              {squad === 'herr' && (
                                <span className='rounded border border-white/20 bg-white/5 px-1.5 py-0.5 font-medium text-white/80'>Herr</span>
                              )}
                              <span className='rounded bg-white/10 px-1.5 py-0.5 font-medium text-white/90'>{ev.category}</span>
                            </div>
                          </div>
                          <h3 className='mt-1.5 font-display text-base font-semibold text-white'>{ev.title}</h3>
                          <p className='mt-1 line-clamp-2 text-xs leading-relaxed text-white/70'>{ev.summary}</p>
                          <span className='mt-2 inline-block text-[11px] font-medium text-accent/80 transition group-hover:translate-x-0.5 group-hover:text-accent'>
                            Läs mer →
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal detail view */}
      {mounted &&
        selectedEvent &&
        createPortal(
          <div
            role='dialog'
            aria-modal='true'
            aria-labelledby='timeline-modal-title'
            onClick={() => setSelectedEvent(null)}
            style={{ animation: 'modalBackdropIn 180ms ease-out both' }}
            className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-xs motion-reduce:animate-none'
          >
            <div
              key={selectedEvent.id}
              onClick={(e) => e.stopPropagation()}
              style={{ animation: 'modalPanelIn 220ms cubic-bezier(0.16, 1, 0.3, 1) both' }}
              className='my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-xl border-l-4 border-accent bg-anthracite p-6 text-white shadow-xl motion-reduce:animate-none'
            >
              <div className='flex items-start justify-between gap-4'>
                <div className='flex flex-wrap items-center gap-2 text-xs font-semibold text-white/70'>
                  <span>{selectedEvent.date}</span>
                  <span>•</span>
                  <span className='text-accent'>{selectedEvent.category}</span>
                  {selectedEvent.squad && selectedEvent.squad !== 'gemensam' && (
                    <>
                      <span>•</span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[11px] uppercase ${
                          selectedEvent.squad === 'dam'
                            ? 'border-accent/40 bg-accent/15 font-semibold text-accent'
                            : 'border-white/20 bg-white/10 font-medium text-white/90'
                        }`}
                      >
                        {SQUAD_LABEL[selectedEvent.squad]}
                      </span>
                    </>
                  )}
                </div>
                <button
                  type='button'
                  onClick={() => setSelectedEvent(null)}
                  className='cursor-pointer rounded-md border border-white/20 px-2.5 py-1 text-xs font-medium text-white/80 transition hover:border-white/40 hover:text-white'
                >
                  Stäng
                </button>
              </div>

              <h4 id='timeline-modal-title' className='mt-3 font-display text-2xl font-bold text-white'>
                {selectedEvent.title}
              </h4>
              <p className='mt-3 text-sm leading-relaxed text-white/85'>{selectedEvent.summary}</p>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
