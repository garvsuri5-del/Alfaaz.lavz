import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { FileText, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { AlfaazLogo } from './AlfaazLogo';

export type NavSectionId = 'top' | 'about' | 'work' | 'events' | 'faq' | 'contact';

interface GlassHeaderProps {
  activeSection: NavSectionId;
  onNavigate: (id: NavSectionId) => void;
  onOpenBrochure: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
}

const NAV_ITEMS: { id: Exclude<NavSectionId, 'top'>; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'events', label: 'Events' },
  { id: 'faq', label: 'FAQ' },
];

export function GlassHeader({
  activeSection,
  onNavigate,
  onOpenBrochure,
  theme,
  onToggleTheme,
  onOpenSearch,
}: GlassHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();

  // Logo starts invisible at scrollY = 0 (since it sits full-stage in the opening viewport)
  // and fades & settles smoothly into the top-left corner of the title bar as user scrolls down.
  const dockedLogoOpacity = useTransform(scrollY, [140, 320], [0, 1]);
  const dockedLogoScale = useTransform(scrollY, [140, 320], [0.55, 1]);
  const dockedLogoX = useTransform(scrollY, [140, 320], [-14, 0]);
  const wordmarkOpacity = useTransform(scrollY, [180, 340], [0.35, 1]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id: NavSectionId) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 px-4 pt-3 sm:px-6">
      <div className="glass-panel-crimson mx-auto flex max-w-6xl items-center justify-between gap-8 rounded-2xl px-4 py-2.5 sm:px-6">
        {/* Zone 1: Top-left corner brand — docked logo fades in on scroll */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('top');
          }}
          aria-label="Alfaaz Platform home"
          className="group flex items-center gap-3 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
        >
          <motion.div
            style={{
              opacity: dockedLogoOpacity,
              scale: dockedLogoScale,
              x: dockedLogoX,
            }}
            className="relative h-10 w-10 overflow-hidden rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[#040404] transition-shadow duration-300 group-hover:border-[var(--alfaaz-accent)] group-hover:shadow-[0_0_20px_-4px_rgba(239,52,59,0.65)]"
          >
            <AlfaazLogo
              eager
              alt="Alfaaz Emblem"
              className="h-full w-full"
              imgClassName="transition-transform duration-300 group-hover:scale-105"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[320%]"
            />
          </motion.div>

          <motion.span
            style={{ opacity: wordmarkOpacity }}
            className="font-display text-lg tracking-tight uppercase text-[var(--alfaaz-text)] transition-colors group-hover:text-[var(--alfaaz-accent)]"
          >
            ALFAAZ
          </motion.span>
        </a>

        {/* Zone 2: Clean Single-line Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative rounded-xl px-3.5 py-2 text-xs font-bold tracking-[0.12em] uppercase whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${
                  isActive
                    ? 'text-white'
                    : 'text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-text)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeCrimsonTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[var(--alfaaz-accent-strong)] shadow-[0_6px_20px_-6px_rgba(204,31,31,0.75)]"
                  />
                )}
                {item.label}
              </a>
            );
          })}

          <button
            type="button"
            onClick={onOpenBrochure}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold tracking-[0.12em] uppercase text-[var(--alfaaz-text-secondary)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--alfaaz-accent)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
          >
            <FileText className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
            <span>Brochure</span>
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="hidden sm:inline-flex items-center justify-center rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[var(--alfaaz-accent-strong)] px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase text-white whitespace-nowrap shrink-0 transition-all hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
          >
            Get in Touch
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] text-[var(--alfaaz-text)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel-elevated mx-auto mt-2 max-w-6xl rounded-2xl p-3.5 md:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
                      isActive
                        ? 'bg-[var(--alfaaz-accent-strong)] text-white'
                        : 'text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="text-[10px] text-white/80">Viewing</span>}
                  </a>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBrochure();
                }}
                className="flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold tracking-[0.14em] uppercase text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
              >
                <span>View Official Brochure</span>
                <FileText className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
              </button>

              <div className="mt-2 grid grid-cols-2 gap-2 border-t border-[var(--alfaaz-hairline)] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSearch();
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-3 py-2 text-xs font-semibold text-[var(--alfaaz-text)]"
                >
                  <Search className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span>Search Site</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-3 py-2 text-xs font-semibold text-[var(--alfaaz-text)]"
                >
                  {theme === 'dark' ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleNavClick('contact')}
                className="mt-2 min-h-[44px] w-full rounded-xl bg-[var(--alfaaz-accent-strong)] px-4 py-3 text-xs font-bold tracking-[0.14em] uppercase text-white"
              >
                Get in Touch
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
