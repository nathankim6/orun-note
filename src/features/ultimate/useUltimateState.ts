import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ultMyState } from '@/lib/orunhomework';

/** enrolled: true/false once known; null = could not ask (offline, first launch) and nothing cached. */
export type UltimateInfo = { enrolled: boolean | null; level: number | null; known: boolean };
const KEY = (code: string) => `ultimate.state.${code}`;
const mem = new Map<string, UltimateInfo>();

const parse = (s: any): UltimateInfo => ({ enrolled: !!s?.enrolled, level: typeof s?.level === 'number' && s.level >= 1 && s.level <= 7 ? s.level : null, known: true });

/**
 * The student's 옳은보카 얼티밋 enrolment, from orunhomework's `ult_my_state()` with the student's homework code.
 * Cached per code so the card doesn't flicker on launch and still shows offline.
 */
export function useUltimateState(code: string | null | undefined): UltimateInfo {
  const [info, setInfo] = useState<UltimateInfo>(() => (code && mem.get(code)) || { enrolled: false, level: null, known: false });
  useEffect(() => {
    if (!code) { setInfo({ enrolled: false, level: null, known: false }); return; }
    let live = true; const m = mem.get(code); if (m) setInfo(m);
    (async () => {
      let cached: UltimateInfo | null = null;
      try { const v = await AsyncStorage.getItem(KEY(code)); if (v) cached = { ...JSON.parse(v), known: true }; } catch {}
      if (cached && live && !mem.has(code)) setInfo(cached);
      try {
        const next = parse(await ultMyState(code)); mem.set(code, next);
        AsyncStorage.setItem(KEY(code), JSON.stringify({ enrolled: next.enrolled, level: next.level })).catch(() => {});
        if (live) setInfo(next);
      } catch {
        if (live && !cached && !mem.has(code)) setInfo({ enrolled: null, level: null, known: false });
      }
    })();
    return () => { live = false; };
  }, [code]);
  return info;
}
