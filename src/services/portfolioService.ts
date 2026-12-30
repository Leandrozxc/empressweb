import * as supabaseModule from '@/lib/supabase';
import type {
  PortfolioCategory,
  PortfolioEvent,
  PortfolioFilter,
  PortfolioPhoto,
} from '@/types';

async function resolveSupabaseClient() {
  if (!supabaseModule.isSupabaseConfigured) return null;
  if (supabaseModule.supabase) return supabaseModule.supabase;
  const getter = (
    supabaseModule as {
      getSupabaseClient?: () => Promise<typeof supabaseModule.supabase>;
    }
  ).getSupabaseClient;
  if (typeof getter === 'function') {
    return getter();
  }
  return null;
}

export interface PortfolioQueryResult {
  events: PortfolioEvent[];
  source: 'supabase' | 'unconfigured' | 'error';
  errorMessage?: string;
}

export interface PortfolioEventQueryResult {
  event: PortfolioEvent | null;
  source: 'supabase' | 'unconfigured' | 'error';
  errorMessage?: string;
}

interface DbPortfolioPhotoRow {
  id: string;
  event_id: string;
  url: string;
  alt_text: string;
  aspect_ratio: 'portrait' | 'landscape' | 'square' | null;
  width: number | null;
  height: number | null;
  display_order: number;
  created_at: string;
}

interface DbPortfolioEventRow {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  description: string | null;
  event_date: string | null;
  location: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  portfolio_photos?: DbPortfolioPhotoRow[] | null;
}

function mapPhotoRow(row: DbPortfolioPhotoRow): PortfolioPhoto {
  return {
    id: row.id,
    eventId: row.event_id,
    url: row.url,
    altText: row.alt_text,
    aspectRatio: row.aspect_ratio ?? undefined,
    width: row.width ?? undefined,
    height: row.height ?? undefined,
    displayOrder: row.display_order,
    createdAt: row.created_at,
  };
}

function mapEventRow(row: DbPortfolioEventRow): PortfolioEvent {
  const photos = Array.isArray(row.portfolio_photos)
    ? [...row.portfolio_photos]
        .sort((a, b) => {
          if (a.display_order !== b.display_order) {
            return a.display_order - b.display_order;
          }
          return a.created_at.localeCompare(b.created_at);
        })
        .map(mapPhotoRow)
    : [];

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    eventDate: row.event_date,
    location: row.location,
    coverImageUrl: row.cover_image_url,
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    displayOrder: row.display_order,
    photos,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const PORTFOLIO_SELECT = `
  id,
  slug,
  title,
  category,
  description,
  event_date,
  location,
  cover_image_url,
  is_featured,
  is_published,
  display_order,
  created_at,
  updated_at,
  portfolio_photos (
    id,
    event_id,
    url,
    alt_text,
    aspect_ratio,
    width,
    height,
    display_order,
    created_at
  )
`;

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (!error || typeof error !== 'object') return false;
  const record = error as { name?: unknown; code?: unknown; message?: unknown };
  if (
    record.name === 'AbortError' ||
    record.code === 'ABORT_ERR' ||
    record.code === 20
  ) {
    return true;
  }
  if (typeof record.message === 'string' && record.message.includes('AbortError')) {
    return true;
  }
  return false;
}

function applyAbortSignal<T>(query: T, signal?: AbortSignal): T {
  if (signal && query && typeof query === 'object' && 'abortSignal' in query) {
    const abortable = query as unknown as {
      abortSignal?: (s: AbortSignal) => T;
    };
    if (typeof abortable.abortSignal === 'function') {
      return abortable.abortSignal(signal);
    }
  }
  return query;
}

export async function fetchPublishedPortfolioEvents(
  filter?: PortfolioFilter,
  signal?: AbortSignal,
): Promise<PortfolioQueryResult> {
  const client = await resolveSupabaseClient();
  if (!supabaseModule.isSupabaseConfigured || !client) {
    return { events: [], source: 'unconfigured' };
  }
  if (signal?.aborted) {
    return { events: [], source: 'supabase' };
  }

  try {
    let query = client
      .from('portfolio_events')
      .select(PORTFOLIO_SELECT)
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (filter && filter !== 'All') {
      query = query.eq('category', filter);
    }

    query = applyAbortSignal(query, signal);
    const { data, error } = await query;

    if (error) {
      if (isAbortError(error, signal)) {
        return { events: [], source: 'supabase' };
      }
      return {
        events: [],
        source: 'error',
        errorMessage: 'Unable to load portfolio events right now. Please try again shortly.',
      };
    }

    const rows = (data ?? []) as unknown as DbPortfolioEventRow[];
    return {
      events: rows.map(mapEventRow),
      source: 'supabase',
    };
  } catch (err) {
    if (isAbortError(err, signal)) {
      return { events: [], source: 'supabase' };
    }
    return {
      events: [],
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    };
  }
}

export async function fetchFeaturedPortfolioEvents(
  limit = 6,
  signal?: AbortSignal,
): Promise<PortfolioQueryResult> {
  const client = await resolveSupabaseClient();
  if (!supabaseModule.isSupabaseConfigured || !client) {
    return { events: [], source: 'unconfigured' };
  }
  if (signal?.aborted) {
    return { events: [], source: 'supabase' };
  }

  const safeLimit =
    typeof limit === 'number' && Number.isFinite(limit) && limit > 0
      ? Math.max(1, Math.floor(limit))
      : 6;

  try {
    let query = client
      .from('portfolio_events')
      .select(PORTFOLIO_SELECT)
      .eq('is_published', true)
      .eq('is_featured', true)
      .order('display_order', { ascending: true })
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(safeLimit);

    query = applyAbortSignal(query, signal);
    const { data, error } = await query;

    if (error) {
      if (isAbortError(error, signal)) {
        return { events: [], source: 'supabase' };
      }
      return {
        events: [],
        source: 'error',
        errorMessage: 'Unable to load featured highlights right now. Please try again shortly.',
      };
    }

    const rows = (data ?? []) as unknown as DbPortfolioEventRow[];
    return {
      events: rows.map(mapEventRow),
      source: 'supabase',
    };
  } catch (err) {
    if (isAbortError(err, signal)) {
      return { events: [], source: 'supabase' };
    }
    return {
      events: [],
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    };
  }
}

export async function fetchPortfolioEventBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<PortfolioEventQueryResult> {
  const client = await resolveSupabaseClient();
  if (!supabaseModule.isSupabaseConfigured || !client) {
    return { event: null, source: 'unconfigured' };
  }

  const trimmedSlug = slug.trim();
  if (!trimmedSlug || signal?.aborted) {
    return { event: null, source: 'supabase' };
  }

  try {
    let query = client
      .from('portfolio_events')
      .select(PORTFOLIO_SELECT)
      .eq('is_published', true)
      .eq('slug', trimmedSlug)
      .maybeSingle();

    query = applyAbortSignal(query, signal);
    const { data, error } = await query;

    if (error) {
      if (isAbortError(error, signal)) {
        return { event: null, source: 'supabase' };
      }
      return {
        event: null,
        source: 'error',
        errorMessage:
          'Unable to load this event gallery right now. Please try again shortly.',
      };
    }

    if (!data) {
      return { event: null, source: 'supabase' };
    }

    return {
      event: mapEventRow(data as unknown as DbPortfolioEventRow),
      source: 'supabase',
    };
  } catch (err) {
    if (isAbortError(err, signal)) {
      return { event: null, source: 'supabase' };
    }
    return {
      event: null,
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    };
  }
}
