import Link from 'next/link';
import type { Metadata } from 'next';
import { LINKS, pageMetadata, personJsonLd } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
  'About Jeff Chau',
  'Jeff Chau works in observability across ASEAN and writes about AI control, evals and guardrails.',
  '/about'
);

const work = [
  {
    href: '/blog/2026-03-19-built-bag-hunter-with-ai-agents',
    title: 'Bag Hunter',
    desc: 'A real product with a database, live UI and price alerts, built with AI agents instead of a dev team. The write-up includes what went wrong.',
  },
  {
    href: 'https://github.com/ripxg/better-claw',
    title: 'Better Claw',
    desc: 'An open library of scheduled prompts that help an agent reflect and improve.',
  },
  {
    href: '/blog/2026-03-29-synthetic-tests-openclaw',
    title: 'Synthetic tests for agents',
    desc: 'A monitoring pattern that calls an agent only when something breaks, published as a reusable skill.',
  },
];

export default function AboutPage() {
  return (
    <div className="wrap section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <h1 className="h1">I’m Jeff Chau</h1>
      <div className="mt-8 grid gap-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-20">
        <div className="max-w-[65ch] space-y-5 text-pretty text-lg leading-relaxed">
          <p>
            I spend my days with SRE, platform and application teams across ASEAN, talking about what is running in
            production and how they know it works. Lately most of those conversations are about AI: how to get an agent
            past the pilot, and how to prove it is doing the right thing.
          </p>
          <p>
            I also build and run agents myself. That is where most of my opinions come from, including the ones about
            retries, cost and monitoring that only make sense after something has failed at 3 AM.
          </p>
          <p>ripXG is where I write it down, so you can skip a few of the mistakes.</p>
          <h2 className="pt-4 text-2xl font-bold">Where I work</h2>
          <p>
            I work in observability sales at Splunk, and some articles cover Splunk products. This site is personal
            and the views are my own. I say where I work so you can weigh my advice accordingly.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <a href={LINKS.linkedin} className="btn btn-solid">
              Connect on LinkedIn
            </a>
            <Link href="/contact" className="btn btn-quiet">
              Send me a message
            </Link>
          </div>
        </div>
        <section>
          <h2 className="text-2xl font-bold">Things I’ve built</h2>
          <ul className="mt-4 divide-y divide-purple-200 border-y border-purple-200 dark:divide-purple-800 dark:border-purple-800">
            {work.map(({ href, title, desc }) => (
              <li key={title} className="py-5">
                <Link href={href} className="text-link text-lg">
                  {title}
                </Link>
                <p className="muted mt-1 text-pretty">{desc}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
