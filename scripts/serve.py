#!/usr/bin/env python3
"""빌드 결과(out/)를 운영과 같은 주소 규칙으로 띄우는 로컬 서버.

  python3 scripts/serve.py [폴더=out] [포트=3100] [자리=/ko/daas]

주소 끝에 / 를 붙이지 않는 빌드라 /ko/daas/skills 는 skills.html 파일이다. 확장자 없는 주소를 .html 파일로 잇고,
끝에 / 가 붙은 주소는 운영처럼 / 없는 주소로 넘긴다(308). 없는 주소는 404.html 을 내준다.
"""
import http.server
import os
import sys
import urllib.parse

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "out")
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 3100
BASE = (sys.argv[3] if len(sys.argv) > 3 else "/ko/daas").rstrip("/")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def _resolve(self):
        path, _, query = self.path.partition("?")
        if BASE and not (path == BASE or path.startswith(BASE + "/")):
            return None, path, query
        rel = urllib.parse.unquote(path[len(BASE):]).strip("/")  # 주소의 %5Bslug%5D 같은 인코딩을 풀어 파일을 찾는다
        for cand in (rel, rel + ".html", os.path.join(rel, "index.html")):
            full = os.path.join(ROOT, cand)
            if cand and os.path.isfile(full):
                return "/" + cand, path, query
        return None, path, query

    def do_GET(self):
        target, path, query = self._resolve()
        if target and path.endswith("/") and not target.endswith("index.html"):
            self.send_response(308)
            self.send_header("Location", path.rstrip("/") + ("?" + query if query else ""))
            self.end_headers()
            return
        if not target:
            # 요청한 주소에서 위로 올라가며 가장 가까운 404.html 을 찾는다(사이트가 하위 폴더에 놓인 미리보기에서도 같은 화면)
            parts = urllib.parse.unquote(path).strip("/").split("/")
            body = b"404"
            for i in range(len(parts), -1, -1):
                page = os.path.join(ROOT, *parts[:i], "404.html")
                if os.path.isfile(page):
                    body = open(page, "rb").read()
                    break
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        self.path = urllib.parse.quote(target)
        super().do_GET()

    do_HEAD = do_GET


if __name__ == "__main__":
    print(f"http://localhost:{PORT}{BASE}/skills")
    http.server.ThreadingHTTPServer(("", PORT), Handler).serve_forever()
