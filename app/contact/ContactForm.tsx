'use client';

import { useEffect, useRef, useState } from 'react';
import { LINKS } from '@/lib/site';

const TOPICS = [
  'AI evals and guardrails',
  'Setting up AI agents',
  'Observability for AI agents',
  'Observability strategy and cost',
  'AI risk and regulation',
  'Something else',
];

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactForm() {
  const [state, setState] = useState<FormState>('idle');
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === 'success') successRef.current?.focus();
  }, [state]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === 'submitting') return;
    const data = new FormData(e.currentTarget);
    setState('submitting');
    try {
      // The email library is only needed once someone sends the form.
      const { sendLeadEmail } = await import('@/lib/emailjs');
      await sendLeadEmail({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        useCases: data.getAll('topic').map(String),
        message: String(data.get('message') ?? ''),
      });
      setState('success');
    } catch {
      setState('error');
    }
  }

  if (state === 'success') {
    return (
      <div className="mt-10 border-t border-purple-200 pt-8 dark:border-purple-800">
        <h2 ref={successRef} tabIndex={-1} className="text-2xl font-bold outline-none">
          Thanks, your message is sent
        </h2>
        <p className="mt-2 text-lg">I’ll reply to the email address you gave.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-8">
      <fieldset>
        <legend className="font-semibold">What’s it about?</legend>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
          {TOPICS.map((topic) => (
            <label key={topic} className="flex min-h-[44px] cursor-pointer items-center gap-3">
              <input type="checkbox" name="topic" value={topic} className="focus-ring h-5 w-5 flex-none accent-purple-600" />
              {topic}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="message" className="font-semibold">
          Message
        </label>
        <textarea id="message" name="message" rows={5} required className="field" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="font-semibold">
            Name <span className="muted font-normal">(optional)</span>
          </label>
          <input id="name" name="name" type="text" autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="font-semibold">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="email" spellCheck={false} required className="field" />
        </div>
      </div>

      <div aria-live="polite">
        {state === 'error' && (
          <p className="font-medium text-red-700 dark:text-red-300">
            Your message didn’t send. Try again, or email{' '}
            <a href={`mailto:${LINKS.email}`} className="underline">
              {LINKS.email}
            </a>
            .
          </p>
        )}
      </div>

      <button type="submit" disabled={state === 'submitting'} className="btn btn-solid disabled:opacity-60">
        {state === 'submitting' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
