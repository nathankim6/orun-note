/**
 * 옳은보카 얼티밋 — practice / test / e-book live on orunvoca (one source of truth).
 * This app only opens those pages in a web view; it keeps no copy of the word data.
 */

// TODO(ultimate): switch to 'https://orunvoca.co.kr' once orunvoca PR #12 is merged and live.
// The deploy preview is used for testing until then. This is the only place the address lives.
export const ULTIMATE_BASE_URL = 'https://deploy-preview-12--orunvoca.netlify.app';

export type UltimateTab = 'practice' | 'test' | 'book';
export const ULTIMATE_TABS: { k: UltimateTab; label: string; icon: string }[] = [
  { k: 'practice', label: '연습', icon: 'layers-outline' },
  { k: 'test', label: '시험', icon: 'checkmark-done-outline' },
  { k: 'book', label: '전자책', icon: 'book-outline' },
];

export const isUltimateTab = (v: unknown): v is UltimateTab => v === 'practice' || v === 'test' || v === 'book';

/**
 * orunvoca path for a tab. The practice day comes from the Ultimate home (it knows today's day),
 * the e-book needs the student's level — known once the web page has reported it.
 */
export function ultimatePath(tab: UltimateTab, level: number | null): string {
  if (tab === 'test') return '/ultimate/test';
  if (tab === 'book' && level && level >= 1 && level <= 7) return `/ultimate/book/${level}`;
  return '/ultimate';
}

export const ultimateUrl = (path: string) => ULTIMATE_BASE_URL.replace(/\/+$/, '') + path;

const escapeHost = (h: string) => h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const baseHost = ULTIMATE_BASE_URL.replace(/^https:\/\//, '').replace(/\/.*$/, '');

/** Pages allowed inside the web view; anything else opens in the system browser. */
export const ULTIMATE_ALLOWED = new RegExp(
  `^https://((www\\.)?orunvoca\\.co\\.kr|${escapeHost(baseHost)}|([a-z0-9-]+\\.)*(supabase\\.co|googleapis\\.com|gstatic\\.com|jsdelivr\\.net))(/|$|\\?|#)`,
  'i',
);

/**
 * Who sees the 옳은보카 얼티밋 entry. Enrolment (level, schedule) is decided by the teacher in orunvoca,
 * and the web page shows "not enrolled" to anyone else, so the entry is offered to every signed-in
 * student and admin. It never touches other textbooks.
 */
export const showsUltimate = (role: 'admin' | 'student' | null) => role === 'admin' || role === 'student';
