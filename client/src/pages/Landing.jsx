import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileSearch,
  Target,
  PenLine,
  KanbanSquare,
  MessagesSquare,
  LayoutDashboard,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import ThemeToggle from '../components/layout/ThemeToggle.jsx';
import ScoreRing from '../components/charts/ScoreRing.jsx';
import { APP_NAME, APP_TAGLINE } from '../lib/constants.js';

const FEATURES = [
  {
    icon: FileSearch,
    title: 'Resume Analyzer',
    text: 'Upload a PDF or paste text and get strengths, weaknesses, missing skills and a clear score.',
  },
  {
    icon: Target,
    title: 'ATS Job Matcher',
    text: 'Compare your resume to any job description and see matching and missing skills instantly.',
  },
  {
    icon: PenLine,
    title: 'Cover Letter Writer',
    text: 'Generate a tailored, editable cover letter in the tone you choose — then copy or download it.',
  },
  {
    icon: KanbanSquare,
    title: 'Application Tracker',
    text: 'Track every application through Wishlist → Applied → Interview → Offer in one place.',
  },
  {
    icon: MessagesSquare,
    title: 'Interview Prep',
    text: 'Get likely technical and behavioural questions with concise sample answers.',
  },
  {
    icon: LayoutDashboard,
    title: 'Unified Dashboard',
    text: 'See your resume score, pipeline stats and recent activity at a glance.',
  },
];

const STEPS = [
  { n: '1', title: 'Add your resume', text: 'Upload a PDF or paste your resume text. Parsing happens in your browser.' },
  { n: '2', title: 'Run the AI tools', text: 'Analyze, match to a job, and draft a tailored cover letter.' },
  { n: '3', title: 'Track & prepare', text: 'Log every application and prep for interviews — all in one place.' },
];

const HIGHLIGHTS = [
  { icon: Zap, label: 'Powered by Groq' },
  { icon: ShieldCheck, label: 'Private by design' },
  { icon: CheckCircle2, label: 'No sign-up required' },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <span className="brand-gradient flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold tracking-tight text-ink-strong">{APP_NAME}</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-ink-muted md:flex">
            <a href="#features" className="transition-colors hover:text-ink-strong">
              Features
            </a>
            <a href="#how" className="transition-colors hover:text-ink-strong">
              How it works
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/dashboard">
              <Button size="sm">
                Open app <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-24">
          <div className="animate-fade-up text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-500/25 dark:bg-brand-500/10 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" /> Powered by Groq
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-ink-strong sm:text-5xl lg:text-[3.4rem] lg:leading-[1.05]">
              {APP_TAGLINE.split(' ').slice(0, 2).join(' ')}{' '}
              <span className="text-gradient">{APP_TAGLINE.split(' ').slice(2).join(' ')}</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-ink-muted lg:mx-0">
              Analyze your resume, match it to any job, write tailored cover letters and prep for
              interviews — all in one place. Your API key stays on the server; your data stays in
              your browser.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link to="/dashboard">
                <Button size="lg">
                  Get started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/analyzer">
                <Button size="lg" variant="secondary">
                  Analyze my resume
                </Button>
              </Link>
            </div>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:justify-start">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5 text-sm text-ink-muted">
                  <Icon className="h-4 w-4 text-brand-500" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* Product preview mock */}
          <div className="animate-fade-up anim-delay-2 lg:pl-6">
            <div className="card-hover relative rounded-3xl border border-line bg-surface p-5 shadow-pop">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-xs font-medium text-ink-subtle">Dashboard</span>
              </div>

              <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
                <ScoreRing score={84} size={132} />
                <div className="w-full space-y-3">
                  {[
                    { label: 'Impact', value: 88 },
                    { label: 'Keywords', value: 76 },
                    { label: 'Formatting', value: 92 },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-ink-muted">{row.label}</span>
                        <span className="font-semibold text-ink-strong">{row.value}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${row.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  { k: 'Applications', v: '12' },
                  { k: 'Interviews', v: '4' },
                  { k: 'Offers', v: '2' },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl border border-line bg-surface-muted/60 p-3">
                    <p className="text-[11px] font-medium text-ink-subtle">{s.k}</p>
                    <p className="mt-0.5 text-lg font-bold text-ink-strong">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-ink-subtle">
              Resumé &amp; ATS scores shown are AI-generated estimates.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
            Everything you need to land the role
          </h2>
          <p className="mt-3 text-ink-muted">
            A complete AI toolkit for your job search — from first draft to final offer.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className={`card-hover animate-fade-up rounded-2xl border border-line bg-surface p-5 shadow-card anim-delay-${(i % 3) + 1}`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-ink-strong">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
          How it works
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {STEPS.map(({ n, title, text }) => (
            <div
              key={n}
              className="relative rounded-2xl border border-line bg-surface p-6 text-center shadow-card"
            >
              <span className="brand-gradient mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white">
                {n}
              </span>
              <h3 className="mt-4 text-sm font-semibold text-ink-strong">{title}</h3>
              <p className="mt-1 text-sm text-ink-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy note */}
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p className="text-sm leading-relaxed text-ink-muted">
            <strong className="text-ink-strong">Your privacy matters.</strong> PDFs are parsed
            locally in your browser and never uploaded to storage. Only when you click an AI action
            is the relevant text sent to the Groq API. All your data lives in your browser&apos;s
            localStorage.
          </p>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-brand-500/20 bg-brand-500/5 px-6 py-12 text-center dark:bg-brand-500/[0.08]">
          <h2 className="text-2xl font-bold tracking-tight text-ink-strong sm:text-3xl">
            Ready to supercharge your job search?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-muted">
            Jump straight in — no sign-up, no credit card. Your data never leaves your browser.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link to="/dashboard">
              <Button size="lg">
                Open the dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/tracker">
              <Button size="lg" variant="secondary">
                Track applications
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center text-xs text-ink-subtle sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded text-white">
              <Sparkles className="h-3 w-3" />
            </span>
            <span className="font-semibold text-ink-muted">{APP_NAME}</span>
          </div>
          <p>
            Scores are AI-generated estimates and are not an official ATS score. Not affiliated with
            any applicant tracking system.
          </p>
        </div>
      </footer>
    </div>
  );
}
