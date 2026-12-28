# SAMY AI VIDEO STUDIO

Mobile-first, installable PWA video workspace for Android and desktop browsers.

## Implemented in this release
- Original video aspect ratio is used for preview by default; optional 9:16, 16:9, and 1:1 output canvases.
- Local video import and playback.
- Start/end trim controls.
- Export of the selected range to WebM using browser MediaRecorder and canvas capture.
- Optional on-video text overlay.
- Playback/output volume control (where supported by browser capture).
- Save and reopen projects, including source media, in IndexedDB.
- Updated service-worker cache to ensure deployed clients receive the new app shell.

## Important format and device limitations
The current browser-only export produces **WebM**, not MP4. Export runs in real time (a 60-second clip takes about 60 seconds) and the page must remain open. Audio capture depends on browser support; some mobile browsers may export video without audio. Use an up-to-date Chrome browser for best results. Very long/high-resolution clips may exceed phone memory or storage; start with a short test clip. No guarantee is made that every MOV/HEVC codec is supported by the browser.

Automatic speech transcription/translation, advanced noise reduction, AI video generation, multi-track editing, and MP4 transcoding are not implemented in this release. They require substantial models or external services. No paid API, cloud upload, account connection, or subscription is activated. Those require explicit approval and may introduce costs.

## Privacy and storage
Source media and projects remain in the browser's local IndexedDB. This code does not upload selected videos to a SAMY server. Clearing site/browser data can delete saved projects. Keep original footage backed up separately.

## Deploy
GitHub Pages serves this static app. The service worker uses a versioned cache and claims clients on activation. If an old screen remains open, close it and reopen the Pages URL; if needed, clear this site's cached data in Chrome.
