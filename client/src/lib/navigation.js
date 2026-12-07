import {
  LayoutDashboard,
  FileSearch,
  Target,
  PenLine,
  KanbanSquare,
  MessagesSquare,
} from 'lucide-react';

/** Sidebar navigation items — also used by the Landing "how it works" grid. */
export const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Overview, stats and recent activity',
  },
  {
    to: '/analyzer',
    label: 'Resume Analyzer',
    icon: FileSearch,
    description: 'Score and improve your resume',
  },
  {
    to: '/matcher',
    label: 'ATS Matcher',
    icon: Target,
    description: 'Match your resume to a job',
  },
  {
    to: '/cover-letter',
    label: 'Cover Letter',
    icon: PenLine,
    description: 'Generate a tailored letter',
  },
  {
    to: '/tracker',
    label: 'Tracker',
    icon: KanbanSquare,
    description: 'Track every application',
  },
  {
    to: '/interview',
    label: 'Interview Prep',
    icon: MessagesSquare,
    description: 'Questions with sample answers',
  },
];

/** Find the nav item matching a route path (used by the Topbar title). */
export function findNavItem(pathname) {
  return NAV_ITEMS.find((item) => pathname.startsWith(item.to)) ?? null;
}
