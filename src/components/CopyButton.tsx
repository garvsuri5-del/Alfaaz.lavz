import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  value: string;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function CopyButton({ value, label = 'Copy', compact = false, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = value;
      el.setAttribute('readonly', '');
      el.className = 'sr-only';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? `Copied ${value}` : `${label} ${value}`}
      title={copied ? 'Copied!' : `${label}: ${value}`}
      className={`no-print inline-flex items-center gap-1 rounded-lg border border-[var(--alfaaz-accent-border)] bg-[var(--alfaaz-surface-tint)] px-2 py-1 text-[11px] font-semibold text-[var(--alfaaz-accent)] transition-all duration-150 hover:border-[var(--alfaaz-accent)] hover:bg-[var(--alfaaz-accent-strong)]/15 focus-visible:outline-2 focus-visible:outline-[var(--alfaaz-accent)] ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          {!compact && <span>Copied</span>}
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" aria-hidden="true" />
          {!compact && <span>{label}</span>}
        </>
      )}
    </button>
  );
}
