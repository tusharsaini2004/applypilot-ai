export const APP_NAME = 'ApplyPilot AI';
export const APP_TAGLINE = 'Your Personal AI Career Assistant';

/** Application pipeline statuses, with badge colour keys. */
export const APPLICATION_STATUSES = [
  { value: 'wishlist', label: 'Wishlist', color: 'slate' },
  { value: 'applied', label: 'Applied', color: 'blue' },
  { value: 'interview', label: 'Interview', color: 'amber' },
  { value: 'offer', label: 'Offer', color: 'emerald' },
  { value: 'rejected', label: 'Rejected', color: 'rose' },
];

export const STATUS_BY_VALUE = Object.fromEntries(
  APPLICATION_STATUSES.map((s) => [s.value, s]),
);

/** Cover-letter tones offered in the UI. */
export const TONES = ['professional', 'friendly', 'enthusiastic', 'concise'];

/** Experience levels offered in the interview-prep UI. */
export const EXPERIENCE_LEVELS = ['intern', 'entry-level', 'mid-level', 'senior', 'lead'];

/** Clearly-labelled demo applications (fictional companies). */
export const DEMO_APPLICATIONS = [
  {
    company: 'Northwind Labs',
    role: 'Frontend Engineer',
    status: 'applied',
    location: 'Remote',
    link: '',
    notes: 'Referred by a friend. Waiting to hear back.',
    appliedAt: '2026-01-12',
    demo: true,
  },
  {
    company: 'Acme Robotics',
    role: 'Full-Stack Developer',
    status: 'interview',
    location: 'Bengaluru, IN',
    link: '',
    notes: 'Technical round scheduled — revise system design.',
    appliedAt: '2026-01-05',
    demo: true,
  },
  {
    company: 'Bluefin Fintech',
    role: 'React Developer',
    status: 'offer',
    location: 'Hybrid — Pune',
    link: '',
    notes: 'Offer received. Negotiating salary.',
    appliedAt: '2025-12-20',
    demo: true,
  },
  {
    company: 'Orbit Media',
    role: 'UI Engineer',
    status: 'rejected',
    location: 'Remote',
    link: '',
    notes: 'Rejected — asked to reapply in 6 months.',
    appliedAt: '2025-12-02',
    demo: true,
  },
  {
    company: 'Vector Analytics',
    role: 'Software Engineer Intern',
    status: 'wishlist',
    location: 'Hyderabad, IN',
    link: '',
    notes: 'Applications open next week.',
    appliedAt: '2026-01-18',
    demo: true,
  },
];
