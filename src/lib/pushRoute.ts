// Where a tapped push notification leads. orunhomework sends data { screen: 'ultimate' } (22:00 reminder: today's word test
// isn't submitted yet); an optional tab ('practice' | 'test' | 'book') opens that tab. Anything else opens nothing.
export function routeForPushData(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (d.screen === 'ultimate') {
    const tab = d.tab === 'practice' || d.tab === 'test' || d.tab === 'book' ? d.tab : null;
    return tab ? `/ultimate?tab=${tab}` : '/ultimate';
  }
  return null;
}

/** Register again when the student or the token changes, or once a week (keeps the server row fresh). */
export function needsRegister(last: { key: string; at: number } | null, key: string, now: number): boolean {
  return !last || last.key !== key || now - last.at > 7 * 24 * 3600 * 1000;
}
