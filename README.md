# Adaptive Browser

Adaptive Browser is an Electron + React desktop browser shell with a floating AI customization bar and a Spring Boot backend seam for profiles, presets, and AI orchestration.

## What is scaffolded

- Electron renderer shell with persistent `<webview>` tabs
- Browser chrome: tab strip, address bar, nav controls, settings drawer
- Floating command bar with quick actions, history, undo, and toast feedback
- Non-destructive overlay runtime injected into pages via `executeJavaScript`
- Spring Boot backend skeleton for auth, presets, history, user settings, and AI processing

## Local development

```bash
npm install
npm run dev
```

`npm run dev` now starts both:

- the Spring Boot backend on `http://localhost:8080`
- the Electron + React desktop app

## Individual commands

```bash
npm run dev:app
npm run dev:backend
```

## Phase 1 commands available locally

- `focus mode`
- `reading mode`
- `dark mode`
- `hide the sidebar`
- `make text bigger`
- `summarize this page`
- `simplify this page`
- `reset page`

`summarize` and `simplify` currently use placeholder overlays so the UI flow is already present while the Phase 2 Claude integration is wired in.
