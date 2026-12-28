# SAMY AI VIDEO STUDIO — Mobile MVP

Mobile-first, installable PWA starter for Android. This first milestone provides:
- Arabic-first responsive workspace
- Local video file selection and browser preview
- Basic in/out range markers for planning a cut
- Local project metadata + original video Blob stored in IndexedDB
- PWA manifest and offline app-shell cache

## Honest scope of this milestone
This is an MVP shell, not a finished nonlinear editor. The range markers currently save edit decisions but do not render/export a trimmed MP4. Subtitle transcription, denoising, AI generation, and final export are not implemented yet. No uploaded media is sent to a SAMY server by this code. The interface uses a local system-font stack; no Google Fonts request is required.

## Deploy to GitHub Pages
1. This project is in the public repository `samy-ai-video-studio.` under `samygamal0-hash`.
2. Files are placed in the repository root.
3. In Settings → Pages, choose deploy from `main` / root.
4. Open the HTTPS Pages URL shown in Settings → Pages in Chrome on Android, then use browser menu → Add to Home screen / Install app.

## Next engineering milestones
1. Validate on-device codec support and storage quotas.
2. Implement reliable trim/transcode export using browser-native media APIs where supported, with a clear fallback.
3. Add audio mixing and text overlays.
4. Add local speech-to-text with an optional downloadable model after performance testing.
5. Evaluate image/video generation only after memory, thermal, and runtime tests.

## Storage
Projects and their source media are stored in this browser's IndexedDB. Clearing browser/site data can remove them. Keep a separate backup of source footage.

## Costs and integrations
This repository currently configures no paid subscriptions, payment SDKs, analytics, cloud AI APIs, or external account connections. GitHub Pages is static hosting. Any future paid provider or external AI service requires explicit owner approval before activation.

See [PRIVACY.md](PRIVACY.md) and [ROADMAP.md](ROADMAP.md).
