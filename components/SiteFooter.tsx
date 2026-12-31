import { LINKS } from '@/lib/site';

const links = [
  { href: LINKS.linkedin, label: 'LinkedIn' },
  { href: LINKS.x, label: 'X' },
  { href: LINKS.github, label: 'GitHub' },
  { href: LINKS.newsletter, label: 'Newsletter' },
  { href: '/rss.xml', label: 'RSS' },
];

export default function SiteFooter() {
  return (
    <footer className="bg-purple-950 text-purple-200">
      <div className="wrap flex flex-col gap-4 py-10 md:flex-row md:items-center md:justify-between">
        <p className="max-w-md text-sm">
          Written by Jeff Chau, who works in observability sales at Splunk. Views here are my own.
        </p>
        <nav aria-label="Follow" className="flex flex-wrap gap-x-6">
          {links.map(({ href, label }) => (
            <a key={href} href={href} className="focus-ring inline-flex min-h-[44px] items-center hover:text-white hover:underline underline-offset-4">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
