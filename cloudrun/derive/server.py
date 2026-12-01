"""옳은Note 교재 PDF → 페이지 이미지·단어 좌표 변환 서버 (Cloud Run).

GitHub Actions `derive-materials.yml`(scripts/derived/generate.py)을 그대로 실행하는 얇은 HTTP 껍데기다.
문서: docs/derived-pages.md

엔드포인트
  GET  /healthz   상태(실행 중 여부, 마지막 결과)
  POST /derive    변환 시작 (동기 실행, 최대 DERIVE_TIMEOUT 초)
                  헤더 x-orun-key: DERIVE_KEY (필수)
                  헤더 x-orun-admin-code: 옳은Note docs 함수의 관리자 코드
                        (없으면 환경변수 ORUN_ADMIN_CODE 사용)
                  본문(선택): {"only": "<materialId>", "force": true, "dry": true, "noZoom": true, "workers": 4}

동시 실행은 1개로 제한한다. 이미 돌고 있을 때 들어온 요청은 버리지 않고 "한 번 더" 예약한다
(변환은 시작 시점에 대기 중인 교재를 모두 처리하므로, 업로드가 몰려도 호출 한 번이면 충분하다).
"""

import json
import os
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

GENERATOR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "scripts", "derived", "generate.py")
DERIVE_KEY = os.environ.get("DERIVE_KEY", "")
ADMIN_CODE = os.environ.get("ORUN_ADMIN_CODE", "")
PORT = int(os.environ.get("PORT", "8080"))
TIMEOUT = int(os.environ.get("DERIVE_TIMEOUT", "3300"))  # Cloud Run 요청 제한 60분보다 짧게
WORKERS = int(os.environ.get("DERIVE_WORKERS", "0")) or max(1, os.cpu_count() or 2)
MAX_PENDING = 2  # 실행 중에 들어온 요청을 이만큼만 이어서 처리한다(연속 업로드 폭주 대비)

_lock = threading.Lock()
_state = {"running": False, "startedAt": None, "last": None, "pending": 0, "pendingArgs": None}


def _run(payload: dict, admin_code: str) -> dict:
    args = [sys.executable, GENERATOR]
    if payload.get("only"):
        args += ["--only", str(payload["only"])]
    if payload.get("force"):
        args += ["--force"]
    if payload.get("dry"):
        args += ["--dry"]
    if payload.get("noZoom"):
        args += ["--no-zoom"]
    workers = int(payload.get("workers") or WORKERS)
    args += ["--workers", str(workers)]
    env = dict(os.environ, ORUN_ADMIN_CODE=admin_code, PYTHONUNBUFFERED="1")
    started = time.time()
    proc = subprocess.run(args, env=env, capture_output=True, text=True, timeout=TIMEOUT)
    log = (proc.stdout or "") + (proc.stderr or "")
    return {
        "ok": proc.returncode == 0,
        "returncode": proc.returncode,
        "seconds": round(time.time() - started, 1),
        "workers": workers,
        "log": log[-8000:],
    }


def _execute(payload: dict, admin_code: str) -> dict:
    _state["running"] = True
    _state["startedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    try:
        print(f"derive start only={payload.get('only')!r} force={payload.get('force')} dry={payload.get('dry')}", flush=True)
        result = _run(payload, admin_code)
    except subprocess.TimeoutExpired:
        result = {"ok": False, "error": "timeout", "seconds": TIMEOUT, "log": ""}
    _state["last"] = {k: v for k, v in result.items() if k != "log"} | {"at": _state["startedAt"]}
    print(f"derive done ok={result['ok']} {result.get('seconds')}s rc={result.get('returncode')}", flush=True)
    print(result.get("log", ""), flush=True)
    _state["running"] = False
    return result


def _drain(admin_code: str) -> None:
    """실행 중에 들어온 요청을 이어서 처리한다(잠금 없이 단일 스레드에서만 호출)."""
    while _state["pending"] > 0:
        _state["pending"] -= 1
        payload = _state["pendingArgs"] or {}
        print("derive queued run", flush=True)
        _execute(payload, admin_code)


class Handler(BaseHTTPRequestHandler):
    server_version = "orun-derive/1"

    def _send(self, code: int, body: dict) -> None:
        data = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass  # 호출자(Edge Function)가 먼저 끊어도 변환은 끝까지 진행한다

    def do_GET(self) -> None:
        if self.path.rstrip("/") in ("", "/healthz", "/status"):
            return self._send(200, {"ok": True, "running": _state["running"], "startedAt": _state["startedAt"],
                                    "last": _state["last"], "pending": _state["pending"], "workers": WORKERS})
        return self._send(404, {"ok": False, "error": "not found"})

    def do_POST(self) -> None:
        if self.path.rstrip("/") != "/derive":
            return self._send(404, {"ok": False, "error": "not found"})
        if not DERIVE_KEY or self.headers.get("x-orun-key") != DERIVE_KEY:
            return self._send(403, {"ok": False, "error": "forbidden"})
        admin_code = self.headers.get("x-orun-admin-code") or ADMIN_CODE
        if not admin_code:
            return self._send(400, {"ok": False, "error": "admin code missing"})
        length = int(self.headers.get("Content-Length") or 0)
        try:
            payload = json.loads(self.rfile.read(length) or b"{}") if length else {}
        except json.JSONDecodeError:
            return self._send(400, {"ok": False, "error": "bad json"})
        if not _lock.acquire(blocking=False):
            if _state["pending"] < MAX_PENDING:
                _state["pending"] += 1
                _state["pendingArgs"] = payload
            return self._send(202, {"ok": True, "busy": True, "queued": _state["pending"]})
        try:
            result = _execute(payload, admin_code)
            _drain(admin_code)
            return self._send(200 if result["ok"] else 500, result)
        finally:
            _lock.release()


def main() -> None:
    print(f"orun-derive server on :{PORT} workers={WORKERS} timeout={TIMEOUT}s key={'set' if DERIVE_KEY else 'MISSING'}", flush=True)
    if not os.path.exists(GENERATOR):
        print(f"WARNING: generator not found at {GENERATOR}", flush=True)
    ThreadingHTTPServer(("", PORT), Handler).serve_forever()


if __name__ == "__main__":
    main()
