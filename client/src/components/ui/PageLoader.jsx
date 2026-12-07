import Spinner from './Spinner.jsx';

/** Full-area loading fallback shown while a lazily-loaded route chunk loads. */
export default function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <Spinner label="Loading…" />
    </div>
  );
}
