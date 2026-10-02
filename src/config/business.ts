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
  /**
   * Local admin panel.
   *
   * SECURITY: the password below is shipped to the browser and the comparison
   * happens client-side, so this is a convenience gate for the shop owner on
   * their own machine — NOT authentication. It is therefore OFF unless the
   * deployment explicitly opts in, and it must be replaced by a server-side
   * login before the panel manages anything real.
   */
  admin: {
    enabled: env.VITE_ADMIN_ENABLED === 'true' && Boolean(env.VITE_ADMIN_PASSWORD),
    password: env.VITE_ADMIN_PASSWORD || '',
  },
  minDriverAge: 21,
  currency: 'AZN',
  servicePrices: {
    airportDelivery: 30,
    /** Flat fee for handing the car over at an address inside Baku. */
    addressDelivery: 20,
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
  /**
   * Home-page trust numbers.
   *
   * These are PLACEHOLDERS — replace them with the company's real figures
   * before going live. Everything on the site reads from here, so this is the
   * only place that needs editing.
   */
  stats: [
    { value: 120, suffix: '+', label: 'Avtomobil' },
    { value: 4800, suffix: '+', label: 'Məmnun müştəri' },
    { value: 7, suffix: '+', label: 'İl təcrübə' },
    { value: null, display: '7/24', label: 'Müştəri dəstəyi' },
  ] as const,
} as const;

export type DiscountTier = (typeof business.discountTiers)[number];
