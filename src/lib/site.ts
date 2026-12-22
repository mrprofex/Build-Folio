export const SITE_CONFIG = {
  name: 'Buildfolio',
  tagline: 'Your Projects. One Place. One Click.',
  heroHeading: "Things I've Built. All in One Place.",
  heroDescription:
    'Explore my collection of websites, digital products and creative projects. Every idea has a story, and every project has a place here.',
  heroCta: 'Explore My Projects',
  aboutHeading: 'Behind The Builds',
  aboutDescription:
    "I'm a developer who enjoys turning ideas into useful digital experiences. Buildfolio is a collection of the projects I've created.",
  // Configure social links when ready; leave empty strings to hide links.
  socials: [
    { label: 'GitHub', href: process.env.NEXT_PUBLIC_GITHUB_URL ?? '' },
    { label: 'X / Twitter', href: process.env.NEXT_PUBLIC_TWITTER_URL ?? '' },
    { label: 'LinkedIn', href: process.env.NEXT_PUBLIC_LINKEDIN_URL ?? '' },
  ],
};

export const PROJECT_CATEGORIES = [
  'Web App',
  'Website',
  'SaaS',
  'E-Commerce',
  'Developer Tool',
  'Design System',
  'Mobile App',
  'Experiment',
] as const;

export function getBaseUrl(): string {
  for (const raw of [process.env.NEXT_PUBLIC_APP_URL, process.env.APP_URL]) {
    const configured = raw?.trim();
    if (configured && /^https?:\/\//i.test(configured)) {
      return configured.replace(/\/+$/, '');
    }
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')}`;
  }
  return 'http://localhost:3000';
}

export function getSafeExternalHref(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function getSafeThumbnailSrc(rawUrl: string): string | null {
  const value = rawUrl.trim();
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  return getSafeExternalHref(value);
}

export function getDisplayHost(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}
