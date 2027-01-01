export const PRELOAD_RELOAD_STORAGE_KEY = 'empress:preload-reload-ts';

export interface PreloadRecoveryOptions {
  cooldownMs?: number;
  now?: () => number;
}

/**
 * Recovers gracefully from stale hashed Vite chunk failures after a new deploy
 * by triggering a single reload per cooldown window. If sessionStorage is
 * unavailable (e.g. restricted private WebViews), an in-memory guard ensures
 * we still reload at most once instead of looping indefinitely.
 */
export function installPreloadErrorRecovery(
  targetWindow: Window = window,
  options: PreloadRecoveryOptions = {},
): () => void {
  const cooldownMs = options.cooldownMs ?? 30_000;
  const nowFn = options.now ?? Date.now;
  let fallbackReloaded = false;

  const handlePreloadError = (event: Event) => {
    const now = nowFn();
    let shouldReload = false;

    try {
      const storage = targetWindow.sessionStorage;
      const raw = storage.getItem(PRELOAD_RELOAD_STORAGE_KEY);
      const lastTs = raw ? Number(raw) : Number.NaN;
      if (!Number.isFinite(lastTs) || now - lastTs >= cooldownMs) {
        storage.setItem(PRELOAD_RELOAD_STORAGE_KEY, String(now));
        shouldReload = true;
      }
    } catch {
      if (!fallbackReloaded) {
        fallbackReloaded = true;
        shouldReload = true;
      }
    }

    if (!shouldReload) {
      return;
    }

    event.preventDefault();
    targetWindow.location.reload();
  };

  targetWindow.addEventListener('vite:preloadError', handlePreloadError);
  return () => {
    targetWindow.removeEventListener('vite:preloadError', handlePreloadError);
  };
}
