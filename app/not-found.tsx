import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1 className="h1">Page not found</h1>
      <p className="mt-6 text-lg">This page doesn’t exist, or it has moved.</p>
      <Link href="/blog" className="btn btn-solid mt-8">
        Browse articles
      </Link>
    </div>
  );
}
