import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  PortfolioCategory,
  PortfolioEvent,
  PortfolioFilter,
  PortfolioPhoto,
} from '@/types';

export interface PortfolioQueryResult {
  events: PortfolioEvent[];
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

export async function fetchPublishedPortfolioEvents(
  filter?: PortfolioFilter
): Promise<PortfolioQueryResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { events: [], source: 'unconfigured' };
  }

  try {
    let query = supabase
      .from('portfolio_events')
      .select(PORTFOLIO_SELECT)
      .eq('is_published', true)
      .order('display_order', { ascending: true })
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (filter && filter !== 'All') {
      query = query.eq('category', filter);
    }

    const { data, error } = await query;

    if (error) {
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
  } catch {
    return {
      events: [],
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    };
  }
}

export async function fetchFeaturedPortfolioEvents(
  limit?: number
): Promise<PortfolioQueryResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { events: [], source: 'unconfigured' };
  }

  try {
    let query = supabase
      .from('portfolio_events')
      .select(PORTFOLIO_SELECT)
      .eq('is_published', true)
      .eq('is_featured', true)
      .order('display_order', { ascending: true })
      .order('event_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (typeof limit === 'number' && Number.isFinite(limit) && limit > 0) {
      query = query.limit(Math.floor(limit));
    }

    const { data, error } = await query;

    if (error) {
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
  } catch {
    return {
      events: [],
      source: 'error',
      errorMessage: 'Unable to connect to the portfolio archive right now.',
    };
  }
}
