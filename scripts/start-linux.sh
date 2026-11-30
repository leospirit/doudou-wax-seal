#!/bin/sh
# 豆豆火漆 · 本地预览 / VPS 部署
#   ./scripts/start-linux.sh [端口]     默认 8080
#   常驻： nohup ./scripts/start-linux.sh 8080 >/dev/null 2>&1 &
cd "$(dirname "$0")/.." || exit 1
PORT="${1:-8080}"
echo "serving site/ on http://0.0.0.0:${PORT}/  (Ctrl-C 停止)"
if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --bind 0.0.0.0 --directory site
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server "$PORT" --bind 0.0.0.0 --directory site
else
  echo "没找到 python，用任意静态服务器指向 site/ 目录即可" >&2
  exit 1
fi
