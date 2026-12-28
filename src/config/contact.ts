export const OFFICIAL_CONTACT = {
  brandName: 'EMPress and Co.',
  photoboothBrand: 'EMPress Photobooth',
  location: 'Cebu, Philippines',
  phoneDisplay: '+63 916 734 7200',
  facebookName: 'Empress & co.',
  facebookHandle: '@empressnco',
  facebookUrl: 'https://www.facebook.com/empressnco',
  instagramHandle: '@_empressco',
  instagramUrl: 'https://www.instagram.com/_empressco',
  tiktokHandle: '@_empressco',
  tiktokUrl: 'https://www.tiktok.com/@_empressco',
} as const;

export interface ContactInfo {
  email: string;
  phone: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
}

export function getContactInfo(): ContactInfo {
  return {
    email: import.meta.env.VITE_CONTACT_EMAIL?.trim() || '',
    phone:
      import.meta.env.VITE_CONTACT_PHONE?.trim() || OFFICIAL_CONTACT.phoneDisplay,
    facebookUrl:
      import.meta.env.VITE_FACEBOOK_URL?.trim() || OFFICIAL_CONTACT.facebookUrl,
    instagramUrl:
      import.meta.env.VITE_INSTAGRAM_URL?.trim() || OFFICIAL_CONTACT.instagramUrl,
    tiktokUrl:
      import.meta.env.VITE_TIKTOK_URL?.trim() || OFFICIAL_CONTACT.tiktokUrl,
  };
}
