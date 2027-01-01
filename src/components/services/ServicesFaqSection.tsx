import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { cn } from '@/components/ui/cn';

export const FAQ_CATEGORIES = [
  'All',
  'Booking & Rates',
  'Logistics & Venue',
  'Layouts & Delivery',
] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface ServiceFaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

export const SERVICE_FAQ_ITEMS: readonly ServiceFaqItem[] = [
  {
    id: 'faq-pricing',
    category: 'Booking & Rates',
    question: 'How much is the package, and do you offer discounts or extensions?',
    answer:
      'Our standard package is ₱4,000 for a 5-hour photobooth session with unlimited physical prints, instant digital soft copies, exclusive timelapse video, full equipment & technical on-site support, and a custom layout of your choice. Extended hours are +₱500 per hour. We also offer a ₱500 student discount (₱3,500), and we can do ₱3,500 if our on-site crew is included in event meals (when meals are served). Student discount and crew-meal rates do not stack (₱3,500 base floor for 5 hours). Our on-site personnel consists of 3–5 staff members depending on availability.',
  },
  {
    id: 'faq-reservation',
    category: 'Booking & Rates',
    question: 'Does submitting an inquiry automatically reserve my event date?',
    answer:
      'No. Submitting an inquiry starts an availability check and custom quotation. Your date is only confirmed after our Cebu team reviews availability and finalizes booking details with you directly.',
  },
  {
    id: 'faq-payment',
    category: 'Booking & Rates',
    question: 'How do we lock our event date, and which payment methods do you accept?',
    answer:
      'No payment is collected on our website. Once we verify availability and send your quotation, a downpayment locks your slot on our calendar. We accept GCash, bank transfer, or cash—exact payment terms and scheduling are confirmed directly on your quotation.',
  },
  {
    id: 'faq-service-area',
    category: 'Logistics & Venue',
    question: 'Do you cover venues outside Metro Cebu, and are there transport fees?',
    answer:
      'Yes. Our standard ₱4,000 package covers Metro Cebu venues. For out-of-town Cebu venues outside Metro Cebu, a distance-based transport fee is added and quoted personally when you submit your inquiry.',
  },
  {
    id: 'faq-venue',
    category: 'Logistics & Venue',
    question: 'What does our venue need to prepare?',
    answer:
      'Please reserve an approximately 2.5m × 2.5m level area near your guest flow with one dedicated 220V outlet. Outdoor setups require a covered tent or shaded shelter to protect lighting and printing equipment. For venue gate passes or meal planning, note that our crew consists of 3–5 personnel depending on availability.',
  },
  {
    id: 'faq-ingress-meals',
    category: 'Logistics & Venue',
    question: 'How early does your crew arrive for setup, and how do crew meals and gate passes work?',
    answer:
      'Our team arrives approximately 1–1.5 hours before your event start time for ingress, backdrop setup, and lighting checks. For venue gate passes, we confirm our final crew headcount (3–5 personnel depending on availability) ahead of event day. If you choose the ₱3,500 crew-meal option, both packed and plated event meals are accepted.',
  },
  {
    id: 'faq-formats',
    category: 'Layouts & Delivery',
    question: 'Which print formats are available?',
    answer:
      'Our default format is a 2×8 twin sheet cleanly cut into two 1×4 keepsake strips. We also offer 4×6 landscape keepsake cards at the same base rate, plus borderless strips and custom-requested formats quoted personally upon inquiry.',
  },
  {
    id: 'faq-design',
    category: 'Layouts & Delivery',
    question: 'How does custom strip design and revision work?',
    answer:
      'Once your inquiry moves forward, send us your required design elements, names, colors, or logos. Our team creates your layout, shares the draft ahead of event day, and includes complimentary revisions.',
  },
  {
    id: 'faq-layout-deadline',
    category: 'Layouts & Delivery',
    question: 'When should we send our event logos, names, or layout references?',
    answer:
      'Please send your required design elements, names, event logos, color palette, or layout references at least 3–5 days before your event day. This gives our team time to craft your draft, send it for review, and finish complimentary revisions ahead of your celebration.',
  },
  {
    id: 'faq-digital-props',
    category: 'Layouts & Delivery',
    question: 'Are digital soft copies, timelapse videos, and props included—and what if venue signal is weak?',
    answer:
      'Yes—QR access for instant digital soft copies and the exclusive timelapse video is included in every booking at no extra fee. If your venue has weak mobile signal for instant QR downloads, we deliver your event’s digital soft copies via a post-event digital link. A limited selection of curated props is also available upon request when you book.',
  },
] as const;

export function ServicesFaqSection() {
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(SERVICE_FAQ_ITEMS[0].id);

  const categoryCounts = useMemo(() => {
    const counts: Record<FaqCategory, number> = {
      All: SERVICE_FAQ_ITEMS.length,
      'Booking & Rates': 0,
      'Logistics & Venue': 0,
      'Layouts & Delivery': 0,
    };
    for (const item of SERVICE_FAQ_ITEMS) {
      counts[item.category] += 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return SERVICE_FAQ_ITEMS;
    return SERVICE_FAQ_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleSelectCategory = (category: FaqCategory) => {
    setActiveCategory(category);
    const nextList =
      category === 'All'
        ? SERVICE_FAQ_ITEMS
        : SERVICE_FAQ_ITEMS.filter((item) => item.category === category);
    if (!nextList.some((item) => item.id === openFaqId)) {
      setOpenFaqId(nextList[0]?.id ?? null);
    }
  };

  return (
    <section
      id="faq"
      className="section-py-md scroll-mt-[var(--navbar-height)] border-b border-border-light bg-ivory-alt text-ink"
    >
      <Container size="default">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-4">
            <SectionHeading
              eyebrow="Common Questions"
              title="Before you inquire."
              description="Straightforward answers on booking terms, Metro Cebu vs. out-of-town logistics, ingress, layouts, and digital delivery."
              theme="light"
            />

            <div
              role="group"
              aria-label="Filter FAQ by topic"
              className="mt-7 flex flex-wrap gap-2"
            >
              {FAQ_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectCategory(category)}
                    className={cn(
                      'empress-press editorial-nums inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xs border px-3 py-2 font-sans text-xs font-medium transition-colors duration-200',
                      isActive
                        ? 'border-navy bg-navy text-ivory'
                        : 'border-border-light-strong bg-ivory text-ink-secondary hover:border-navy hover:text-navy',
                    )}
                  >
                    <span>{category}</span>
                    <span
                      className={cn(
                        'text-[11px]',
                        isActive ? 'text-gold' : 'text-ink-muted',
                      )}
                    >
                      ({categoryCounts[category]})
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="lg:col-span-8">
            <div className="border-t border-border-light-strong">
              {filteredItems.map((item) => {
                const isOpen = openFaqId === item.id;
                const panelId = `${item.id}-panel`;
                return (
                  <div key={item.id} className="border-b border-border-light">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                        className="empress-press flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                      >
                        <span className="min-w-0">
                          {activeCategory === 'All' ? (
                            <span className="mb-1 block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-gold-ink">
                              {item.category}
                            </span>
                          ) : null}
                          <span className="block font-serif text-xl font-normal text-ink sm:text-2xl">
                            {item.question}
                          </span>
                        </span>
                        <ChevronDown
                          className={cn(
                            'h-5 w-5 shrink-0 text-gold-ink transition-transform duration-200',
                            isOpen && 'rotate-180',
                          )}
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    {isOpen ? (
                      <div
                        id={panelId}
                        role="region"
                        className="pb-5 pr-8 font-sans text-sm leading-relaxed text-ink-secondary"
                      >
                        {item.answer}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
