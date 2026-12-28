# Engineering roadmap

## Current MVP
- Arabic-first mobile PWA shell.
- Local video file selection and browser playback.
- In/out markers for edit planning (not a rendered cut).
- Save project metadata and source video Blob in IndexedDB.
- Installable manifest and app-shell service worker.

## Next milestones (must be implemented and tested before being advertised as available)
1. Timeline and caption editor with editable segments.
2. SRT import/export and word-level caption timing tools.
3. Reliable trim/render pipeline, codec validation, progress, cancellation, and export verification on Android 16.
4. Optional on-device speech recognition model download with explicit storage and performance warnings.
5. Audio cleanup and loudness tools, tested against real phone recordings.
6. Auto-edit suggestions with user approval before destructive edits.
7. Backup/restore and storage quota management.

## Constraints
- GitHub Pages is static hosting only; it does not process media or run a private backend.
- Local AI inference depends on model size, RAM, browser support, thermal limits, and available storage.
- No paid API, subscription, cloud upload, or credit-based provider may be enabled without the owner's explicit approval.
