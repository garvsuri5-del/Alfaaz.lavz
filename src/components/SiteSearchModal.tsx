import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  BROCHURE_PAGES,
  CULTURAL_FORMATS,
  FAQ_ITEMS,
  IDENTITY_PILLARS,
  WORK_INITIATIVES,
} from '../data/alfaazData';
import type { NavSectionId } from './GlassHeader';

interface SearchEntry {
  id: string;
  sectionLabel: string;
  title: string;
  snippet: string;
  targetSection: NavSectionId;
  faqId?: string;
  openBrochure?: boolean;
}

interface SiteSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: NavSectionId) => void;
  onOpenFaq: (faqId: string) => void;
  onOpenBrochure: () => void;
}

export function SiteSearchModal({
  open,
  onClose,
  onNavigate,
  onOpenFaq,
  onOpenBrochure,
}: SiteSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const index = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];

    for (const pillar of IDENTITY_PILLARS) {
      entries.push({
        id: `pillar-${pillar.id}`,
        sectionLabel: 'What We Stand For',
        title: pillar.label,
        snippet: pillar.subtitle,
        targetSection: pillar.target,
      });
    }

    for (const w of WORK_INITIATIVES) {
      entries.push({
        id: `work-${w.number}`,
        sectionLabel: `Our Work · ${w.number}`,
        title: w.title,
        snippet: w.description,
        targetSection: 'work',
      });
    }

    for (const c of CULTURAL_FORMATS) {
      entries.push({
        id: `event-${c.id}`,
        sectionLabel: 'Events & Culture',
        title: c.title,
        snippet: `${c.subtitle} — ${c.description}`,
        targetSection: 'events',
      });
    }

    for (const b of BROCHURE_PAGES) {
      entries.push({
        id: `brochure-${b.page}`,
        sectionLabel: `Brochure Page ${b.page}`,
        title: b.headline,
        snippet: b.summary,
        targetSection: 'contact',
        openBrochure: true,
      });
    }

    for (const f of FAQ_ITEMS) {
      entries.push({
        id: f.id,
        sectionLabel: 'FAQ',
        title: f.question,
        snippet: f.answer,
        targetSection: 'faq',
        faqId: f.id,
      });
    }

    return entries;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 8);
    return index
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.snippet.toLowerCase().includes(q) ||
          entry.sectionLabel.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [index, query]);

  const handleSelect = (entry: SearchEntry) => {
    onClose();
    if (entry.openBrochure) {
      onOpenBrochure();
      return;
    }
    if (entry.faqId) {
      onOpenFaq(entry.faqId);
      onNavigate('faq');
      return;
    }
    onNavigate(entry.targetSection);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="site-search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm sm:pt-28"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Alfaaz Platform"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated w-full max-w-2xl overflow-hidden rounded-3xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--alfaaz-hairline)] px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-[var(--alfaaz-accent)]" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search satire, youth voice, workshops, Qawwali, cyphers, brochure, FAQ..."
                className="w-full bg-transparent text-sm text-[var(--alfaaz-text)] placeholder:text-[var(--alfaaz-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close site search"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text-muted)] hover:text-[var(--alfaaz-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {results.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--alfaaz-text-muted)]">
                  No matches found for &ldquo;{query}&rdquo;. Try searching MUN, workshops,
                  Qawwali, cyphers, or brochure.
                </p>
              ) : (
                <ul className="space-y-1">
                  {results.map((entry) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(entry)}
                        className="group flex w-full items-center justify-between gap-4 rounded-2xl px-4 py-3 text-left transition-colors hover:bg-[var(--alfaaz-accent-strong)]/15"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--alfaaz-accent)]">
                            {entry.sectionLabel}
                          </p>
                          <p className="mt-0.5 truncate text-base font-bold text-[var(--alfaaz-text)]">
                            {entry.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--alfaaz-text-secondary)]">
                            {entry.snippet}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[var(--alfaaz-text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--alfaaz-accent)]"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
