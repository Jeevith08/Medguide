import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background text-on-surface flex items-center justify-center px-6">
      <div className="max-w-md text-center space-y-6">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
          <span className="material-symbols-outlined text-3xl">medical_services</span>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">Page not found</p>
          <h1 className="text-3xl font-headline-lg text-on-background">The page you’re looking for has moved.</h1>
          <p className="text-on-surface-variant">
            A secure health experience should feel simple, so we’ve redirected you back to the core journey.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 font-label-md text-on-primary shadow-lg transition-transform hover:scale-[1.02]"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
