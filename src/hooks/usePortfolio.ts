import { useCallback, useEffect, useState } from 'react';
import {
  fetchFeaturedPortfolioEvents,
  fetchPublishedPortfolioEvents,
} from '@/services/portfolioService';
import type { PortfolioEvent, PortfolioFilter } from '@/types';

export function usePortfolio(options?: { featuredOnly?: boolean; limit?: number }): {
  events: PortfolioEvent[];
  filter: PortfolioFilter;
  setFilter: (filter: PortfolioFilter) => void;
  isLoading: boolean;
  error: string | null;
  source: 'supabase' | 'unconfigured' | 'error' | null;
  reload: () => void;
} {
  const featuredOnly = options?.featuredOnly ?? false;
  const limit = options?.limit;

  const [events, setEvents] = useState<PortfolioEvent[]>([]);
  const [filter, setFilter] = useState<PortfolioFilter>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'supabase' | 'unconfigured' | 'error' | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const response = featuredOnly
          ? await fetchFeaturedPortfolioEvents(limit)
          : await fetchPublishedPortfolioEvents(filter);

        if (!active) return;

        setEvents(response.events);
        setSource(response.source);
        if (response.source === 'error') {
          setError(
            response.errorMessage ||
              'Unable to load portfolio galleries right now. Please try again.',
          );
        }
      } catch (err) {
        if (!active) return;
        setEvents([]);
        setSource('error');
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load portfolio galleries right now. Please try again.',
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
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
