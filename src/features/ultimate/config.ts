/**
 * 옳은보카 얼티밋 — practice / test / e-book are student pages of the homework app (orunhomework.com).
 * This app only opens those pages in a web view, signed in with the student's homework login; it keeps no copy of the word data.
 */
import { HOMEWORK_ORIGIN } from '@/features/homework/login';

// TODO(ultimate): /student/ultimate* are being built on orunhomework branch claude/project-thread-l9up8w and are not on
// orunhomework.com (main) yet. Point this at that branch's deploy preview to test before then. This is the only place the address lives.
export const ULTIMATE_BASE_URL = HOMEWORK_ORIGIN;

export type UltimateTab = 'practice' | 'test' | 'book';
export const ULTIMATE_TABS: { k: UltimateTab; label: string; icon: string }[] = [
  { k: 'practice', label: '연습', icon: 'layers-outline' },
  { k: 'test', label: '시험', icon: 'checkmark-done-outline' },
  { k: 'book', label: '전자책', icon: 'book-outline' },
];

export const isUltimateTab = (v: unknown): v is UltimateTab => v === 'practice' || v === 'test' || v === 'book';

/** Homework-app path for a tab. The e-book opens at the student's level (from ult_my_state); without one, the Ultimate home. */
export function ultimatePath(tab: UltimateTab, level: number | null | undefined): string {
  if (tab === 'test') return '/student/ultimate/test';
  if (tab === 'book' && level && level >= 1 && level <= 7) return `/student/ultimate/book/${level}`;
  return '/student/ultimate';
}

export const ultimateUrl = (path: string) => ULTIMATE_BASE_URL.replace(/\/+$/, '') + path;

const escapeHost = (h: string) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const baseHost = ULTIMATE_BASE_URL.replace(/^https:\/\//, '').replace(/[/:].*$/, '');

/** Pages allowed inside the web view (homework app + the base above, if it is a preview); anything else opens in the system browser. */
export const ULTIMATE_ALLOWED = new RegExp(
  `^https://(([a-z0-9-]+\\.)*(orunhomework\\.com|supabase\\.co|googleapis\\.com|gstatic\\.com|jsdelivr\\.net|unpkg\\.com)|${escapeHost(baseHost)})(/|$|\\?|#)`,
  'i',
);

/**
 * Who sees the 옳은보카 얼티밋 card: students only (the pages need a student homework login), and only when enrolled
 * (the teacher set a level in orunhomework). `enrolled` null = not known yet (offline, first launch) → shown, and the page
 * itself says "not enrolled" if so. It never touches other textbooks.
 */
export const showsUltimate = (role: 'admin' | 'student' | null, enrolled: boolean | null) => role === 'student' && enrolled !== false;
