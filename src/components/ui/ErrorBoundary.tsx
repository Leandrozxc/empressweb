import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Container } from './Container';

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level error boundary protecting lazy-loaded routes and rendering
 * exceptions from crashing the entire app to a blank screen.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, info.componentStack);
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleResetHome = () => {
    this.setState({ hasError: false });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <section
          role="alert"
          aria-live="assertive"
          className="section-py-lg flex min-h-[65svh] items-center bg-ivory text-ink"
        >
          <Container size="narrow" className="text-center">
            <p className="font-sans text-eyebrow font-medium uppercase text-gold-ink">
              Something went wrong
            </p>
            <h1 className="mt-4 font-serif text-h1 font-normal text-ink">
              We hit an unexpected interruption.
            </h1>
            <p className="mx-auto mt-4 max-w-[50ch] font-sans text-sm leading-relaxed text-ink-secondary">
              This page could not be loaded right now. Please refresh to try again, or
              return to the homepage.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                onClick={this.handleReload}
                className="empress-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xs border border-navy bg-navy px-6 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ivory hover:border-navy-elevated hover:bg-navy-elevated"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleResetHome}
                className="empress-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xs border border-border-light-strong px-6 font-sans text-xs font-medium uppercase tracking-[0.14em] text-ink hover:border-navy hover:bg-navy hover:text-ivory"
              >
                Back to Home
              </button>
            </div>
          </Container>
        </section>
      );
    }

    return this.props.children;
  }
}
