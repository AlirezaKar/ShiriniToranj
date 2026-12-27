#!/usr/bin/env bash
set -euo pipefail
export DB_NAME=sweats_ecommerce DB_USER=postgres DB_PASSWORD=local-preview-postgres DB_HOST=127.0.0.1
export DJANGO_DEBUG=true DJANGO_USE_LOCMEM_CACHE=true SERVE_MEDIA=true
export DJANGO_SECRET_KEY=readme-preview-local-only-django-key
export NEXT_PUBLIC_API_URL=http://127.0.0.1:8000 API_URL_INTERNAL=http://127.0.0.1:8000
export FRONTEND_URL=http://127.0.0.1:5173 PAYMENT_GATEWAY_MOCK=true SMS_GATEWAY_MOCK=true EMAIL_GATEWAY_MOCK=true
sudo localedef -i fa_IR -f UTF-8 fa_IR.UTF-8
python -m pip install -r requirements.txt
(
  cd backend
  python manage.py migrate --noinput
  python manage.py shell < ../.github/readme-capture/seed.py
) >"$RUNNER_TEMP/preview-seed.log" 2>&1 || {
  tail -n 20 "$RUNNER_TEMP/preview-seed.log"
  grep -E '^[[:alpha:]_.]+(Error|Exception):' "$RUNNER_TEMP/preview-seed.log" | tail -n 4 | while IFS= read -r line; do printf '::error::%s\n' "$line"; done
  exit 1
}
(cd backend && python manage.py runserver 127.0.0.1:8000 --noreload) >"$RUNNER_TEMP/preview-django.log" 2>&1 &
curl -sS --retry 10 --retry-all-errors --retry-delay 1 http://127.0.0.1:8000/api/ >/dev/null
npm --prefix frontend install --no-audit --no-fund
npm --prefix frontend run dev -- --hostname 127.0.0.1 --port 5173 >"$RUNNER_TEMP/preview-next.log" 2>&1 &
curl -fsS --retry 12 --retry-all-errors --retry-delay 1 --max-time 25 --retry-max-time 65 http://127.0.0.1:5173/products >/dev/null
