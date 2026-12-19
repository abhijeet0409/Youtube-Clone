# Cliproom: YouTube Clone

Cliproom is a small, standalone video-browsing app built with React, TypeScript,
and Vite. This is a new implementation for the original repo, whose application
source was missing. It is not affiliated with YouTube.

## Run

Use Node.js 22.18 or newer and npm.

```sh
npm ci
npm run dev
```

For a production build and local preview:

```sh
npm run lint
npm test
npm run build
npm run preview
```

Browse the catalog, filter by category, search by title or creator, and play
six local clips. Watch Later and History use this browser's local storage.
The demo has no accounts, uploads, tracking, external video requests, or API
keys. Static hosting under a repository subpath works without server-side
routing, thanks to relative assets and hash-based routes.

## Layout

- `src/catalog.ts`: video metadata and filtering.
- `src/App.tsx`: browsing, playback, saved videos, and history.
- `src/styles.css`: responsive layout and keyboard-focus styles.
- `public/media/`: original silent demo clips and stills.
- `test/`: catalog unit tests.

The media are bundled. To regenerate them, use Python with Pillow 10.1 or
later and an FFmpeg build with libvpx-vp9, then run
`python scripts/render_demo_media.py`.
