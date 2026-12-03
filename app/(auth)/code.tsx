import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useLayout } from '@/theme';
import { appleSignInAvailable } from '@/lib/appleAuth';
import { useSession } from '@/store/session';
import { normalizeStudentCode } from '@/utils/codeInput';
import { EntryIcon, GoogleMark } from '@/features/auth/EntryIcons';
import { sage, muted, styles } from '@/features/auth/entryStyles';

const privacyUrl = 'https://nathankim6.github.io/orun-note/privacy.html';

function Action({ title, google = false, busy, disabled = false, onPress }: {
  title: string; google?: boolean; busy: boolean; disabled?: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ busy, disabled: busy || disabled }}
      disabled={busy || disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { opacity: disabled ? .55 : 1, backgroundColor: pressed ? '#3E6052' : sage }]}
    >
      {google && <View style={styles.googleMark}><GoogleMark /></View>}
      <Text style={styles.actionText}>{title}</Text>
      {busy ? <ActivityIndicator color="white" size="small" /> : !google && <EntryIcon name="arrow" size={17} color="white" />}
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
  const rail = width >= 940;
  const sideBySide = width >= 690;
  const railWidth = rail ? (width >= 1230 ? 208 : 174) : 0;
  const outer = width >= 1200 ? 32 : sideBySide ? 23 : 12;
  const sheetWidth = Math.min(1280, width - railWidth - 2 * outer);
  const padding = sideBySide ? Math.max(26, Math.min(66, Math.round(sheetWidth * .055))) : width < 370 ? 18 : 25;
  const inner = Math.max(1, sheetWidth - 2 * padding - 2);
  const textWidth = sideBySide ? Math.max(270, Math.floor(inner * .46)) : inner;
  const titleSize = sideBySide ? Math.min(102, Math.round(sheetWidth * .095)) : width < 370 ? 51 : 62;
  const artWidth = sideBySide ? inner - textWidth : Math.min(400, inner);
  const shortMobile = !sideBySide && height <= 640;
  const showStudent = mode === 'student';
  const signInAdmin = () => { if (adminCode.length >= 4) void run(() => s.signInAdminCode(adminCode)); };
  const linkStudent = () => { if (studentCode.length >= 3) void run(() => s.linkStudent(studentCode)); };
  const changeMode = (toAdmin: boolean) => {
    setAdminMode(toAdmin);
    setErr(null);
    setFocused(false);
    setAdminCode('');
  };
  const openPrivacy = () => { void Linking.openURL(privacyUrl); };
  const title = { student: '학생 로그인', admin: '관리자 로그인', link: '학생 코드 연결', pending: '승인 대기 중' }[mode];
  const description = {
    student: '내 교재를 펼치고 수업 필기와 과제를 이어가세요.',
    admin: '관리자 코드를 입력해 교재와 학생을 관리하세요.',
    link: '옳은영어 숙제 시스템에서 받은 5자리 학생 코드를 입력하세요.',
    pending: s.pendingMessage,
  }[mode];

  return (
    <SafeAreaView style={styles.canvas}>
      <View style={[styles.head, !sideBySide && { minHeight: 55, paddingHorizontal: 16, gap: 12 }]}>
        <View style={styles.brand}>
          <Image accessible={false} source={require('../../assets/orun-study-icon.png')} style={{ width: 35, height: 35, borderRadius: 10 }} />
          <Text style={styles.brandName}>옳은노트</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.crumb}>
          <EntryIcon name="home" size={15} color={muted} />
          <Text style={styles.crumbText}>{showStudent ? '홈' : title}</Text>
        </View>
        {width >= 420 && <Text style={styles.academy}>ORUN ACADEMY</Text>}
      </View>
      <View style={styles.workspace}>
        {rail && <View style={[styles.rail, { width: railWidth }]}>
          <Text style={styles.navHeading}>로그인</Text>
          {signedIn
            ? <View style={[styles.navItem, styles.navActive]}><EntryIcon name="student" color={sage} /><Text style={[styles.navText, styles.navActiveText]}>{title}</Text></View>
            : <>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: showStudent }} disabled={busy} onPress={() => changeMode(false)}
                style={({ pressed }) => [styles.navItem, showStudent && styles.navActive, pressed && { opacity: .7 }]}>
                <EntryIcon name="student" color={showStudent ? sage : muted} size={19} />
                <Text style={[styles.navText, showStudent && styles.navActiveText]}>학생 로그인</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityState={{ selected: adminMode }} disabled={busy} onPress={() => changeMode(true)}
                style={({ pressed }) => [styles.navItem, adminMode && styles.navActive, pressed && { opacity: .7 }]}>
                <EntryIcon name="admin" color={adminMode ? sage : muted} size={19} />
                <Text style={[styles.navText, adminMode && styles.navActiveText]}>관리자 로그인</Text>
              </Pressable>
            </>}
          <View style={styles.railFoot}>
            <Pressable accessibilityRole="link" onPress={openPrivacy} style={styles.navItem}>
              <EntryIcon name="lock" color={muted} size={17} /><Text style={styles.navText}>개인정보처리방침</Text>
            </Pressable>
          </View>
        </View>}
        <KeyboardAvoidingView style={styles.main} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={[styles.scroll, { padding: outer }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
            <View style={[styles.sheet, {
              paddingHorizontal: padding, paddingVertical: sideBySide ? 45 : shortMobile ? 20 : 26,
              flexDirection: sideBySide ? 'row' : 'column', alignItems: sideBySide ? 'center' : 'stretch',
              minHeight: sideBySide ? Math.max(448, Math.min(625, height * .7)) : undefined,
            }]}>
              <View style={[styles.content, { width: textWidth }]}>
                <Text style={[styles.eyebrow, !sideBySide && { fontSize: 16, lineHeight: 23, marginBottom: 6 }]}>옳은영어</Text>
                {showStudent ? <Text accessibilityRole="header" accessibilityLabel="옳은노트 학생 로그인"
                  style={[styles.display, { fontSize: titleSize, lineHeight: Math.ceil(titleSize * .96), letterSpacing: -titleSize * .065 }]}>
                  {'ORUN\n'}<Text style={styles.displaySage}>NOTE</Text>
                </Text> : <Text accessibilityRole="header" style={styles.title}>{title}</Text>}
                <Text style={[styles.body, !sideBySide && { marginTop: 12, fontSize: 14, lineHeight: 22 }]}>{description}</Text>
                {showStudent && <>
                  <View style={[styles.actions, { flexDirection: 'row' }, shortMobile && { marginTop: 13 }]}>
                    <Action title="Google로 계속하기" google busy={busy} onPress={() => void run(s.signInGoogle)} />
                    <Pressable accessibilityRole="button" accessibilityLabel="관리자이신가요?" disabled={busy} onPress={() => changeMode(true)}
                      style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: .72 }]}>
                      <EntryIcon name="admin" size={16} color={sage} /><Text style={styles.secondary}>관리자 로그인</Text>
                    </Pressable>
                  </View>
                  {appleOk && <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                    cornerRadius={11} style={styles.apple} onPress={() => void run(s.signInApple)}
                  />}
                </>}
              {signedIn && <View style={styles.accountRow}>
                <Text numberOfLines={1} style={styles.accountText}>{s.email}</Text>
                <Pressable accessibilityRole="button" disabled={busy} onPress={() => void run(s.signOut)} style={styles.textBtn}>
                  <Text style={styles.switchAccount}>다른 계정</Text>
                </Pressable>
              </View>}

              {(mode === 'link' || mode === 'admin') && <View style={styles.fieldGroup}>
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

              {mode === 'pending' && <View style={styles.fieldGroup}>
                <Action title="다시 확인" busy={busy} onPress={() => void run(s.refreshMe)} />
              </View>}
              {!!err && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{err}</Text>}
                {mode === 'admin' && <Pressable accessibilityRole="button" accessibilityLabel="학생 로그인으로" disabled={busy}
                  onPress={() => changeMode(false)} style={styles.textBtn}>
                  <Text style={styles.switchAccount}>학생 로그인으로</Text><EntryIcon name="chevron" size={14} color={sage} />
                </Pressable>}
              </View>
              {(sideBySide || showStudent) && <View pointerEvents="none" style={[styles.art, {
                width: artWidth, height: Math.round(artWidth * 2 / 3), marginTop: sideBySide ? 0 : 10,
              }]}>
                <Image accessible={false} source={require('../../assets/orun-study-partner.webp')} resizeMode="contain" style={styles.image} />
              </View>}
            </View>
            {showStudent && <View style={styles.help}>
              <View style={styles.guideRow}><EntryIcon name="book" size={16} color={sage} /><Text style={styles.guideTitle}>처음 로그인할 때</Text></View>
              <Text style={styles.guideCopy}>계정으로 로그인한 뒤 옳은영어 숙제 시스템에서 받은 학생 코드를 한 번 연결해 주세요.</Text>
            </View>}
            <View style={styles.foot}>
              <View style={styles.footItem}>
                <EntryIcon name={Platform.OS === 'web' ? 'browser' : 'lock'} size={14} color={muted} />
                <Text style={styles.footText}>{Platform.OS === 'web' ? '내려받은 교재는 이 브라우저에 보관됩니다.' : '교재는 기기에 암호화되어 보관됩니다.'}</Text>
              </View>
              {!rail && <Pressable accessibilityRole="link" onPress={openPrivacy} style={[styles.footItem, { minHeight: 44 }]}>
                <Text style={styles.footText}>개인정보처리방침</Text><EntryIcon name="external" size={13} color={muted} />
              </Pressable>}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}
