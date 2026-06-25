#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Collecting Django static files"
cd "$ROOT/backend"
python manage.py collectstatic --noinput

echo "==> Building Next.js frontend"
cd "$ROOT/frontend"
npm run build

echo "==> Starting Gunicorn (127.0.0.1:8000) and Next.js (127.0.0.1:3000)"
cd "$ROOT/backend"
gunicorn config.wsgi:application --bind 127.0.0.1:8000 --workers 2 --timeout 120 &
API_PID=$!

cd "$ROOT/frontend"
npm run start -- -p 3000 &
WEB_PID=$!

trap 'kill $API_PID $WEB_PID 2>/dev/null || true' EXIT INT TERM
wait
