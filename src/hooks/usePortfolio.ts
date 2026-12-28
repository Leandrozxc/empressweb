import { useCallback, useEffect, useState } from 'react';
import {
  fetchFeaturedPortfolioEvents,
  fetchPortfolioEventBySlug,
  fetchPublishedPortfolioEvents,
} from '@/services/portfolioService';
import type { PortfolioEvent, PortfolioFilter } from '@/types';

export type PortfolioSource = 'supabase' | 'unconfigured' | 'error' | null;

function isAbortException(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const record = error as { name?: unknown; code?: unknown };
  return (
    record.name === 'AbortError' ||
    record.code === 'ABORT_ERR' ||
    record.code === 20
  );
}

export function usePortfolio(options?: {
  featuredOnly?: boolean;
  limit?: number;
  filter?: PortfolioFilter;
  initialFilter?: PortfolioFilter;
}): {
  events: PortfolioEvent[];
  filter: PortfolioFilter;
  setFilter: (filter: PortfolioFilter) => void;
  isLoading: boolean;
  error: string | null;
  source: PortfolioSource;
  reload: () => void;
} {
  const featuredOnly = options?.featuredOnly ?? false;
  const limit = options?.limit;
  const controlledFilter = options?.filter;
  const initialFilter = options?.initialFilter ?? 'All';

  const [events, setEvents] = useState<PortfolioEvent[]>([]);
  const [internalFilter, setInternalFilter] =
    useState<PortfolioFilter>(initialFilter);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<PortfolioSource>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const filter = controlledFilter ?? internalFilter;

  const setFilter = useCallback((nextFilter: PortfolioFilter) => {
    setInternalFilter(nextFilter);
  }, []);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const response = featuredOnly
          ? await fetchFeaturedPortfolioEvents(limit, controller.signal)
          : await fetchPublishedPortfolioEvents(filter, controller.signal);

        if (!active || controller.signal.aborted) return;

        setEvents(response.events);
        setSource(response.source);
        if (response.source === 'error') {
          setError(
            response.errorMessage ||
              'Unable to load portfolio galleries right now. Please try again.',
          );
        }
      } catch (err) {
        if (!active || controller.signal.aborted || isAbortException(err)) {
          return;
        }
        setEvents([]);
        setSource('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load portfolio galleries right now. Please try again.',
        );
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [featuredOnly, limit, filter, reloadToken]);

  return {
    events,
    filter,
    setFilter,
    isLoading,
    error,
    source,
    reload,
  };
}

export function usePortfolioEvent(slug?: string): {
  event: PortfolioEvent | null;
  isLoading: boolean;
  error: string | null;
  source: PortfolioSource;
  reload: () => void;
} {
  const [event, setEvent] = useState<PortfolioEvent | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<PortfolioSource>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!slug) {
      setEvent(null);
      setError(null);
      setSource(null);
      setIsLoading(false);
      return;
    }

    const targetSlug = slug;
    const controller = new AbortController();
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      setEvent(null);

      try {
        const response = await fetchPortfolioEventBySlug(
          targetSlug,
          controller.signal,
        );

        if (!active || controller.signal.aborted) return;

        setEvent(response.event);
        setSource(response.source);
        if (response.source === 'error') {
          setError(
            response.errorMessage ||
              'Unable to load this event gallery right now. Please try again.',
          );
        }
      } catch (err) {
        if (!active || controller.signal.aborted || isAbortException(err)) {
          return;
        }
        setEvent(null);
        setSource('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this event gallery right now. Please try again.',
        );
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, reloadToken]);

  return {
    event,
    isLoading,
    error,
    source,
    reload,
  };
}
