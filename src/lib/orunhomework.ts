// orunhomework.com's own Supabase project (ORUN ACADEMY). Public publishable key, the same one the homework web app ships.
// Student RPCs there authenticate with the homework access code in the `x-orun-code` header — the code a 옳은노트 student
// is linked to (HwStudent.code), so no extra login is needed.
export const HW_SUPABASE_URL = 'https://jpanpwbdlhsxnyaldddm.supabase.co';
export const HW_PUBLISHABLE_KEY = 'sb_publishable_TwTgMSbRvRhIakES1ame-g_KZNBeXsw';
export const HW_SCHEMA = 'orunhomework';

export type UltState = { enrolled: boolean; level?: number; paused?: boolean; active?: boolean; today_done?: boolean; today_is_task_day?: boolean };

export async function hwRpc<T = unknown>(fn: string, code: string, body: Record<string, unknown> = {}, timeoutMs = 15000): Promise<T> {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${HW_SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', apikey: HW_PUBLISHABLE_KEY, Authorization: `Bearer ${HW_PUBLISHABLE_KEY}`, 'Content-Profile': HW_SCHEMA, 'Accept-Profile': HW_SCHEMA, 'x-orun-code': code },
      body: JSON.stringify(body),
    });
    const text = await res.text(); let data: any = null; try { data = text ? JSON.parse(text) : null; } catch {}
    if (!res.ok) { const e: any = new Error(data?.message ?? `요청 실패 (${res.status})`); e.status = res.status; throw e; }
    return data as T;
  } finally { clearTimeout(t); }
}

/** 옳은보카 얼티밋 state of the student behind `code` ({ enrolled: false } when the teacher hasn't set a level). */
export const ultMyState = (code: string) => hwRpc<UltState>('ult_my_state', code);

/** Ties this device's push token to the student behind `code` (upsert on the token; a new student on the same tablet takes it over). */
export const registerPushToken = (code: string, token: string, platform: string) =>
  hwRpc<null>('register_push_token', code, { p_token: token, p_app: 'orun-note', p_kind: 'expo', p_platform: platform });
