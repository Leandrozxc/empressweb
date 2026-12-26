import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Resets viewport scroll position smoothly/immediately when route pathname changes. */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
}
