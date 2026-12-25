import { motion, useReducedMotion } from 'motion/react';
import { IDENTITY_PILLARS } from '../data/alfaazData';
import type { NavSectionId } from './GlassHeader';

interface IdentityStripProps {
  onNavigate: (id: NavSectionId) => void;
}

export function IdentityStrip({ onNavigate }: IdentityStripProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      aria-label="What Alfaaz stands for"
      className="border-b border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-bg-alt)]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-5">
          <div className="col-span-2 flex items-center justify-center bg-[var(--alfaaz-accent-strong)] px-4 py-4 text-center text-xs font-bold tracking-[0.16em] uppercase text-white md:col-span-1">
            What We Stand For
          </div>

          {IDENTITY_PILLARS.map((pillar, idx) => (
            <motion.a
              key={pillar.id}
              href={`#${pillar.target}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(pillar.target);
              }}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className="group flex flex-col items-center justify-center border-t border-[var(--alfaaz-hairline)] px-3 py-4 text-center transition-colors hover:bg-[var(--alfaaz-accent-strong)]/15 md:border-t-0 md:border-l"
            >
              <span className="text-xs font-bold tracking-[0.15em] uppercase text-[var(--alfaaz-text)] transition-colors group-hover:text-[var(--alfaaz-accent)]">
                {pillar.label}
              </span>
              <span className="mt-1 hidden text-[11px] leading-tight text-[var(--alfaaz-text-muted)] lg:block">
                {pillar.subtitle}
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
