# Posiv Studio admin (backend integration)

This update replaces the old local mock API with the existing Express / MongoDB backend. Keep Node 24. Existing frontend dependencies and package-lock.json do not change.

## First-time setup

Backend repository `erGaurav13/ai-image-app`, branch `feature/admin-api-integration`:

1. Preserve your local `.env` and MongoDB data. Switch to the branch, install dependencies, and set `PORT=6001`, `HOST=127.0.0.1`, `DB_ENABLED=true`, `LOCAL_TEST_MODE=false`, and a working `MONGODB_URI`.
2. Generate a secret using `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Add it to the backend `.env` as `ADMIN_WORKSPACE_TOKEN=<generated secret>`. Set `ADMIN_THUMBNAIL_STORAGE=inline` for local development, or `provider` with configured storage. Never commit the token.
3. Run `npm start` and verify `curl http://127.0.0.1:6001/health`.
4. In this admin repository, set `.env.local` to `VITE_API_PROXY_TARGET=http://127.0.0.1:6001`, then run `npm ci` and `npm run dev`. Open `http://127.0.0.1:5173` and enter the same workspace token in the connection screen.

No `npm run api` or port 5050. The frontend requests `/api/v2/admin/workspace/*` for management and `/health` for health. Old mobile API paths are preserved. API Explorer and generation workspaces call the actual mobile routes, using separate mobile authorization if required. They may consume credits or incur provider fees.

## Verify

- `npm run build` for frontend compilation; `npm test` in backend for regression/workspace tests.
- Run `read -rsp 'Workspace token: ' ADMIN_WORKSPACE_TOKEN; echo; export ADMIN_WORKSPACE_TOKEN` in Git Bash; then `npm run check:integration` to check actual response shapes from both backend and Vite. Run `unset ADMIN_WORKSPACE_TOKEN` afterwards.
- Navigate each module and check DevTools Network. No request should target `/dashboard/store`, `/dashboard/logs`, or `/dashboard/catalog`. Test CRUD only on disposable data.

## Optional original catalog import

`scripts/legacy-catalog.json` contains only the six legacy catalog items and their actual thumbnail data. No old tokens, users, ads or configuration are included. With the token exported as above, run `npm run import:catalog` (dry run) and `npm run import:catalog -- --apply` only after reviewing the proposed import. It skips existing matching names/categories and lets the backend allocate numeric IDs; no deletion or overwriting. Inline thumbnails are compressed WebP; set `ADMIN_THUMBNAIL_STORAGE=provider` for cloud storage (requires working credentials). Do not use concurrently with another catalog import. Back up important MongoDB data first.

## Scope / production blockers

- Backend workspace token is a local operator gate, not multi-user authentication/RBAC. Legacy admin and mobile endpoints remain unchanged and may be unprotected; do not expose this server publicly. Token stored only for current browser session. Production requires independent auth, authorization, rate limits, audit logging, secret handling and TLS.
- Advanced catalog fields are persisted. Existing mobile API visibility, ordering, premium and generation metadata semantics remain unchanged. Subscription records are read-only in admin. Logs are sanitized, bounded in-memory records, not durable audit logs.
- Generation requires valid Vertex AI credentials; some workflows require working storage credentials and actual test user IDs. AI-created concepts are not verified live trends. Image Studio/Playground share a generation workspace; history lasts only while the page is mounted. Fonts use original family names with system fallbacks; no font downloads bundled.
- New workspace and frontend contract code are source-level changes; full Node 24 build, actual MongoDB tests and provider calls must be run locally before merging/deployment.
