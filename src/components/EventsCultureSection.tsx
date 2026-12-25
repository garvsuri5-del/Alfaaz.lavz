import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { CULTURAL_FORMATS } from '../data/alfaazData';
import { CULTURAL_FORMAT_IMAGES } from '../data/culturalImages';

interface EventsCultureSectionProps {
  onSelectFormat: (formatTitle: string) => void;
}

export function EventsCultureSection({ onSelectFormat }: EventsCultureSectionProps) {
  const [selectedFormatId, setSelectedFormatId] = useState<string>(CULTURAL_FORMATS[0].id);
  const shouldReduceMotion = useReducedMotion();

  const activeFormat =
    CULTURAL_FORMATS.find((f) => f.id === selectedFormatId) || CULTURAL_FORMATS[0];
  const activeImage = CULTURAL_FORMAT_IMAGES[activeFormat.id];

  return (
    <section
      id="events"
      aria-labelledby="events-title"
      className="cv-section scroll-mt-24 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Format Selector + Cultural Copy */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[3px] w-6 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
                Events &amp; Culture
              </p>
            </div>

            <h2
              id="events-title"
              className="font-display text-3xl leading-[1.06] tracking-[0.02em] uppercase text-[var(--alfaaz-text)] sm:text-5xl"
            >
              Our satire extends beyond the screen.{' '}
              <span className="text-[var(--alfaaz-accent)]">It lives in real life.</span>
            </h2>

            {/* Clickable Cultural Format Buttons (all 6 formats including And More.) */}
            <div
              role="tablist"
              aria-label="Click a live event format to view its photography"
              className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
            >
              {CULTURAL_FORMATS.map((fmt) => {
                const isSelected = fmt.id === activeFormat.id;
                const isAndMore = fmt.id === 'and-more';
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedFormatId(fmt.id)}
                    className={`group flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-left text-xs font-bold tracking-[0.1em] uppercase transition-all focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${
                      isSelected
                        ? 'border border-[var(--alfaaz-accent)] bg-[var(--alfaaz-accent-strong)] text-white shadow-[0_10px_26px_-8px_rgba(204,31,31,0.75)]'
                        : isAndMore
                        ? 'border border-dashed border-[var(--alfaaz-accent-border-strong)] text-[var(--alfaaz-accent)] hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)]/15'
                        : 'glass-panel text-[var(--alfaaz-text)] hover:border-[var(--alfaaz-accent-border-strong)] hover:text-[var(--alfaaz-accent)]'
                    }`}
                  >
                    <span className="truncate">{fmt.title}</span>
                    <ImageIcon
                      className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                        isSelected ? 'opacity-100' : 'opacity-50 group-hover:opacity-100'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-6 space-y-3 text-base leading-relaxed text-[var(--alfaaz-text-body)]">
              <p>
                Not your average boring events focused on profit; we&apos;re here to create
                experiences. Events where you don&apos;t just sit and watch. You actually feel
                something.
              </p>
              <p>
                While embracing our Indian culture, we address real social problems in a satirical
                way; so you laugh, but you also{' '}
                <strong className="font-semibold text-[var(--alfaaz-accent)]">think</strong>.
              </p>
            </div>
          </motion.div>

          {/* Right Live Stage Photo Viewer + 6-Item Responsive Thumbnail Grid */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="glass-panel-elevated overflow-hidden rounded-3xl p-3 sm:p-4">
              {/* Animated Image Stage */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-br from-[#231012] via-[#120b0d] to-black">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeFormat.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="relative h-full w-full"
                  >
                    <img
                      src={activeImage}
                      alt={`${activeFormat.title} — ${activeFormat.subtitle} live showcase`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                      <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#F44545]">
                        {activeFormat.subtitle}
                      </p>
                      <h3 className="mt-1 font-display text-2xl tracking-tight uppercase text-white sm:text-3xl">
                        {activeFormat.title}
                      </h3>
                      <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-white/85 sm:text-sm">
                        {activeFormat.description}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectFormat(activeFormat.title)}
                        className="no-print mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase text-white transition-colors hover:bg-white hover:text-black"
                      >
                        <span>
                          {activeFormat.id === 'and-more'
                            ? 'Host or Join Delegate Forum'
                            : `Book or Perform in ${activeFormat.title}`}
                        </span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clickable Photo Thumbnail Grid (responsive: 3-col mobile, 6-col tablet/desktop) */}
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {CULTURAL_FORMATS.map((fmt) => {
                  const thumb = CULTURAL_FORMAT_IMAGES[fmt.id];
                  const active = fmt.id === activeFormat.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setSelectedFormatId(fmt.id)}
                      aria-label={`View ${fmt.title} stage photo`}
                      className={`group relative aspect-[4/3] overflow-hidden rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${
                        active
                          ? 'border-[var(--alfaaz-accent)] ring-2 ring-[var(--alfaaz-accent)]/60'
                          : 'border-white/10 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={thumb}
                        alt={fmt.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-black/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                        {fmt.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Crimson Movement & Action Banner */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 w-full overflow-hidden rounded-3xl border border-[#EF343B]/40 bg-gradient-to-r from-[#C81D25] via-[#A9181F] to-[#6E0F14] p-6 shadow-[0_24px_56px_-22px_rgba(200,29,37,0.58)] sm:p-8 lg:p-10"
        >
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="w-full lg:w-auto">
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/90">
                This isn&apos;t just content &middot; It&apos;s a movement in the making
              </p>
              <blockquote className="mt-3 rounded-2xl bg-[#FAFAFA] px-5 py-4 text-[#09090B] shadow-md sm:px-7 sm:py-5">
                <p className="font-display text-2xl leading-[1.1] tracking-[0.02em] uppercase sm:text-3xl lg:text-4xl">
                  &ldquo;You don&apos;t just watch.{' '}
                  <span className="text-[#C81D25]">You feel something.&rdquo;</span>
                </p>
              </blockquote>
            </div>

            <button
              type="button"
              onClick={() => onSelectFormat(activeFormat.title)}
              className="no-print inline-flex min-h-[52px] w-full shrink-0 items-center justify-center gap-2.5 rounded-2xl bg-[#050505] px-7 py-3.5 text-xs font-bold tracking-[0.14em] uppercase text-[#FAFAFA] transition-colors hover:bg-white hover:text-[#050505] lg:w-auto"
            >
              <span>Pitch or Join {activeFormat.title}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
