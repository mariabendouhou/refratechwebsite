"""Local preview server for the REFRATECH site with caching disabled, so edits
show up on every reload.  Usage:  python tools/devserver.py [port]"""
import http.server, os, sys

PORT = int(sys.argv[1] if len(sys.argv) > 1 else os.environ.get("PORT") or 5173)  # PORT env: set by the preview tool when 5173 is busy
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), NoCacheHandler).serve_forever()
