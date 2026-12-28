# Engineering roadmap

## Implemented
- Arabic-first mobile PWA.
- Video import and preview preserving source orientation.
- Output aspect presets: source, 9:16, 16:9, 1:1.
- Start/end trim selection.
- Browser-side WebM export with canvas video capture and best-effort source audio capture.
- Optional text overlay.
- Volume control.
- IndexedDB project save, reopen, and delete.
- Versioned service-worker cache.

## Remaining work
1. Test/export compatibility across Android devices, iOS Safari, and desktop browsers; add robust codec diagnostics and audio fallback.
2. MP4/H.264 export (requires a WASM transcoder such as FFmpeg.wasm and careful mobile-memory testing).
3. Multi-clip timeline, transitions, crop/position controls, text styling, and subtitle tracks.
4. Speech-to-text and translation using an optional model or a user-approved provider.
5. Dedicated noise reduction, equalization, loudness normalization, and audio mixing.
6. AI video/image generation through an explicitly selected provider or tested on-device model.

## Guardrails
- GitHub Pages is static hosting only; no server-side media processing.
- No cloud upload, paid API, subscription, or external provider may be activated without the owner's explicit approval.
- AI features must not be labeled as available until integrated and tested.
