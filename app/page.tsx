import Link from 'next/link';
import type { Metadata } from 'next';
import GuardrailTiming from '@/components/GuardrailTiming';
import PostList from '@/components/PostList';
import { getRecentPublishedPosts } from '@/lib/blog';
import { LINKS, SITE_DESCRIPTION, SITE_TITLE, pageMetadata, personJsonLd } from '@/lib/site';

export const metadata: Metadata = {
  ...pageMetadata(SITE_TITLE, SITE_DESCRIPTION, '/'),
  title: { absolute: SITE_TITLE },
};

const DECEMBER = '/blog/2026-12-22-december-ai-observability-updates-sre-monitoring-teams';

const questions = [
  {
    question: 'Is it right?',
    answer:
      'A general LLM judge is typically 60 to 70% accurate. Bring in the people who know the business, and it can reach 90 to 95%.',
    href: `${DECEMBER}#topic-2-evaluation-engineering-and-getting-business-users-into-the-loop`,
    link: 'How evaluation engineering matures',
  },
  {
    question: 'Can you stop it?',
    answer: 'If your guardrail cannot decide before the response goes out, it is monitoring, not protection.',
    href: `${DECEMBER}#topic-1-scaling-ai-in-production-needs-evals-and-often-real-time-guardrails`,
    link: 'What makes a guardrail practical',
  },
  {
    question: 'Can you see it?',
    answer:
      'I once had 576 agent runs a day confirming that nothing was wrong. A shell loop does the watching now, and an agent handles the exceptions.',
    href: '/blog/2026-03-29-synthetic-tests-openclaw',
    link: 'How I fixed my own monitoring',
  },
  {
    question: 'Can you answer for it?',
    answer:
      'In Singapore, MAS expects financial institutions to have board oversight, an AI inventory and risk assessments from October 2027.',
    href: `${DECEMBER}#topic-3-regulatory-guidelines-eg-mas-and-why-the-rest-of-asia-will-follow`,
    link: 'What the MAS guidelines ask for',
  },
];

export default function HomePage() {
  const posts = getRecentPublishedPosts(4);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />

      <section className="bg-purple-950 text-white">
        <div className="wrap grid items-center gap-12 pb-16 pt-10 md:pb-24 md:pt-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Put AI agents in production without losing control of them
            </h1>
            <p className="mt-6 max-w-[55ch] text-pretty text-lg leading-relaxed text-purple-100">
              I’m Jeff Chau. I work with engineering and operations teams across ASEAN on observability, and I build
              and run AI agents myself. I write about what it takes to trust them: evals, guardrails and seeing what
              they do.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={LINKS.newsletter} className="btn btn-gold">
                Subscribe by email
              </a>
              <a href={LINKS.linkedin} className="btn btn-outline">
                Follow on LinkedIn
              </a>
            </div>
          </div>
          <GuardrailTiming />
        </div>
      </section>

      <section className="wrap section">
        <h2 className="h2 max-w-[24ch]">Four questions to ask before an agent goes live</h2>
        <dl className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
          {questions.map(({ question, answer, href, link }) => (
            <div key={question}>
              <dt className="text-2xl font-bold">{question}</dt>
              <dd className="mt-3 max-w-[55ch]">
                <p className="muted text-pretty text-lg leading-relaxed">{answer}</p>
                <Link href={href} className="text-link mt-2 inline-flex min-h-[44px] items-center">
                  {link}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap pb-16 md:pb-24">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="h2">Latest articles</h2>
          <Link href="/blog" className="text-link inline-flex min-h-[44px] items-center">
            All articles
          </Link>
        </div>
        <PostList posts={posts} />
      </section>

      <section className="bg-gold-400 text-purple-950">
        <div className="wrap flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="h2">Working through one of these?</h2>
            <p className="mt-3 max-w-[55ch] text-pretty text-lg">
              Tell me where you’re stuck. I’m happy to compare notes on evals, guardrails, observability or AI risk.
            </p>
          </div>
          <Link href="/contact" className="btn flex-none bg-purple-950 text-white hover:bg-purple-900">
            Start a conversation
          </Link>
        </div>
      </section>
    </>
  );
}
