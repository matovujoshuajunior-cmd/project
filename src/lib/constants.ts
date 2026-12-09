export const CATEGORIES = [
  { slug: 'movers',           label: 'Movers & Transport',   emoji: '🚚' },
  { slug: 'plumbers',         label: 'Plumbers',             emoji: '🔧' },
  { slug: 'electricians',     label: 'Electricians',         emoji: '💡' },
  { slug: 'gas-delivery',     label: 'Gas Delivery',         emoji: '🔥' },
  { slug: 'cleaners',         label: 'Cleaners',             emoji: '🧹' },
  { slug: 'painters',         label: 'Painters',             emoji: '🎨' },
  { slug: 'carpenters',       label: 'Carpenters',           emoji: '🪚' },
  { slug: 'security',         label: 'Security Services',    emoji: '🛡️' },
  { slug: 'construction',     label: 'Construction & Renovation', emoji: '🏗️' },
  { slug: 'welding',          label: 'Welding & Metalwork',  emoji: '⚙️' },
  { slug: 'pest-control',     label: 'Pest Control',         emoji: '🐜' },
  { slug: 'landscaping',      label: 'Landscaping & Gardening', emoji: '🌿' },
  { slug: 'appliance-repair', label: 'Appliance Repair',     emoji: '🔌' },
] as const;

export const ZONES = [
  { slug: 'mulago',    label: 'Mulago' },
  { slug: 'wandegeya', label: 'Wandegeya' },
  { slug: 'kikoni',    label: 'Kikoni' },
  { slug: 'katanga',   label: 'Katanga' },
  { slug: 'kamwokya',  label: 'Kamwokya' },
  { slug: 'naalya',    label: 'Naalya' },
  { slug: 'bukoto',    label: 'Bukoto' },
  { slug: 'kisaasi',   label: 'Kisaasi' },
] as const;

export type CategorySlug = typeof CATEGORIES[number]['slug'];
export type ZoneSlug     = typeof ZONES[number]['slug'];

export const categoryBySlug = (s: string) => CATEGORIES.find(c => c.slug === s);
export const zoneBySlug     = (s: string) => ZONES.find(z => z.slug === s);

export const isWebUrl = (s: string | null | undefined): boolean => {
  if (!s) return false;
  try {
    const u = new URL(s.startsWith('http') ? s : `https://${s}`);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch { return false; }
};

export const normalizeUrl = (s: string): string => {
  const t = s.trim();
  return t.startsWith('http://') || t.startsWith('https://') ? t : `https://${t}`;
};

export const paths = {
  home:      () => '/',
  services:  () => '/services',
  category:  (slug: string) => `/services/${slug}`,
  business:  (slug: string) => `/business/${slug}`,
  listBiz:   () => '/list-business',
  support:   () => '/support',
  login:     () => '/login',
  signup:    () => '/signup',
  dashboard: () => '/dashboard',
  editBiz:   (slug: string) => `/dashboard/${slug}`,
  forgotPassword: () => '/forgot-password',
  resetPassword:  () => '/reset-password',
  admin:          () => '/admin',
};

export const SITE = {
  name: 'BSRC Directory',
  url:  'https://bsrcmarketingagency.qzz.io',
  description:
    'Verified movers, plumbers, electricians, cleaners, construction and more across Kampala. Hire safely after your house move.',
  whatsappPrefix: 'Hi %NAME%, I found you on BSRC Directory and would like to hire your services.',
};
