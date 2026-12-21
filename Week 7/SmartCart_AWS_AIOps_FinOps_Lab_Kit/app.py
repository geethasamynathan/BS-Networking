import json, os, subprocess, tempfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

FUNCTION = os.environ.get("LAMBDA_FUNCTION", "smartcart-demo-orders")
REGION = os.environ.get("AWS_DEFAULT_REGION", "ap-south-1")
PAGE = Path(__file__).with_name("index.html").read_bytes()

def invoke(mode):
    with tempfile.TemporaryDirectory() as d:
        target = Path(d) / "output.json"
        p = subprocess.run(["aws","lambda","invoke","--function-name",FUNCTION,
           "--region",REGION,"--cli-binary-format","raw-in-base64-out",
           "--payload",json.dumps({"mode":mode}),"--no-cli-pager",str(target)],
           capture_output=True,text=True,timeout=25,check=True)
        metadata=json.loads(p.stdout)
        response=json.loads(target.read_text())
        if metadata.get("FunctionError"):
            return 503, {"ok":False, "mode":mode, "message":response.get("errorMessage","Lambda failure")}
        return 200, response

class Handler(BaseHTTPRequestHandler):
    def send(self, status, body, content_type):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)
    def output(self,status,data):
        self.send(status,json.dumps(data).encode(),"application/json")
    def do_GET(self):
        if self.path == "/":
            self.send(200,PAGE,"text/html; charset=utf-8")
        elif self.path == "/health":
            self.output(200,{"status":"EC2 web server ready"})
        else:
            self.output(404,{"error":"not found"})
    def do_POST(self):
        if self.path != "/api/order":
            return self.output(404,{"error":"not found"})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if not 1<=n<=512:
                return self.output(400,{"error":"invalid request length"})
            data=json.loads(self.rfile.read(n))
            mode=data.get("mode")
            if mode not in ("normal","payment","database","slow"):
                return self.output(400,{"error":"invalid mode"})
        except (ValueError, AttributeError):
            return self.output(400,{"error":"invalid JSON"})
        try:
            status,data=invoke(mode)
            self.output(status,data)
        except Exception as e:
            print("Backend error:", repr(e),flush=True)
            self.output(502,{"error":"Lambda invocation failed. Check EC2 role, AWS CLI and systemd logs."})

if __name__ == "__main__":
    HTTPServer(("0.0.0.0",8080),Handler).serve_forever()
