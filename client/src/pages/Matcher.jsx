import { useState } from 'react';
import {
  Target,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  FileSearch,
  Download,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { downloadTextFile } from '../lib/utils.js';
import { buildMatchReport, reportFilename } from '../lib/report.js';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import ScoreRing from '../components/charts/ScoreRing.jsx';
import StatCard from '../components/charts/StatCard.jsx';

function SkillList({ title, items, icon: Icon, tone, emptyText }) {
  return (
    <Card className="animate-fade-up">
      <CardHeader title={title} icon={Icon} />
      <CardBody>
        {items?.length ? (
          <div className="flex flex-wrap gap-2">
            {items.map((item, i) => (
              <span
                key={i}
                className={`rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${tone}`}
              >
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-subtle">{emptyText}</p>
        )}
      </CardBody>
    </Card>
  );
}

export default function Matcher() {
  const { resumeText, lastMatch, setLastMatch } = useApp();
  const [meta, setMeta] = useState({ role: '', company: '' });
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState(lastMatch);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [error, setError] = useState('');

  const canRun = resumeText.trim().length >= 40 && jobDescription.trim().length >= 40;

  const run = async () => {
    setError('');
    setStatus('loading');
    try {
      const data = await api.match(resumeText, jobDescription);
      const enriched = { ...data, role: meta.role, company: meta.company };
      setResult(enriched);
      setLastMatch(enriched);
      setStatus('idle');
    } catch (err) {
      setError(err.message || 'Matching failed. Please try again.');
      setStatus('error');
    }
  };

  const downloadReport = () =>
    downloadTextFile(
      reportFilename('match-report', result?.role || meta.role),
      buildMatchReport(result, { role: result?.role || meta.role, company: result?.company || meta.company }),
      'text/markdown;charset=utf-8',
    );

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <CardHeader
            title="Job description"
            description="Paste the role you're targeting"
            icon={Target}
          />
          <CardBody className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Role (optional)"
                name="role"
                value={meta.role}
                onChange={(e) => setMeta((m) => ({ ...m, role: e.target.value }))}
                placeholder="Frontend Engineer"
              />
              <Input
                label="Company (optional)"
                name="company"
                value={meta.company}
                onChange={(e) => setMeta((m) => ({ ...m, company: e.target.value }))}
                placeholder="Northwind Labs"
              />
            </div>

            <Textarea
              label="Job description"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={12}
              placeholder="Paste the full job description here…"
              hint={`${jobDescription.length.toLocaleString()} characters`}
            />

            {!resumeText.trim() && (
              <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  No resume found.{' '}
                  <Link to="/analyzer" className="font-semibold underline">
                    Add your resume first
                  </Link>
                  .
                </span>
              </p>
            )}

            <Button className="w-full" onClick={run} loading={status === 'loading'} disabled={!canRun}>
              {status !== 'loading' && <Sparkles className="h-4 w-4" />}
              {status === 'loading' ? 'Matching…' : 'Match resume to job'}
            </Button>
          </CardBody>
        </Card>

        {resumeText && (
          <Card>
            <CardHeader title="Using your saved resume" icon={FileSearch} />
            <CardBody>
              <p className="max-h-24 overflow-y-auto whitespace-pre-wrap text-xs leading-relaxed text-ink-muted scrollbar-thin">
                {resumeText.slice(0, 400)}
                {resumeText.length > 400 ? '…' : ''}
              </p>
            </CardBody>
          </Card>
        )}
      </div>

      <div className="space-y-6 lg:col-span-3">
        {status === 'loading' && (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
        )}

        {status === 'error' && <ErrorState title="Matching failed" message={error} onRetry={run} />}

        {status === 'idle' && !result && (
          <EmptyState
            icon={Target}
            title="Ready to match"
            description="Paste a job description and run the matcher to see your estimated fit, matching skills and gaps."
            className="h-full min-h-[320px]"
          />
        )}

        {status === 'idle' && result && (
          <>
            <Card className="animate-fade-up">
              <CardBody className="flex flex-col items-center gap-5 sm:flex-row">
                <ScoreRing score={result.score} />
                <div className="text-center sm:flex-1 sm:text-left">
                  <h2 className="text-sm font-semibold text-ink-strong">Estimated match</h2>
                  {result.role || result.company ? (
                    <p className="mt-0.5 text-xs font-medium text-brand-600 dark:text-brand-300">
                      {[result.role, result.company].filter(Boolean).join(' · ')}
                    </p>
                  ) : null}
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{result.summary}</p>
                  <p className="mt-2 text-xs text-ink-subtle">
                    AI estimate of fit — not an official ATS score.
                  </p>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={downloadReport}>
                    <Download className="h-4 w-4" /> Download report
                  </Button>
                </div>
              </CardBody>
            </Card>

            <div className="grid gap-4 sm:grid-cols-2">
              <StatCard
                icon={CheckCircle2}
                label="Matching skills"
                value={result.matchingSkills?.length ?? 0}
                tone="emerald"
              />
              <StatCard
                icon={XCircle}
                label="Missing skills"
                value={result.missingSkills?.length ?? 0}
                tone="rose"
              />
            </div>

            <SkillList
              title="Matching skills"
              items={result.matchingSkills}
              icon={CheckCircle2}
              tone="bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/25"
              emptyText="No matching skills identified."
            />

            <SkillList
              title="Missing skills"
              items={result.missingSkills}
              icon={XCircle}
              tone="bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/25"
              emptyText="No significant gaps found."
            />

            {result.recommendations?.length > 0 && (
              <Card className="animate-fade-up">
                <CardHeader title="Recommendations" icon={Lightbulb} />
                <CardBody>
                  <ul className="space-y-2">
                    {result.recommendations.map((item, i) => (
                      <li key={i} className="flex gap-2 text-sm text-ink">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
