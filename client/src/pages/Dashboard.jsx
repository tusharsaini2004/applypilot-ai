import { Link } from 'react-router-dom';
import {
  FileSearch,
  Target,
  PenLine,
  MessagesSquare,
  Briefcase,
  CalendarClock,
  Trophy,
  Percent,
  FileText,
  Download,
  ArrowRight,
  Gauge,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ScoreRing from '../components/charts/ScoreRing.jsx';
import BarChart from '../components/charts/BarChart.jsx';
import StatCard from '../components/charts/StatCard.jsx';
import { APPLICATION_STATUSES, STATUS_BY_VALUE, APP_NAME } from '../lib/constants.js';
import { formatDate, downloadTextFile } from '../lib/utils.js';
import { buildResumeReport, buildMatchReport, reportFilename } from '../lib/report.js';

const QUICK_ACTIONS = [
  { to: '/analyzer', label: 'Analyze resume', icon: FileSearch },
  { to: '/matcher', label: 'Match a job', icon: Target },
  { to: '/cover-letter', label: 'Write a cover letter', icon: PenLine },
  { to: '/interview', label: 'Prep for interviews', icon: MessagesSquare },
];

const STATUS_BAR_COLORS = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
};

const AI_DISCLAIMER = 'AI estimate — not an official ATS score.';

export default function Dashboard() {
  const { applications, resumeAnalysis, resumeText, lastMatch } = useApp();

  const total = applications.length;
  const interviews = applications.filter(
    (a) => a.status === 'interview' || a.status === 'offer',
  ).length;
  const offers = applications.filter((a) => a.status === 'offer').length;
  const responded = applications.filter(
    (a) => a.status === 'interview' || a.status === 'offer' || a.status === 'rejected',
  ).length;
  const responseRate = total ? Math.round((responded / total) * 100) : 0;

  const pipelineData = APPLICATION_STATUSES.map((status) => ({
    label: status.label,
    value: applications.filter((a) => a.status === status.value).length,
    color: STATUS_BAR_COLORS[status.color] || 'bg-brand-500',
  }));

  const insightData = resumeAnalysis
    ? [
        { label: 'Strengths', value: resumeAnalysis.strengths?.length ?? 0, color: 'bg-emerald-500' },
        { label: 'Weaknesses', value: resumeAnalysis.weaknesses?.length ?? 0, color: 'bg-rose-500' },
        { label: 'Missing skills', value: resumeAnalysis.missingSkills?.length ?? 0, color: 'bg-amber-500' },
        { label: 'Suggestions', value: resumeAnalysis.suggestions?.length ?? 0, color: 'bg-brand-500' },
      ]
    : [];

  const recent = [...applications]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  const downloadResumeReport = () =>
    downloadTextFile(
      reportFilename('resume-report'),
      buildResumeReport(resumeAnalysis),
      'text/markdown;charset=utf-8',
    );

  const downloadMatchReport = () =>
    downloadTextFile(
      reportFilename('match-report', lastMatch?.role),
      buildMatchReport(lastMatch),
      'text/markdown;charset=utf-8',
    );

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Applications" value={total} tone="brand" />
        <StatCard icon={CalendarClock} label="Interviews" value={interviews} tone="amber" />
        <StatCard icon={Trophy} label="Offers" value={offers} tone="emerald" />
        <StatCard icon={Percent} label="Response rate" value={`${responseRate}%`} tone="slate" />
      </div>

      {/* Score charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Resume score */}
        <Card className="flex flex-col">
          <CardHeader
            title="Resume score"
            description="Latest AI analysis"
            icon={FileText}
            action={
              resumeAnalysis ? (
                <Button variant="ghost" size="sm" onClick={downloadResumeReport} title="Download report">
                  <Download className="h-4 w-4" /> Report
                </Button>
              ) : null
            }
          />
          <CardBody className="flex flex-1 flex-col items-center justify-center">
            {resumeAnalysis ? (
              <>
                <ScoreRing score={resumeAnalysis.score} />
                <p className="mt-4 line-clamp-4 text-center text-sm text-ink-muted">
                  {resumeAnalysis.summary}
                </p>
                <p className="mt-2 text-center text-xs text-ink-subtle">{AI_DISCLAIMER}</p>
                <Link to="/analyzer" className="mt-4 w-full">
                  <Button variant="secondary" className="w-full">
                    View full analysis
                  </Button>
                </Link>
              </>
            ) : (
              <EmptyState
                icon={FileSearch}
                title="No analysis yet"
                description={
                  resumeText
                    ? 'You have resume text saved — run the analyzer to get a score.'
                    : 'Add your resume and run the analyzer to get a score.'
                }
                action={
                  <Link to="/analyzer">
                    <Button>
                      Analyze resume <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                }
                className="border-0 bg-transparent py-6"
              />
            )}
          </CardBody>
        </Card>

        {/* ATS match score */}
        <Card className="flex flex-col">
          <CardHeader
            title="ATS match score"
            description="Latest job match"
            icon={Target}
            action={
              lastMatch ? (
                <Button variant="ghost" size="sm" onClick={downloadMatchReport} title="Download report">
                  <Download className="h-4 w-4" /> Report
                </Button>
              ) : null
            }
          />
          <CardBody className="flex flex-1 flex-col items-center justify-center">
            {lastMatch ? (
              <>
                <ScoreRing score={lastMatch.score} />
                <p className="mt-4 line-clamp-3 text-center text-sm text-ink-muted">
                  {lastMatch.summary}
                </p>
                <p className="mt-2 text-center text-xs text-ink-subtle">{AI_DISCLAIMER}</p>
                <Link to="/matcher" className="mt-4 w-full">
                  <Button variant="secondary" className="w-full">
                    Run another match
                  </Button>
                </Link>
              </>
            ) : (
              <EmptyState
                icon={Target}
                title="No match yet"
                description="Match your resume to a job description to see your estimated fit score."
                action={
                  <Link to="/matcher">
                    <Button variant="secondary">Match a job</Button>
                  </Link>
                }
                className="border-0 bg-transparent py-6"
              />
            )}
          </CardBody>
        </Card>

        {/* Resume insights */}
        <Card className="flex flex-col">
          <CardHeader title="Resume insights" description="Feedback by category" icon={Gauge} />
          <CardBody className="flex flex-1 items-center">
            {resumeAnalysis ? (
              <BarChart data={insightData} className="w-full" />
            ) : (
              <p className="w-full text-center text-sm text-ink-subtle">
                Run the analyzer to see a category breakdown.
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Pipeline + quick actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Application pipeline"
            description="Where your applications stand"
            icon={Briefcase}
            action={
              <Link to="/tracker">
                <Button variant="ghost" size="sm">
                  Open tracker
                </Button>
              </Link>
            }
          />
          <CardBody>
            {total > 0 ? (
              <BarChart data={pipelineData} />
            ) : (
              <EmptyState
                icon={Briefcase}
                title="No applications yet"
                description="Add applications in the tracker, or load the labelled demo data to explore."
                action={
                  <Link to="/tracker">
                    <Button variant="secondary">Go to tracker</Button>
                  </Link>
                }
                className="border-0 bg-transparent py-6"
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Quick actions" />
          <CardBody className="grid gap-2">
            {QUICK_ACTIONS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-3 rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand-400/60 hover:bg-brand-500/10 hover:text-brand-700 dark:hover:text-brand-300"
              >
                <Icon className="h-4 w-4 text-ink-subtle group-hover:text-brand-600 dark:group-hover:text-brand-300" />
                {label}
                <ArrowRight className="ml-auto h-4 w-4 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Recent applications */}
      <Card>
        <CardHeader title="Recent applications" icon={CalendarClock} />
        <CardBody className="p-0">
          {recent.length > 0 ? (
            <ul className="divide-y divide-line">
              {recent.map((app) => {
                const status = STATUS_BY_VALUE[app.status];
                return (
                  <li key={app.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink-strong">
                        {app.role}
                        {app.demo && <span className="ml-2 text-xs text-ink-subtle">(Demo)</span>}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {app.company} · {formatDate(app.appliedAt)}
                      </p>
                    </div>
                    {status && <Badge color={status.color}>{status.label}</Badge>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-5 py-8 text-center text-sm text-ink-subtle">
              No activity yet. {APP_NAME} keeps everything in your browser.
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
