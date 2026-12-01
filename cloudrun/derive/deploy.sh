#!/usr/bin/env bash
# 옳은Note 교재 변환 서버를 Cloud Run 에 배포한다 (저장소 루트에서 실행).
#
#   PROJECT=gen-lang-client-0138351456 REGION=asia-northeast3 \
#   DERIVE_KEY="$(openssl rand -hex 32)" bash cloudrun/derive/deploy.sh
#
# 전제: 결제 계정이 살아 있는 GCP 프로젝트 + Cloud Run/Cloud Build/Artifact Registry 사용 권한.
set -euo pipefail

PROJECT="${PROJECT:-gen-lang-client-0138351456}"
REGION="${REGION:-asia-northeast3}"
SERVICE="${SERVICE:-orun-derive}"
REPO="derive"
TAG="$(date +%Y%m%d-%H%M%S)"
IMG="${REGION}-docker.pkg.dev/${PROJECT}/${REPO}/materials:${TAG}"
DERIVE_KEY="${DERIVE_KEY:?DERIVE_KEY 를 지정하세요 (docs 함수의 DERIVE_KEY 시크릿과 같은 값)}"

echo "== APIs"
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project "$PROJECT"

echo "== Artifact Registry"
gcloud artifacts repositories describe "$REPO" --location "$REGION" --project "$PROJECT" >/dev/null 2>&1 \
  || gcloud artifacts repositories create "$REPO" --repository-format=docker --location "$REGION" --project "$PROJECT"

echo "== build $IMG"
gcloud builds submit --project "$PROJECT" --config cloudrun/derive/cloudbuild.yaml --substitutions="_IMG=${IMG}" .

echo "== deploy $SERVICE"
gcloud run deploy "$SERVICE" \
  --project "$PROJECT" --region "$REGION" --platform managed --image "$IMG" \
  --allow-unauthenticated \
  --memory 4Gi --cpu 4 --concurrency 1 --max-instances 1 --timeout 3601 \
  --set-env-vars "DERIVE_WORKERS=4,DERIVE_TIMEOUT=3300,DERIVE_KEY=${DERIVE_KEY}"

URL="$(gcloud run services describe "$SERVICE" --project "$PROJECT" --region "$REGION" --format='value(status.url)')"
echo "== service URL: $URL"
echo "   healthz: $(curl -s "${URL}/healthz")"
echo
echo "다음: Supabase orun-docs 시크릿에 DERIVE_URL=${URL}, DERIVE_KEY=<같은 값> 를 넣고 docs 함수를 재배포하세요."
