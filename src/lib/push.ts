// Push notifications (expo-notifications → Expo push service). The token is sent to orunhomework's
// register_push_token with the student's homework code; orunhomework sends the 22:00 "word test not done" push.
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { registerPushToken } from './orunhomework';
import { needsRegister, routeForPushData } from './pushRoute';

const LAST_KEY = 'push.registered';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const projectId = (): string | undefined =>
  (Constants.expoConfig as any)?.extra?.eas?.projectId ?? (Constants as any).easConfig?.projectId ?? undefined;

/** Ask permission (once), get the Expo push token and tie it to the student behind `code`. Never throws. */
export async function registerForPush(code: string): Promise<'ok' | 'denied' | 'skipped' | 'error'> {
  try {
    if (Platform.OS === 'android') {
      // Android 13+: the permission prompt appears only after a channel exists.
      await Notifications.setNotificationChannelAsync('default', { name: '알림', importance: Notifications.AndroidImportance.HIGH });
    }
    let perm = await Notifications.getPermissionsAsync();
    if (perm.status !== 'granted' && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') return 'denied';
    const pid = projectId(); if (!pid) return 'skipped';
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: pid });
    const key = `${code}|${token}`;
    let last: { key: string; at: number } | null = null; try { last = JSON.parse((await AsyncStorage.getItem(LAST_KEY)) || 'null'); } catch {}
    if (!needsRegister(last, key, Date.now())) return 'ok';
    await registerPushToken(code, token, Platform.OS);
    await AsyncStorage.setItem(LAST_KEY, JSON.stringify({ key, at: Date.now() }));
    return 'ok';
  } catch (e) {
    // No FCM config on Android, simulator, offline, … — push simply stays off; the app works as before.
    console.warn('push registration failed', (e as any)?.message ?? e);
    return 'error';
  }
}

/** Registers on app start and after login whenever a student is signed in; re-sends when the token rotates. */
export function usePushRegistration(code: string | null | undefined) {
  useEffect(() => {
    if (!code) return;
    registerForPush(code);
    const sub = Notifications.addPushTokenListener(() => { AsyncStorage.removeItem(LAST_KEY).catch(() => {}).then(() => registerForPush(code)); });
    return () => sub.remove();
  }, [code]);
}

/** Tapping a notification (also the one that cold-started the app) opens the screen named in its data. */
export function usePushNavigation(ready: boolean) {
  const router = useRouter(); const response = Notifications.useLastNotificationResponse(); const handled = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const id = response.notification.request.identifier; if (handled.current === id) return; handled.current = id;
    const to = routeForPushData(response.notification.request.content.data);
    if (to) router.push(to as any);
    Notifications.clearLastNotificationResponseAsync().catch(() => {});
  }, [ready, response]);
}
