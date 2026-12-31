import emailjs from '@emailjs/browser';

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
  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      name: params.name || 'Anonymous',
      email: params.email,
      use_cases: useCasesWithMessage,
      message: params.message || '',
    },
    PUBLIC_KEY
  );
}
