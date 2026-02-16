# PWA_Demo Agent Context

Last updated: February 16, 2026

## Project Summary
- This repo is a static Progressive Web App demo (no build step, no framework).
- Main files:
  - `index.html`
  - `app.js`
  - `sw.js`
  - `manifest.webmanifest`
  - `icons/icon-192.png`
  - `icons/icon-512.png`

## Current Behavior
- Counter + note are persisted with `localStorage`.
- Service worker provides cache-first offline behavior.
- App is configured for browser install prompts on Chromium browsers.

## Installability State (Implemented)
- `manifest.webmanifest` includes:
  - `id`, `name`, `short_name`
  - `start_url`, `scope`
  - `display: "standalone"`
  - `background_color`, `theme_color`
  - `icons` with `192x192` and `512x512` PNG entries (`purpose: "any maskable"`).
- `index.html` includes:
  - `<link rel="manifest" href="manifest.webmanifest">`
  - icon links to `icons/icon-192.png`
  - UI elements for install flow: `#install`, `#installState`.
- `app.js` includes:
  - `beforeinstallprompt` capture and deferred prompt handling.
  - Click handler for `#install` button.
  - `appinstalled` event handling.
- `sw.js` cache name is `basic-pwa-cache-v2` and precaches icons.

## Run and Test
1. Serve over `http://localhost` (VS Code Live Server is fine).
2. Do not use `file://` for service worker/PWA testing.
3. In Chrome DevTools:
   - `Application > Manifest`: verify installability.
   - `Application > Service Workers`: verify active/controlling worker.
   - `Application > Cache Storage`: verify cached assets.
4. For clean retests after SW/manifest changes:
   - Unregister service worker.
   - Clear site data.
   - Hard reload.
5. Verify install UX:
   - Browser install icon/menu OR in-page `Install App` button appears.
   - Clicking install triggers browser install prompt when eligible.

## Known Notes
- `beforeinstallprompt` only appears when browser criteria are met and may be suppressed if user previously dismissed install.
- For PWA validation, prefer full browser testing over embedded VS Code preview surfaces.
