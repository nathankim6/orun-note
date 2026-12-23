// Web / desktop build: no push (the homework web app and SMS cover those). Same API as push.ts.
export async function registerForPush(_code: string): Promise<'skipped'> { return 'skipped'; }
export function usePushRegistration(_code: string | null | undefined) {}
export function usePushNavigation(_ready: boolean) {}
