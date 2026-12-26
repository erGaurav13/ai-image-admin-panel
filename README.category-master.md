# Category Master

Pull and migrate the backend before running this admin branch. Navigate to Masters > Categories. Create a unique name and set Active or Inactive. Style and Pose Creator, Prompt Library, Trend Creator, and Image Studio pose ideas use the shared master selector. The AI trend creator can optionally choose from active categories. Inactive assignments are visible in existing editors but cannot be used for new items. Legacy catalog imports require active matching masters. No hard delete is exposed.

Run npm run build and node --test scripts/catalog-workspace.test.mjs after pulling. Use a local backend with the same workspace token.
