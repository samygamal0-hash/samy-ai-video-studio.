# Privacy and data handling

This MVP runs in the user's browser. It does not upload selected videos, audio, or saved projects to a SAMY server because no such server is part of this repository.

- Video preview uses a temporary browser object URL.
- Saved project records and the selected source video Blob are stored in the browser's IndexedDB on the current device/profile.
- Clearing browser/site data, uninstalling the browser, or storage eviction may remove saved projects. Keep original media backed up elsewhere.
- The app shell is cached by the service worker for offline reopening after the first successful visit.
- No analytics, advertising SDK, payment SDK, subscription service, or third-party AI API is configured in this MVP.
- Hosting on GitHub Pages means the static site is delivered by GitHub; GitHub's own hosting and privacy terms apply to site access logs.

Do not store confidential client recordings on a shared device. Obtain appropriate consent before recording or editing other people's voices or images.
