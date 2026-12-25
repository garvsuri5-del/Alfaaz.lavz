import { Download, Instagram, Mail, Phone, Printer } from 'lucide-react';
import {
  BROCHURE_PDF_PATH,
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  LAST_UPDATED_DATE,
} from '../data/alfaazData';
import { AlfaazLogo } from './AlfaazLogo';
import { CopyButton } from './CopyButton';

interface FooterProps {
  onOpenBrochure: () => void;
  onOpenCookies: () => void;
}

export function Footer({ onOpenBrochure, onOpenCookies }: FooterProps) {
  return (
    <footer className="border-t border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-bg-alt)] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <a href="#top" className="group inline-flex items-center gap-3.5">
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[#040404] transition-all duration-300 group-hover:scale-105 group-hover:border-[var(--alfaaz-accent)] group-hover:shadow-[0_0_20px_-4px_rgba(239,52,59,0.55)]">
                <AlfaazLogo
                  alt="Alfaaz Platform Emblem"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-500 ease-out group-hover:translate-x-[320%]"
                />
              </div>
              <div>
                <p className="font-display text-xl tracking-tight uppercase text-[var(--alfaaz-text)]">
                  ALFAAZ
                </p>
                <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-accent)]">
                  My Words Matter
                </p>
              </div>
            </a>

            <p className="mt-4 text-xs leading-relaxed text-[var(--alfaaz-text-muted)]">
              A delegation &middot; A voice &middot; A movement. Independent youth media,
              satire-driven discourse, public speaking &amp; MUN coaching, and live cultural events.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 text-xs sm:grid-cols-2">
            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-[0.16em] text-[var(--alfaaz-accent)]">
                Connect
              </p>

              <div className="flex items-center gap-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer"
                  className="flex items-center gap-2 text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-text)]"
                >
                  <Instagram className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span>{INSTAGRAM_HANDLE}</span>
                </a>
                <CopyButton value={INSTAGRAM_HANDLE} label="Copy" compact />
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={CONTACT_PHONE_HREF}
                  className="flex items-center gap-2 font-mono tabular-nums text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-text)]"
                >
                  <Phone className="h-3.5 w-3.5 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span>{CONTACT_PHONE_DISPLAY}</span>
                </a>
                <CopyButton value={CONTACT_PHONE_DISPLAY} label="Copy" compact />
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={CONTACT_EMAIL_HREF}
                  className="flex min-w-0 items-center gap-2 font-mono text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-text)]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                  <span className="truncate">{CONTACT_EMAIL}</span>
                </a>
                <CopyButton value={CONTACT_EMAIL} label="Copy" compact />
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="font-bold uppercase tracking-[0.16em] text-[var(--alfaaz-accent)]">
                Resources
              </p>

              <button
                type="button"
                onClick={onOpenBrochure}
                className="block text-left text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-accent)] hover:underline"
              >
                Interactive Brochure Summary
              </button>

              <a
                href={BROCHURE_PDF_PATH}
                download="ALFAAZ_BROCHURE.pdf"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--alfaaz-accent)] hover:underline"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download Official Brochure PDF</span>
              </a>

              <div className="no-print flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-accent)] hover:underline"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print Summary</span>
                </button>
                <span aria-hidden="true" className="text-[var(--alfaaz-text-muted)]">
                  &middot;
                </span>
                <button
                  type="button"
                  onClick={onOpenCookies}
                  className="text-[var(--alfaaz-text-secondary)] hover:text-[var(--alfaaz-accent)] hover:underline"
                >
                  Cookie Settings
                </button>
              </div>

              <p className="pt-1 font-mono text-[11px] text-[var(--alfaaz-text-muted)]">
                Last Updated: {LAST_UPDATED_DATE}
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
