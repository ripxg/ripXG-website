// The bare domain redirects here, and link preview crawlers don't always follow redirects.
export const SITE_URL = 'https://www.ripxg.com';
export const SITE_TITLE = 'ripXG | AI control, evals and observability';
export const SITE_DESCRIPTION =
  'Jeff Chau on getting AI agents into production and keeping them under control: evals, guardrails, observability and what regulators in Asia expect.';

export const LINKS = {
  newsletter: 'https://ripxg.substack.com/',
  linkedin: 'https://www.linkedin.com/in/jeff-chau/',
  x: 'https://x.com/rip_xg',
  github: 'https://github.com/ripxg',
  email: 'jeff@ripxg.com',
};

export function ogImage(title: string, description = '') {
  const params = new URLSearchParams({ title, description: description.slice(0, 120) });
  return `${SITE_URL}/og?${params}`;
}

/** Shared metadata for the static pages, so each has its own title, canonical and share card. */
export function pageMetadata(title: string, description: string, path: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'website' as const,
      siteName: 'ripXG',
      images: [{ url: ogImage(title, description), width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [ogImage(title, description)],
      site: '@rip_xg',
      creator: '@rip_xg',
    },
  };
}

export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Jeff Chau',
  alternateName: 'ripXG',
  url: SITE_URL,
  sameAs: [LINKS.linkedin, LINKS.x, LINKS.github, LINKS.newsletter],
  knowsAbout: ['AI control', 'AI evaluation', 'AI guardrails', 'AI agents', 'Observability'],
};
