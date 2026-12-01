# 옳은Note 교재 페이지 이미지 변환 서버 (Cloud Run)
#
# 빌드 컨텍스트는 저장소 루트다 (scripts/derived/generate.py 를 함께 넣기 위해):
#   gcloud builds submit --config cloudrun/derive/cloudbuild.yaml --substitutions=_IMG=... .
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8080 \
    DERIVE_WORKERS=4 \
    DERIVE_TIMEOUT=3300

RUN apt-get update \
 && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 \
 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir pypdfium2 pillow

WORKDIR /app
COPY scripts/derived/generate.py /app/scripts/derived/generate.py
# generate.py 는 anon 키를 src/lib/config.ts 에서도 읽는다(공개 값). 파일이 없으면 실패하므로 함께 넣는다.
COPY src/lib/config.ts /app/src/lib/config.ts
COPY cloudrun/derive/server.py /app/server.py

CMD ["python3", "/app/server.py"]
