import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Globe, Instagram, Mail, Phone, RefreshCw } from 'lucide-react';
import {
  CONTACT_EMAIL,
  CONTACT_EMAIL_HREF,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from '../data/alfaazData';
import { AlfaazLogo } from './AlfaazLogo';

type LocaleCode = 'en' | 'hi' | 'es' | 'fr' | 'ar' | 'de';

interface LocalizedCopy {
  label: string;
  dir: 'ltr' | 'rtl';
  kicker: string;
  heading: string;
  body: string;
  retry: string;
  retrying: string;
  regionLabel: string;
}

const LOCALE_COPY: Record<LocaleCode, LocalizedCopy> = {
  en: {
    label: 'English',
    dir: 'ltr',
    kicker: 'Regional Access Notice',
    heading: 'Page Not Available Here',
    body: 'Alfaaz Platform is currently open exclusively to visitors located within India. If you believe you are seeing this page by mistake, please disable any VPN or proxy and try again.',
    retry: 'Retry Access Check',
    retrying: 'Checking...',
    regionLabel: 'Detected Region',
  },
  hi: {
    label: 'हिन्दी',
    dir: 'ltr',
    kicker: 'क्षेत्रीय पहुँच सूचना',
    heading: 'यह पृष्ठ यहाँ उपलब्ध नहीं है',
    body: 'अल्फ़ाज़ प्लेटफ़ॉर्म वर्तमान में केवल भारत में स्थित आगंतुकों के लिए उपलब्ध है। यदि आपको लगता है कि यह संदेश गलती से दिख रहा है, तो कृपया VPN या प्रॉक्सी बंद करके पुनः प्रयास करें।',
    retry: 'पुनः जाँच करें',
    retrying: 'जाँच हो रही है...',
    regionLabel: 'पहचाना गया क्षेत्र',
  },
  es: {
    label: 'Español',
    dir: 'ltr',
    kicker: 'Aviso de Acceso Regional',
    heading: 'Página no disponible aquí',
    body: 'Alfaaz Platform está disponible actualmente solo para visitantes ubicados en India. Si crees que ves este mensaje por error, desactiva cualquier VPN o proxy e inténtalo de nuevo.',
    retry: 'Volver a comprobar',
    retrying: 'Comprobando...',
    regionLabel: 'Región detectada',
  },
  fr: {
    label: 'Français',
    dir: 'ltr',
    kicker: 'Avis d’accès régional',
    heading: 'Page indisponible ici',
    body: 'Alfaaz Platform est actuellement réservé aux visiteurs situés en Inde. Si vous pensez voir cette page par erreur, désactivez tout VPN ou proxy puis réessayez.',
    retry: 'Vérifier à nouveau',
    retrying: 'Vérification...',
    regionLabel: 'Région détectée',
  },
  ar: {
    label: 'العربية',
    dir: 'rtl',
    kicker: 'إشعار الوصول الإقليمي',
    heading: 'الصفحة غير متوفرة هنا',
    body: 'منصة ألفاظ متاحة حاليًا للزوار الموجودين داخل الهند فقط. إذا كنت تعتقد أن هذه الصفحة تظهر عن طريق الخطأ، يُرجى إيقاف أي VPN أو بروكسي والمحاولة مرة أخرى.',
    retry: 'إعادة التحقق',
    retrying: 'جارٍ التحقق...',
    regionLabel: 'المنطقة المكتشفة',
  },
  de: {
    label: 'Deutsch',
    dir: 'ltr',
    kicker: 'Regionaler Zugriffshinweis',
    heading: 'Seite hier nicht verfügbar',
    body: 'Alfaaz Platform ist derzeit ausschließlich für Besucher innerhalb Indiens zugänglich. Wenn Sie diese Seite irrtümlich sehen, deaktivieren Sie bitte VPN oder Proxy und versuchen Sie es erneut.',
    retry: 'Erneut prüfen',
    retrying: 'Prüfe...',
    regionLabel: 'Erkannte Region',
  },
};

const LOCALE_KEYS: LocaleCode[] = ['en', 'hi', 'es', 'fr', 'ar', 'de'];

function detectInitialLocale(): LocaleCode {
  if (typeof navigator === 'undefined') return 'en';
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const raw of langs) {
    const code = raw?.toLowerCase().split('-')[0] as LocaleCode;
    if (code && code in LOCALE_COPY) {
      return code;
    }
  }
  return 'en';
}

interface Foreign404ScreenProps {
  detectedCountry?: string | null;
  onRetry?: () => void;
  checking?: boolean;
}

export function Foreign404Screen({
  detectedCountry,
  onRetry,
  checking = false,
}: Foreign404ScreenProps) {
  const shouldReduceMotion = useReducedMotion();
  const [locale, setLocale] = useState<LocaleCode>(() => detectInitialLocale());
  const copy = LOCALE_COPY[locale];

  return (
    <main
      dir={copy.dir}
      lang={locale}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--alfaaz-bg)] px-6 py-16 text-center text-[var(--alfaaz-text)]"
    >
      {/* Subtle obsidian-crimson atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-[#C81D25]/18 blur-[92px]"
      />

      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel-elevated relative z-10 w-full max-w-xl rounded-3xl px-6 py-10 sm:px-12 sm:py-12"
      >
        {/* Auto-detected language selector */}
        <div
          role="group"
          aria-label="Choose display language"
          dir="ltr"
          className="mb-7 flex flex-wrap items-center justify-center gap-1.5"
        >
          {LOCALE_KEYS.map((code) => {
            const active = code === locale;
            return (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={active}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--alfaaz-accent-strong)] text-white'
                    : 'text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]'
                }`}
              >
                {LOCALE_COPY[code].label}
              </button>
            );
          })}
        </div>

        <div className="mx-auto mb-6 h-24 w-24 overflow-hidden rounded-2xl border border-[var(--alfaaz-accent-border-strong)] bg-[#040404] shadow-lg">
          <AlfaazLogo eager alt="Alfaaz Platform Emblem" className="h-full w-full" />
        </div>

        <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--alfaaz-accent)]">
          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.kicker}</span>
        </p>

        <h1 className="font-display mt-3 text-7xl leading-none tracking-[0.04em] text-[var(--alfaaz-accent)] sm:text-8xl">
          404
        </h1>

        <h2 className="font-display mt-4 text-2xl tracking-[0.02em] text-[var(--alfaaz-text)] sm:text-3xl">
          {copy.heading}
        </h2>

        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--alfaaz-text-body)] sm:text-base">
          {copy.body}
        </p>

        {detectedCountry && (
          <p className="mt-4 font-mono text-xs text-[var(--alfaaz-text-muted)]">
            {copy.regionLabel}: {detectedCountry} &middot; HTTP 404
          </p>
        )}

        {onRetry && (
          <div className="mt-6">
            <button
              type="button"
              onClick={onRetry}
              disabled={checking}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--alfaaz-accent-border-strong)] bg-[var(--alfaaz-surface-tint)] px-5 py-2.5 text-xs font-bold tracking-[0.1em] uppercase text-[var(--alfaaz-text)] transition-colors hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)] hover:text-white disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{checking ? copy.retrying : copy.retry}</span>
            </button>
          </div>
        )}

        <div
          dir="ltr"
          className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[var(--alfaaz-hairline)] pt-6"
        >
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            referrerPolicy="no-referrer"
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-4 py-2.5 text-xs font-bold tracking-[0.12em] uppercase text-white transition-colors hover:bg-white hover:text-black"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            <span>{INSTAGRAM_HANDLE}</span>
          </a>
          <a
            href={CONTACT_EMAIL_HREF}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-4 py-2.5 text-xs font-semibold text-[var(--alfaaz-text)] transition-colors hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
          >
            <Mail className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
            <span>{CONTACT_EMAIL}</span>
          </a>
          <a
            href={CONTACT_PHONE_HREF}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-tint)] px-4 py-2.5 text-xs font-semibold text-[var(--alfaaz-text)] transition-colors hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
          >
            <Phone className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
            <span className="font-mono tabular-nums">{CONTACT_PHONE_DISPLAY}</span>
          </a>
        </div>
      </motion.div>
    </main>
  );
}
