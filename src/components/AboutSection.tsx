import { motion, useReducedMotion } from 'motion/react';

export function AboutSection() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="scroll-mt-24 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Manifesto Headline */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[3px] w-6 bg-[var(--alfaaz-accent-strong)]" aria-hidden="true" />
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[var(--alfaaz-text-secondary)]">
                About Us
              </p>
            </div>

            <h2
              id="about-title"
              className="font-display text-3xl leading-[1.06] tracking-[0.02em] uppercase text-[var(--alfaaz-text)] sm:text-5xl"
            >
              One more paid media platform? One more outrage-selling outlet?
              <motion.span
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.88 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.45, delay: 0.12 }}
                className="mt-3 block font-display text-[4.8rem] leading-[0.95] tracking-[0.01em] text-[var(--alfaaz-accent)] sm:text-[7.2rem]"
              >
                No.
              </motion.span>
            </h2>

            <motion.blockquote
              whileHover={shouldReduceMotion ? undefined : { y: -3 }}
              transition={{ duration: 0.2 }}
              className="glass-panel-elevated mt-8 rounded-2xl p-5 sm:p-6"
            >
              <span className="inline-block rounded bg-[var(--alfaaz-accent-strong)] px-2.5 py-1 text-[11px] font-bold tracking-[0.18em] uppercase text-white">
                Our TRP
              </span>
              <p className="mt-3 text-base italic leading-relaxed text-[var(--alfaaz-text)] sm:text-lg">
                That moment when you laugh... and then realize what&apos;s really going on.
              </p>
            </motion.blockquote>
          </motion.div>

          {/* Right Expanded About Narrative (150+ words celebrating Alfaaz & people betterment) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel rounded-3xl p-6 sm:p-9 lg:col-span-7"
          >
            <div className="space-y-5 text-base leading-relaxed text-[var(--alfaaz-text-body)] sm:text-[1.06rem]">
              <p>
                <strong className="font-semibold text-[var(--alfaaz-text)]">ALFAAZ</strong> is a
                free, independent youth media outlet built with a clear conviction: young people
                deserve honesty without party spin or organisation-funded agendas. Instead of chasing
                loud TRPs through communal noise and pointless drama, we take complex global affairs
                and civic headlines, unpack them with razor-sharp satire, and cultivate a grounded,
                constructive nation-building perspective.
              </p>

              <p>
                What makes the work at Alfaaz genuinely transformative is our commitment to the
                everyday betterment of people—especially students and emerging storytellers whose
                perspectives rarely find room on mainstream stages. Inside schools, colleges, and
                public forums, our mentors turn quiet observers into confident communicators through
                hands-on workshops in public speaking, critical thinking, media literacy, Model
                United Nations diplomacy, and parliamentary debate.
              </p>

              <p>
                Beyond education, Alfaaz nurtures community harmony by bridging intellect with art.
                Whether through street hip-hop cyphers, soulful Qawwali mehfils, slam poetry, or
                live comedy that makes audiences laugh before they reflect, every initiative opens
                doors to opportunity, civic empathy, and national representation—proving that when
                given the mic, young voices don&apos;t just speak louder; they build a fairer society.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
