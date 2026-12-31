import emailjs from '@emailjs/browser';
import { LINKS } from '@/lib/site';

// Trimmed because the saved values end in a newline.
const SERVICE_ID = (process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? '').trim();
const TEMPLATE_ID = (process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? '').trim();
const PUBLIC_KEY = (process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? '').trim();

export interface LeadEmailParams {
  name: string;
  email: string;
  useCases: string[];
  message?: string;
}

export async function sendLeadEmail(params: LeadEmailParams): Promise<void> {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    throw new Error('EmailJS is not configured for this deployment');
  }
  // The saved EmailJS template prints use_cases but has no message field, so
  // the visitor's text goes in there too. Undo this if the template gains one.
  const useCasesWithMessage = [
    params.useCases.join(', '),
    params.message?.trim() && `Message: ${params.message.trim()}`,
  ]
    .filter(Boolean)
    .join(' | ');
  const send = (name: string, email: string, useCases: string) =>
    emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      { name, email, use_cases: useCases, message: params.message || '' },
      PUBLIC_KEY
    );

  // The template only writes to the address in `email`, so Jeff's copy is a
  // second send. It goes first: if it fails, the visitor sees the error.
  const visitor = params.name || 'Anonymous';
  await send(
    `Enquiry from ${visitor}`,
    LINKS.email,
    `From: ${visitor}, ${params.email} | ${useCasesWithMessage}`
  );

  // EmailJS allows one request per second. The enquiry has already reached
  // Jeff, so a failed reply to the visitor is not an error for them.
  await new Promise((resolve) => setTimeout(resolve, 1500));
  await send(visitor, params.email, useCasesWithMessage).catch(() => {});
}
