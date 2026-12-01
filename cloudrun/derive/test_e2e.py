"""End-to-end test of cloudrun/derive/server.py against a fake `docs` Edge Function.

Serves the four admin actions generate.py uses, plus a real PDF so the render/upload/complete
pipeline actually runs (pypdfium2 + Pillow included).

    python3 test/e2e.py
"""
import json
import os
import sys
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PDF = Path("/workspace/downloads/주민등록초본_김성진.pdf")
UPLOADS = {}
DONE = {}
PORT = 8799


class H(BaseHTTPRequestHandler):
    def _json(self, code, body):
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/book.pdf":
            data = PDF.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "application/pdf")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        self._json(404, {"ok": False})

    def do_PUT(self):
        n = int(self.headers.get("Content-Length") or 0)
        UPLOADS[self.path] = self.rfile.read(n)
        self.send_response(200)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_POST(self):
        n = int(self.headers.get("Content-Length") or 0)
        b = json.loads(self.rfile.read(n) or b"{}")
        a = b.get("action")
        if a == "list":
            return self._json(200, {"ok": True, "materials": [{"id": "mat-1", "title": "테스트 교재", "ready": True, "derived": None}]})
        if a == "download":
            return self._json(200, {"ok": True, "url": f"http://127.0.0.1:{PORT}/book.pdf"})
        if a == "materials.derivedUploadUrl":
            ups = [{"path": f"derived/{b['materialId']}/v1/{f}", "url": f"http://127.0.0.1:{PORT}/up/{f}", "token": "t"} for f in b["files"]]
            return self._json(200, {"ok": True, "uploads": ups})
        if a == "materials.derivedComplete":
            DONE.update(b["manifest"])
            return self._json(200, {"ok": True, "material": {"id": b["materialId"], "derived": {"pages": b["manifest"]["pages"]}}})
        self._json(400, {"ok": False, "error": "unexpected action " + str(a)})


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), H)
    import threading
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.environ.update(DERIVE_KEY="k", PORT="8798", DOCS_FN=f"http://127.0.0.1:{PORT}/docs")
    sys.path.insert(0, "/workspace/work/orun-note-cloudrun/app")
    from http.server import ThreadingHTTPServer as T
    import server as derive
    derive.DERIVE_KEY = "k"
    derive.WORKERS = 2
    threading.Thread(target=T(("127.0.0.1", 8798), derive.Handler).serve_forever, daemon=True).start()
    time.sleep(0.5)
    req = urllib.request.Request(
        "http://127.0.0.1:8798/derive",
        data=json.dumps({"dry": False}).encode(),
        headers={"Content-Type": "application/json", "x-orun-key": "k", "x-orun-admin-code": "code"},
    )
    r = json.loads(urllib.request.urlopen(req, timeout=300).read())
    print(json.dumps({k: v for k, v in r.items() if k != "log"}, ensure_ascii=False))
    print(r["log"])
    print("uploaded files:", sorted(UPLOADS)[:8], "...", len(UPLOADS), "files")
    print("manifest:", {k: DONE.get(k) for k in ("version", "pages", "widths", "bytes", "engine")})


if __name__ == "__main__":
    main()
