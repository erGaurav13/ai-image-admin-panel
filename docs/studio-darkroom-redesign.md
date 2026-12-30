# Posiv Studio — Darkroom Editorial redesign

Branch: feature/studio-darkroom-redesign. Base: feature/backend-integration at 6374fbf.
Reference: user-supplied stitch_posiv_studio_admin_system.zip, 30 HTML screen exports and design-system Markdown. This is an implementation of the shared visual system and selected screen compositions, not a pixel-perfect HTML clone.

## Scope
- Palette #0A0A0A / #0F0F0E / #141413 / #1C1C1A / #252522, paper-white primary, vermilion active navigation and generation actions. Instrument Serif display, Cormorant Garamond deck, Inter UI. Google Fonts with local system fallbacks. Sharp surfaces, 60px topbar, 256px desktop rail, mobile drawer, breadcrumbs, keyboard command palette, tabular numbers.
- All existing routes inherit the shared MUI design system: dashboard, analytics, styles, poses, trend creator, prompts, playground, studio, categories, report reasons, media, users, user generated images, allowances, ledger, subscriptions, ads, ad rewards, feedback, reports, privacy, versions, legal, application configuration, AI providers, connection, API explorer, request logs, auth and command palette.
- Reworked dashboard, login, navigation, search, common headers, tables and Ads Master placement form. Analytics charts, catalog accordion, legal paper preview and studio action accents adjusted. Other feature-specific layouts continue using their existing React components; further screen-by-screen composition refinements remain.
- Backend API, auth/sessionStorage behavior, RTK Query cache endpoints, routes, media/credit/SSV flows and dependencies are unchanged. Ad authorization remains separate and revision-controlled. Ads placement form preserves legacy tabIndex/errorFlag and network identifiers. No sample data, embedded prototype images or fake permissions/metrics. Report counts and generation volume are live API values; unavailable data renders as unavailable.
- The design ZIP includes mock subscription/revenue/uptime values and prototype actions not backed by the API; these are intentionally not implemented. Legal preview remains light to represent public document content. Auth security copy reflects actual sessionStorage, not prototype's in-memory claim.

## Local checks
Use Node 24. Run npm ci (or npm install if lockfile absent), node --test scripts/studio-redesign.test.mjs, npm run build, npm run dev. Use a real workspace token and the existing Vite backend proxy.
Verify at 1440px, 1024px and 390px: login/disconnect, sidebar and keyboard search, dashboard missing-data states, all routes, table paging, catalog create/edit/upload, media picker, generation confirmation, ads placement and authorization save, app-config, ledger and privacy workflows. Do not run costly live generation or destructive operations on production data merely to test layout. Browser/build and live endpoint verification are required before merging. The original integration branch is unchanged.
