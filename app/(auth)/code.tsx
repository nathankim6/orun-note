import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useLayout } from '@/theme';
import { appleSignInAvailable } from '@/lib/appleAuth';
import { useSession } from '@/store/session';
import { normalizeStudentCode } from '@/utils/codeInput';
import { EntryIcon, GoogleMark, NoteMark } from '@/features/auth/EntryIcons';
import { cobalt, muted, styles } from '@/features/auth/entryStyles';

const privacyUrl = 'https://nathankim6.github.io/orun-note/privacy.html';

function Action({ title, google = false, busy, disabled = false, onPress }: {
  title: string; google?: boolean; busy: boolean; disabled?: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ busy, disabled: busy || disabled }}
      disabled={busy || disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: disabled ? .55 : 1, backgroundColor: pressed ? '#193BA0' : cobalt }]}
    >
      {google && <View style={styles.googleMark}><GoogleMark /></View>}
      <Text style={styles.actionTitle}>{title}</Text>
      {busy ? <ActivityIndicator color="white" size="small" /> : <EntryIcon name="arrow" size={19} color="white" />}
    </Pressable>
  );
}

export default function Gate() {
  const { width, height } = useLayout();
  const s = useSession();
  const [studentCode, setStudentCode] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [appleOk, setAppleOk] = useState(false);
  const submitting = useRef(false);

  useEffect(() => { setErr(s.lastError); }, [s.lastError]);
  useEffect(() => {
    let mounted = true;
    appleSignInAvailable().then((available) => { if (mounted) setAppleOk(available); });
    return () => { mounted = false; };
  }, []);

  const run = async (action: () => Promise<{ ok: boolean; message?: string } | void>) => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setErr(null);
    try {
      const result = await action();
      if (result && !result.ok && result.message) setErr(result.message);
    } catch {
      setErr('연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const signedIn = !!s.email;
  const pending = !!s.pendingMessage;
  const mode = signedIn ? (pending ? 'pending' : 'link') : (adminMode ? 'admin' : 'student');
  const wide = width >= 792;
  const shortMobile = !wide && height < 660;
  const pad = wide ? Math.min(72, Math.round(width * .05)) : (width < 390 ? 16 : 22);
  const cardWidth = Math.min(424, Math.round(width * .42));
  const gap = wide ? (width >= 1040 ? 54 : 26) : 6;
  const heroSize = wide ? (width >= 1080 ? 60 : 45) : (width < 390 ? 34 : 39);
  const heroHeight = wide ? Math.min(390, (width - pad * 2 - cardWidth - gap) * .66) : Math.min(shortMobile ? 108 : 196, width * .44);
  const compact = !wide && mode !== 'student';

  const signInAdmin = () => { if (adminCode.length >= 4) void run(() => s.signInAdminCode(adminCode)); };
  const linkStudent = () => { if (studentCode.length >= 3) void run(() => s.linkStudent(studentCode)); };
  const showStudent = mode === 'student';
  const title = { student: '학생 로그인', admin: '관리자 로그인', link: '학생 코드 연결', pending: '승인 대기 중' }[mode];
  const description = {
    student: '학습에 사용할 계정으로 로그인하세요.',
    admin: '관리자 코드를 입력해 교재와 학생을 관리하세요.',
    link: '옳은영어 숙제 시스템에서 받은 5자리 학생 코드를 입력하세요.',
    pending: s.pendingMessage,
  }[mode];
  const emblem = { student: 'student', admin: 'admin', link: 'key', pending: 'time' } as const;

  return (
    <View style={styles.canvas}>
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: pad }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            <View style={styles.shell}>
              <View style={[styles.header, !wide && { minHeight: 64 }]}>
                <View style={styles.brand}>
                  <NoteMark size={wide ? 36 : 31} /><Text style={styles.brandName}>옳은노트</Text>
                </View>
                <Text style={styles.academy}>ORUN ACADEMY</Text>
              </View>

              <View style={[styles.main, { paddingVertical: wide ? 40 : shortMobile ? 12 : 22 }]}>
                <View style={[styles.spread, { flexDirection: wide ? 'row' : 'column', gap, maxWidth: wide ? 1192 : 458 }]}>
                  {!compact && <View style={[styles.hero, wide && { flex: 1 }]}>
                    <View style={{ paddingLeft: wide && width >= 1080 ? 16 : 0 }}>
                      <Text accessibilityRole="header" style={[styles.heroTitle, { fontSize: heroSize, lineHeight: Math.ceil(heroSize * 1.27) }]}>나의 학습 서재</Text>
                      <Text style={[styles.heroCopy, !wide && { fontSize: 14, marginTop: 3 }]}>내 교재를 펼치고 필기와 과제를 이어가세요.</Text>
                    </View>
                    <View nativeID="entry-art" pointerEvents="none" style={[styles.art, { width: heroHeight * 1.5, maxWidth: '100%', height: heroHeight, marginTop: wide ? 12 : 0 }]}>
                      <Image accessible={false} source={require('../../assets/orun-glass-art.webp')} resizeMode="contain" style={styles.image} />
                    </View>
                  </View>}

                  <View style={[styles.panel, { padding: wide ? (width >= 1040 ? 36 : 27) : 24 }, wide && { width: cardWidth }]}>
                    <View style={styles.emblem}><EntryIcon name={emblem[mode]} color={cobalt} size={27} /></View>
                    <Text accessibilityRole="header" style={styles.panelTitle}>{title}</Text>
                    <Text style={styles.body}>{description}</Text>

                    {showStudent && <>
                      <View style={styles.actions}>
                        <Action google title="Google로 계속하기" busy={busy} onPress={() => void run(s.signInGoogle)} />
                        {appleOk && <AppleAuthentication.AppleAuthenticationButton
                          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                          cornerRadius={15} style={styles.apple} onPress={() => void run(s.signInApple)}
                        />}
                      </View>
                      <View style={styles.help}>
                        <Text style={styles.helpHeading}>처음 방문하셨나요?</Text>
                        <Text style={styles.helpCopy}>첫 로그인 후, 옳은영어 숙제 시스템에서 받은 학생 코드를 한 번 연결해 주세요.</Text>
                      </View>
                    </>}

                    {signedIn && <View style={styles.accountRow}>
                      <Text numberOfLines={1} style={styles.accountText}>{s.email}</Text>
                      <Pressable accessibilityRole="button" disabled={busy} onPress={() => void run(s.signOut)} style={styles.switchButton}>
                        <Text style={styles.switchAccount}>다른 계정</Text>
                      </Pressable>
                    </View>}

                    {(mode === 'link' || mode === 'admin') && <View style={styles.actions}>
                      <View style={[styles.field, focused && styles.fieldFocused, !!err && styles.fieldError]}>
                        <EntryIcon name={mode === 'admin' ? 'lock' : 'key'} color={muted} size={19} />
                        {mode === 'admin'
                          ? <TextInput key="admin" autoFocus accessibilityLabel="관리자 코드" placeholder="관리자 코드" value={adminCode}
                            onChangeText={(value) => setAdminCode(value.replace(/\D/g, '').slice(0, 12))}
                            keyboardType="number-pad" autoComplete="off" secureTextEntry placeholderTextColor={muted} style={styles.fieldInput}
                            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onSubmitEditing={signInAdmin} />
                          : <TextInput key="student" accessibilityLabel="학생 코드" placeholder="예) AGMYE" value={studentCode}
                            onChangeText={(value) => setStudentCode(normalizeStudentCode(value))} autoCapitalize="characters"
                            autoCorrect={false} autoComplete="off" spellCheck={false} keyboardType={Platform.OS === 'ios' ? 'ascii-capable' : Platform.OS === 'android' ? 'visible-password' : 'default'}
                            placeholderTextColor={muted} style={styles.fieldInput} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onSubmitEditing={linkStudent} />}
                      </View>
                      {mode === 'admin'
                        ? <Action title="관리자로 입장" busy={busy} disabled={adminCode.length < 4} onPress={signInAdmin} />
                        : <Action title="연결하고 시작" busy={busy} disabled={studentCode.length < 3} onPress={linkStudent} />}
                    </View>}

                    {mode === 'pending' && <View style={styles.actions}>
                      <Action title="다시 확인" busy={busy} onPress={() => void run(s.refreshMe)} />
                    </View>}
                    {!!err && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{err}</Text>}
                    {!signedIn && <View style={styles.switchRow}>
                      <Pressable accessibilityRole="button" disabled={busy}
                        onPress={() => { setAdminMode(!adminMode); setErr(null); setFocused(false); setAdminCode(''); }}
                        style={({ pressed }) => [styles.switchButton, pressed && { opacity: .65 }]}>
                        <Text style={styles.secondary}>{adminMode ? '학생 로그인으로' : '관리자이신가요?'}</Text>
                        <EntryIcon name="chevron" color={muted} size={14} />
                      </Pressable>
                    </View>}
                  </View>
                </View>
              </View>

              <View style={styles.footer}>
                <View style={styles.footItem}>
                  <EntryIcon name={Platform.OS === 'web' ? 'browser' : 'lock'} size={14} color={muted} />
                  <Text style={styles.footText}>{Platform.OS === 'web' ? '내려받은 교재는 이 브라우저에 보관됩니다.' : '교재는 기기에 암호화되어 보관됩니다.'}</Text>
                </View>
                <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(privacyUrl)} style={[styles.footItem, { minHeight: 44 }]}>
                  <Text style={styles.footText}>개인정보처리방침</Text><EntryIcon name="external" size={13} color={muted} />
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
