export const PORTFOLIO_CATEGORIES = [
  'Birthdays',
  'University Events',
  'Corporate Events',
  'Weddings & Celebrations',
  'Private Events',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

export interface PortfolioPhoto {
  id: string;
  eventId: string;
  url: string;
  altText: string;
  aspectRatio?: 'portrait' | 'landscape' | 'square';
  width?: number;
  height?: number;
  displayOrder: number;
  createdAt: string;
}

export interface PortfolioEvent {
  id: string;
  slug: string;
  title: string;
  category: PortfolioCategory;
  description: string | null;
  eventDate: string | null; // ISO date string (YYYY-MM-DD), optional
  location: string | null;
  coverImageUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  photos: PortfolioPhoto[];
  createdAt: string;
  updatedAt: string;
}

export type PortfolioFilter = 'All' | PortfolioCategory;
