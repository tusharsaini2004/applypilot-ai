import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import PageLoader from './components/ui/PageLoader.jsx';
import Landing from './pages/Landing.jsx';

// Route-level code splitting: each page (and its dependencies) loads on demand,
// keeping the initial bundle small so the landing page paints fast.
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const Analyzer = lazy(() => import('./pages/Analyzer.jsx'));
const Matcher = lazy(() => import('./pages/Matcher.jsx'));
const CoverLetter = lazy(() => import('./pages/CoverLetter.jsx'));
const Tracker = lazy(() => import('./pages/Tracker.jsx'));
const Interview = lazy(() => import('./pages/Interview.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <Routes>
      {/* Landing stays eager so the first paint never waits on a chunk. */}
      <Route path="/" element={<Landing />} />

      {/* Everything inside AppLayout gets the sidebar + topbar shell. The shell
          renders instantly; each page suspends inside its own boundary. */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/analyzer" element={<Analyzer />} />
        <Route path="/matcher" element={<Matcher />} />
        <Route path="/cover-letter" element={<CoverLetter />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/interview" element={<Interview />} />
      </Route>

      <Route
        path="*"
        element={
          <Suspense fallback={<PageLoader />}>
            <NotFound />
          </Suspense>
        }
      />
    </Routes>
  );
}
