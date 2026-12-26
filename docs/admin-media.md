# Admin media management
Open Management > Media Management (/media). This feature uses the existing authenticated workspace connection. Uploads require MEDIA_ENABLED=true, a separate private and public R2 bucket and valid backend credentials. Use ADMIN_THUMBNAIL_STORAGE=provider for registering generated catalog thumbnails on save.

## Browser upload CORS
On the PRIVATE staging bucket, allow your actual admin web origins (for example http://localhost:5173 during development). Example rule in Cloudflare R2 CORS editor:
```json
[
  {
    "AllowedOrigins": ["http://localhost:5173"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 300
  }
]
```
Add the exact production admin HTTPS origin when deployed; do not enable public access on the private bucket. The browser sends Content-Length automatically. The R2 PUT uses XMLHttpRequest and only the signed Content-Type header, not the admin token or Firebase credentials. Backend requests continue through RTK Query. Configure CORS before testing; verify actual signing/length enforcement against R2.

## Workflow
- Pick Style thumbnail, Pose thumbnail or Banner image; select JPEG/PNG/WebP <= 5 MiB. Authorization, upload progress and verification are displayed.
- Library supports global summary counts, context/status filters, UUID or UUID-prefix search, pagination, previews, public URL copy/open and confirmation of PENDING uploads.
- In Style & Pose Creator and Prompt Library, upload directly or pick a matching READY public catalog asset. Existing URL field and Generate AI action remain available. Saved AI thumbnails are registered server-side when media/provider mode is enabled. Existing catalog records and external URLs are not migrated.
- If PUT/confirm fails, check the library using the displayed media ID. PENDING can be confirmed after a successful PUT; VERIFYING should be refreshed; rejected/expired records require a fresh upload. Do not automatically repeat an authorization. Never expose private user images.
- Deletion is intentionally disabled until reference tracking is implemented. Search is by media ID, not filename, because the existing API does not store original names. Summary counts include registered assets only.
- Run node --test scripts/media.test.mjs, npm run build, and verify the full browser flow (including preflight and R2 PUT) against the updated backend. Unit tests simulate the upload transport.

## Responsive thumbnail controls
Style & Pose Creator and Prompt Library use the same ThumbnailMediaControls. Upload uses an explicit file input ref with a non-submit button, and the library opens a responsive card picker (full-screen below the small breakpoint). The editor switches to a single column below the extra-large breakpoint; media library uses cards on smaller screens and a table on desktop. Save remains disabled while upload or generation is in progress. A browser upload failure from R2/CORS is separate from picker clickability.
