# NOOR — Security & Privacy Baseline

## 1. Privacy-First Guest Model
- **No Mandatory Account**: Full access to all available features in Guest Mode.
- **Local-Only Personal Data**: Personal Amal habits, daily logs, language, theme, and reading preferences stay inside the user's browser (`localStorage`) and are never transmitted to any server.
- **Full User Control**: One-click JSON export, schema-validated JSON import, and confirmed full local data reset are built into Settings.

## 2. Permission Minimization
- **Geolocation**: Never requested on page load. Only requested when the user explicitly clicks "Use My Current Location" in Nearby Mosques, with a clear manual city input alternative and privacy explanation. Coordinates are forwarded once to Google Maps Grounding and never persisted to any database.
- **Microphone / Notifications**: Not requested in Command 1; deferred strictly to user-initiated flows in Commands 4 and 5.

## 3. Application & Server Security Controls
- **Server-Only Secrets**: `GEMINI_API_KEY` is accessed strictly inside `server.ts` (`process.env.GEMINI_API_KEY`) and never bundled or sent to the client.
- **Security Headers**: Express sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and disables `X-Powered-By`.
- **Input Validation & Safe Rendering**: All API inputs (`POST /api/maps/mosques`) and imported JSON backups are validated via `src/shared/validation.ts`. External Google Maps URLs are validated to allow only `http://` or `https://` protocols and rendered with `rel="noopener noreferrer"`. No `dangerouslySetInnerHTML` is used.
- **Rate Limiting**: `/api/maps/mosques` enforces an in-memory sliding-window rate limit (15 requests per 5 minutes per client IP) to protect free-tier quota.
- **Safe Error Handling**: Server errors and React `ErrorBoundary` never expose stack traces or secret values.
