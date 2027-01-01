import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  FAQ_CATEGORIES,
  SERVICE_FAQ_ITEMS,
  ServicesFaqSection,
} from '@/components/services/ServicesFaqSection';
import { ServicesPage } from '@/pages/ServicesPage';
import { BookPage } from '@/pages/BookPage';

vi.mock('@/services/availabilityService', () => ({
  fetchCalendarAvailability: vi.fn().mockResolvedValue({
    configured: false,
    timezone: 'Asia/Manila',
    sessionHours: 5,
    bufferMinutes: 90,
    maxEventsPerDay: 2,
    from: '2027-01-01',
    to: '2027-01-31',
    days: {},
    fetchedAt: '2027-01-01T00:00:00Z',
  }),
  clearAvailabilityCache: vi.fn(),
}));

describe('ServicesFaqSection', () => {
  it('renders all 10 confirmed FAQ items across 3 categories and supports topic filtering', () => {
    render(
      <MemoryRouter>
        <ServicesFaqSection />
      </MemoryRouter>,
    );

    const filterGroup = screen.getByRole('group', { name: /filter faq by topic/i });
    expect(FAQ_CATEGORIES).toEqual([
      'All',
      'Booking & Rates',
      'Logistics & Venue',
      'Layouts & Delivery',
    ]);
    expect(SERVICE_FAQ_ITEMS).toHaveLength(10);

    const allBtn = within(filterGroup).getByRole('button', { name: /^All \(10\)$/i });
    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    // First item open by default
    const pricingBtn = screen.getByRole('button', {
      name: /how much is the package, and do you offer discounts or extensions\?/i,
    });
    expect(pricingBtn).toHaveAttribute('aria-expanded', 'true');

    // Filter to Booking & Rates (3 items)
    const bookingBtn = within(filterGroup).getByRole('button', { name: /Booking & Rates \(3\)/i });
    fireEvent.click(bookingBtn);
    expect(bookingBtn).toHaveAttribute('aria-pressed', 'true');
    expect(allBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);

    const paymentBtn = screen.getByRole('button', {
      name: /how do we lock our event date, and which payment methods do you accept\?/i,
    });
    fireEvent.click(paymentBtn);
    expect(paymentBtn).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region')).toHaveTextContent(/GCash, bank transfer, or cash/i);

    // Filter to Logistics & Venue (3 items) — auto-opens first item in category
    const logisticsBtn = within(filterGroup).getByRole('button', { name: /Logistics & Venue \(3\)/i });
    fireEvent.click(logisticsBtn);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    expect(
      screen.getByRole('button', {
        name: /do you cover venues outside metro cebu, and are there transport fees\?/i,
      }),
    ).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region')).toHaveTextContent(/distance-based transport fee/i);

    // Expand ingress & crew meals FAQ
    const ingressBtn = screen.getByRole('button', {
      name: /how early does your crew arrive for setup/i,
    });
    fireEvent.click(ingressBtn);
    const ingressPanel = screen.getByRole('region');
    expect(ingressPanel).toHaveTextContent(/1–1\.5 hours/i);
    expect(ingressPanel).toHaveTextContent(/packed and plated event meals are accepted/i);
    expect(ingressPanel).toHaveTextContent(/3–5 personnel/i);

    // Filter to Layouts & Delivery (4 items) — auto-opens first item (Which print formats...)
    const layoutsBtn = within(filterGroup).getByRole('button', { name: /Layouts & Delivery \(4\)/i });
    fireEvent.click(layoutsBtn);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
    expect(
      screen.getByRole('button', { name: /which print formats are available\?/i }),
    ).toHaveAttribute('aria-expanded', 'true');

    // Expand layout deadline FAQ
    fireEvent.click(
      screen.getByRole('button', { name: /when should we send our event logos/i }),
    );
    expect(screen.getByRole('region')).toHaveTextContent(/3–5 days before your event day/i);

    // Expand weak signal QR backup FAQ
    fireEvent.click(
      screen.getByRole('button', { name: /what if venue signal is weak\?/i }),
    );
    expect(screen.getByRole('region')).toHaveTextContent(/post-event digital link/i);

    // Switch back to All (10 items)
    fireEvent.click(allBtn);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(10);
  });

  it('contains zero fabricated policies, OR claims, fixed deposit %, 2×6, or EMPress typos', () => {
    const combinedText = SERVICE_FAQ_ITEMS.map((item) => `${item.question} ${item.answer}`).join(' ');
    expect(combinedText).not.toMatch(/official receipt|\b50%\b|2×6|2x6|testimonial/i);
    expect(combinedText).not.toMatch(/\bOR\b/);
    expect(combinedText).not.toMatch(/EMPress/);
  });
});

describe('ServicesPage & BookPage FAQ Integration', () => {
  it('ServicesPage renders updated Setup Lead Time, crew-meal callout, and #faq section', () => {
    render(
      <MemoryRouter>
        <ServicesPage />
      </MemoryRouter>,
    );

    expect(document.getElementById('faq')).toBeInTheDocument();
    expect(
      screen.getByText(/about 1–1\.5 hours before start time/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/packed or plated meals accepted/i),
    ).toBeInTheDocument();
  });

  it('BookPage sidebar links directly to /services#faq', () => {
    render(
      <MemoryRouter initialEntries={['/book']}>
        <BookPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /read the full faq/i })).toHaveAttribute(
      'href',
      '/services#faq',
    );
  });
});
