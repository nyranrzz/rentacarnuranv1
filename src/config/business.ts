/**
 * Business contact & pricing config.
 * Prefer VITE_* env vars; otherwise edit the defaults below before go-live.
 */
const env = (import.meta as ImportMeta & { env: Record<string, string | undefined> }).env;

export const business = {
  name: 'Nuran Rent a Car',
  email: 'info@nuranrentacar.az',
  /** Digits only, with country code */
  whatsappPhone: env.VITE_WHATSAPP_PHONE || '994501234567',
  displayPhone: env.VITE_DISPLAY_PHONE || '+994 50 123 45 67',
  addressAz: 'Bakı şəhəri, Heydər Əliyev prospekti 100, Azərbaycan',
  addressShort: 'Heydər Əliyev pr. 100, Bakı',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  formspreeEndpoint: env.VITE_FORMSPREE_ENDPOINT || '',
  adminPassword: env.VITE_ADMIN_PASSWORD || 'nuran2026',
  minDriverAge: 21,
  currency: 'AZN',
  servicePrices: {
    airportDelivery: 30,
    additionalDriverPerDay: 20,
    childSeatPerDay: 10,
    fullInsurancePerDay: 40,
    gpsPerDay: 5,
  },
  discountTiers: [
    { minDays: 30, percent: 20 },
    { minDays: 7, percent: 10 },
    { minDays: 3, percent: 5 },
  ] as const,
} as const;

export type DiscountTier = (typeof business.discountTiers)[number];
