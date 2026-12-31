# ripXG-website

Personal brand website and blog for Jeff Chau - writing on AI control, evals and observability.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Content:** MDX (Markdown + JSX)
- **Hosting:** Vercel (planned)

## Features

- Blog with migrated WordPress posts
- About page
- Contact form (EmailJS)
- Newsletter signup (Substack integration)
- Dark mode support

## Development

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## Build

```bash
npm run build
npm start
```

## Content Structure

```
content/
  blog/         # Published blog posts (migrated from WordPress + new posts)
  drafts/        # Agent-generated drafts
```

## Creating New Blog Posts

1.  **Format:** Use MDX format (`.mdx` extension) directly in `content/blog/`. Do not use `.md`.
2.  **Naming Convention:** Name files using the `YYYY-MM-DD-slug.mdx` pattern (e.g., `2026-04-05-my-post-title.mdx`). This ensures the correct URL slug is generated.
3.  **Frontmatter:**
    *   `status`: Set to `draft` for work-in-progress or `published` to go live.
    *   `canonical_url`: Must match the final URL path (e.g., `https://ripxg.com/blog/YYYY-MM-DD-slug`).
4.  **Validation:** The pre-commit hook automatically validates formatting and canonical URLs. Ensure your `canonical_url` matches your filename to avoid build failures.

## Sending New Posts to Substack

`/substack.xml` is a full-article feed of published posts dated after 17 April 2026, for Substack's importer. Substack has no publishing API, so after a post is live:

1.  In Substack, open Settings > Import/Export > Import posts.
2.  Paste `https://www.ripxg.com/substack.xml` and import.
3.  Check the imported post, then choose to email it to subscribers. Importing alone may not email anyone.

Don't change a post's filename after importing it: the feed identifies posts by URL, so a renamed post could import again.

## WordPress Migration

Posts are migrated from `blog.ripxg.com` using the WordPress REST API.
Run migration script to update:

```bash
node scripts/migrate-wordpress.js
```

## Deployment

Coming soon: Vercel
