"""当 git push 过不去（网络把 pack 掐断）时，用 GitHub REST API 提交。

用法（仓库根目录）：python tools/api_push.py "提交说明"
前提：环境变量 GH_TOKEN（或 %TEMP%\\gh.tok）里有 repo 权限的 token。
"""
import base64
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OWNER, REPO = "leospirit", "doudou-wax-seal"
API = f"https://api.github.com/repos/{OWNER}/{REPO}"
PROXY = os.environ.get("DOUDOU_PROXY", "http://127.0.0.1:7897")

token = os.environ.get("GH_TOKEN", "").strip()
if not token:
    p = Path(os.environ["TEMP"]) / "gh.tok"
    token = p.read_text(encoding="utf-8").strip()

opener = urllib.request.build_opener(
    urllib.request.ProxyHandler({"http": PROXY, "https": PROXY}) if PROXY else urllib.request.ProxyHandler({})
)


def call(method, url, payload=None, tries=6):
    import time
    last = None
    for n in range(tries):
        data = json.dumps(payload).encode() if payload is not None else None
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("Authorization", f"Bearer {token}")
        req.add_header("Accept", "application/vnd.github+json")
        req.add_header("User-Agent", "doudou-api-push")
        if data:
            req.add_header("Content-Type", "application/json")
        try:
            with opener.open(req, timeout=120) as r:
                body = r.read().decode()
            return json.loads(body) if body else {}
        except Exception as e:                     # 网络抖/代理掐断 → 退避重试
            last = e
            print(f"    retry {n+1}/{tries}: {type(e).__name__}")
            time.sleep(3 + n * 2)
    raise last


def git(*args):
    return subprocess.run(["git", "-c", "core.quotepath=false", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True).stdout.strip()


message = sys.argv[1] if len(sys.argv) > 1 else "chore: 更新"

ref = call("GET", f"{API}/git/ref/heads/main")
base_sha = ref["object"]["sha"]
base_commit = call("GET", f"{API}/git/commits/{base_sha}")
base_tree = base_commit["tree"]["sha"]
print("base:", base_sha[:7])

changed = [l for l in git("diff", "--name-only", base_sha, "HEAD").splitlines() if l]
added = [l for l in git("diff", "--name-only", "--diff-filter=A", base_sha, "HEAD").splitlines() if l]
deleted = [l for l in git("diff", "--name-only", "--diff-filter=D", base_sha, "HEAD").splitlines() if l]
print("changed:", changed)
if deleted:
    print("!! 本脚本不处理删除，先手动处理:", deleted)
    sys.exit(1)

tree_entries = []
for rel in changed:
    raw = (ROOT / rel).read_bytes()
    blob = call("POST", f"{API}/git/blobs",
                {"content": base64.b64encode(raw).decode(), "encoding": "base64"})
    tree_entries.append({"path": rel, "mode": "100644", "type": "blob", "sha": blob["sha"]})
    print(f"  blob {rel}  {len(raw)//1024} KB")

tree = call("POST", f"{API}/git/trees", {"base_tree": base_tree, "tree": tree_entries})
commit = call("POST", f"{API}/git/commits",
              {"message": message, "tree": tree["sha"], "parents": [base_sha]})
call("PATCH", f"{API}/git/refs/heads/main", {"sha": commit["sha"], "force": False})
print("new commit:", commit["sha"][:7], commit["sha"])
(Path(os.environ["TEMP"]) / "last_api_commit.txt").write_text(commit["sha"], encoding="utf-8")



