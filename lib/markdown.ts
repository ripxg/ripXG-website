import { publicImageSize } from './image-size';

const SITE_ORIGIN = /^https?:\/\/(www\.)?ripxg\.com(?=\/|$)/;

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/['‘’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Links within the site stay in the same tab; other sites open in a new one. */
function renderLink(url: string, label: string): string {
  const internal = url.startsWith('/') || url.startsWith('#') || SITE_ORIGIN.test(url);
  return internal
    ? `<a href="${url}">${label}</a>`
    : `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

/** Local images go through the Next.js optimizer and reserve their space up front. */
function renderImage(src: string, alt: string): string {
  const size = publicImageSize(src);
  const safeAlt = escapeHtml(alt);
  const caption = alt ? `<figcaption>${safeAlt}</figcaption>` : '';
  if (!size) {
    return `<figure><img src="${src}" alt="${safeAlt}" loading="lazy" decoding="async" />${caption}</figure>`;
  }
  const optimized = (w: number) => `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;
  const srcset = [640, 828, 1200, 1920].map((w) => `${optimized(w)} ${w}w`).join(', ');
  return `<figure><img src="${optimized(1200)}" srcset="${srcset}" sizes="(min-width: 768px) 720px, 100vw" width="${size.width}" height="${size.height}" alt="${safeAlt}" loading="lazy" decoding="async" />${caption}</figure>`;
}

/**
 * Converts markdown content to HTML with proper formatting
 * Handles paragraphs, headings, lists, links, and blockquotes
 */
export function markdownToHtml(markdown: string): string {
  // Decode HTML entities first
  let html = decodeHtmlEntities(markdown);
  
  // Split into lines for processing - preserve original line structure
  const lines = html.split(/\r?\n/);
  const result: string[] = [];
  let inList = false;
  let listType: 'ul' | 'ol' | null = null;
  let inBlockquote = false;
  let currentParagraph: string[] = [];
  let codeBlock: string[] | null = null;
  const usedIds = new Map<string, number>();

  function heading(level: number, text: string) {
    const base = headingId(text) || 'section';
    const seen = usedIds.get(base) ?? 0;
    usedIds.set(base, seen + 1);
    const id = seen ? `${base}-${seen + 1}` : base;
    result.push(`<h${level} id="${id}">${processInlineMarkdown(text)}</h${level}>`);
  }
  
  function flushParagraph() {
    if (currentParagraph.length > 0) {
      const paraText = currentParagraph.join(' ').trim();
      if (paraText && paraText.length > 0) {
        // Clean up any double spaces or formatting artifacts
        const cleanedText = paraText.replace(/\s+/g, ' ').trim();
        if (cleanedText.length > 0) {
          result.push(`<p>${processInlineMarkdown(cleanedText)}</p>`);
        }
      }
      currentParagraph = [];
    }
  }
  
  function flushList() {
    if (inList && listType) {
      result.push(`</${listType}>`);
      inList = false;
      listType = null;
    }
  }
  
  function flushBlockquote() {
    if (inBlockquote) {
      result.push('</blockquote>');
      inBlockquote = false;
    }
  }
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code: keep every line as written until the closing fence
    if (trimmed.startsWith('```')) {
      if (codeBlock) {
        result.push(`<pre tabindex="0"><code>${escapeHtml(codeBlock.join('\n'))}</code></pre>`);
        codeBlock = null;
      } else {
        flushParagraph();
        flushList();
        flushBlockquote();
        codeBlock = [];
      }
      continue;
    }
    if (codeBlock) {
      codeBlock.push(line);
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      result.push('<hr />');
      continue;
    }
    
    // Empty line - flush current paragraph/list/blockquote
    if (!trimmed || trimmed.length === 0) {
      flushParagraph();
      flushList();
      flushBlockquote();
      continue;
    }
    
    // Headings - check for #### first (h4), then ### (h3), then ## (h2), then # (h1)
    // Must be at the start of the trimmed line
    if (/^####\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      const text = trimmed.replace(/^####\s+/, '').trim();
      if (text) {
        heading(4, text);
      }
      continue;
    }
    
    if (/^###\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      const text = trimmed.replace(/^###\s+/, '').trim();
      if (text) {
        heading(3, text);
      }
      continue;
    }
    
    if (/^##\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      const text = trimmed.replace(/^##\s+/, '').trim();
      if (text) {
        heading(2, text);
      }
      continue;
    }
    
    if (/^#\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      flushBlockquote();
      const text = trimmed.replace(/^#\s+/, '').trim();
      if (text) {
        heading(1, text);
      }
      continue;
    }
    
    // Blockquote (lines starting with >)
    if (/^>\s/.test(trimmed)) {
      flushParagraph();
      flushList();
      if (!inBlockquote) {
        result.push('<blockquote>');
        inBlockquote = true;
      }
      const text = trimmed.replace(/^>\s+/, '').trim();
      if (text) {
        result.push(`<p>${processInlineMarkdown(text)}</p>`);
      }
      continue;
    }
    
    // Unordered list items - must check before regular paragraph text
    // Handle both - and * as list markers, but ensure they're at the start
    // Check for - or * followed by space, but not --- (horizontal rule)
    if (/^[-*]\s/.test(trimmed) && !trimmed.startsWith('---')) {
      flushParagraph();
      flushBlockquote();
      if (!inList || listType !== 'ul') {
        flushList();
        result.push('<ul>');
        inList = true;
        listType = 'ul';
      }
      const text = trimmed.replace(/^[-*]\s+/, '').trim();
      if (text) {
        result.push(`<li>${processInlineMarkdown(text)}</li>`);
      }
      continue;
    }
    
    // Numbered list items
    const numberedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numberedMatch) {
      flushParagraph();
      flushBlockquote();
      if (!inList || listType !== 'ol') {
        flushList();
        result.push('<ol>');
        inList = true;
        listType = 'ol';
      }
      const text = numberedMatch[2].trim();
      if (text) {
        result.push(`<li>${processInlineMarkdown(text)}</li>`);
      }
      continue;
    }
    
    // Images: ![alt](src)
    const imageMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      flushParagraph();
      flushList();
      flushBlockquote();
      result.push(renderImage(imageMatch[2], imageMatch[1]));
      continue;
    }

    // Regular paragraph text
    flushList();
    flushBlockquote();
    if (trimmed) {
      currentParagraph.push(trimmed);
    }
  }
  
  // Flush any remaining content
  flushParagraph();
  flushList();
  flushBlockquote();
  
  // Join with double newlines for extra spacing between paragraphs
  return result.join('\n\n');
}

/**
 * Processes inline markdown (bold, italic, links)
 * Order matters - process links first, then bold, then italic
 */
function processInlineMarkdown(text: string): string {
  // Placeholder to protect URLs from being mangled by other regex
  // Use a format that won't be matched by bold (__text__) pattern
  const urlPlaceholders: string[] = [];
  
  // First, extract and protect all markdown links [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
    const placeholder = `{{LINK_PLACEHOLDER_${urlPlaceholders.length}}}`;
    urlPlaceholders.push(renderLink(url, linkText));
    return placeholder;
  });
  
  // Then, extract and protect plain URLs (only those not already in a link)
  text = text.replace(/(?<!href="|">)(https?:\/\/[^\s<>]+)/g, (match, url) => {
    // Clean up any trailing punctuation that shouldn't be part of URL
    const cleanUrl = url.replace(/[.,;:!?)]+$/, '');
    const trailing = url.slice(cleanUrl.length);
    const placeholder = `{{LINK_PLACEHOLDER_${urlPlaceholders.length}}}`;
    urlPlaceholders.push(renderLink(cleanUrl, cleanUrl));
    return placeholder + trailing;
  });
  
  // Bold: **text** or __text__
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  
  // Italic: *text* or _text_ (avoid matching if part of bold or in URLs)
  // Only match underscore italic if surrounded by spaces or at word boundaries
  text = text.replace(/(?<!\*)\*([^*\n]+?)\*(?!\*)/g, '<em>$1</em>');
  // For underscores, be more conservative - require word boundaries
  text = text.replace(/(?<=\s|^)_([^_\n]+?)_(?=\s|$|[.,!?])/g, '<em>$1</em>');
  
  // Code: `text`
  text = text.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Restore protected links
  for (let i = 0; i < urlPlaceholders.length; i++) {
    text = text.replace(`{{LINK_PLACEHOLDER_${i}}}`, urlPlaceholders[i]);
  }
  
  return text;
}

/**
 * Decodes HTML entities and removes unnecessary special characters
 */
function decodeHtmlEntities(text: string): string {
  const entityMap: Record<string, string> = {
    '&#8217;': "'",
    '&#8216;': "'",
    '&#8220;': '"',
    '&#8221;': '"',
    '&#8211;': '–',
    '&#8212;': '—',
    '&hellip;': '…',
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&mdash;': '—',
    '&ndash;': '–',
    '&lsquo;': '\u2018',
    '&rsquo;': '\u2019',
    '&ldquo;': '\u201C',
    '&rdquo;': '\u201D',
  };

  let decoded = text;
  
  // First decode named entities
  for (const [entity, char] of Object.entries(entityMap)) {
    decoded = decoded.replace(new RegExp(entity, 'gi'), char);
  }

  // Handle numeric entities like &#8217;
  decoded = decoded.replace(/&#(\d+);/g, (match, dec) => {
    const code = parseInt(dec, 10);
    // Only decode common text entities, leave others as-is for safety
    if (code >= 32 && code <= 126 || code >= 160 && code <= 255 || code >= 8192 && code <= 8303) {
      return String.fromCharCode(code);
    }
    return match;
  });

  // Handle hex entities like &#x2019;
  decoded = decoded.replace(/&#x([0-9a-fA-F]+);/gi, (match, hex) => {
    const code = parseInt(hex, 16);
    if (code >= 32 && code <= 126 || code >= 160 && code <= 255 || code >= 8192 && code <= 8303) {
      return String.fromCharCode(code);
    }
    return match;
  });

  // Clean up any remaining formatting artifacts
  // IMPORTANT: Preserve newlines for markdown parsing!
  decoded = decoded
    .replace(/\n{3,}/g, '\n\n') // 3+ newlines to double
    .trim();

  return decoded;
}
