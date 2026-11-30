#!/bin/sh
# ???? ? ???? / VPS?./start-linux.sh [??]
cd "$(dirname "$0")" || exit 1
PORT="${1:-8080}"
echo "serving site/ on 0.0.0.0:${PORT}"
exec python3 -m http.server "${PORT}" --bind 0.0.0.0 --directory site
