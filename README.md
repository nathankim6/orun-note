<div align="center">

# 옳은노트 · Orun Note

**A secure PDF textbook reader and handwriting app for iPad and Android tablets.**

Built with Expo and React Native for ORUN English Academy (옳은영어), Korea.

[![App Store](https://img.shields.io/badge/App_Store-iPad-0D96F6?logo=appstore&logoColor=white)](https://apps.apple.com/kr/app/id6829351204)
[![Google Play](https://img.shields.io/badge/Google_Play-Android_tablet-01875F?logo=googleplay&logoColor=white)](https://play.google.com/store/apps/details?id=com.paperly.study)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[Privacy policy](https://nathankim6.github.io/orun-note/privacy.html) · [Account deletion](https://nathankim6.github.io/orun-note/delete.html) · [OTA notes](docs/ota-updates.md)

</div>

| Library | Annotating an assigned textbook |
| :---: | :---: |
| <img src="docs/screenshots/library.jpg" width="420" alt="Library screen"> | <img src="docs/screenshots/notes.jpg" width="420" alt="Handwriting over a PDF page"> |
| **Dictionary on double tap** | **Sub-textbook split view** |
| <img src="docs/screenshots/dictionary.jpg" width="420" alt="Word lookup panel"> | <img src="docs/screenshots/split.jpg" width="420" alt="Two textbooks side by side"> |

Orun Note (the Expo project and bundle are still named **Paperly**, hence `com.paperly.study`) is the textbook app of ORUN English Academy. Teachers publish textbook PDFs from the academy's homework system and assign them by school, class, or student. A student signs in with Google or Apple, links once with a 5-digit student code, and the assigned books appear in the library. From then on the app is a reading-and-writing tool: pages are rendered on the device, ink lives next to the PDF, and the textbook stays encrypted at rest.

This repository is the complete source of the shipped app. The App Store and Google Play builds are produced from this code by the workflows in `.github/workflows/`.

## In production

| Store | Identifier | Version | Latest release |
| --- | --- | --- | --- |
| [App Store](https://apps.apple.com/kr/app/id6829351204) (iPad, iPadOS 16.4+) | `com.paperly.study` | 1.6.23 | 2026-11-29 |
| [Google Play](https://play.google.com/store/apps/details?id=com.paperly.study) (Android tablets, Galaxy Tab) | `com.paperly.study` | 1.6.22 | 2026-11-30 |

The app is free, and its interface is in Korean (the audience is Korean middle- and high-school students).

## Features

### Library and assignments
- Books assigned to the student's school, class, or account are listed in **내 교재** (My textbooks); a download starts on demand and is stored encrypted.
- Textbooks assigned from the homework system arrive with a cover image; locally imported PDFs (the **+ 내 PDF 추가** button) are kept in the same library.
- Search by title, favourite books, folders, sort by last opened / title / date added, and the last reading position per book.

### Reading
- Real PDF page rendering: **PDFKit** on iOS, **PdfRenderer** on Android (a local Expo module), **pdf.js** on the web preview.
- Vertical scroll, horizontal paging, and two-page spread; pinch and pad zoom, fullscreen, page slider, thumbnails, table of contents, in-document search, bookmarks, and multiple document tabs.
- Server-side pre-rendered page images (**derived pages**) for teacher-uploaded PDFs that are slow to rasterise; the device falls back to its own renderer when none exist. See [`docs/derived-pages.md`](docs/derived-pages.md).

### Handwriting
- Pen, pencil, highlighter (free or straight), stroke eraser and vector (area) eraser, lasso/selection, shapes (line, arrow, rectangle, ellipse, triangle, diamond), text boxes, non-persistent laser pointer, and image insertion.
- Pressure- and tilt-aware strokes for a stylus, with fixed-width and smoothing options; fingers and palms navigate and never ink.
- Undo/redo, clear page, per-page ink **version history** with restore, and **cycles** (회독) so the same book can be solved again on a fresh ink layer.
- Favourite pens, representative colours, and a translucent quick palette that opens from the S Pen barrel button, an Apple Pencil double tap / Pro squeeze, or the pen button in the toolbar. See [`docs/stylus-dial.md`](docs/stylus-dial.md).

### Study tools
- **Dictionary**: double-tap an English word (or select it) to get Korean meanings, IPA, US/UK pronunciation audio, English definitions and synonyms. Lookups are proxied and cached by the server (`dict_cache`).
- **Sub-textbook split view**: a second book (vocabulary list, answer key) in a floating window or side by side, each half paging and zooming independently.
- **Review videos** (보강영상): YouTube lessons assigned to homework passages, played in-app.
- **Homework** (홈워크): the academy's homework site opens inside the app already signed in as the linked student, for reading assignments and audio/photo submissions.

### Admin mode
- Sign in with the admin code or a registered Google account to upload textbook PDFs, set covers, assign to everyone / a school / a class / a student, review student connection requests, unlink changed accounts, manage the admin list, and inspect connection stats and the access log.

## Security and privacy design

The app is meant to replace printed workbooks, so the design assumption is that the device itself is the boundary.

- **Documents are encrypted at rest.** On import the PDF is copied into app-private storage as AES-256-GCM ciphertext, and the plaintext copy from the picker is deleted. On iOS the key is a non-exportable Keychain item (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`) wrapping a per-file key, and files are excluded from backup; on Android a non-exportable Android Keystore key wraps the per-file data key, backup is disabled, and media-library read permissions are blocked. Web/desktop storage is a preview path only.
- **Screen capture is blocked.** Android `FLAG_SECURE` and the iOS secure capture layer stop screenshots, recording, and mirroring while a protected screen is shown; the app switcher shows a cover instead of content. Capture protection is lifted only for an authenticated admin role, and never for the background privacy cover.
- **There is no share or export path.** No share sheet, no file sharing (`UIFileSharingEnabled` and `LSSupportsOpeningDocumentsInPlace` are `false`), and no copy-out of a document.
- **The server is one function.** The public Supabase key has no table access; row-level security is enabled with no policies, and every read and write goes through the `docs` Edge Function, which checks the admin code or the linked student's Google/Apple session. Downloads use short-lived signed URLs (10–15 minutes), and a student can only sign URLs for materials assigned to them.
- **Account deletion** is available in the app and documented at [nathankim6.github.io/orun-note/delete.html](https://nathankim6.github.io/orun-note/delete.html).

## Architecture

```
 iPad / Galaxy Tab / web (Expo + React Native)
        │  HTTPS — the only API surface
        ▼
 Supabase Edge Function `docs`  ──▶  Postgres (RLS, no policies)
        │                            Storage, private bucket `materials`
        │  short-lived signed URLs
        ▼
 device: PDF → AES-256-GCM store (Keychain / Keystore key)
         → native page renderer → ink layer → screen
```

The academy's homework database is read live through the same function (server-side key, no copy), so a student's class, school and roster stay in one place.

| Path | What lives there |
| --- | --- |
| `app/` | expo-router screens: sign-in gate, library, homework, admin, viewer |
| `src/features/viewer/` | page rendering, ink canvas, toolbar, panels, dictionary, sub-documents, stylus palette |
| `src/features/homework/` | the in-app homework web view and its session hand-off |
| `src/store/` | Zustand stores (documents, ink pages/versions, settings) with persistence |
| `modules/pdf-renderer/` | Expo module: encrypted PDF storage and page/word rendering — Swift, Kotlin, pdf.js |
| `modules/stylus-shortcut/` | Expo module for S Pen barrel-button and Apple Pencil gestures |
| `supabase/` | SQL migrations, storage policies, and the `docs` Edge Function |
| `scripts/` | Node test and CI helper scripts, pre-rendered-page generator |
| `docs/` | GitHub Pages site (support, privacy, deletion) plus design notes |
| `desktop/` | optional Electron wrapper around the web build |

## Tech stack

- **App**: Expo SDK 58, React Native 0.88, React 19, TypeScript (strict), expo-router, Zustand, Reanimated, Gesture Handler, SVG.
- **Native**: two local Expo modules — `pdf-renderer` (PDFKit, CryptoKit, Android `PdfRenderer`, AES-256-GCM with Keychain / Keystore) and `stylus-shortcut` (S Pen, Apple Pencil double tap and Pro squeeze).
- **Backend**: Supabase Postgres + Storage + one Deno Edge Function, Google OAuth through Supabase Auth, Sign in with Apple.
- **Delivery**: GitHub Actions builds (APK, Play AAB, iOS/TestFlight, native smoke tests, page-image generator) and `expo-updates` OTA for JS-only patches, pinned by a version policy that only accepts store URLs for the matching channel.

## Getting started

Requires Node 22+, npm, and Xcode or Android Studio for a native build.

```bash
npm install          # postinstall patches two JS libraries this app depends on
npm run web          # Expo web preview (reading only — encryption and capture blocking are native)
npm run ios          # prebuild + run on an iOS simulator or device
npm run android      # prebuild + run on an Android emulator or device
```

On a physical tablet, signing in needs a student code from the academy's homework system, and admin tools need an admin code. The web preview is enough for UI work; encryption, screen-capture blocking, and stylus input only exist in a native build (Expo Go cannot load the local modules — use a development build).

### Backend of your own

The client points at the academy's Supabase project in [`src/lib/config.ts`](src/lib/config.ts) (public URL and publishable key only). A separate deployment needs:

1. a Supabase project with `supabase/migrations/*.sql` applied (tables, RLS, the private `materials` bucket);
2. the `docs` function deployed from `supabase/functions/docs` with the project's `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`;
3. secrets for `ADMIN_CODE`, the academy homework database (`HW_URL`, `HW_KEY`, optional `HW_SCHEMA`), and — only if you use the hourly page-image generator — a GitHub App (`GH_APP_ID`, `GH_APP_INSTALLATION_ID`, `GH_APP_PRIVATE_KEY`);
4. those values replaced in `src/lib/config.ts`.

## Tests and CI

There is no test framework; the logic that can be tested without a device is exercised by small Node scripts that transpile the TypeScript they need and assert on it (31 scripts at the time of writing). The Android workflow runs a fixed list of them before it builds, for example:

```bash
node scripts/test-content-protection.js   # capture policy and its native call ordering
node scripts/test-update-server.js        # update gate, store URL allowlist
npx tsc --noEmit
```

| Workflow | What it does |
| --- | --- |
| `android-apk.yml` | Type-checks, runs the Node test set, builds a signed APK for Galaxy Tab sideloading |
| `play-aab.yml` | Builds the Google Play upload bundle with the same release key |
| `ios.yml` | Unsigned iPad simulator compile check; a manual TestFlight job uploads a signed build |
| `native-smoke.yml`, `viewer-lab.yml` | Emulator/simulator smoke runs and viewer rendering lab (QA only) |
| `derive-materials.yml` | Hourly: renders pre-rendered page images and word boxes for new textbooks |
| `mac-dmg.yml`, `windows-exe.yml` | Optional desktop installers from the web build |

### Over-the-air patches

JS and UI fixes ship without a store review through `expo-updates`: run the `OTA JS patch (expo-updates)` workflow, or `npx eas-cli@latest update --branch production --message "..."`. Native code, permissions, and icons still go through the stores. Setup, behaviour, and rollback are in [`docs/ota-updates.md`](docs/ota-updates.md).

## Roadmap and known limitations

This is a small, actively developed app for one academy, not a general-purpose product. Current open edges:

- **Hardware stylus QA**: S Pen and Apple Pencil gestures are covered by wrapper tests and native compile checks; each release still needs a pass on real Galaxy Tab and iPad hardware (the checklist is in `docs/stylus-dial.md`).
- **Desktop**: the Windows and macOS installers are built from the same web bundle but are not signed or notarised for public distribution (macOS builds are ad-hoc signed).
- **Localisation**: interface strings are Korean only; there is no translation layer yet.
- **Single tenant**: the client is configured for the academy's project. Self-hosting means your own Supabase project and your own content — see above.

## Contributing

Issues and pull requests are welcome. A few things that make a change easy to review:

- Keep the platform boundaries intact: anything that depends on encryption, capture protection, or stylus hardware belongs behind the Expo modules, with a plain-TypeScript core that the Node tests can reach.
- Run `npx tsc --noEmit`, and the scripts under `scripts/` that cover the area you touched, before opening a pull request.
- Never commit keys or signing material. `*.jks`, `*.p8`, `*.p12`, `*.key` and `*.mobileprovision` are ignored, and release secrets live in GitHub Actions secrets.
- Match the existing tone of the Korean UI strings, and note in the PR which device you tested on.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Seongjin Kim (ApexLab). The app is distributed free on both stores.

---

## 한국어 안내

접속 코드 기반 PDF 교재 배포 + 필기 앱 (iPad · Galaxy Tab). Expo / React Native 단일 코드베이스 + Supabase(스토리지 · Edge Function).

- 학생: Google/Apple 로그인 + 옳은영어 숙제 시스템(orunhomework.com) 학생 코드 1회 연결 → 배정된 교재 다운로드(기기 내 암호화) → 필기. 연결된 계정 변경은 관리자 승인 필요
- 관리자(관리자 코드 또는 등록된 Google 계정): 교재 업로드, 전체/학교/반/학생 단위 배정, 학생 연결 상태·승인 요청 처리, 접속 기록
- 학교·반·학생 목록은 orunhomework.com Supabase에서 실시간으로 읽음(복사 없음)
- 서버: `supabase/migrations/` + `supabase/functions/docs` (ADMIN_CODE 시크릿)

```bash
npm install
npx expo start --web      # 브라우저 미리보기 (보안 기능·암호화는 네이티브 전용)
npx expo prebuild         # ios/ android/ 생성 후 Xcode / Android Studio로 실행
```

빌드 (GitHub Actions)
- `Android APK (Galaxy Tab sideload)`: push마다 서명된 APK 아티팩트 생성. 첫 실행 시 생성된 keystore 아티팩트를 보관해 `ANDROID_KEYSTORE_BASE64/PASSWORD/KEY_ALIAS/KEY_PASSWORD` 시크릿으로 넣으면 업데이트 설치가 가능합니다.
- `iOS build (iPad)`: `compile-check`는 서명 없이 컴파일 검증. `testflight` 잡은 수동 실행이며 관련 시크릿이 필요합니다.

잠수함 패치 (expo-updates OTA)
- JS·UI 수정만 스토어 재심사 없이 배포: `OTA JS patch (expo-updates)` 워크플로 실행 또는 `npx eas-cli@latest update --branch production --message "..."`.
- 네이티브 코드·권한·아이콘 변경은 스토어 릴리스. 처음 한 번은 Expo 프로젝트 연결(`EXPO_PROJECT_ID` 변수, `EXPO_TOKEN` 시크릿, `eas channel:create production`)이 필요하고, 그 뒤에 빌드한 버전부터 적용됩니다.
- 설정·동작·롤백: `docs/ota-updates.md`
