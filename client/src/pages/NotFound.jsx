import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import Button from '../components/ui/Button.jsx';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-canvas px-6 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />
      </div>
      <span className="flex h-14 w-14 animate-fade-up items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
        <Compass className="h-7 w-7" />
      </span>
      <h1 className="mt-6 animate-fade-up text-3xl font-extrabold tracking-tight text-ink-strong">
        404
      </h1>
      <p className="mt-2 max-w-sm animate-fade-up text-sm text-ink-muted">
        We couldn&apos;t find that page. It may have moved, or the link may be incorrect.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button>Back to home</Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="secondary">Go to dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
