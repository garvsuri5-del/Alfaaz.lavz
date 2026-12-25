import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Instagram, Mail, X } from 'lucide-react';
import { CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../data/alfaazData';
import { CopyButton } from './CopyButton';

export interface SubmissionConfirmation {
  receiptId: string;
  submissionTypeLabel: string;
  message: string;
  utmSummary?: string;
  recipientEmail?: string;
  emailDelivered?: boolean;
  mailtoUrl?: string;
}

interface ConfirmationModalProps {
  confirmation: SubmissionConfirmation | null;
  onClose: () => void;
}

export function ConfirmationModal({ confirmation, onClose }: ConfirmationModalProps) {
  const recipient = confirmation?.recipientEmail || CONTACT_EMAIL;

  return (
    <AnimatePresence>
      {confirmation && (
        <motion.div
          key="confirmation-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel-elevated w-full max-w-md rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--alfaaz-accent-strong)]/20 text-[var(--alfaaz-accent)]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--alfaaz-accent)]">
                    {confirmation.submissionTypeLabel}
                  </p>
                  <h3
                    id="confirmation-modal-title"
                    className="font-display text-2xl tracking-tight uppercase text-[var(--alfaaz-text)]"
                  >
                    Received
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close confirmation dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text-muted)] hover:text-[var(--alfaaz-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--alfaaz-hairline)] bg-[var(--alfaaz-surface-sub)] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--alfaaz-text-muted)]">
                    Reference Number
                  </p>
                  <p className="mt-0.5 font-mono text-base font-bold tabular-nums text-[var(--alfaaz-accent)]">
                    {confirmation.receiptId}
                  </p>
                </div>
                <CopyButton value={confirmation.receiptId} label="Copy ID" />
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--alfaaz-hairline)] pt-2.5 text-[11px]">
                <span className="text-[var(--alfaaz-text-muted)]">
                  {confirmation.emailDelivered ? 'Emailed to:' : 'Inbox:'}{' '}
                  <strong className="font-mono text-[var(--alfaaz-text)]">{recipient}</strong>
                </span>
                <CopyButton value={recipient} label="Copy" compact />
              </div>

              {confirmation.utmSummary && (
                <p className="mt-2 border-t border-[var(--alfaaz-hairline)] pt-2 text-[11px] text-[var(--alfaaz-text-muted)]">
                  Attribution: <span className="font-mono">{confirmation.utmSummary}</span>
                </p>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--alfaaz-text-body)]">
              {confirmation.message}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--alfaaz-hairline)] pt-4">
              {!confirmation.emailDelivered && confirmation.mailtoUrl && (
                <a
                  href={confirmation.mailtoUrl}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-white transition-colors hover:bg-white hover:text-black"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send via Email App</span>
                </a>
              )}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold tracking-wider uppercase transition-colors ${
                  confirmation.emailDelivered || !confirmation.mailtoUrl
                    ? 'bg-[var(--alfaaz-accent-strong)] text-white hover:bg-white hover:text-black'
                    : 'border border-[var(--alfaaz-hairline)] text-[var(--alfaaz-text)] hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]'
                }`}
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{INSTAGRAM_HANDLE}</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[var(--alfaaz-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--alfaaz-text-secondary)] hover:bg-[var(--alfaaz-surface-tint)] hover:text-[var(--alfaaz-text)]"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

