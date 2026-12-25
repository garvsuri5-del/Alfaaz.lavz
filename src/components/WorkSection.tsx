import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { WORK_INITIATIVES } from '../data/alfaazData';

interface WorkSectionProps {
  onSelectTrack: (trackTitle: string) => void;
}

export function WorkSection({ onSelectTrack }: WorkSectionProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="scroll-mt-24 border-y border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-bg-alt)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-5 flex items-center gap-3">
          <span className="h-[3px] w-6 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
          <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
            Our Work
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <h2
            id="work-title"
            className="font-display text-3xl leading-[1.06] tracking-[0.02em] uppercase text-[var(--alfaaz-text)] sm:text-5xl lg:col-span-8"
          >
            We don&apos;t just create content. We build{' '}
            <span className="text-[var(--alfaaz-accent)]">confident young voices.</span>
          </h2>
          <p className="text-base leading-relaxed text-[var(--alfaaz-text-secondary)] lg:col-span-4">
            At Alfaaz, we go beyond media. We train young minds, create opportunities and build
            tomorrow&apos;s leaders.
          </p>
        </div>

        <ol className="space-y-3" role="list">
          {WORK_INITIATIVES.map((item, idx) => (
            <motion.li
              key={item.number}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={shouldReduceMotion ? undefined : { y: -3, scale: 1.006 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="glass-panel group relative overflow-hidden rounded-2xl p-5 transition-colors duration-200 hover:border-[var(--alfaaz-accent-border-strong)] sm:px-7 sm:py-6"
            >
              <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-5 sm:items-center sm:gap-7">
                  <span className="font-display text-4xl leading-none tracking-[0.01em] tabular-nums text-[var(--alfaaz-accent)] transition-transform duration-200 group-hover:scale-105 sm:w-20 sm:text-5xl">
                    {item.number}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-medium tracking-[0.16em] uppercase text-[var(--alfaaz-text-muted)]">
                      {item.focusTag}
                    </p>
                    <h3 className="mt-1 text-lg font-bold tracking-tight text-[var(--alfaaz-text)] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--alfaaz-text-secondary)] sm:text-base">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTrack(item.title)}
                  className="no-print inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-4 py-2 text-xs font-bold tracking-[0.12em] uppercase text-[var(--alfaaz-text)] whitespace-nowrap transition-all hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)] hover:text-white sm:self-center"
                >
                  <span>Request</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </ol>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4 }}
          className="glass-panel-crimson mt-8 rounded-2xl px-6 py-4 text-xs font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-text)] sm:text-sm"
        >
          Not just a platform.{' '}
          <span className="text-[var(--alfaaz-accent)]">
            A space where youth learn, speak and lead.
          </span>
        </motion.div>
      </div>
    </section>
  );
}
