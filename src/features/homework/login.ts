import type { HwSession } from '@/lib/api';

/** orunhomework.com — the homework app. Its web pages open inside 옳은노트 signed in as the linked student. */
export const HOMEWORK_ORIGIN = 'https://orunhomework.com';

/** Pages allowed inside a homework web view; anything else opens in the system browser. */
export const HOMEWORK_ALLOWED = /^https:\/\/([a-z0-9-]+\.)*(orunhomework\.com|supabase\.co|googleapis\.com|gstatic\.com|jsdelivr\.net|unpkg\.com|kakao\.com|kakaocdn\.net)(\/|$)/i;

/**
 * Runs before the site's own scripts on every page load: (re)write orunhomework's login entry
 * (localStorage "homework_auth_session") for this student only, so no second login is needed.
 */
export function homeworkLoginScript(session: HwSession | null): string {
  if (!session) return 'true;';
  return `(function(){try{var want=${JSON.stringify(JSON.stringify(session))};var cur=localStorage.getItem('homework_auth_session');var c=null;try{c=cur?JSON.parse(cur):null}catch(e){}if(!c||c.code!==${JSON.stringify(session.code)}){localStorage.setItem('homework_auth_session',want);}}catch(e){}})();true;`;
}
