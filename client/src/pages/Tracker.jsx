import { useMemo, useState } from 'react';
import {
  KanbanSquare,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Briefcase,
  CalendarClock,
  Trophy,
  Percent,
  Download,
  LayoutGrid,
  Table2,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { APPLICATION_STATUSES, STATUS_BY_VALUE } from '../lib/constants.js';
import { cn, formatDate, downloadTextFile } from '../lib/utils.js';
import { buildTrackerReport, reportFilename } from '../lib/report.js';
import Card, { CardHeader, CardBody } from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import Select from '../components/ui/Select.jsx';
import Textarea from '../components/ui/Textarea.jsx';
import Badge from '../components/ui/Badge.jsx';
import Modal from '../components/ui/Modal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import StatCard from '../components/charts/StatCard.jsx';

const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'wishlist',
  location: '',
  link: '',
  appliedAt: new Date().toISOString().slice(0, 10),
  notes: '',
};

const STATUS_DOT = {
  slate: 'bg-slate-400',
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
};

export default function Tracker() {
  const {
    applications,
    addApplication,
    updateApplication,
    removeApplication,
    loadDemoData,
    clearAll,
  } = useApp();

  const [view, setView] = useState('board'); // board | table
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [dragId, setDragId] = useState(null);
  const [overStatus, setOverStatus] = useState(null);

  const update = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications
      .filter((app) => (statusFilter === 'all' ? true : app.status === statusFilter))
      .filter((app) =>
        q
          ? app.company.toLowerCase().includes(q) ||
            app.role.toLowerCase().includes(q) ||
            (app.location || '').toLowerCase().includes(q)
          : true,
      )
      .sort(
        (a, b) =>
          new Date(b.appliedAt || b.createdAt || 0) - new Date(a.appliedAt || a.createdAt || 0),
      );
  }, [applications, query, statusFilter]);

  const stats = useMemo(() => {
    const total = applications.length;
    const interviews = applications.filter((a) => a.status === 'interview').length;
    const offers = applications.filter((a) => a.status === 'offer').length;
    const responded = applications.filter((a) =>
      ['interview', 'offer', 'rejected'].includes(a.status),
    ).length;
    return {
      total,
      interviews,
      offers,
      responseRate: total ? Math.round((responded / total) * 100) : 0,
    };
  }, [applications]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (app) => {
    setEditingId(app.id);
    setForm({
      company: app.company,
      role: app.role,
      status: app.status,
      location: app.location || '',
      link: app.link || '',
      appliedAt: app.appliedAt || '',
      notes: app.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setFormError('Company and role are required.');
      return;
    }
    const payload = { ...form, company: form.company.trim(), role: form.role.trim() };
    if (editingId) updateApplication(editingId, payload);
    else addApplication(payload);
    setModalOpen(false);
  };

  const moveTo = (id, status) => {
    const app = applications.find((a) => a.id === id);
    if (app && app.status !== status) updateApplication(id, { status });
  };

  const exportCsv = () => {
    const headers = ['Company', 'Role', 'Status', 'Location', 'Applied', 'Link', 'Notes'];
    const rows = applications.map((a) => [
      a.company,
      a.role,
      STATUS_BY_VALUE[a.status]?.label || a.status,
      a.location || '',
      a.appliedAt || '',
      a.link || '',
      (a.notes || '').replace(/\n/g, ' '),
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    downloadTextFile('applications.csv', csv, 'text/csv;charset=utf-8');
  };

  const exportReport = () =>
    downloadTextFile(
      reportFilename('tracker-report'),
      buildTrackerReport(applications),
      'text/markdown;charset=utf-8',
    );

  const handleClearAll = () => {
    if (window.confirm('Delete all applications stored in this browser? This cannot be undone.')) {
      clearAll();
    }
  };

  const hasAny = applications.length > 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Briefcase} label="Total" value={stats.total} tone="brand" />
        <StatCard icon={CalendarClock} label="Interviews" value={stats.interviews} tone="amber" />
        <StatCard icon={Trophy} label="Offers" value={stats.offers} tone="emerald" />
        <StatCard icon={Percent} label="Response rate" value={`${stats.responseRate}%`} tone="slate" />
      </div>

      <Card>
        <CardHeader
          title="Applications"
          description="Track every role through your pipeline"
          icon={KanbanSquare}
          action={
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={openCreate}>
                <Plus className="h-4 w-4" /> Add
              </Button>
              <Button size="sm" variant="secondary" onClick={exportCsv} disabled={!hasAny}>
                <Download className="h-4 w-4" /> CSV
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={exportReport}
                disabled={!hasAny}
                title="Download Markdown report"
              >
                <FileText className="h-4 w-4" /> Report
              </Button>
            </div>
          }
        />
        <CardBody className="space-y-4">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search company, role or location…"
                className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink-strong shadow-sm placeholder:text-ink-subtle focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink-strong shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              >
                <option value="all">All statuses</option>
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <div className="flex rounded-lg border border-line p-0.5">
                <button
                  type="button"
                  onClick={() => setView('board')}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                    view === 'board'
                      ? 'bg-brand-500/10 text-brand-600 dark:text-brand-300'
                      : 'text-ink-subtle hover:text-ink-strong',
                  )}
                  aria-label="Board view"
                  aria-pressed={view === 'board'}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('table')}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-md transition-colors',
                    view === 'table'
                      ? 'bg-brand-500/10 text-brand-600 dark:text-brand-300'
                      : 'text-ink-subtle hover:text-ink-strong',
                  )}
                  aria-label="Table view"
                  aria-pressed={view === 'table'}
                >
                  <Table2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={KanbanSquare}
              title={hasAny ? 'No matches' : 'No applications yet'}
              description={
                hasAny
                  ? 'Try a different search or filter.'
                  : 'Add your first application, or load the labelled demo data to explore.'
              }
              action={
                hasAny ? null : (
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={openCreate}>
                      <Plus className="h-4 w-4" /> Add application
                    </Button>
                    <Button variant="secondary" onClick={loadDemoData}>
                      Load demo data
                    </Button>
                  </div>
                )
              }
              className="border-0 bg-transparent"
            />
          ) : view === 'board' ? (
            /* Kanban board */
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 scrollbar-thin">
              {APPLICATION_STATUSES.map((status) => {
                const cards = filtered.filter((app) => app.status === status.value);
                return (
                  <div
                    key={status.value}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOverStatus(status.value);
                    }}
                    onDragLeave={() => setOverStatus((s) => (s === status.value ? null : s))}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain') || dragId;
                      if (id) moveTo(id, status.value);
                      setOverStatus(null);
                      setDragId(null);
                    }}
                    className={cn(
                      'flex w-64 shrink-0 flex-col rounded-2xl border border-line bg-surface-muted/50 p-2.5 transition-colors',
                      overStatus === status.value && 'border-brand-400 bg-brand-500/10',
                    )}
                  >
                    <div className="mb-2 flex items-center gap-2 px-1">
                      <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[status.color])} />
                      <span className="text-xs font-semibold text-ink-strong">{status.label}</span>
                      <span className="ml-auto rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                        {cards.length}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col gap-2">
                      {cards.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-ink-subtle">
                          Drop here
                        </p>
                      ) : (
                        cards.map((app) => (
                          <div
                            key={app.id}
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', app.id);
                              e.dataTransfer.effectAllowed = 'move';
                              setDragId(app.id);
                            }}
                            onDragEnd={() => {
                              setDragId(null);
                              setOverStatus(null);
                            }}
                            className={cn(
                              'group cursor-grab rounded-xl border border-line bg-surface p-3 shadow-sm transition-shadow hover:shadow-pop active:cursor-grabbing',
                              dragId === app.id && 'opacity-60',
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-ink-strong">{app.role}</p>
                              <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => openEdit(app)}
                                  className="rounded-md p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink-strong"
                                  aria-label="Edit application"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeApplication(app.id)}
                                  className="rounded-md p-1 text-ink-subtle hover:bg-rose-500/10 hover:text-rose-600"
                                  aria-label="Delete application"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {app.company}
                              {app.demo ? ' · Demo' : ''}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                              <span className="text-[11px] text-ink-subtle">
                                {formatDate(app.appliedAt)}
                              </span>
                              {app.link && (
                                <a
                                  href={app.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-ink-subtle hover:text-brand-600 dark:hover:text-brand-300"
                                  aria-label="Open job link"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Table view */
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-subtle">
                    <th className="px-2 py-2 font-medium">Role</th>
                    <th className="px-2 py-2 font-medium">Status</th>
                    <th className="px-2 py-2 font-medium">Location</th>
                    <th className="px-2 py-2 font-medium">Applied</th>
                    <th className="px-2 py-2 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((app) => {
                    const status = STATUS_BY_VALUE[app.status] || { label: app.status, color: 'slate' };
                    return (
                      <tr key={app.id} className="transition-colors hover:bg-surface-muted/60">
                        <td className="px-2 py-3">
                          <p className="font-medium text-ink-strong">
                            {app.role}
                            {app.demo && (
                              <span className="ml-2 rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                                Demo
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-ink-muted">{app.company}</p>
                        </td>
                        <td className="px-2 py-3">
                          <Badge color={status.color}>{status.label}</Badge>
                        </td>
                        <td className="px-2 py-3 text-ink-muted">{app.location || '—'}</td>
                        <td className="px-2 py-3 text-ink-muted">{formatDate(app.appliedAt)}</td>
                        <td className="px-2 py-3">
                          <div className="flex items-center justify-end gap-1">
                            {app.link && (
                              <a
                                href={app.link}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-md p-1.5 text-ink-subtle hover:bg-surface-muted hover:text-ink-strong"
                                aria-label="Open job link"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => openEdit(app)}
                              className="rounded-md p-1.5 text-ink-subtle hover:bg-surface-muted hover:text-ink-strong"
                              aria-label="Edit application"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeApplication(app.id)}
                              className="rounded-md p-1.5 text-ink-subtle hover:bg-rose-500/10 hover:text-rose-600"
                              aria-label="Delete application"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {hasAny && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
              <p className="text-xs text-ink-subtle">
                {applications.length} application{applications.length === 1 ? '' : 's'} stored in your
                browser.
              </p>
              <Button variant="ghost" size="sm" onClick={handleClearAll}>
                <Trash2 className="h-4 w-4" /> Clear all
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit application' : 'Add application'}
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Company *"
              name="company"
              value={form.company}
              onChange={update('company')}
              placeholder="Northwind Labs"
            />
            <Input
              label="Role *"
              name="role"
              value={form.role}
              onChange={update('role')}
              placeholder="Frontend Engineer"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Status" name="status" value={form.status} onChange={update('status')}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Input
              label="Applied on"
              name="appliedAt"
              type="date"
              value={form.appliedAt}
              onChange={update('appliedAt')}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Location"
              name="location"
              value={form.location}
              onChange={update('location')}
              placeholder="Remote / City"
            />
            <Input
              label="Job link"
              name="link"
              type="url"
              value={form.link}
              onChange={update('link')}
              placeholder="https://…"
            />
          </div>
          <Textarea
            label="Notes"
            name="notes"
            rows={3}
            value={form.notes}
            onChange={update('notes')}
            placeholder="Interview dates, contacts, follow-ups…"
          />

          {formError && <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save changes' : 'Add application'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
