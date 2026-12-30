import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Resets viewport scroll position and restores focus to #main-content on route changes. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const isInitialMountRef = useRef(true);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const main = document.getElementById('main-content');
    if (main && typeof main.focus === 'function') {
      main.focus({ preventScroll: true });
    }
  }, [pathname, hash]);

  return null;
}
