# Application Configuration
Settings > Application Configuration (/settings/app-config). Pull matching backend first; live MongoDB required. Sections: Credits & rewards, AI generation, Feature controls, Media & storage, AI providers, General settings and History. Save one validated revision with a change note and explicit review. Use reload for stale revision conflicts. Settings affect backend requests; public GET /api/v2/app-config must be integrated into Android separately. No new dependencies.

Current defaults preserve credit costs, UTC reset, R2 hard caps and environment models. Optional caps default to 0 (no additional cap). New multipart inputs are limited to 10 MiB by default. Reward claims, automatic refunds, premium pricing, purchase verification and provider fallback remain deferred, not misleading editable switches. Live build and integration testing still required.
Run node --test scripts/app-config.test.mjs and npm run build.
