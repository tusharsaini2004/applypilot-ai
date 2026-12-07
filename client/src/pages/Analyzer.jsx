import { useCallback, useRef, useState } from 'react';
import {
  FileSearch,
  Upload,
  Sparkles,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Tags,
  Trash2,
  Loader2,
  Download,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import { extractPdfText, ScannedPdfError } from '../lib/pdf.js';
import { cn, downloadTextFile } from '../lib/utils.js';
import { buildResumeReport, reportFilename } from '../lib/report.js';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import ScoreRing from '../components/charts/ScoreRing.jsx';
import StatCard from '../components/charts/StatCard.jsx';

/** Loading placeholder that mirrors the real result layout. */
function ResultSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-5 rounded-2xl border border-line bg-surface p-5">
        <Skeleton className="h-32 w-32 rounded-full" />
        <div className="flex-1 space-y-3">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-4/5" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-16 w-full rounded-2xl" />
        <Skeleton className="h-16 w-full rounded-2xl" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  );
}

/** A titled list of bullet items. */
function BulletList({ title, items, icon: Icon, tone }) {
  if (!items?.length) return null;
  return (
    <Card className="animate-fade-up">
      <CardHeader title={title} icon={Icon} />
      <CardBody>
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex gap-2 text-sm text-ink">
              <span className={cn('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', tone)} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

export default function Analyzer() {
  const { resumeText, setResumeText, resumeAnalysis, setResumeAnalysis } = useApp();
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [fileName, setFileName] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleFile = useCallback(
    async (file) => {
      if (!file) return;
      setFileError('');
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setFileError('Please choose a PDF file.');
        return;
      }
      setExtracting(true);
      setFileName(file.name);
      try {
        const text = await extractPdfText(file);
        setResumeText(text);
      } catch (err) {
        if (err instanceof ScannedPdfError) setFileError(err.message);
        else setFileError('Could not read this PDF. Try another file or paste the text.');
        setFileName('');
      } finally {
        setExtracting(false);
        if (fileRef.current) fileRef.current.value = '';
      }
    },
    [setResumeText],
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async () => {
    setError('');
    setStatus('loading');
    try {
      const data = await api.analyze(resumeText);
      setResumeAnalysis(data);
      setStatus('idle');
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
      setStatus('error');
    }
  };

  const downloadReport = () =>
    downloadTextFile(
      reportFilename('resume-report'),
      buildResumeReport(resumeAnalysis),
      'text/markdown;charset=utf-8',
    );

  const canAnalyze = resumeText.trim().length >= 40 && status !== 'loading';

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Input column */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader title="Your resume" description="Upload a PDF or paste text" icon={FileSearch} />
          <CardBody className="space-y-4">
            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileRef.current?.click();
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors',
                dragging
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-line hover:border-brand-400/70 hover:bg-surface-muted',
              )}
            >
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="hidden"
              />
              <span
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl',
                  extracting ? 'text-brand-500' : 'bg-brand-500/10 text-brand-600 dark:text-brand-300',
                )}
              >
                {extracting ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </span>
              <p className="mt-3 text-sm font-medium text-ink-strong">
                {extracting ? 'Reading PDF…' : 'Drop your resume PDF here'}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {fileName && !extracting ? (
                  <span className="inline-flex items-center gap-1 text-brand-600 dark:text-brand-300">
                    <FileText className="h-3.5 w-3.5" /> {fileName}
                  </span>
                ) : (
                  'or click to browse · PDF only · parsed in your browser'
                )}
              </p>
            </div>

            {fileError && (
              <p className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {fileError}
              </p>
            )}

            <Textarea
              label="Resume text"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={14}
              placeholder="Paste your resume here…"
              hint={`${resumeText.length.toLocaleString()} characters${
                resumeText.length > 0 ? ' · ready to analyze' : ''
              }`}
            />

            <div className="flex gap-2">
              <Button
                className="flex-1"
                onClick={handleAnalyze}
                loading={status === 'loading'}
                disabled={!canAnalyze}
              >
                {status !== 'loading' && <Sparkles className="h-4 w-4" />}
                {status === 'loading' ? 'Analyzing…' : 'Analyze resume'}
              </Button>
              {resumeText && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setResumeText('');
                    setFileName('');
                    setFileError('');
                  }}
                  aria-label="Clear resume"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Clear</span>
                </Button>
              )}
            </div>
            {resumeText.trim().length > 0 && resumeText.trim().length < 40 && (
              <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Add more of your resume text (at least a few lines) for a useful analysis.
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Results column */}
      <div className="space-y-6 lg:col-span-3">
        {status === 'loading' && <ResultSkeleton />}

        {status === 'error' && (
          <ErrorState title="Analysis failed" message={error} onRetry={handleAnalyze} />
        )}

        {status === 'idle' && !resumeAnalysis && (
          <EmptyState
            icon={Sparkles}
            title="No analysis yet"
            description="Upload or paste your resume on the left and click “Analyze resume” to get feedback, a score and suggestions."
            className="h-full min-h-[320px]"
          />
        )}

        {status === 'idle' && resumeAnalysis && (
          <>
            <Card className="animate-fade-up">
              <CardBody className="flex flex-col items-center gap-5 sm:flex-row">
                <ScoreRing score={resumeAnalysis.score} />
                <div className="text-center sm:flex-1 sm:text-left">
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <h2 className="text-sm font-semibold text-ink-strong">Overall summary</h2>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                    {resumeAnalysis.summary}
                  </p>
                  <p className="mt-2 text-xs text-ink-subtle">
                    This is the AI model&apos;s estimate — not an official ATS score.
                  </p>
                  <Button variant="secondary" size="sm" className="mt-3" onClick={downloadReport}>
                    <Download className="h-4 w-4" /> Download report
                  </Button>
                </div>
              </CardBody>
            </Card>

            {/* Category counts */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={CheckCircle2}
                label="Strengths"
                value={resumeAnalysis.strengths?.length ?? 0}
                tone="emerald"
              />
              <StatCard
                icon={XCircle}
                label="Weaknesses"
                value={resumeAnalysis.weaknesses?.length ?? 0}
                tone="rose"
              />
              <StatCard
                icon={AlertTriangle}
                label="Missing skills"
                value={resumeAnalysis.missingSkills?.length ?? 0}
                tone="amber"
              />
              <StatCard
                icon={Lightbulb}
                label="Suggestions"
                value={resumeAnalysis.suggestions?.length ?? 0}
                tone="brand"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <BulletList
                title="Strengths"
                items={resumeAnalysis.strengths}
                icon={CheckCircle2}
                tone="bg-emerald-500"
              />
              <BulletList
                title="Weaknesses"
                items={resumeAnalysis.weaknesses}
                icon={XCircle}
                tone="bg-rose-500"
              />
              <BulletList
                title="Missing skills"
                items={resumeAnalysis.missingSkills}
                icon={AlertTriangle}
                tone="bg-amber-500"
              />
              <BulletList
                title="Suggestions"
                items={resumeAnalysis.suggestions}
                icon={Lightbulb}
                tone="bg-brand-500"
              />
            </div>

            {resumeAnalysis.keywords?.length > 0 && (
              <Card className="animate-fade-up">
                <CardHeader title="Detected keywords" icon={Tags} />
                <CardBody className="flex flex-wrap gap-2">
                  {resumeAnalysis.keywords.map((keyword, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {keyword}
                    </span>
                  ))}
                </CardBody>
              </Card>
            )}
          </>
        )}

        {status === 'loading' && (
          <p className="flex items-center gap-2 text-xs text-ink-subtle">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Contacting the AI — this can take a few
            seconds.
          </p>
        )}
      </div>
    </div>
  );
}
