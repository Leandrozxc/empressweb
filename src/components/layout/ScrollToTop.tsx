import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Resets viewport scroll position immediately when route pathname changes, preserving hash fragments. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}
