# YouTube Clone

This repository contains the Vite, TypeScript and Tailwind build configuration, but not the application source. The page loads `src/main.tsx`, which is missing from this checkout and its published history. The app cannot currently run or build.

## Restore the application

Copy the original `src/` directory and its assets into the project root. Do not add local credentials or `node_modules/` to version control. Then run:

```sh
npm ci
npm run dev
npm run build
```
