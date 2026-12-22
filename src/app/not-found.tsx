import Link from 'next/link';
import { BrandMark } from '@/components/BrandMark';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="clay-card max-w-md rounded-[34px] p-10 text-center">
        <span className="mx-auto inline-flex">
          <BrandMark size={52} />
        </span>
        <p className="mt-6 font-display text-6xl font-extrabold text-orange-secondary">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-ink-dark">
          Page not found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/"
          className="clay-button mt-7 inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-semibold"
        >
          Back to Buildfolio
        </Link>
      </div>
    </div>
  );
}
