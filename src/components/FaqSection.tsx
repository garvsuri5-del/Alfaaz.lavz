import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../data/alfaazData';

interface FaqSectionProps {
  openIds: string[];
  onToggleId: (id: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}

export function FaqSection({
  openIds,
  onToggleId,
  onExpandAll,
  onCollapseAll,
}: FaqSectionProps) {
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const categories = ['All', ...Array.from(new Set(FAQ_ITEMS.map((item) => item.category)))];

  const visibleItems =
    filterCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((item) => item.category === filterCategory);

  const allExpanded = visibleItems.every((item) => openIds.includes(item.id));

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="cv-section scroll-mt-24 border-t border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-bg-alt)] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--alfaaz-hairline)] pb-8 md:sticky md:top-20 md:z-20 md:bg-[var(--alfaaz-bg-alt)]/90 md:backdrop-blur-md md:pt-2 md:flex-row md:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[3px] w-6 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
                Platform Questions
              </p>
            </div>
            <h2
              id="faq-title"
              className="font-display text-3xl tracking-[0.02em] uppercase text-[var(--alfaaz-text)] sm:text-5xl"
            >
              Frequently Asked <span className="text-[var(--alfaaz-accent)]">Questions</span>
            </h2>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={allExpanded ? onCollapseAll : onExpandAll}
              className="rounded-xl border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-surface-tint)] px-3.5 py-2 text-xs font-bold tracking-[0.1em] uppercase text-[var(--alfaaz-accent)] whitespace-nowrap transition-colors hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)] hover:text-white"
            >
              {allExpanded ? 'Collapse All' : 'Expand All'}
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter FAQ by topic"
          className="no-print mt-6 flex flex-wrap items-center gap-2"
        >
          {categories.map((cat) => {
            const active = filterCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold tracking-[0.08em] uppercase whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--alfaaz-accent-strong)] text-white shadow-sm'
                    : 'border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text-secondary)] hover:border-[var(--alfaaz-accent-border)] hover:text-[var(--alfaaz-text)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-8 space-y-3">
          {visibleItems.map((item) => {
            const isOpen = openIds.includes(item.id);
            const panelId = `${item.id}-panel`;
            return (
              <div
                key={item.id}
                id={item.id}
                className="glass-panel overflow-hidden rounded-2xl transition-colors duration-200 hover:border-[var(--alfaaz-accent-border-strong)]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => onToggleId(item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-7 sm:py-5 focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--alfaaz-accent)]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 text-base font-bold tracking-tight text-[var(--alfaaz-text)] sm:text-xl">
                      {item.question}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] text-[var(--alfaaz-accent)] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 border-[var(--alfaaz-accent)] bg-[var(--alfaaz-accent-strong)]/15' : ''
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[var(--alfaaz-hairline)] px-5 py-4 text-sm leading-relaxed text-[var(--alfaaz-text-body)] sm:px-7 sm:py-5">
                        <div className="flex items-start gap-2.5">
                          <HelpCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alfaaz-accent)]"
                            aria-hidden="true"
                          />
                          <p>{item.answer}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
