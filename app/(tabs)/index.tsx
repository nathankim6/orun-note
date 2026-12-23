import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, Pressable, Text, ActivityIndicator, RefreshControl, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme, useLayout, type, ios } from '@/theme';
import { Button, Card, Chip, Dialog, IconButton, Input, Muted, Row, Sheet, T, ProgressBar, ListItem, Group, SearchField, Segmented, TextButton, Cell } from '@/components/ui';
import { PageHeader, useMargin } from '@/components/Header';
import { Glass, GlassBackground } from '@/components/Glass';
import { COVER_COLORS, useDocsStore } from '@/store/docs';
import { useInkStore } from '@/store/ink';
import { useSession } from '@/store/session';
import { useDerivedProgress, ensureAllDerived } from '@/features/library/derivedDownload';
import { pickAndImportPdf, deleteDocFiles, resolveUri, downloadMaterial, createBlankDoc } from '@/lib/files';
import { PdfPage, BlankPaper } from '@/features/viewer/PdfPage';
import { fmtBytes, timeAgo } from '@/utils/format';
import { Doc } from '@/data/types';
import { Material } from '@/lib/api';
import { showsUltimate } from '@/features/ultimate/config';
import { useUltimateState } from '@/features/ultimate/useUltimateState';

const FRAME = 1.32;
const MAX_WIDTH = 1120;
/** Fits a page of ratio r (h/w) inside a w×(w·FRAME) frame, bottom-aligned. */
const fit = (frameW: number, r: number) => { const fh = frameW * FRAME; return r > FRAME ? { w: fh / r, h: fh } : { w: frameW, h: frameW * r }; };

/** Document thumbnail with a soft shadow (first page or custom cover). */
function Thumb({ doc, width, overlay }: { doc: Doc; width: number; overlay?: React.ReactNode }) {
  const [uri, setUri] = useState<string | null>(null); useEffect(() => { resolveUri(doc).then(setUri); }, [doc.id]);
  const p = doc.pages[0]; const r = p ? p.height / p.width : 1.414; const { w, h } = fit(width, r);
  return (
    <View style={{ width, height: width * FRAME, alignItems: 'center', justifyContent: 'flex-end' }}>
      <View style={[styles.thumbShadow, { width: w, height: h, borderRadius: 8 }]}>
        <View style={{ width: w, height: h, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.12)' }}>
          {doc.coverUri ? <Image source={{ uri: doc.coverUri }} style={{ width: w, height: h }} resizeMode="cover" /> : uri ? <PdfPage uri={uri} index={p?.index ?? 0} width={w} height={h} template={doc.template} /> : doc.template ? <BlankPaper width={w} height={h} template={doc.template} /> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="document-outline" size={28} color={ios.gray3} /></View>}
        </View>
        {overlay}
      </View>
    </View>
  );
}
function NotebookIllustration() {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" style={styles.illustration}>
      <View style={styles.paperBehind} />
      <LinearGradient colors={['#A7B7A2', '#789786', '#506F60']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.notebook}>
        <View style={styles.binding} />
        <View style={styles.bookPlate}><View style={styles.plateLine} /><View style={[styles.plateLine, { width: 16 }]} /></View>
        <Ionicons name={'library-outline'} size={14} color="#EEF3E8" style={{ position: 'absolute', right: 8, bottom: 8 }} />
      </LinearGradient>
    </View>
  );
}
type CompactBookProps = {
  width: number; title: string; label: string; status: string;
  preview: React.ReactNode; onPress: () => void;
  onLongPress?: () => void; onMenu?: () => void; selected?: boolean; busy?: boolean; downloadable?: boolean;
};

function CompactBook({ width, title, label, status, preview, onPress, onLongPress, onMenu, selected, busy, downloadable }: CompactBookProps) {
  const { colors } = useTheme();
  const footer = <View style={styles.compactFooter}>
    {downloadable && <Ionicons name="download-outline" size={13} color={colors.primary} />}
    <Text numberOfLines={1} style={[type.caption, styles.compactStatus, { color: downloadable ? colors.primary : colors.textMuted }]}>{status}</Text>
    {onMenu && <Ionicons name="ellipsis-horizontal" size={15} color={colors.textMuted} />}
  </View>;
  return (
    <View style={[styles.compactTile, { width }, selected && { borderColor: colors.primary }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, busy }} disabled={busy} onPress={onPress} onLongPress={onLongPress} delayLongPress={380} style={({ pressed }) => ({ opacity: pressed ? 0.74 : 1 })}>
        <View style={[styles.compactWell, { height: Math.ceil(width * 1.18) }]}>{preview}</View>
        <Text numberOfLines={2} style={[type.footnote, styles.compactTitle, { color: colors.text }]}>{title}</Text>
        {!onMenu && footer}
      </Pressable>
      {onMenu && <Pressable accessibilityRole="button" accessibilityLabel={`${title} 메뉴`} onPress={onMenu} style={({ pressed }) => ({ backgroundColor: pressed ? colors.cellPressed : 'transparent' })}>{footer}</Pressable>}
    </View>
  );
}

/** Assigned material that is not on this device yet (iCloud-style "download" state). */
function MaterialTile({ m, width, compact, progress, onDownload }: { m: Material; width: number; compact: boolean; progress?: number; onDownload: () => void }) {
  const { colors } = useTheme(); const coverWidth = Math.floor(width * (compact ? 0.80 : 0.70)); const { w, h } = fit(coverWidth, 1.414); const busy = progress != null;
  if (compact) return <CompactBook width={width} title={m.title} label={`${m.title} 다운로드`} status={busy ? `${Math.round((progress ?? 0) * 100)}%` : '받기'} downloadable busy={busy} onPress={onDownload}
    preview={<View style={[styles.compactCover, { width: w, height: h }]}>
      {m.cover_url ? <Image source={{ uri: m.cover_url }} style={{ width: w, height: h }} resizeMode="cover" /> : <>
        <View style={styles.compactSpine} /><Ionicons name="document-text-outline" size={Math.round(w * 0.46)} color="#766D81" />
      </>}
    </View>} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${m.title} 다운로드`} accessibilityState={{ busy }} disabled={busy} onPress={onDownload} style={({ pressed }) => [styles.tile, { width, opacity: pressed ? 0.78 : 1 }]}>
      <View style={[styles.coverWell, { height: width * 1.10 }]}>
        <View style={[styles.thumbShadow, { width: w, height: h, borderRadius: 8 }]}>
          <View style={{ width: w, height: h, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            {m.cover_url ? <Image source={{ uri: m.cover_url }} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h }} resizeMode="cover" /> : <Ionicons name="document-text-outline" size={Math.min(44, w * 0.3)} color={colors.primary} />}
            {busy && <View style={{ position: 'absolute', left: 12, right: 12, bottom: 14 }}><ProgressBar value={progress ?? 0} /></View>}
          </View>
          <View style={styles.cloudBadge}><Ionicons name="cloud-download-outline" size={15} color={ios.blue} /></View>
        </View>
      </View>
      <View style={styles.tileBody}><Text numberOfLines={2} style={[type.subhead, styles.tileTitle, { color: colors.text }]}>{m.title}</Text>
      <Text style={[type.caption, { color: colors.textMuted }]}>{m.pages ? `${m.pages}페이지 · ` : ''}{fmtBytes(m.size)}</Text>
      {busy ? <View style={[styles.getPill, { backgroundColor: 'transparent' }]}><ActivityIndicator size="small" color={ios.blue} /><Text style={[type.caption, { color: ios.blue, fontWeight: '600', marginLeft: 6 }]}>받는 중 {Math.round((progress ?? 0) * 100)}%</Text></View>
        : <View style={styles.getPill}><Text style={[type.footnote, { color: ios.blue, fontWeight: '700' }]}>다운로드</Text></View>}</View>
    </Pressable>
  );
}

export default function Library() {
  const { colors } = useTheme(); const router = useRouter(); const insets = useSafeAreaInsets(); const m = useMargin();
  const { isTablet, width: viewportWidth } = useLayout();
  const [contentWidth, setContentWidth] = useState(0);
  const narrow = contentWidth < 540;
  const { docs, folders, remove, createFolder, deleteFolder, moveToFolder, update, openTab, showToast } = useDocsStore(); const inkPages = useInkStore((s) => s.pages);
  const { role, label, student, materials, refreshMaterials, materialsAt, cred } = useSession();
  const ultimate = useUltimateState(role === 'student' ? student?.code : null);
  const studentPhone = role === 'student' && !isTablet && viewportWidth < 1000;
  const [folder, setFolder] = useState<'all' | 'fav' | string>('all'); const [q, setQ] = useState(''); const [select, setSelect] = useState(false); const [selected, setSelected] = useState<string[]>([]); const [sort, setSort] = useState<'recent' | 'title' | 'added'>('recent');
  const [folderSheet, setFolderSheet] = useState(false); const [newFolder, setNewFolder] = useState(''); const [confirmDel, setConfirmDel] = useState(false); const [busy, setBusy] = useState<string | null>(null); const [rename, setRename] = useState<Doc | null>(null); const [renameText, setRenameText] = useState(''); const [refreshing, setRefreshing] = useState(false); const [dl, setDl] = useState<Record<string, number>>({}); const [netErr, setNetErr] = useState<string | null>(null); const [newPage, setNewPage] = useState(false); const [newTitle, setNewTitle] = useState('');
  const [menuDoc, setMenuDoc] = useState<Doc | null>(null);
  const refresh = async () => { setRefreshing(true); try { await refreshMaterials(); setNetErr(null); } catch (e: any) { setNetErr(e?.message ?? '교재 목록을 불러오지 못했어요'); } finally { setRefreshing(false); } };
  useEffect(() => { refresh(); }, [role]);
  // pre-rendered pages for already-downloaded materials (docs/derived-pages.md): fills in quietly, one book at a time
  const derivedProgress = useDerivedProgress((s) => s.byMaterial);
  useEffect(() => { if (role) void ensureAllDerived(cred()); }, [role, Object.keys(docs).length]);
  const localByMaterial = useMemo(() => Object.fromEntries(Object.values(docs).filter((d) => d.materialId).map((d) => [d.materialId!, d])), [docs]);
  const pending = useMemo(() => materials.filter((mm) => !localByMaterial[mm.id]), [materials, localByMaterial]);
  const qn = q.normalize('NFC').trim().toLowerCase();
  // Not-downloaded materials follow the chosen order too (title / newest upload); "최근 열람순" keeps them first as new arrivals.
  const pendingShown = useMemo(() => (folder === 'all' ? pending.filter((mm) => !qn || String(mm.title ?? '').normalize('NFC').toLowerCase().includes(qn)) : []).slice().sort((a, b) => sort === 'title' ? String(a.title ?? '').normalize('NFC').localeCompare(String(b.title ?? '').normalize('NFC'), 'ko') : String(b.created_at ?? '').localeCompare(String(a.created_at ?? ''))), [pending, folder, qn, sort]);
  const list = useMemo(() => Object.values(docs).filter((d) => (folder === 'all' ? true : folder === 'fav' ? d.favorite : d.folderId === folder) && (!q || d.title.normalize('NFC').toLowerCase().includes(q.normalize('NFC').toLowerCase()) || d.fileName.normalize('NFC').toLowerCase().includes(q.normalize('NFC').toLowerCase()))).sort((a, b) => sort === 'title' ? a.title.normalize('NFC').localeCompare(b.title.normalize('NFC'), 'ko') : sort === 'added' ? (b.createdAt > a.createdAt ? 1 : -1) : ((b.lastOpenedAt ?? b.createdAt) > (a.lastOpenedAt ?? a.createdAt) ? 1 : -1)), [docs, folder, q, sort]);
  const gap = studentPhone ? 6 : narrow ? 12 : 18;
  const columns = studentPhone ? 4 : contentWidth >= 520 ? Math.max(3, Math.floor((contentWidth + gap) / (171 + gap))) : 2;
  const tileW = Math.max(1, Math.floor((contentWidth - (columns - 1) * gap) / columns));
  const recent = Object.values(docs).filter((d) => d.lastOpenedAt).sort((a, b) => (b.lastOpenedAt! > a.lastOpenedAt! ? 1 : -1))[0];
  const strokeCount = (d: Doc) => Object.entries(inkPages).filter(([k]) => k.startsWith(d.id + ':')).reduce((a, [, p]) => a + p.strokes.length, 0);
  const doImport = async () => { try { setBusy('PDF 가져오는 중...'); const d = await pickAndImportPdf(); setBusy(null); if (d) { showToast(`'${d.title}' 추가됨 · ${d.pageCount}페이지 · 이 기기에만 저장돼요`); openTab(d.id); router.push(`/viewer/${d.id}`); } } catch (e: any) { setBusy(null); showToast('PDF를 열 수 없어요: ' + (e?.message ?? '알 수 없는 오류')); } };
  const doDownload = async (mm: Material) => { setDl((s) => ({ ...s, [mm.id]: 0 })); try { const d = await downloadMaterial(cred(), mm.id, mm.title, (p) => setDl((s) => ({ ...s, [mm.id]: p })), mm.cover_url); showToast(`'${d.title}' 받기 완료 · ${d.pageCount}페이지`); } catch (e: any) { showToast('받기 실패: ' + (e?.message ?? '')); } finally { setDl((s) => { const n = { ...s }; delete n[mm.id]; return n; }); } };
  const open = (d: Doc) => { openTab(d.id); router.push(`/viewer/${d.id}`); };
  const toggleSel = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const who = label || (role === 'admin' ? '관리자' : '학생');
  const newNote = () => { setNewTitle(`새 노트 ${new Date().getMonth() + 1}/${new Date().getDate()}`); setNewPage(true); };
  const libraryEmpty = !q && folder === 'all';
  const subtitle = `${who}${student && !narrow ? ` · ${student.school_name} ${student.grade_name}` : ''} · 받은 교재 ${Object.keys(localByMaterial).length}권${pending.length ? ` · 받기 대기 ${pending.length}권` : ''}`;
  return (
    <GlassBackground>
      <PageHeader title="내 교재" subtitle={subtitle} contentMaxWidth={MAX_WIDTH} right={<>
        <IconButton icon="create-outline" size={22} color={ios.blue} onPress={newNote} label="새 노트" />
        {!narrow && <IconButton icon="refresh" size={21} color={ios.blue} onPress={refresh} label="새로고침" />}
        {/* Students and admins can add their own PDFs; the file and its ink stay on this device only. */}
        <Pressable accessibilityRole="button" accessibilityLabel="내 PDF 추가" onPress={doImport} disabled={!!busy} style={({ pressed }) => [styles.addPill, { opacity: busy ? 0.5 : pressed ? 0.75 : 1 }]}><Ionicons name="add" size={19} color="#fff" /><Text style={[type.subhead, { color: '#fff', fontWeight: '600' }]}>{narrow ? 'PDF' : '내 PDF 추가'}</Text></Pressable>
      </>} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: m, paddingTop: 6, paddingBottom: select ? 110 : 60 }} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
        <View style={{ width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' }} onLayout={(e) => setContentWidth(e.nativeEvent.layout.width)}>
        <SearchField value={q} onChangeText={setQ} placeholder="교재 제목으로 찾기" style={{ marginBottom: 16 }} />
        {busy && <Card style={{ marginBottom: 12 }}><Row><ActivityIndicator color={colors.primary} /><T>{busy}</T></Row></Card>}
        {netErr && <Card style={{ marginBottom: 12 }}><Row><Ionicons name="wifi-outline" size={20} color={ios.orange} /><Muted variant="subhead" style={{ flex: 1 }}>{netErr} · 받아둔 교재는 오프라인에서도 열 수 있어요</Muted><TextButton title="다시 시도" onPress={refresh} size={15} /></Row></Card>}
        {recent && !q && folder === 'all' && (
          <Pressable accessibilityRole="button" accessibilityLabel={`${recent.title} 이어서 보기`} onPress={() => open(recent)} style={({ pressed }) => [styles.resume, studentPhone && styles.smallResume, { opacity: pressed ? 0.85 : 1 }]}>
            <Thumb doc={recent} width={studentPhone ? 34 : 56} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[type.footnote, { color: colors.primary, fontWeight: '600' }]}>이어서 보기 · {timeAgo(recent.lastOpenedAt!)}</Text>
              <Text numberOfLines={1} style={[studentPhone ? type.h3 : type.title3, { color: colors.text, marginTop: 3 }]}>{recent.title}</Text>
              {!studentPhone && <><View style={{ marginTop: 7, maxWidth: 420 }}><ProgressBar value={(recent.lastPage + 1) / recent.pageCount} /></View>
              <Text style={[type.caption, { color: colors.textMuted, marginTop: 5 }]}>{recent.lastPage + 1}/{recent.pageCount}p · {recent.cycle}회독 · 필기 {strokeCount(recent)}획</Text></>}
            </View>
            <View style={styles.playBtn}><Ionicons name="play" size={17} color="#fff" style={{ marginLeft: 2 }} /></View>
          </Pressable>)}
        {showsUltimate(role, ultimate.enrolled) && !q && folder === 'all' && (
          <Pressable accessibilityRole="button" accessibilityLabel="옳은보카 얼티밋 열기 · 연습, 시험, 전자책" onPress={() => router.push('/ultimate')} style={({ pressed }) => [styles.ultimate, { opacity: pressed ? 0.85 : 1 }]}>
            <View style={styles.ultimateIcon}><Ionicons name="sparkles-outline" size={22} color="#fff" /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text numberOfLines={1} style={[type.h3, { color: colors.text }]}>옳은보카 얼티밋</Text>
              <Text numberOfLines={1} style={[type.footnote, { color: colors.textMuted, marginTop: 2 }]}>오늘의 단어 연습 · 시험 · 전자책</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={ios.gray3} />
          </Pressable>)}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -m }} contentContainerStyle={{ paddingHorizontal: m, paddingVertical: 4, alignItems: 'center' }}>
          <Chip label="전체" active={folder === 'all'} onPress={() => setFolder('all')} /><Chip label="즐겨찾기" icon="star" active={folder === 'fav'} onPress={() => setFolder('fav')} />
          {folders.map((f) => <Chip key={f.id} label={f.name} icon="folder" color={f.color} active={folder === f.id} onPress={() => setFolder(f.id)} />)}
          <Chip label="폴더 추가" icon="add" onPress={() => { setSelected([]); setFolderSheet(true); }} />
        </ScrollView>
        <View style={{ flexDirection: narrow ? 'column' : 'row', alignItems: narrow ? 'stretch' : 'center', justifyContent: 'space-between', gap: 8, marginTop: 12, marginBottom: 16 }}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            <Text style={[type.h3, { color: colors.text }]}>교재 {list.length + pendingShown.length}권</Text>
            {!narrow && materialsAt ? <Text style={[type.footnote, { color: colors.textMuted }]}>{timeAgo(materialsAt)} 갱신</Text> : null}
            {list.length > 0 || select ? <TextButton title={select ? '완료' : '선택'} size={14} bold={select} onPress={() => { setSelect(!select); setSelected([]); }} /> : null}
            {folder !== 'all' && folder !== 'fav' && <TextButton title="폴더 삭제" color={ios.red} size={13} onPress={() => { deleteFolder(folder); setFolder('all'); }} />}
          </Row>
          <Segmented size="small" style={{ width: narrow ? undefined : 280 }} value={sort} onChange={setSort} items={[{ k: 'recent', label: '최근 열람순' }, { k: 'title', label: '제목순' }, { k: 'added', label: '추가순' }]} />
        </View>
        {list.length === 0 && pendingShown.length === 0 ? (
          <Glass radius={24} border><View style={[styles.emptyPanel, { paddingVertical: narrow ? 30 : 46 }]}>
            {libraryEmpty ? <NotebookIllustration /> : <View style={styles.emptyIcon}><Ionicons name={q ? 'search-outline' : folder === 'fav' ? 'star-outline' : 'folder-open-outline'} size={28} color={colors.primary} /></View>}
            <Text style={[type.title3, { color: colors.text, marginTop: 14, textAlign: 'center' }]}>{q ? '검색 결과 없음' : folder === 'fav' ? '즐겨찾기한 교재가 없어요' : folder !== 'all' ? '이 폴더는 비어 있어요' : role === 'admin' ? '아직 교재가 없어요' : '배정된 교재가 아직 없어요'}</Text>
            <Text style={[type.subhead, styles.emptyMessage, { color: colors.textMuted }]}>{q ? '다른 제목이나 파일 이름으로 검색해 보세요.' : folder === 'fav' ? '교재 메뉴에서 별을 누르면 여기에 모여요.' : folder !== 'all' ? '교재를 선택한 뒤 ‘폴더 이동’을 눌러 보세요.' : role === 'admin' ? '관리자 탭에서 교재를 올리고 학생에게 배정할 수 있어요.' : '선생님이 배정한 교재가 여기에 모여요. 내 PDF를 가져와 이 기기에서 필기할 수도 있어요.'}</Text>
            {libraryEmpty && <Row style={styles.emptyActions}>{role === 'admin' && <Button small title="교재 관리" variant="secondary" onPress={() => router.push('/(tabs)/admin')} />}<Button small title="내 PDF 추가" icon="add" onPress={doImport} disabled={!!busy} /></Row>}
            {!!q && <TextButton title="검색어 지우기" size={15} onPress={() => setQ('')} />}
          </View></Glass>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: studentPhone ? 10 : 26 }}>
            {contentWidth > 0 && pendingShown.map((mm) => <MaterialTile key={'m' + mm.id} m={mm} width={tileW} compact={studentPhone} progress={dl[mm.id]} onDownload={() => (select ? showToast('받은 교재만 선택할 수 있어요 · 먼저 받아 주세요') : doDownload(mm))} />)}
            {contentWidth > 0 && list.map((d) => {
              const sel = selected.includes(d.id);
              const ink = strokeCount(d);
              const pct = d.lastOpenedAt ? Math.round(((d.lastPage + 1) / d.pageCount) * 100) : null;
              if (studentPhone) {
                const dp = d.materialId ? derivedProgress[d.materialId] : undefined;
                const status = dp?.total && dp.state !== 'done' && dp.state !== 'error'
                  ? (dp.state === 'deferred' ? 'Wi-Fi 대기' : `${Math.round(dp.done / dp.total * 100)}%`)
                  : pct != null ? `${pct}%` : `${d.pageCount}쪽`;
                return <CompactBook key={d.id} width={tileW} title={d.title} label={d.title} status={status} selected={select ? sel : undefined}
                  onPress={() => select ? toggleSel(d.id) : open(d)} onLongPress={() => select ? toggleSel(d.id) : setMenuDoc(d)} onMenu={select ? undefined : () => setMenuDoc(d)}
                  preview={<><Thumb doc={d} width={Math.floor(tileW * 0.80)} />
                    {select ? <View style={[styles.smallMark, { backgroundColor: sel ? colors.primary : '#FFF', borderColor: sel ? colors.primary : colors.textMuted }]}>{sel && <Ionicons name="checkmark" size={12} color="#FFF" />}</View>
                      : d.favorite && <View style={styles.smallMark}><Ionicons name="star" size={11} color="#926A1C" /></View>}
                  </>} />;
              }
              return (
              <View key={d.id} style={[styles.tile, { width: tileW }, select && sel && { borderColor: colors.primary }]}>
                <Pressable accessibilityRole="button" accessibilityLabel={d.title} accessibilityState={select ? { selected: sel } : undefined} onPress={() => (select ? toggleSel(d.id) : open(d))} onLongPress={() => (select ? toggleSel(d.id) : setMenuDoc(d))} delayLongPress={380} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.78 : 1 })}>
                <View style={[styles.coverWell, { height: tileW * 1.10 }]}><Thumb doc={d} width={Math.floor(tileW * 0.70)} overlay={<>
                  {d.favorite && <View style={[styles.cornerBadge, { left: 6 }]}><Ionicons name="star" size={13} color={ios.yellow} /></View>}
                  {select && <View style={[styles.check, sel ? { backgroundColor: ios.blue, borderColor: '#fff' } : { backgroundColor: 'rgba(255,255,255,0.9)', borderColor: ios.gray3 }]}>{sel && <Ionicons name="checkmark" size={15} color="#fff" />}</View>}
                </>} /></View>
                <View style={styles.tileBody}>
                <Text numberOfLines={2} style={[type.subhead, styles.tileTitle, { color: colors.text }]}>{d.title}</Text>
                <Text numberOfLines={1} style={[type.caption, { color: colors.textMuted }]}>{d.pageCount}페이지 · {fmtBytes(d.size)}</Text>
                {(() => { const dp = d.materialId ? derivedProgress[d.materialId] : undefined; if (!dp || dp.state === 'done' || dp.state === 'error' || !dp.total) return null; return <View style={{ width: '80%', marginTop: 4, alignItems: 'center' }}><ProgressBar value={dp.done / dp.total} /><Text numberOfLines={1} style={[type.caption, { color: ios.blue, textAlign: 'center', marginTop: 2 }]}>{dp.state === 'deferred' ? '선명한 페이지는 Wi-Fi에서 받아요' : `선명한 페이지 받는 중 ${Math.round((dp.done / dp.total) * 100)}%`}</Text></View>; })()}
                {(pct != null || ink > 0 || !d.materialId || d.maxCycle > 1) && <Text numberOfLines={1} style={[type.caption, { color: colors.textMuted }]}>{[pct != null ? `${pct}% 읽음` : null, ink > 0 ? '필기' : null, d.maxCycle > 1 ? `${d.cycle}회독` : null, !d.materialId ? '내 파일' : null].filter(Boolean).join(' · ')}</Text>}
                </View>
                </Pressable>
                {!select && <Pressable accessibilityRole="button" accessibilityLabel={`${d.title} 메뉴`} onPress={() => setMenuDoc(d)} style={({ pressed }) => [styles.menuTarget, { opacity: pressed ? 0.65 : 1 }]}><View style={styles.moreBtn}><Ionicons name="ellipsis-horizontal" size={16} color={colors.text} /></View></Pressable>}
              </View>); })}
          </View>)}
        </View>
      </ScrollView>
      {select && (
        <View style={[styles.selectBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          <TextButton title="폴더 이동" disabled={!selected.length} onPress={() => setFolderSheet(true)} />
          <Text style={[type.bodyBold, { color: colors.text }]}>{selected.length ? `${selected.length}개 선택` : '항목 선택'}</Text>
          <TextButton title="기기에서 삭제" color={ios.red} disabled={!selected.length} onPress={() => setConfirmDel(true)} />
        </View>)}
      <Sheet visible={!!menuDoc} onClose={() => setMenuDoc(null)} title={menuDoc?.title} grouped height={520}>
        {menuDoc && <>
          <Group>
            <ListItem icon="book-outline" title="열기" onPress={() => { const d = menuDoc; setMenuDoc(null); open(d); }} chevron={false} />
            <ListItem icon={menuDoc.favorite ? 'star' : 'star-outline'} title={menuDoc.favorite ? '즐겨찾기에서 제거' : '즐겨찾기에 추가'} chevron={false} onPress={() => { update(menuDoc.id, { favorite: !menuDoc.favorite }); setMenuDoc(null); }} />
            <ListItem icon="pencil" title="이름 변경" chevron={false} onPress={() => { const d = menuDoc; setMenuDoc(null); setRename(d); setRenameText(d.title); }} />
            <ListItem icon="folder-outline" title="폴더로 이동" chevron={false} onPress={() => { const d = menuDoc; setMenuDoc(null); setSelected([d.id]); setFolderSheet(true); }} />
          </Group>
          <Group><ListItem icon="trash-outline" title="기기에서 삭제" danger chevron={false} onPress={() => { const d = menuDoc; setMenuDoc(null); setSelected([d.id]); setConfirmDel(true); }} /></Group>
          <Text style={[type.footnote, { color: colors.textMuted, textAlign: 'center', marginTop: 6 }]}>{menuDoc.pageCount}페이지 · {fmtBytes(menuDoc.size)}{menuDoc.materialId ? ' · 배정된 교재' : ' · 이 기기에만 저장된 내 파일'}</Text>
        </>}
      </Sheet>
      <Sheet visible={newPage} onClose={() => setNewPage(false)} title="새 노트" grouped height={560}>
        <Input label="이름" value={newTitle} onChangeText={setNewTitle} style={{ backgroundColor: '#fff' }} />
        <Text style={[type.footnote, { color: colors.textMuted, marginBottom: 12, marginLeft: 4 }]}>종이를 고르면 3페이지로 시작해요. 마지막 페이지에서 더 밀거나 하단 + 버튼으로 페이지를 늘릴 수 있어요.</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>{([['plain', '빈 페이지'], ['lined', '줄'], ['narrowLined', '좁은 줄'], ['wideLined', '넓은 줄'], ['grid', '격자'], ['narrowGrid', '좁은 격자'], ['dot', '점'], ['oxford', '옥스퍼드'], ['music', '음악']] as const).map(([k, l]) => <Pressable key={k} onPress={() => { const d = createBlankDoc(newTitle.trim() || '새 노트', k, 3); setNewPage(false); showToast(`'${d.title}' 만들었어요`); openTab(d.id); router.push(`/viewer/${d.id}`); }} style={({ pressed }) => ({ width: 92, alignItems: 'center', opacity: pressed ? 0.6 : 1 })}><View style={[styles.thumbShadow, { borderRadius: 6 }]}><View style={{ width: 64, height: 84, borderRadius: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.12)', backgroundColor: '#fff', overflow: 'hidden' }}><BlankPaper width={64} height={84} template={k} /></View></View><Text style={[type.footnote, { color: colors.text, marginTop: 7 }]}>{l}</Text></Pressable>)}</View>
      </Sheet>
      <Sheet visible={folderSheet} onClose={() => { setFolderSheet(false); if (!select) setSelected([]); }} title={selected.length ? '폴더로 이동' : '폴더'} grouped>
        {(folders.length > 0 || selected.length > 0) && <Group>
          {folders.map((f) => <ListItem key={f.id} icon="folder" iconColor={f.color} title={f.name} onPress={() => { if (selected.length) { moveToFolder(selected, f.id); setSelected([]); setSelect(false); showToast(`${f.name}(으)로 이동했어요`); } else setFolder(f.id); setFolderSheet(false); }} />)}
          {selected.length > 0 && <ListItem icon="folder-open-outline" iconColor={ios.gray} title="폴더에서 꺼내기" onPress={() => { moveToFolder(selected, undefined); setSelected([]); setSelect(false); setFolderSheet(false); }} />}
        </Group>}
        <Group header="새 폴더"><Cell><Row><View style={{ flex: 1 }}><Input placeholder="새 폴더 이름" value={newFolder} onChangeText={setNewFolder} style={{ marginBottom: -12 }} /></View><Button small title="만들기" onPress={() => { if (!newFolder.trim()) return; const id = createFolder(newFolder.trim(), COVER_COLORS[folders.length % COVER_COLORS.length]); if (selected.length) { moveToFolder(selected, id); setSelected([]); setSelect(false); } setNewFolder(''); setFolderSheet(false); }} /></Row></Cell></Group>
      </Sheet>
      <Sheet visible={!!rename} onClose={() => setRename(null)} title="이름 변경" grouped height={330}>
        <Input value={renameText} onChangeText={setRenameText} autoFocus style={{ backgroundColor: '#fff' }} />
        <Text style={[type.footnote, { color: colors.textMuted, marginLeft: 4, marginBottom: 8 }]}>태그 색</Text>
        <Row gap={12} style={{ marginBottom: 18, paddingLeft: 4 }}>{COVER_COLORS.slice(0, 7).map((c) => <Pressable key={c} accessibilityLabel={`색 ${c}`} onPress={() => rename && update(rename.id, { coverColor: c })} style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: c, borderWidth: 3, borderColor: rename && docs[rename.id]?.coverColor === c ? 'rgba(0,0,0,0.28)' : 'transparent' }} />)}</Row>
        <Button title="저장" onPress={() => { if (rename) update(rename.id, { title: renameText.trim() || rename.title }); setRename(null); }} />
      </Sheet>
      <Dialog visible={confirmDel} title="기기에서 삭제할까요?" message="이 기기의 파일과 필기가 삭제됩니다. 배정된 교재는 다시 받을 수 있지만 필기는 복구되지 않습니다." onClose={() => { setConfirmDel(false); if (!select) setSelected([]); }} actions={[{ label: '취소', onPress: () => { setConfirmDel(false); if (!select) setSelected([]); } }, { label: '삭제', variant: 'danger', onPress: async () => { for (const id of selected) { const d = docs[id]; if (d) { await deleteDocFiles(d); useInkStore.getState().clearPackage(d.id + ':'); remove(id); } } setSelected([]); setSelect(false); setConfirmDel(false); showToast('삭제했어요'); } }]} />
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  ultimate: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(60,60,67,0.18)' },
  ultimateIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#3E6B57', alignItems: 'center', justifyContent: 'center' },
  compactTile: { minWidth: 0, borderRadius: 9, overflow: 'hidden', backgroundColor: 'rgba(255,254,250,0.87)', borderWidth: 1, borderColor: '#DFDED6' },
  compactWell: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFEEE7', overflow: 'hidden' },
  compactCover: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#E6E0EC', borderColor: '#C6BECA', borderWidth: 1, borderRadius: 4 },
  compactSpine: { position: 'absolute', left: 4, top: 0, bottom: 0, width: 1, backgroundColor: '#C3BACA' },
  compactTitle: { paddingTop: 5, paddingHorizontal: 4, minHeight: 37, lineHeight: 16, fontSize: 12, fontWeight: '600' },
  compactFooter: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 2, paddingHorizontal: 5 },
  compactStatus: { fontSize: 11, lineHeight: 15, flexShrink: 1, minWidth: 0 },
  smallMark: { position: 'absolute', right: 3, bottom: 3, width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderRadius: 9, borderWidth: 1, borderColor: '#D9D5C0', backgroundColor: '#FFFEF7' },
  smallResume: { gap: 11, paddingVertical: 9, paddingHorizontal: 12, marginBottom: 12, borderRadius: 15 },
  thumbShadow: { backgroundColor: '#fff', shadowColor: '#62594E', shadowOpacity: 0.19, shadowRadius: 9, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  tile: { backgroundColor: 'rgba(255,255,255,0.87)', borderRadius: 18, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(130,119,108,0.24)' },
  coverWell: { backgroundColor: 'rgba(235,232,226,0.8)', alignItems: 'center', justifyContent: 'center' },
  tileBody: { paddingHorizontal: 13, paddingTop: 11, paddingBottom: 14, gap: 3 },
  tileTitle: { fontWeight: '600', marginBottom: 2 },
  emptyPanel: { alignItems: 'center', paddingHorizontal: 24 },
  emptyIcon: { width: 62, height: 62, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EAE5EF' },
  emptyMessage: { textAlign: 'justify', marginTop: 8, maxWidth: 330 },
  emptyActions: { flexWrap: 'wrap', justifyContent: 'center', marginTop: 20 },
  illustration: { width: 108, height: 98, alignItems: 'center', justifyContent: 'center' },
  paperBehind: { position: 'absolute', left: 34, top: 11, width: 57, height: 79, borderRadius: 6, borderWidth: 1, borderColor: '#D7D3CB', backgroundColor: '#FFFCF5', transform: [{ rotate: '12deg' }] },
  notebook: { width: 64, height: 84, borderRadius: 7, transform: [{ rotate: '-11deg' }], borderWidth: 1, borderColor: '#778F7B', shadowColor: '#536851', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.21, shadowRadius: 6 },
  binding: { position: 'absolute', top: 0, bottom: 0, left: 6, width: 2, backgroundColor: 'rgba(234,243,226,0.65)' },
  bookPlate: { marginLeft: 16, marginTop: 17, width: 37, height: 18, borderRadius: 2, gap: 3, paddingLeft: 5, justifyContent: 'center', backgroundColor: '#F1F1E5' },
  plateLine: { width: 23, height: 1, backgroundColor: '#84947D' },
  cloudBadge: { position: 'absolute', top: 6, right: 6, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  getPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', marginTop: 5, paddingHorizontal: 10, minHeight: 26, borderRadius: 10, backgroundColor: '#E6EEE5' },
  addPill: { flexDirection: 'row', alignItems: 'center', gap: 3, minHeight: 44, paddingLeft: 11, paddingRight: 14, marginLeft: 4, borderRadius: 15, backgroundColor: ios.blue },
  resume: { flexDirection: 'row', alignItems: 'center', gap: 18, backgroundColor: 'rgba(233,239,229,0.94)', borderColor: 'rgba(115,138,114,0.27)', borderWidth: 1, borderRadius: 21, padding: 19, marginBottom: 18 },
  playBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: ios.blue, alignItems: 'center', justifyContent: 'center' },
  cornerBadge: { position: 'absolute', top: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  menuTarget: { position: 'absolute', right: 0, top: 0, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  moreBtn: { width: 29, height: 29, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.94)', borderWidth: 1, borderColor: '#DED9D0', alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', right: 6, bottom: 6, width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  selectBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'rgba(252,250,245,0.97)', borderTopWidth: 1, borderTopColor: 'rgba(123,123,112,0.23)' },
});
