/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { CookieBanner } from './components/CookieBanner';
import { EngagementPortal } from './components/EngagementPortal';
import { EventsCultureSection } from './components/EventsCultureSection';
import { FaqSection } from './components/FaqSection';
import { FloatingControls } from './components/FloatingControls';
import { Footer } from './components/Footer';
import { Foreign404Screen } from './components/Foreign404Screen';
import { GlassHeader, type NavSectionId } from './components/GlassHeader';
import { HeroSection } from './components/HeroSection';
import { IdentityStrip } from './components/IdentityStrip';
import { LoadingScreen } from './components/LoadingScreen';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { WorkSection } from './components/WorkSection';
import { FAQ_ITEMS, LAST_UPDATED_DATE } from './data/alfaazData';
import { captureUtmFromLocation, type UtmAttribution } from './utils/analytics';
import { evaluateIndiaAccess } from './utils/security';
import type { SubmissionType } from './utils/validation';

const BrochureModal = lazy(() =>
  import('./components/BrochureModal').then((m) => ({ default: m.BrochureModal }))
);
const SiteSearchModal = lazy(() =>
  import('./components/SiteSearchModal').then((m) => ({ default: m.SiteSearchModal }))
);

const SECTION_IDS: NavSectionId[] = [
  'top',
  'about',
  'work',
  'events',
  'faq',
  'contact',
];

const THEME_STORAGE_KEY = 'alfaaz-theme';
const COOKIE_STORAGE_KEY = 'alfaaz-cookie-consent';

interface NetworkInformationLike {
  effectiveType?: string;
  saveData?: boolean;
  downlink?: number;
  rtt?: number;
}

function detectSlowConnection(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!conn) return false;
  return Boolean(
    conn.saveData ||
      conn.effectiveType === '2g' ||
      conn.effectiveType === 'slow-2g' ||
      conn.effectiveType === '3g' ||
      (typeof conn.downlink === 'number' && conn.downlink > 0 && conn.downlink < 1.5) ||
      (typeof conn.rtt === 'number' && conn.rtt > 400)
  );
}

function getClientTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

export default function App() {
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const skipLoader = params?.get('autostart') === '1';

  const [geoAllowed, setGeoAllowed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return evaluateIndiaAccess({
      hostname: window.location.hostname,
      search: window.location.search,
      clientTimeZone: getClientTimeZone(),
    }).allowed;
  });

  const [detectedCountry, setDetectedCountry] = useState<string | null>(null);
  const [checkingGeo, setCheckingGeo] = useState<boolean>(false);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [cookieVisible, setCookieVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !localStorage.getItem(COOKIE_STORAGE_KEY);
    } catch {
      return true;
    }
  });

  const [utmAttribution] = useState<UtmAttribution>(() => captureUtmFromLocation());
  const [isLoading, setIsLoading] = useState<boolean>(!skipLoader);
  const [loadProgress, setLoadProgress] = useState<number>(skipLoader ? 100 : 12);
  const [isSlowConnection, setIsSlowConnection] = useState<boolean>(() => detectSlowConnection());
  const [activeSection, setActiveSection] = useState<NavSectionId>('top');
  const [preselectedRequest, setPreselectedRequest] = useState<{
    type: SubmissionType;
    preference: string;
    note?: string;
  } | null>(null);
  const [brochureOpen, setBrochureOpen] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>([FAQ_ITEMS[0].id]);

  // Listen to browser online/offline transitions for slow-network loading UX
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const verifyGeoAccess = useCallback((signal?: AbortSignal) => {
    setCheckingGeo(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    const qs = typeof window !== 'undefined' ? window.location.search : '';
    const endpoint = qs ? `/api/geo-status${qs}` : '/api/geo-status';

    fetch(endpoint, { cache: 'no-store', signal: signal || controller.signal })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (signal?.aborted) return;
        if (typeof data?.countryCode === 'string') {
          setDetectedCountry(data.countryCode);
        }
        if (res.status === 404 || data?.allowed === false) {
          setGeoAllowed(false);
          setIsLoading(false);
        } else if (data?.allowed === true) {
          setGeoAllowed(true);
        }
      })
      .catch(() => {
        // Keep client-side evaluation if transient network failure or timeout occurs
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (!signal?.aborted) {
          setCheckingGeo(false);
        }
      });
  }, []);

  // Verify regional India access against server geo-header check with timeout protection
  useEffect(() => {
    const controller = new AbortController();
    verifyGeoAccess(controller.signal);
    return () => controller.abort();
  }, [verifyGeoAccess]);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Keyboard shortcut Ctrl+K / Cmd+K for Site Search
  useEffect(() => {
    if (!geoAllowed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [geoAllowed]);

  // Smooth network-aware preloader progress & dismissal
  useEffect(() => {
    if (!geoAllowed || skipLoader) {
      setLoadProgress(100);
      setIsLoading(false);
      return;
    }

    const slow = detectSlowConnection();
    setIsSlowConnection(slow);

    let settled = false;
    let current = slow ? 10 : 22;
    setLoadProgress(current);

    const finish = () => {
      if (settled) return;
      settled = true;
      setLoadProgress(100);
      window.setTimeout(() => setIsLoading(false), 180);
    };

    const progressTimer = window.setInterval(() => {
      if (settled) return;
      const cap = document.readyState === 'complete' ? 96 : 86;
      const step = slow ? 8 + Math.random() * 6 : 16 + Math.random() * 10;
      current = Math.min(cap, current + step);
      setLoadProgress(current);
    }, slow ? 220 : 120);

    const slowFallbackTimer = window.setTimeout(() => {
      if (!settled && document.readyState !== 'complete') {
        setIsSlowConnection(true);
      }
    }, 900);

    const minDelay = slow ? 950 : 440;
    const timer = window.setTimeout(() => {
      if (document.readyState === 'complete') {
        finish();
      } else {
        window.addEventListener('load', finish, { once: true });
      }
    }, minDelay);

    const hardMaxTimer = window.setTimeout(finish, slow ? 3200 : 1600);

    return () => {
      window.clearInterval(progressTimer);
      window.clearTimeout(slowFallbackTimer);
      window.clearTimeout(timer);
      window.clearTimeout(hardMaxTimer);
      window.removeEventListener('load', finish);
    };
  }, [geoAllowed, skipLoader]);

  // Scroll-spy via IntersectionObserver
  useEffect(() => {
    if (!geoAllowed) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = visible[0].target.id as NavSectionId;
          if (SECTION_IDS.includes(id)) {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [geoAllowed]);

  const handleNavigate = useCallback((id: NavSectionId) => {
    setActiveSection(id);
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectTrack = useCallback(
    (trackTitle: string) => {
      setPreselectedRequest({ type: 'workshop-request', preference: trackTitle });
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  const handleSelectFormat = useCallback(
    (formatTitle: string) => {
      setPreselectedRequest({ type: 'event-collab', preference: formatTitle });
      handleNavigate('contact');
    },
    [handleNavigate]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleCookieDecision = useCallback((decision: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, decision);
    } catch {
      // Ignore storage errors
    }
    setCookieVisible(false);
  }, []);

  const handleToggleFaq = useCallback((id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleOpenFaqFromSearch = useCallback((faqId: string) => {
    setOpenFaqIds((prev) => (prev.includes(faqId) ? prev : [...prev, faqId]));
  }, []);

  if (!geoAllowed) {
    return (
      <Foreign404Screen
        detectedCountry={detectedCountry}
        checking={checkingGeo}
        onRetry={() => verifyGeoAccess()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--alfaaz-bg)] text-[var(--alfaaz-text)] transition-colors duration-200">
      {/* Accessible Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-xl focus:bg-[var(--alfaaz-accent-strong)] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:text-white focus:shadow-xl"
      >
        Skip to main content
      </a>

      <ScrollProgressBar />

      <LoadingScreen
        visible={isLoading}
        isSlowConnection={isSlowConnection}
        isOffline={isOffline}
        progress={loadProgress}
        onSkip={() => {
          setLoadProgress(100);
          setIsLoading(false);
        }}
      />

      <GlassHeader
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenBrochure={() => setBrochureOpen(true)}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Print-Only Archival Masthead */}
      <div className="print-only-header hidden px-4 pt-4">
        <p className="font-display text-2xl uppercase">
          ALFAAZ PLATFORM — MY WORDS MATTER
        </p>
        <p className="text-xs">
          A Delegation &middot; A Voice &middot; A Movement &middot; @alfaaz.lavz &middot; +91
          99714 00169 &middot; Last Updated: {LAST_UPDATED_DATE}
        </p>
      </div>

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection
          onNavigate={handleNavigate}
          onOpenBrochure={() => setBrochureOpen(true)}
        />
        <IdentityStrip onNavigate={handleNavigate} />
        <AboutSection />
        <WorkSection onSelectTrack={handleSelectTrack} />
        <EventsCultureSection onSelectFormat={handleSelectFormat} />
        <FaqSection
          openIds={openFaqIds}
          onToggleId={handleToggleFaq}
          onExpandAll={() => setOpenFaqIds(FAQ_ITEMS.map((item) => item.id))}
          onCollapseAll={() => setOpenFaqIds([])}
        />
        <EngagementPortal
          preselectedRequest={preselectedRequest}
          onOpenBrochure={() => setBrochureOpen(true)}
          utmAttribution={utmAttribution}
        />
      </main>

      <Footer
        onOpenBrochure={() => setBrochureOpen(true)}
        onOpenCookies={() => setCookieVisible(true)}
      />

      <FloatingControls
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onNavigate={handleNavigate}
      />

      <CookieBanner
        visible={cookieVisible}
        onAccept={() => handleCookieDecision('accepted')}
        onEssentialOnly={() => handleCookieDecision('essential')}
        onOpenBrochure={() => setBrochureOpen(true)}
      />

      <Suspense fallback={null}>
        {searchOpen && (
          <SiteSearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={handleNavigate}
            onOpenFaq={handleOpenFaqFromSearch}
            onOpenBrochure={() => setBrochureOpen(true)}
          />
        )}
        {brochureOpen && (
          <BrochureModal open={brochureOpen} onClose={() => setBrochureOpen(false)} />
        )}
      </Suspense>
    </div>
  );
}

