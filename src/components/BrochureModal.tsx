import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileText, X } from 'lucide-react';
import { BROCHURE_PAGES, BROCHURE_PDF_PATH } from '../data/alfaazData';
import { AlfaazLogo } from './AlfaazLogo';

interface BrochureModalProps {
  open: boolean;
  onClose: () => void;
}

export function BrochureModal({ open, onClose }: BrochureModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="brochure-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="brochure-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--alfaaz-hairline)] pb-5">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[#040404]">
                  <AlfaazLogo alt="Alfaaz Platform Logo" className="h-full w-full" />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-accent)]">
                    Official 5-Page Brochure
                  </p>
                  <h3
                    id="brochure-modal-title"
                    className="mt-0.5 font-display text-2xl tracking-tight uppercase text-[var(--alfaaz-text)]"
                  >
                    ALFAAZ — MY WORDS MATTER
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close brochure preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text-muted)] hover:text-[var(--alfaaz-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-3">
              {BROCHURE_PAGES.map((p) => (
                <div
                  key={p.page}
                  className="glass-panel flex flex-col gap-2 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-5"
                >
                  <span className="font-display text-2xl text-[var(--alfaaz-accent)] sm:w-12">
                    {p.page}
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--alfaaz-text-muted)]">
                      {p.label}
                    </p>
                    <h4 className="mt-0.5 text-sm font-bold tracking-wide uppercase text-[var(--alfaaz-text)]">
                      {p.headline}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--alfaaz-text-secondary)]">
                      {p.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--alfaaz-hairline)] pt-5">
              <div className="flex items-center gap-2 text-xs text-[var(--alfaaz-text-muted)]">
                <FileText className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                <span>ALFAAZ_BROCHURE.pdf · Full Digital Edition</span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={BROCHURE_PDF_PATH}
                  download="ALFAAZ_BROCHURE.pdf"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-4 py-2.5 text-xs font-bold tracking-[0.12em] uppercase text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Brochure PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[var(--alfaaz-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
