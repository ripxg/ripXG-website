import Link from 'next/link';
import { LINKS } from '@/lib/site';

const nav = [
  { href: '/blog', label: 'Articles' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export default function SiteHeader() {
  return (
    <header className="bg-purple-950 text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
        <Link href="/" className="focus-ring inline-flex min-h-[44px] items-center text-2xl font-extrabold tracking-tight" translate="no">
          ripXG
        </Link>
        <nav aria-label="Main" className="flex items-center gap-4 text-sm sm:gap-7 sm:text-base">
          {nav.map(({ href, label }) => (
            <Link key={href} href={href} className="focus-ring inline-flex min-h-[44px] items-center text-purple-100 hover:text-white hover:underline underline-offset-4">
              {label}
            </Link>
          ))}
          <a href={LINKS.newsletter} className="focus-ring inline-flex min-h-[44px] items-center font-semibold text-gold-400 hover:text-gold-300 hover:underline underline-offset-4">
            Subscribe
          </a>
        </nav>
      </div>
    </header>
  );
}
