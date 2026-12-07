import { useState } from 'react';
import {
  PenLine,
  Sparkles,
  Copy,
  Download,
  Check,
  AlertTriangle,
  History,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { api } from '../lib/api.js';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Select from '../components/ui/Select.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import ErrorState from '../components/ui/ErrorState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { TONES } from '../lib/constants.js';
import { copyToClipboard, downloadTextFile, timeAgo } from '../lib/utils.js';

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export default function CoverLetter() {
  const { resumeText, addCoverLetter, coverLetters } = useApp();

  const [form, setForm] = useState({
    company: '',
    role: '',
    tone: 'professional',
    jobDescription: '',
  });
  const [letter, setLetter] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | error
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const generate = async () => {
    setError('');
    setStatus('loading');
    try {
      const { coverLetter } = await api.coverLetter({
        resume: resumeText,
        jobDescription: form.jobDescription,
        company: form.company,
        role: form.role,
        tone: form.tone,
      });
      if (!coverLetter) throw new Error('The AI did not return a cover letter. Try again.');
      setLetter(coverLetter);
      setStatus('idle');
      addCoverLetter({ company: form.company, role: form.role, tone: form.tone, text: coverLetter });
    } catch (err) {
      setError(err.message || 'Generation failed. Please try again.');
      setStatus('error');
    }
  };

  const handleCopy = async () => {
    const success = await copyToClipboard(letter);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const name = [form.role, form.company].filter(Boolean).join(' - ') || 'cover-letter';
    downloadTextFile(`${name}.txt`, letter);
  };

  const canGenerate = resumeText.trim().length >= 40 && status !== 'loading';

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Form */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader title="Cover letter details" icon={PenLine} />
          <CardBody className="space-y-4">
            <Input
              label="Company"
              name="company"
              placeholder="e.g. Northwind Labs"
              value={form.company}
              onChange={update('company')}
            />
            <Input
              label="Role"
              name="role"
              placeholder="e.g. Frontend Engineer"
              value={form.role}
              onChange={update('role')}
            />
            <Select label="Tone" value={form.tone} onChange={update('tone')}>
              {TONES.map((tone) => (
                <option key={tone} value={tone}>
                  {tone.charAt(0).toUpperCase() + tone.slice(1)}
                </option>
              ))}
            </Select>
            <Textarea
              label="Job description (optional)"
              value={form.jobDescription}
              onChange={update('jobDescription')}
              rows={7}
              placeholder="Paste the job description to tailor the letter…"
              hint={`${form.jobDescription.length.toLocaleString()} characters`}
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

            <Button
              className="w-full"
              onClick={generate}
              loading={status === 'loading'}
              disabled={!canGenerate}
            >
              {status !== 'loading' && <Sparkles className="h-4 w-4" />}
              {status === 'loading' ? 'Writing…' : 'Generate cover letter'}
            </Button>
          </CardBody>
        </Card>
      </div>

      {/* Output */}
      <div className="space-y-6 lg:col-span-3">
        {status === 'loading' && (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-2xl" />
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        )}

        {status === 'error' && (
          <ErrorState title="Generation failed" message={error} onRetry={generate} />
        )}

        {status === 'idle' && !letter && (
          <EmptyState
            icon={PenLine}
            title="Your cover letter will appear here"
            description="Fill in the details and click “Generate cover letter”. You can edit the result before copying or downloading."
            className="h-full min-h-[320px]"
          />
        )}

        {status === 'idle' && letter && (
          <Card className="animate-fade-up">
            <CardHeader
              title="Generated cover letter"
              description={`Editable · ${countWords(letter)} words`}
              icon={FileText}
              action={
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleDownload}>
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Download</span>
                  </Button>
                </div>
              }
            />
            <CardBody>
              <Textarea value={letter} onChange={(e) => setLetter(e.target.value)} rows={18} />
            </CardBody>
          </Card>
        )}

        {coverLetters.length > 0 && (
          <Card>
            <CardHeader title="Recent letters" icon={History} />
            <CardBody className="space-y-1 p-2">
              {coverLetters.slice(0, 6).map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setLetter(entry.text)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-surface-muted"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">
                      {entry.role || 'Cover letter'}
                      {entry.company ? ` · ${entry.company}` : ''}
                    </span>
                    <span className="block text-xs text-ink-subtle">{timeAgo(entry.createdAt)}</span>
                  </span>
                  <span className="shrink-0 text-xs font-medium text-brand-600 dark:text-brand-300">
                    Load
                  </span>
                </button>
              ))}
            </CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
