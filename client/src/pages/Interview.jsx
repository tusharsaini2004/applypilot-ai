import { useState } from 'react';
import {
  MessagesSquare,
  Sparkles,
  ChevronDown,
  Lightbulb,
  Code2,
  Users,
  Download,
  FileQuestion,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { cn, downloadTextFile } from '../lib/utils.js';
import { buildInterviewReport, reportFilename } from '../lib/report.js';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import StatCard from '../components/charts/StatCard.jsx';
import { EXPERIENCE_LEVELS } from '../lib/constants.js';

/** A collapsible question / sample-answer item. */
function QnAItem({ index, item }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted"
        aria-expanded={open}
      >
        <span className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-xs font-semibold text-brand-600 dark:text-brand-300">
            {index}
          </span>
          <span className="text-sm font-medium text-ink-strong">{item.question}</span>
        </span>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-ink-subtle transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <div className="border-t border-line bg-surface-muted/40 px-4 py-3 pl-13">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{item.answer}</p>
        </div>
      )}
    </div>
  );
}

export default function Interview() {
  const { addInterviewPrep } = useApp();
  const [role, setRole] = useState('');
  const [level, setLevel] = useState('mid-level');
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [error, setError] = useState('');

  const generate = async () => {
    setError('');
    setStatus('loading');
    try {
      const data = await api.interview(role, level);
      setResult(data);
      setStatus('idle');
      addInterviewPrep({ role, level, data });
    } catch (err) {
      setError(err.message || 'Could not generate questions. Please try again.');
      setStatus('error');
    }
  };

  const downloadReport = () =>
    downloadTextFile(
      reportFilename('interview-report', role),
      buildInterviewReport(result, { role, level }),
      'text/markdown;charset=utf-8',
    );

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader title="Interview details" icon={MessagesSquare} />
          <CardBody className="space-y-4">
            <Input
              label="Role"
              name="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Frontend Engineer"
            />
            <Select label="Experience level" value={level} onChange={(e) => setLevel(e.target.value)}>
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                </option>
              ))}
            </Select>
            <Button
              className="w-full"
              onClick={generate}
              loading={status === 'loading'}
              disabled={role.trim().length < 2 || status === 'loading'}
            >
              {status !== 'loading' && <Sparkles className="h-4 w-4" />}
              {status === 'loading' ? 'Generating…' : 'Generate questions'}
            </Button>
          </CardBody>
        </Card>
      </div>

      <div className="space-y-6 lg:col-span-3">
        {status === 'loading' && (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-2xl" />
          </div>
        )}

        {status === 'error' && (
          <ErrorState title="Generation failed" message={error} onRetry={generate} />
        )}

        {status === 'idle' && !result && (
          <EmptyState
            icon={MessagesSquare}
            title="Prepare for your interview"
            description="Enter a role and experience level to get likely technical and behavioural questions with sample answers."
            className="h-full min-h-[320px]"
          />
        )}

        {status === 'idle' && result && (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={Code2}
                label="Technical"
                value={result.technical?.length ?? 0}
                tone="brand"
              />
              <StatCard
                icon={Users}
                label="Behavioural"
                value={result.behavioural?.length ?? 0}
                tone="amber"
              />
              <StatCard icon={Lightbulb} label="Tips" value={result.tips?.length ?? 0} tone="emerald" />
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" size="sm" onClick={downloadReport}>
                <Download className="h-4 w-4" /> Download report
              </Button>
            </div>

            {result.technical?.length > 0 && (
              <Card className="animate-fade-up">
                <CardHeader title="Technical questions" icon={Code2} />
                <CardBody className="space-y-2">
                  {result.technical.map((item, i) => (
                    <QnAItem key={i} index={i + 1} item={item} />
                  ))}
                </CardBody>
              </Card>
            )}

            {result.behavioural?.length > 0 && (
              <Card className="animate-fade-up">
                <CardHeader title="Behavioural questions" icon={Users} />
                <CardBody className="space-y-2">
                  {result.behavioural.map((item, i) => (
                    <QnAItem key={i} index={i + 1} item={item} />
                  ))}
                </CardBody>
              </Card>
            )}

            {result.tips?.length > 0 && (
              <Card className="animate-fade-up">
                <CardHeader title="Interview tips" icon={Lightbulb} />
                <CardBody>
                  <ul className="space-y-2">
                    {result.tips.map((tip, i) => (
                      <li key={i} className="flex gap-2 text-sm text-ink">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            )}

            {!result.technical?.length && !result.behavioural?.length && !result.tips?.length && (
              <EmptyState
                icon={FileQuestion}
                title="No questions returned"
                description="The AI didn't return any questions this time. Try again or use a more specific role."
                action={<Button variant="secondary" onClick={generate}>Try again</Button>}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
