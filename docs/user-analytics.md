# User Analytics
Overview > User Analytics (/analytics/users). Uses the authenticated workspace API /api/v2/admin/workspace/analytics/users?days=7|30|90. Pull the matching backend changes before opening the page. Refresh is manual and automatic once per minute while the page is mounted. No new dependencies.

The dashboard has responsive metric cards, UTC daily charts, exact-day retention, generation outcomes by feature, credit counters, current user media metadata and subscription-record counts. Historical activity is not invented; missing points remain gaps, partial windows are flagged, and unavailable payment metrics display an em dash. No Firebase Analytics client integration yet. The Users table also shows account type, last tracked API activity, creation date and historical debit counters.

Run node --test scripts/analytics.test.mjs and npm run build; verify against a live backend. Backend tracking requires MongoDB 5.0+ and ANALYTICS_ENABLED not set to false.
