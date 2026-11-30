#!/bin/sh
# 把 site/ 推到 VPS 并让 nginx 重载。
#   ./deploy/deploy.sh user@your-vps            # 默认目标目录 /var/www/doudou
#   ./deploy/deploy.sh user@your-vps /srv/seal  # 自定义目录
set -eu
TARGET="${1:?用法: $0 user@host [远程目录]}"
DEST="${2:-/var/www/doudou}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "→ 同步 site/ 到 ${TARGET}:${DEST}"
ssh "$TARGET" "mkdir -p '$DEST'"
rsync -az --delete \
  --exclude '.DS_Store' --exclude '*.log' \
  "$ROOT/site/" "$TARGET:$DEST/"

echo "→ 修正权限 + 重载 nginx（没有 nginx 就跳过）"
ssh "$TARGET" "chown -R www-data:www-data '$DEST' 2>/dev/null || chown -R nginx:nginx '$DEST' 2>/dev/null || true
if command -v nginx >/dev/null 2>&1; then nginx -t && systemctl reload nginx && echo 'nginx reloaded'; else echo 'no nginx, skipped'; fi"

echo "→ 自检"
ssh "$TARGET" "ls -1 '$DEST' | head"
echo "完成。浏览器打开站点，验一下："
echo "  /index.html?seal=30112&wax=2&paper=0&e=4"
