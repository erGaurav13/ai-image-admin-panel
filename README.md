# Posiv Studio Admin

Separate React/Vite admin for the supplied Crazy Pixels / Posiv local API. Inspired by the verified Consult admin project (`src/app`, `api`, `components/layout`, `components/table`, `features`, `theme`). Uses React, MUI, RTK Query, React Router, Material React Table. Node 24 is the project target. Exact original CSS/logo was not provided; brand colors are taken from the uploaded server's SVG.

## Start with bundled local API

1. Use Node 24 (`nvm use 24` on Windows, or `nvm use` with standard nvm).
2. `npm install`
3. Terminal A: `npm run api` (127.0.0.1:5050).
4. Terminal B: `npm run dev` (127.0.0.1:5173).
5. Open http://localhost:5173.

`npm run api` initializes an empty example mock store on first run. The original backend code is copied to `local-api/server.cjs`, with the only code change being a loopback-only bind. The original upload is not modified. No original store, thumbnails, CSS or logo were supplied. The sample backend does not generate real AI images. Optional Sharp conversion is not bundled. The server's actual default port is 5050, although the legacy README says 4000.

## Connect existing backend

Copy `.env.example` to `.env.local`, change `VITE_API_PROXY_TARGET` to your local dashboard server's origin (no `/api/v2` suffix), and restart Vite. This frontend expects `/dashboard/*`, `/api/v2/*` and `/thumbs/*` on that origin. If you use the newer Express/Mongoose backend without `/dashboard` endpoints, add a protected adapter or update the feature API modules to use its actual contracts. Do not assume the new backend supports these routes. Preserve the existing legacy `genrate` path spelling.

## Modules

- Dashboard: local catalog counts, test credits, feedback count, recent request logs.
- Styles/poses: searchable, sortable, paginated table; create/edit/delete; URL or PNG/JPEG/WebP file upload (data URI), prompt/category/status/flags.
- Test profile, ads, mock store: JSON editors backed by `/dashboard/store`; writes replace the whole mock store, so use only in a single-admin local environment.
- Subscriptions: mock activation/cancellation; forced `x-api-mode: mock`.
- Feedback: read-only local entries.
- API tester: all 14 routes, query/JSON/multipart fields, optional authorization, mode override, latency/bytes/status, cURL (authorization value redacted), response and image preview. Multipart file field names can be customized; verify real upstream contract before testing.
- Logs: polling, details and clear; settings: mock/proxy target, token and health check.

## Build and security

`npm run build` creates `dist/`. `npm run preview` previews it locally; the Vite proxy is development/preview only. A deployed reverse proxy must forward paths and serve SPA fallback. Do not expose this app or the bundled mock server publicly. The supplied dashboard endpoints are unauthenticated and include a writable store, arbitrary upstream target, raw log content and potentially sensitive token fields. The mobile auth token is not admin authentication. Production needs server-side admin auth/RBAC, validation, request-size limits, allowlisted proxy hosts, audit logs, proper secrets handling, and a real repository-backed API. No fake login/production metrics are included.

## Verification

Frontend dependency installation/build could not be completed in the creation environment because npm registry DNS was unavailable. Run `npm install` and `npm run build` on your development machine. The local backend contract smoke test can be run with `node scripts/smoke-api.cjs`; it uses a temporary copy of the backend/store to avoid modifying local data.
