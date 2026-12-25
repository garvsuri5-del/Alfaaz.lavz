import { useRef, useState, type PointerEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowDown, ArrowUpRight, ChevronDown, FileText, Move3d } from 'lucide-react';
import { INSTAGRAM_URL } from '../data/alfaazData';
import { AlfaazLogo } from './AlfaazLogo';
import type { NavSectionId } from './GlassHeader';

interface HeroSectionProps {
  onNavigate: (id: NavSectionId) => void;
  onOpenBrochure: () => void;
}

export function HeroSection({ onNavigate, onOpenBrochure }: HeroSectionProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const logoIntroRef = useRef<HTMLDivElement | null>(null);
  const [micHovered, setMicHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  // Scroll-linked transition: Logo-only curtain at start of page fades & rises into header
  const { scrollY } = useScroll();
  const introLogoOpacity = useTransform(scrollY, [0, 220, 340], [1, 0.35, 0]);
  const introLogoScale = useTransform(scrollY, [0, 320], [1, 0.42]);
  const introLogoY = useTransform(scrollY, [0, 320], [0, -130]);
  const scrollCueOpacity = useTransform(scrollY, [0, 120], [1, 0]);

  // Pointer coordinates normalized to [-0.5, 0.5] for 3D mouse hover movement on the mic
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const spotlightPctX = useMotionValue(50);
  const spotlightPctY = useMotionValue(50);

  const springConfig = { stiffness: 210, damping: 18, mass: 0.7 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);
  const smoothSpotX = useSpring(spotlightPctX, { stiffness: 180, damping: 24 });
  const smoothSpotY = useSpring(spotlightPctY, { stiffness: 180, damping: 24 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [22, -22]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-28, 28]);
  const rotateZ = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const micTranslateX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const micTranslateY = useTransform(smoothY, [-0.5, 0.5], [-16, 16]);

  const dynamicSpotlight = useMotionTemplate`radial-gradient(circle 250px at ${smoothSpotX}% ${smoothSpotY}%, rgba(244, 69, 69, 0.36), rgba(48, 8, 14, 0.32) 48%, rgba(8, 4, 5, 0.92) 85%)`;

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    pointerX.set(rx - 0.5);
    pointerY.set(ry - 0.5);
    spotlightPctX.set(Math.max(10, Math.min(90, rx * 100)));
    spotlightPctY.set(Math.max(10, Math.min(90, ry * 100)));
  };

  const handlePointerEnter = () => {
    setMicHovered(true);
  };

  const handlePointerLeave = () => {
    setMicHovered(false);
    pointerX.set(0);
    pointerY.set(0);
    spotlightPctX.set(50);
    spotlightPctY.set(50);
  };

  const scrollToStageContent = () => {
    const el = document.getElementById('hero-stage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      {/* ===================================================================
          STAGE 1: OPENING LOGO CURTAIN (ONLY THE LOGO APPEARS AT START)
          Fades upward into the top-left corner of the header on scroll.
         =================================================================== */}
      <div
        ref={logoIntroRef}
        className="relative flex min-h-[88vh] w-full flex-col items-center justify-center px-4 pt-20 pb-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C81D25]/18 blur-[96px]"
        />

        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : {
                  opacity: introLogoOpacity,
                  scale: introLogoScale,
                  y: introLogoY,
                }
          }
          className="relative z-10 flex flex-col items-center"
        >
          <motion.button
            type="button"
            onClick={scrollToStageContent}
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.03 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Alfaaz Official Emblem — Scroll or click to enter platform"
            className="group relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#040404] p-3 shadow-[0_30px_90px_-20px_rgba(200,29,37,0.45)] transition-all duration-300 hover:border-[#EF343B]/60 hover:shadow-[0_34px_100px_-14px_rgba(239,52,59,0.58)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] dark:border-[#EF343B]/25 sm:p-4"
          >
            <AlfaazLogo
              eager
              alt="Alfaaz — My Words Matter Official Logo"
              className="h-64 w-64 rounded-[1.4rem] sm:h-80 sm:w-80 md:h-[23rem] md:w-[23rem]"
            />
            {/* Metallic Shine Sweep on Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[340%]"
            />
          </motion.button>
        </motion.div>

        <motion.button
          type="button"
          onClick={scrollToStageContent}
          style={shouldReduceMotion ? undefined : { opacity: scrollCueOpacity }}
          aria-label="Scroll down into Alfaaz Platform"
          className="no-print absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] font-bold tracking-[0.22em] uppercase text-[var(--alfaaz-text-muted)] transition-colors hover:text-[var(--alfaaz-accent)]"
        >
          <span>Scroll</span>
          <motion.span
            animate={shouldReduceMotion ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown className="h-5 w-5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
          </motion.span>
        </motion.button>
      </div>

      {/* ===================================================================
          STAGE 2: EDITORIAL MANIFESTO & INTERACTIVE 3D HOVER MICROPHONE
         =================================================================== */}
      <div
        id="hero-stage"
        className="scroll-mt-24 border-t border-b border-[var(--alfaaz-hairline)] py-16 sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Manifesto Copy */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="h-[3px] w-7 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
                Alfaaz Platform
              </p>
            </div>

            <h1
              id="hero-title"
              className="font-display text-[2.85rem] leading-[1.02] tracking-[0.04em] uppercase text-[var(--alfaaz-text)] sm:text-[4.6rem] lg:text-[5.4rem]"
            >
              <span className="block">My</span>
              <span className="block">Words</span>
              <span className="block text-[var(--alfaaz-accent)]">Matter.</span>
            </h1>

            <div className="my-6 h-[3px] w-16 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />

            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[var(--alfaaz-text-secondary)] sm:text-sm">
              A delegation &middot; A voice &middot; A movement
            </p>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--alfaaz-text-body)] sm:text-base">
              Independent youth media, fearless satire on global headlines, public speaking
              training, school &amp; college workshops, and unforgettable live cultural stages.
            </p>

            <div className="no-print mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('work')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[var(--alfaaz-accent-strong)] px-5 py-3 text-xs font-bold tracking-[0.14em] uppercase text-white shadow-[0_12px_30px_-8px_rgba(204,31,31,0.65)] transition-all hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
              >
                <span>Explore Our Work</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenBrochure}
                className="glass-panel-crimson inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.14em] uppercase text-[var(--alfaaz-text)] transition-all hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)] hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
              >
                <FileText className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                <span>View Brochure</span>
              </button>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className="glass-panel inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold tracking-[0.14em] uppercase text-[var(--alfaaz-text)] transition-all hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)] focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)]"
              >
                <span>Instagram</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Right Interactive Mouse-Hover 3D Moving Microphone Glass Stage */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 18 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <figure
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerEnter={handlePointerEnter}
              onPointerLeave={handlePointerLeave}
              aria-label="Interactive silver stage microphone that tilts and moves smoothly on mouse hover"
              className="glass-panel-elevated relative grid h-full min-h-[440px] place-items-center overflow-hidden rounded-3xl border border-[var(--alfaaz-accent-border-strong)] bg-[#050506] p-6 select-none sm:min-h-[540px]"
              style={{ perspective: 950 }}
            >
              {/* Mouse-tracking dynamic crimson stage spotlight */}
              <motion.div
                aria-hidden="true"
                style={shouldReduceMotion ? undefined : { background: dynamicSpotlight }}
                className="pointer-events-none absolute inset-0 bg-[#090405]"
              />

              {/* Subtle architectural stage grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:44px_44px]"
              />

              {/* Top-left interaction hint */}
              <div className="absolute top-5 left-5 z-20 flex items-center gap-2 rounded-lg border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] uppercase text-[#e6dada] backdrop-blur-md">
                <Move3d
                  className={`h-3.5 w-3.5 transition-colors ${
                    micHovered ? 'text-[#f44545]' : 'text-[#bababa]'
                  }`}
                  aria-hidden="true"
                />
                <span>{micHovered ? 'Mic Tracking Active' : 'Hover Mouse on Mic'}</span>
              </div>

              {/* Acoustic Rings + 3D Mouse-Responsive Moving Silver Microphone */}
              <div className="relative z-10 grid aspect-square w-full max-w-[440px] place-items-center">
                <motion.div
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          scale: micHovered ? 1.07 : 1,
                          opacity: micHovered ? 1 : 0.78,
                        }
                  }
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-[6%]"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 440 440" fill="none" className="h-full w-full">
                    <defs>
                      <linearGradient
                        id="alfaaz-wave-ink"
                        x1="32"
                        y1="75"
                        x2="385"
                        y2="387"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#fb4440" stopOpacity=".85" />
                        <stop offset=".52" stopColor="#b8282d" stopOpacity=".24" />
                        <stop offset="1" stopColor="#fa403b" stopOpacity=".8" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="220"
                      cy="220"
                      r="204"
                      stroke="#ca3334"
                      strokeOpacity=".25"
                      strokeDasharray="1 7"
                    />
                    <circle
                      className="mic-wave-delayed"
                      cx="220"
                      cy="220"
                      r="180"
                      stroke="url(#alfaaz-wave-ink)"
                    />
                    <circle
                      cx="220"
                      cy="220"
                      r="153"
                      stroke="url(#alfaaz-wave-ink)"
                      strokeWidth="1.5"
                    />
                    <circle
                      className="mic-wave"
                      cx="220"
                      cy="220"
                      r="123"
                      stroke="url(#alfaaz-wave-ink)"
                    />
                    <path
                      d="M16 220h13m382 0h13M220 16v13m0 382v13M64 82l6 6m300 265 6 6"
                      stroke="#ec5753"
                      strokeOpacity=".66"
                    />
                    <path
                      d="M111 112a153 153 0 0 1 44-31m171 254a153 153 0 0 1-42 28"
                      stroke="#ff5750"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </motion.div>

                {/* Pure Framer Motion Tilt + Hover Scale Wrapper (No CSS keyframe transform conflict!) */}
                <motion.div
                  style={
                    shouldReduceMotion
                      ? undefined
                      : {
                          rotateX,
                          rotateY,
                          rotateZ,
                          x: micTranslateX,
                          y: micTranslateY,
                          transformStyle: 'preserve-3d',
                        }
                  }
                  animate={shouldReduceMotion ? undefined : { scale: micHovered ? 1.08 : 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="relative z-10 h-[92%] w-[78%] cursor-pointer"
                >
                  <div className="mx-auto h-full aspect-[370/500] drop-shadow-[-10px_24px_20px_rgba(0,0,0,0.8)]">
                    <svg viewBox="0 0 370 500" fill="none" className="h-full w-full overflow-visible">
                      <defs>
                        <linearGradient
                          id="handle-steel"
                          x1="139"
                          y1="302"
                          x2="229"
                          y2="302"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#111116" />
                          <stop offset=".16" stopColor="#53515a" />
                          <stop offset=".31" stopColor="#99939b" />
                          <stop offset=".45" stopColor="#54515b" />
                          <stop offset=".74" stopColor="#222129" />
                          <stop offset=".93" stopColor="#100f17" />
                          <stop offset="1" stopColor="#813439" />
                        </linearGradient>
                        <linearGradient
                          id="ring-steel"
                          x1="124"
                          y1="200"
                          x2="246"
                          y2="204"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#25212a" />
                          <stop offset=".18" stopColor="#9f99a1" />
                          <stop offset=".32" stopColor="#f2e7e8" />
                          <stop offset=".53" stopColor="#6d646d" />
                          <stop offset=".83" stopColor="#302930" />
                          <stop offset="1" stopColor="#ce6263" />
                        </linearGradient>
                        <radialGradient
                          id="grille-steel"
                          cx="0"
                          cy="0"
                          r="1"
                          gradientTransform="matrix(86 67 -61 78 153 114)"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#e9e1e4" />
                          <stop offset=".31" stopColor="#aca4ab" />
                          <stop offset=".63" stopColor="#635b65" />
                          <stop offset=".85" stopColor="#29232d" />
                          <stop offset="1" stopColor="#1b151e" />
                        </radialGradient>
                        <linearGradient
                          id="mic-light"
                          x1="123"
                          y1="95"
                          x2="233"
                          y2="414"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#ffe7e6" />
                          <stop offset=".35" stopColor="#ff5e58" />
                          <stop offset=".78" stopColor="#e72c38" />
                          <stop offset="1" stopColor="#5b121b" />
                        </linearGradient>
                        <linearGradient
                          id="grille-shade"
                          x1="185"
                          y1="74"
                          x2="185"
                          y2="204"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#0a050b" stopOpacity=".36" />
                          <stop offset=".38" stopColor="#fff3f3" stopOpacity="0" />
                          <stop offset="1" stopColor="#07050b" stopOpacity=".61" />
                        </linearGradient>
                        <pattern
                          id="grille-weave"
                          width="6"
                          height="6"
                          patternUnits="userSpaceOnUse"
                          patternTransform="rotate(44)"
                        >
                          <path d="M0 0h6v6H0z" fill="#151019" />
                          <path
                            d="M0 1h6M1 0v6"
                            stroke="#e0d1d6"
                            strokeOpacity=".65"
                            strokeWidth="1.5"
                          />
                          <path d="M0 3h6M3 0v6" stroke="#342b36" strokeWidth=".65" />
                        </pattern>
                        <pattern id="handle-flute" width="3" height="3" patternUnits="userSpaceOnUse">
                          <path d="M1 0v3" stroke="#f4dce4" opacity=".11" strokeWidth=".6" />
                        </pattern>
                        <path
                          id="grille-shape"
                          d="M125 163c-9-12-13-26-13-41 0-39 31-70 73-70s73 31 73 70c0 15-4 29-13 41l-9 27c-3 8-10 12-21 13h-60c-11-1-18-5-21-13z"
                        />
                        <path
                          id="handle-shape"
                          d="M139 202q46-9 92 0l-10 78-13 121q-23 13-46 0l-13-121z"
                        />
                      </defs>
                      <g transform="rotate(32 185 250)">
                        <path d="M174 411h22v24q-11 6-22 0z" fill="#30262d" stroke="#765158" />
                        <path d="M181 435v13m8-13v13" stroke="#a66a6c" strokeWidth="1.4" />
                        <use href="#handle-shape" fill="url(#handle-steel)" stroke="#92808a" strokeWidth="1" />
                        <use href="#handle-shape" fill="url(#handle-flute)" />
                        <path
                          d="M155 227l14 153m48-148-12 149"
                          stroke="#dcd3db"
                          strokeOpacity=".28"
                          strokeWidth="1"
                        />
                        <path
                          d="M142 223q43 10 86 0l2-16q-45 10-90 0z"
                          fill="url(#ring-steel)"
                          stroke="#221a22"
                        />
                        <path
                          d="M161 391q24 9 48 0l-2 14q-22 10-44 0z"
                          fill="url(#ring-steel)"
                          stroke="#332431"
                        />
                        <rect
                          x="175"
                          y="264"
                          width="20"
                          height="42"
                          rx="9"
                          fill="#1b171e"
                          stroke="#b3a0ab"
                          strokeOpacity=".46"
                        />
                        <rect x="179" y="269" width="12" height="17" rx="5" fill="url(#ring-steel)" />
                        <circle cx="185" cy="294" r="2.7" fill="#ff4942" />
                        <use href="#grille-shape" fill="url(#grille-steel)" stroke="#1b151c" strokeWidth="2" />
                        <use
                          href="#grille-shape"
                          fill="url(#grille-weave)"
                          style={{ mixBlendMode: 'soft-light' }}
                          opacity=".86"
                        />
                        <use href="#grille-shape" fill="url(#grille-shade)" />
                        <path
                          d="M115 139q68 19 140 0l-2 8q-68 23-136 0z"
                          fill="url(#ring-steel)"
                          stroke="#261b25"
                          strokeWidth=".9"
                        />
                        <path d="M116 139q68 18 138 0" stroke="#fae0e1" strokeOpacity=".54" />
                        <path
                          d="M134 188q50 13 102 0l-2 10q-49 17-98 0z"
                          fill="url(#ring-steel)"
                          stroke="#3e252e"
                          strokeWidth="1"
                        />
                        <path
                          className="mic-rim"
                          d="M136 190l-10-25c-8-12-12-26-12-42 0-36 27-66 62-70m36 4c27 10 45 34 45 65 0 15-4 29-12 41l-9 24m-7 37-20 165"
                          stroke="url(#mic-light)"
                          strokeLinecap="round"
                          strokeWidth="2.1"
                        />
                        <path
                          d="M129 109c6-21 21-37 42-45"
                          stroke="#fff0ef"
                          strokeOpacity=".65"
                          strokeLinecap="round"
                          strokeWidth="1.7"
                        />
                      </g>
                    </svg>
                  </div>
                </motion.div>
              </div>

              {/* Bottom Stage Waveform Mark */}
              <figcaption className="absolute right-5 bottom-5 z-20 flex items-center gap-2.5 rounded-lg border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase text-[#e6dada] backdrop-blur-md">
                <svg viewBox="0 0 43 15" aria-hidden="true" className="h-3.5 w-10 text-[#f44545]">
                  <path
                    d="M1 8h5l3-5 4 10 4-12 5 13 4-10 3 6 3-2h10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>A Movement</span>
              </figcaption>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
