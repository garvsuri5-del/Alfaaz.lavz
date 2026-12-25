import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, WifiOff } from 'lucide-react';
import { AlfaazLogo } from './AlfaazLogo';

interface LoadingScreenProps {
  visible: boolean;
  isSlowConnection: boolean;
  isOffline?: boolean;
  progress: number;
  onSkip?: () => void;
}

function getStageLabel(
  progress: number,
  isSlowConnection: boolean,
  isOffline: boolean,
  isStalled: boolean
): string {
  if (isOffline) return 'You appear offline — showing cached layout...';
  if (progress >= 95) return 'Opening stage doors...';
  if (isStalled) return 'Connection is slow — you can enter the site now.';
  if (isSlowConnection) {
    if (progress < 40) return 'Slow network detected — loading lightweight shell...';
    if (progress < 75) return 'Optimizing visuals & typography for low bandwidth...';
    return 'Almost ready — preparing live experience...';
  }
  if (progress < 45) return 'Tuning microphone & stage...';
  if (progress < 85) return 'Loading stories, workshops & cultural lineup...';
  return 'Welcome to Alfaaz Platform.';
}

export function LoadingScreen({
  visible,
  isSlowConnection,
  isOffline = false,
  progress,
  onSkip,
}: LoadingScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [showSkip, setShowSkip] = useState(false);
  const [isStalled, setIsStalled] = useState(false);

  useEffect(() => {
    if (!visible) {
      setShowSkip(false);
      setIsStalled(false);
      return;
    }
    const skipTimer = window.setTimeout(
      () => setShowSkip(true),
      isOffline || isSlowConnection ? 900 : 1600
    );
    const stallTimer = window.setTimeout(() => {
      if (progress < 90) setIsStalled(true);
    }, 3600);
    return () => {
      window.clearTimeout(skipTimer);
      window.clearTimeout(stallTimer);
    };
  }, [visible, isSlowConnection, isOffline, progress]);

  const clamped = Math.max(4, Math.min(100, Math.round(progress)));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="alfaaz-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } }}
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--alfaaz-bg)] px-6"
          role="status"
          aria-live="polite"
          aria-label="Loading Alfaaz Platform"
        >
          <div className="glass-panel-elevated relative flex w-full max-w-sm flex-col items-center overflow-hidden rounded-3xl px-8 py-10 text-center sm:px-10">
            <div className="relative mb-6 flex h-28 w-28 items-center justify-center">
              {!shouldReduceMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.42, 0.05, 0.42] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-1 rounded-full border border-[var(--alfaaz-accent-border-strong)]"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: isSlowConnection ? 5.6 : 4.0,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute inset-0 rounded-full border border-[var(--alfaaz-accent-border)] border-t-[var(--alfaaz-accent)]"
                  />
                </>
              )}
              <div className="relative z-10 h-20 w-20 overflow-hidden rounded-2xl border border-[var(--alfaaz-accent-border-strong)] bg-[#040404] shadow-lg">
                <AlfaazLogo eager alt="Alfaaz Platform Emblem" className="h-full w-full" />
              </div>
            </div>

            <p className="font-display text-2xl tracking-[0.04em] uppercase text-[var(--alfaaz-text)]">
              ALFAAZ PLATFORM
            </p>
            <p className="mt-1.5 text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-accent)]">
              My Words Matter
            </p>

            {(isSlowConnection || isOffline) && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--alfaaz-text-secondary)]">
                {isOffline && (
                  <WifiOff className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                )}
                <span>
                  {isOffline
                    ? 'Offline mode active'
                    : 'Slow network mode · lightweight loading'}
                </span>
              </p>
            )}

            {/* GPU-composited progress bar using scaleX rather than width layout thrash */}
            <div
              className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-[var(--alfaaz-surface-tint)]"
              role="progressbar"
              aria-valuenow={clamped}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <motion.div
                initial={{ scaleX: 0.04 }}
                animate={{ scaleX: clamped / 100 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: '0% 50%' }}
                className="relative h-full w-full overflow-hidden rounded-full bg-gradient-to-r from-[#C81D25] via-[#EF343B] to-[#C81D25]"
              >
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-100%', '220%'] }}
                    transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                )}
              </motion.div>
            </div>

            <div className="mt-3 flex w-full items-center justify-between gap-2 text-[11px] font-medium text-[var(--alfaaz-text-secondary)]">
              <span className="truncate text-left">
                {getStageLabel(clamped, isSlowConnection, isOffline, isStalled)}
              </span>
              <span className="shrink-0 font-mono tabular-nums text-[var(--alfaaz-accent)]">
                {clamped}%
              </span>
            </div>

            <AnimatePresence>
              {(showSkip || isOffline) && onSkip && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={onSkip}
                  className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-4 py-2 text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--alfaaz-text)] transition-colors hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
                >
                  <span>Continue to Site</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
