#!/usr/bin/env tsx
/**
 * Post to Twitter/X: Auto-post new blog posts via Twitter API v2
 *
 * Reads frontmatter directly from an MDX blog file and composes a tweet.
 * Tracks posted slugs in content/twitter-posted.json to prevent double-posting.
 * Waits for the article to be live first, so X can build the link preview.
 *
 * Required env vars (OAuth 1.0a with Read+Write permissions):
 *   TWITTER_API_KEY
 *   TWITTER_API_SECRET
 *   TWITTER_ACCESS_TOKEN
 *   TWITTER_ACCESS_SECRET
 *
 * Optional env vars:
 *   REPLACE_TWEET_ID   — delete this tweet after posting the new one
 *
 * Usage:
 *   npx tsx scripts/post-to-twitter.ts content/blog/2026-03-10-my-post.mdx
 *   npx tsx scripts/post-to-twitter.ts content/blog/2026-03-10-my-post.mdx --dry-run
 */

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import crypto from 'crypto';

const DRY_RUN = process.argv.includes('--dry-run');
const POSTED_FILE = path.join(process.cwd(), 'content', 'twitter-posted.json');
const MAX_TWEET_LENGTH = 280;

// ─── Twitter OAuth 1.0a ──────────────────────────────────────────────────────

function oauthSign(method: string, url: string, params: Record<string, string>): string {
  const apiKey = process.env.TWITTER_API_KEY!;
  const apiSecret = process.env.TWITTER_API_SECRET!;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN!;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET!;

  const oauthParams: Record<string, string> = {
    oauth_consumer_key: apiKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_token: accessToken,
    oauth_version: '1.0',
  };

  const allParams = { ...params, ...oauthParams };
  const sortedParams = Object.keys(allParams)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(allParams[k])}`)
    .join('&');

  const signatureBase = [
    method.toUpperCase(),
    encodeURIComponent(url),
    encodeURIComponent(sortedParams),
  ].join('&');

  const signingKey = `${encodeURIComponent(apiSecret)}&${encodeURIComponent(accessSecret)}`;
  const signature = crypto
    .createHmac('sha1', signingKey)
    .update(signatureBase)
    .digest('base64');

  oauthParams['oauth_signature'] = signature;

  return (
    'OAuth ' +
    Object.keys(oauthParams)
      .sort()
      .map((k) => `${encodeURIComponent(k)}="${encodeURIComponent(oauthParams[k])}"`)
      .join(', ')
  );
}

// ─── Live page check ─────────────────────────────────────────────────────────

const LIVE_TIMEOUT_MS = 10 * 60_000;
const LIVE_POLL_MS = 15_000;

/**
 * X reads the link preview from the page once, as the tweet goes out. Wait until
 * the deployment is live and both the page and its card image load.
 */
async function waitForPreview(url: string): Promise<void> {
  const deadline = Date.now() + LIVE_TIMEOUT_MS;
  for (;;) {
    const problem = await previewProblem(url);
    if (!problem) {
      console.log(`✅ Page and preview image are live: ${url}`);
      return;
    }
    if (Date.now() > deadline) {
      throw new Error(`Not posting, the link preview never became ready (${problem})`);
    }
    console.log(`⏳ Waiting for the page to go live (${problem})`);
    await new Promise((resolve) => setTimeout(resolve, LIVE_POLL_MS));
  }
}

async function previewProblem(url: string): Promise<string | null> {
  try {
    const page = await fetch(url, { signal: AbortSignal.timeout(15_000) });
    if (!page.ok) return `page returned HTTP ${page.status}`;
    const image = (await page.text()).match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
    if (!image) return 'page has no twitter:image';
    const res = await fetch(image.replace(/&amp;/g, '&'), { signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return `preview image returned HTTP ${res.status}`;
    return res.headers.get('content-type')?.startsWith('image/') ? null : 'preview image is not an image';
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

// ─── Tweet posting ───────────────────────────────────────────────────────────

async function postTweet(text: string): Promise<string> {
  const url = 'https://api.twitter.com/2/tweets';
  const authHeader = oauthSign('POST', url, {});

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Twitter API error ${res.status}: ${err}`);
  }

  const json = (await res.json()) as { data: { id: string } };
  return json.data.id;
}

async function deleteTweet(id: string): Promise<void> {
  const url = `https://api.twitter.com/2/tweets/${id}`;
  const res = await fetch(url, { method: 'DELETE', headers: { Authorization: oauthSign('DELETE', url, {}) } });
  if (!res.ok) {
    throw new Error(`Could not delete tweet ${id} (HTTP ${res.status}): ${await res.text()}`);
  }
}

// ─── Slug tracking ───────────────────────────────────────────────────────────

function readPosted(): string[] {
  if (!fs.existsSync(POSTED_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(POSTED_FILE, 'utf-8'));
  // Handle both formats: plain array or {posted: [...]}
  return Array.isArray(data) ? data : (data.posted ?? []);
}

function markPosted(slug: string): void {
  const posted = readPosted();
  if (!posted.includes(slug)) {
    posted.push(slug);
    const data = { posted, updated_at: new Date().toISOString() };
    fs.writeFileSync(POSTED_FILE, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  }
}

// ─── Tweet composition ───────────────────────────────────────────────────────

/** The bare domain redirects, and X's preview crawler may not follow that. */
function liveUrl(canonicalUrl: string): string {
  return canonicalUrl.trim().replace('https://ripxg.com/', 'https://www.ripxg.com/');
}

function composeTweet(summary: string, url: string): string {
  // Strip HTML entities and trailing ellipsis markers
  const cleanSummary = summary
    .replace(/\[&hellip;\]/g, '')
    .replace(/&hellip;/g, '…')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

  const separator = '\n\n';
  const maxSummaryLength = MAX_TWEET_LENGTH - url.length - separator.length;

  let truncated = cleanSummary;
  if (truncated.length > maxSummaryLength) {
    truncated = truncated.slice(0, maxSummaryLength - 1).trimEnd() + '…';
  }

  return `${truncated}${separator}${url}`;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log('🐦 Twitter/X Blog Poster\n');
  if (DRY_RUN) console.log('  [DRY RUN — no tweets will be posted]\n');

  // Get file path from args (first non-flag arg)
  const filePath = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!filePath) {
    console.error('❌ Usage: npx tsx scripts/post-to-twitter.ts <path-to-mdx> [--dry-run]');
    process.exit(1);
  }

  const absPath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(absPath)) {
    console.error(`❌ File not found: ${absPath}`);
    process.exit(1);
  }

  // Derive slug from filename (strip date prefix and extension)
  const slug = path.basename(absPath, path.extname(absPath));
  console.log(`📄 File: ${filePath}`);
  console.log(`🔖 Slug: ${slug}\n`);

  // Check for double-posting
  const posted = readPosted();
  if (posted.includes(slug)) {
    console.log(`⏭ Already posted — skipping (${slug})`);
    process.exit(0);
  }

  // Read frontmatter
  const raw = fs.readFileSync(absPath, 'utf-8');
  const { data: fm } = matter(raw);

  const summary: string | undefined = fm.summary;
  const canonicalUrl: string | undefined = fm.canonical_url;

  if (!summary) {
    console.error('❌ Missing frontmatter field: summary');
    process.exit(1);
  }
  if (!canonicalUrl) {
    console.error('❌ Missing frontmatter field: canonical_url');
    process.exit(1);
  }

  // Check credentials (skip for dry run)
  if (!DRY_RUN) {
    const required = ['TWITTER_API_KEY', 'TWITTER_API_SECRET', 'TWITTER_ACCESS_TOKEN', 'TWITTER_ACCESS_SECRET'];
    const missing = required.filter((k) => !process.env[k]);
    if (missing.length > 0) {
      console.error(`❌ Missing OAuth credentials: ${missing.join(', ')}`);
      process.exit(1);
    }
  }

  const url = liveUrl(canonicalUrl);

  // Compose tweet - use custom tweet field if present, otherwise auto-compose
  const customTweet: string | undefined = fm.tweet;
  const tweetText = customTweet
    ? `${customTweet.trim()}\n\n${url}`
    : composeTweet(summary, url);
  console.log(`📝 Tweet (${tweetText.length} chars)${customTweet ? ' [custom]' : ''}:\n`);
  console.log('─'.repeat(60));
  console.log(tweetText);
  console.log('─'.repeat(60) + '\n');

  if (DRY_RUN) {
    console.log('\n⏭ Dry run — not posted');
    return;
  }

  await waitForPreview(url);

  // Post
  const tweetId = await postTweet(tweetText);
  const tweetUrl = `https://x.com/rip_xg/status/${tweetId}`;
  console.log(`\n✅ Posted: ${tweetUrl}`);

  // Only remove the old tweet once its replacement is up
  const replaceId = process.env.REPLACE_TWEET_ID?.trim();
  if (replaceId) {
    await deleteTweet(replaceId);
    console.log(`🗑 Deleted the tweet it replaces: ${replaceId}`);
  }

  // Track
  markPosted(slug);
  console.log(`📝 Slug recorded in ${POSTED_FILE}`);
}

main().catch((err) => {
  console.error('❌ Fatal error:', err.message);
  process.exit(1);
});
