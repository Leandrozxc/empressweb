export const OFFICIAL_CONTACT = {
  brandName: 'Empress and Co.',
  photoboothBrand: 'Empress Photobooth',
  location: 'Cebu City, Philippines',
  email: 'empressco@gmail.com',
  phoneDisplay: '+63 916 734 7200',
  smsHref: 'sms:+639167347200',
  facebookName: 'Empress & co.',
  facebookHandle: '@empressnco',
  facebookUrl: 'https://www.facebook.com/empressnco',
  messengerUrl: 'https://m.me/empressnco',
  instagramHandle: '@_empressco',
  instagramUrl: 'https://www.instagram.com/_empressco',
  tiktokHandle: '@_empressco',
  tiktokUrl: 'https://www.tiktok.com/@_empressco',
} as const;

export const OFFICIAL_PRICING = {
  basePackage: '₱4,000',
  sessionHours: '5 hours',
  extensionRate: '+₱500 / extended hour',
  studentDiscount: '₱500 off',
  discountedPackage: '₱3,500',
  crewCount: '3–5 personnel',
} as const;

export interface ContactInfo {
  email: string;
  phone: string;
  smsHref: string;
  facebookUrl: string;
  messengerUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export function getContactInfo(): ContactInfo {
  const phone =
    import.meta.env.VITE_CONTACT_PHONE?.trim() || OFFICIAL_CONTACT.phoneDisplay;
  return {
    email: import.meta.env.VITE_CONTACT_EMAIL?.trim() || OFFICIAL_CONTACT.email,
    phone,
    smsHref: `sms:${phone.replace(/[^\d+]/g, '')}`,
    facebookUrl:
      import.meta.env.VITE_FACEBOOK_URL?.trim() || OFFICIAL_CONTACT.facebookUrl,
    messengerUrl:
      import.meta.env.VITE_MESSENGER_URL?.trim() || OFFICIAL_CONTACT.messengerUrl,
    instagramUrl:
      import.meta.env.VITE_INSTAGRAM_URL?.trim() || OFFICIAL_CONTACT.instagramUrl,
    tiktokUrl:
      import.meta.env.VITE_TIKTOK_URL?.trim() || OFFICIAL_CONTACT.tiktokUrl,
  };
}
