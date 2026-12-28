import { Footer } from './Footer';
import { Navbar } from './Navbar';

export interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="flex min-h-[100svh] flex-col bg-ivory text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xs focus:border focus:border-gold focus:bg-navy focus:px-4 focus:py-2 focus:font-sans focus:text-xs focus:font-medium focus:uppercase focus:tracking-[0.14em] focus:text-gold"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
