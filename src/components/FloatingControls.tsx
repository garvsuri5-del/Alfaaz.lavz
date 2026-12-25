import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Instagram, MessageSquare, Moon, Phone, Search, Sun, X } from 'lucide-react';
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from '../data/alfaazData';
import { CopyButton } from './CopyButton';
import type { NavSectionId } from './GlassHeader';

interface FloatingControlsProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onNavigate: (id: NavSectionId) => void;
}

export function FloatingControls({
  theme,
  onToggleTheme,
  onOpenSearch,
  onNavigate,
}: FloatingControlsProps) {
  const [showTop, setShowTop] = useState(false);
  const [contactsOpen, setContactsOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 260);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="no-print fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-5 sm:bottom-5">
      {/* Expandable Floating Contacts Popover */}
      <AnimatePresence>
        {contactsOpen && (
          <motion.div
            role="dialog"
            aria-label="Quick Alfaaz contacts"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-elevated w-72 rounded-2xl p-4 sm:w-80"
          >
            <div className="flex items-center justify-between border-b border-[var(--alfaaz-hairline)] pb-2.5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--alfaaz-accent)]">
                  Alfaaz Desk
                </p>
                <p className="font-display text-lg uppercase text-[var(--alfaaz-text)]">
                  Direct Contacts
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactsOpen(false)}
                aria-label="Close floating contacts"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--alfaaz-text-muted)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="inline-flex min-w-0 items-center gap-2 font-semibold text-[var(--alfaaz-text)] hover:text-[var(--alfaaz-accent)]"
                >
                  <Instagram className="h-3.5 w-3.5 shrink-0 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>
                <CopyButton value={INSTAGRAM_HANDLE} label="Copy" compact />
              </div>

              <div className="flex items-center justify-between gap-2">
                <a
                  href={CONTACT_PHONE_HREF}
                  className="inline-flex items-center gap-2 font-mono tabular-nums text-[var(--alfaaz-text)] hover:text-[var(--alfaaz-accent)]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span>{CONTACT_PHONE_DISPLAY}</span>
                </a>
                <CopyButton value={CONTACT_PHONE_DISPLAY} label="Copy" compact />
              </div>

              <div className="flex items-center justify-end border-t border-[var(--alfaaz-hairline)] pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setContactsOpen(false);
                    onNavigate('contact');
                  }}
                  className="rounded-xl bg-[var(--alfaaz-accent-strong)] px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase text-white transition-colors hover:bg-white hover:text-black"
                >
                  Open Enquiry Form
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Glass Utility Dock */}
      <div className="glass-panel-elevated flex items-center gap-1.5 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search site"
          title="Search site (Ctrl+K)"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--alfaaz-text-secondary)] transition-colors hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-accent)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-pressed={theme === 'dark'}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[var(--alfaaz-text-secondary)] transition-colors hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-accent)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setContactsOpen((prev) => !prev)}
          aria-label="Toggle floating Alfaaz contacts"
          aria-expanded={contactsOpen}
          title="Direct Contacts"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${
            contactsOpen
              ? 'bg-[var(--alfaaz-accent-strong)] text-white'
              : 'text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-accent)]'
          }`}
        >
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
        </button>

        <AnimatePresence>
          {showTop && (
            <motion.button
              type="button"
              onClick={scrollToTop}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.16 }}
              aria-label="Back to top"
              title="Back to top"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--alfaaz-accent-strong)] text-white shadow transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
