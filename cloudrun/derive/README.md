# derive-materials on Cloud Run

`scripts/derived/generate.py`를 GitHub Actions(`.github/workflows/derive-materials.yml`) 대신 Cloud Run 서비스로 실행한다.
목적: 트리거에 쓰던 fine-grained PAT(`paperly-push`, 30일마다 만료)를 없앤다.

## 구성

```
cloudrun/derive/
  Dockerfile        python:3.12-slim + pypdfium2 + pillow, 빌드 컨텍스트는 저장소 루트
  server.py         HTTP 껍데기: POST /derive 로 generate.py 실행, GET /healthz
  cloudbuild.yaml   이미지 빌드(gcloud builds submit --config)
  deploy.sh         API 사용 설정 → Artifact Registry → 빌드 → Cloud Run 배포
```

- `POST /derive` 헤더
  - `x-orun-key`: `DERIVE_KEY` 환경변수와 같은 값(공유 비밀). 공개 URL 이므로 이게 없으면 403.
  - `x-orun-admin-code`: `docs` Edge Function 의 관리자 코드. 요청마다 Edge Function 이 자기 값을 실어 보내므로
    Cloud Run 에는 저장하지 않는다(없으면 `ORUN_ADMIN_CODE` 환경변수 사용).
  - 본문(선택): `{"only":"<materialId>","force":true,"dry":true,"noZoom":true,"workers":4}`
- 실행은 동기(요청이 끝날 때까지). 한 번 실행이 대기 중인 교재를 모두 처리하므로 호출 한 번이면 충분하다.
  동시 실행은 1개로 제한(실행 중이면 `202 {"busy":true}`).
- 리소스: 4 vCPU / 4 GiB / 동시성 1 / 요청 제한 3,601초 / 최대 인스턴스 1.
  132쪽 교재 한 권이 base(1200·2000px)+zoom(3600px)+단어 좌표까지 약 1~2분, 비용 1센트 미만.
  Cloud Run 무료 한도(월 180,000 vCPU-초)로 한 달 100~500권까지 사실상 0원.

## 배포

```bash
PROJECT=gen-lang-client-0138351456 REGION=asia-northeast3 \
DERIVE_KEY="$(openssl rand -hex 32)" bash cloudrun/derive/deploy.sh
```

그다음 Supabase `orun-docs` 프로젝트 시크릿에 같은 값으로 넣고 `docs` 함수를 재배포한다.

| 시크릿 | 값 |
|---|---|
| `DERIVE_URL` | `https://orun-derive-…run.app` (배포 결과 URL) |
| `DERIVE_KEY` | 위에서 만든 값 |

`GH_DISPATCH_TOKEN` 은 더 이상 쓰지 않는다(지워도 된다).

## Edge Function 변경

`supabase/functions/docs/index.ts` 의 `dispatchDerive()` 만 바뀐다 — GitHub `workflows/dispatches` 호출 대신
`POST {DERIVE_URL}/derive`. 응답은 최대 2초만 기다리고, 나머지는 `EdgeRuntime.waitUntil` 로 이어 받는다
(렌더링이 수 분 걸려도 앱 응답이 늦어지지 않는다). `materials.complete` / `materials.deriveNow` 응답 형태는 그대로.
패치: 이 폴더 밖 `docs-index.patch` (저장소에 커밋할 때 함께 적용).

## 폴백

지금은 업로드 시(`materials.complete`)와 앱의 "지금 생성"(`materials.deriveNow`) 두 경로로만 실행된다.
둘 다 실패하면 다음 업로드까지 대기하므로, 필요하면 Cloud Scheduler 로 30분마다 `POST /derive` 를 걸 수 있다.
그때는 관리자 코드가 필요하므로 `DERIVE_KEY` 와 함께 `x-orun-admin-code` 헤더에 넣거나 Cloud Run 에
`ORUN_ADMIN_CODE` 환경변수를 둔다.

## 테스트

```bash
python3 test/e2e.py   # 가짜 docs 함수 + 실제 PDF 로 다운로드→렌더→업로드→manifest 까지 확인
```
