# Caddy reverse proxy for Sweats e-commerce

## Local dev (port 8080)

1. Start Redis (optional): `docker compose up -d redis`
2. Run `start-all-dev-proxy.cmd` from the repo root, or start manually:
   - Django on `:8000`
   - Next.js on `:3000` (`npm run dev`)
   - Caddy: `deploy\caddy\caddy.exe run --config deploy\caddy\Caddyfile.dev`
3. Open **http://localhost:8080** (storefront)
4. Django admin (with CSS): **http://localhost:8080/admin/** — `/static/*` is proxied to Django

**Routes through Caddy:**

| Path | Upstream |
|------|----------|
| `/api/*`, `/static/*`, `/media/*`, `/admin/*` | Django `:8000` |
| everything else | Next.js `:3000` |

**Dev server:** `npm run dev` uses Webpack (stable on Windows). `npm run dev:turbo` for Turbopack. If you see `ChunkLoadError`, run `npm run dev:clean`.

## Install Caddy (Windows)

```cmd
scripts\install-caddy.cmd
```

Or: `winget install CaddyServer.Caddy`

## Production VPS (ports 80 / 443)

See `docs/deploy.md` — set `SITE_DOMAIN` and use `Caddyfile.prod`.
