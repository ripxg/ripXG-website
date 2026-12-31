import type { Metadata } from 'next';
import { LINKS, pageMetadata } from '@/lib/site';
import ContactForm from './ContactForm';

export const metadata: Metadata = pageMetadata(
  'Contact',
  'Start a conversation with Jeff Chau about AI evals, guardrails, observability or AI risk.',
  '/contact'
);

export default function ContactPage() {
  return (
    <div className="wrap section">
      <div className="max-w-2xl">
        <h1 className="h1">Start a conversation</h1>
        <p className="mt-6 text-pretty text-lg leading-relaxed">
          Tell me what you’re working through and I’ll reply by email. You can also reach me on{' '}
          <a href={LINKS.linkedin} className="text-link">
            LinkedIn
          </a>
          .
        </p>
        <ContactForm />
      </div>
    </div>
  );
}
