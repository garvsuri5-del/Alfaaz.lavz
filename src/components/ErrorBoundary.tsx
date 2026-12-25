import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Mail } from 'lucide-react';
import { CONTACT_EMAIL, CONTACT_EMAIL_HREF, LOGO_ASSET_PATH } from '../data/alfaazData';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('UI ErrorBoundary caught:', error, info);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--alfaaz-bg)] px-6 py-16 text-center text-[var(--alfaaz-text)]">
          <div className="glass-panel-elevated w-full max-w-md rounded-3xl px-8 py-10">
            <div className="mx-auto mb-5 h-20 w-20 overflow-hidden rounded-2xl border border-[var(--alfaaz-accent-border-strong)] bg-[#232326]">
              <img
                src={LOGO_ASSET_PATH}
                alt="Alfaaz Platform Emblem"
                className="h-full w-full object-cover"
              />
            </div>
            <h1 className="font-display text-2xl uppercase tracking-[0.02em] text-[var(--alfaaz-text)]">
              Something Interrupted Loading
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[var(--alfaaz-text-body)]">
              We hit a brief snag rendering the page. Refresh to jump right back into Alfaaz
              Platform.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--alfaaz-accent-strong)] px-5 py-2.5 text-xs font-bold tracking-[0.12em] uppercase text-white transition-colors hover:bg-white hover:text-black"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reload Page</span>
              </button>
              <a
                href={CONTACT_EMAIL_HREF}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--alfaaz-hairline)] px-4 py-2.5 text-xs font-semibold text-[var(--alfaaz-text)] hover:border-[var(--alfaaz-accent)] hover:text-[var(--alfaaz-accent)]"
              >
                <Mail className="h-4 w-4 text-[var(--alfaaz-accent)]" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
