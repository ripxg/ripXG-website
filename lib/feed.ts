import { SITE_URL } from './site';

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** CDATA cannot contain its own terminator, so split it across two sections. */
export function cdata(html: string): string {
  return `<![CDATA[${html.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;
}

/**
 * Article HTML is rendered for this site: optimizer image URLs and root-relative links.
 * Readers elsewhere need plain image files and absolute URLs.
 */
export function toPortableHtml(html: string, postUrl: string): string {
  return html
    .replace(/<img [^>]*>/g, (tag) => {
      const src = tag.match(/ src="([^"]*)"/)?.[1] ?? '';
      const alt = tag.match(/ alt="([^"]*)"/)?.[1] ?? '';
      const optimized = src.match(/^\/_next\/image\?url=([^&]+)/);
      const file = optimized ? decodeURIComponent(optimized[1]) : src;
      return `<img src="${file.startsWith('/') ? SITE_URL + file : file}" alt="${alt}" />`;
    })
    .replace(/ href="\/(?!\/)/g, ` href="${SITE_URL}/`)
    .replace(/ href="#/g, ` href="${postUrl}#`);
}
