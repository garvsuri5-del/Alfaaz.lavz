import { AnimatePresence, motion } from 'motion/react';
import { Cookie, X } from 'lucide-react';

interface CookieBannerProps {
  visible: boolean;
  onAccept: () => void;
  onEssentialOnly: () => void;
  onOpenBrochure: () => void;
}

export function CookieBanner({
  visible,
  onAccept,
  onEssentialOnly,
  onOpenBrochure,
}: CookieBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          role="region"
          aria-label="Cookie preferences"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 14 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="no-print fixed right-20 bottom-4 left-4 z-40 max-w-md sm:right-auto"
        >
          <div className="glass-panel-elevated rounded-2xl p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Cookie
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alfaaz-accent)]"
                  aria-hidden="true"
                />
                <div className="text-xs leading-relaxed text-[var(--alfaaz-text-secondary)]">
                  <p className="font-bold text-[var(--alfaaz-text)]">
                    Essential Storage &amp; Preferences
                  </p>
                  <p className="mt-0.5">
                    We store your theme preference, form security tokens, and optional UTM campaign
                    attribution. Preview the{' '}
                    <button
                      type="button"
                      onClick={onOpenBrochure}
                      className="font-semibold text-[var(--alfaaz-accent)] underline underline-offset-2 hover:text-[var(--alfaaz-text)]"
                    >
                      Alfaaz Brochure
                    </button>
                    .
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onEssentialOnly}
                aria-label="Dismiss cookie banner with essential storage only"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--alfaaz-text-muted)] transition-colors hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onAccept}
                className="rounded-xl bg-[var(--alfaaz-accent-strong)] px-3.5 py-1.5 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-white hover:text-black"
              >
                Accept All
              </button>
              <button
                type="button"
                onClick={onEssentialOnly}
                className="rounded-xl border border-[var(--alfaaz-hairline)] px-3.5 py-1.5 text-xs font-medium text-[var(--alfaaz-text-secondary)] whitespace-nowrap transition-colors hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
              >
                Essential Only
              </button>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
