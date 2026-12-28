/**
 * Reserved interfaces for future phases (Admin Dashboard & Client Portal).
 * Architected for compatibility; UI and workflows are NOT implemented in v1.
 */

export type AdminRole = 'owner' | 'manager' | 'staff';

export interface AdminProfile {
  id: string; // Matches auth.users.id
  email: string;
  fullName: string;
  role: AdminRole;
  createdAt: string;
  updatedAt: string;
}

export interface ClientGallery {
  id: string;
  portfolioEventId: string | null;
  slug: string;
  title: string;
  eventDate: string | null;
  passwordHash: string | null; // Server-side only; never exposed to browser
  isProtected: boolean;
  expiresAt: string | null;
  downloadEnabled: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationFrame {
  id: string;
  organizationName: string;
  frameTitle: string;
  printFormat: '1x4' | '2x8' | '4x6' | 'custom';
  assetPath: string;
  isActive: boolean;
  createdAt: string;
}
