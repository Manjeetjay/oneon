# Oneon Browser - Comprehensive Project Documentation

This document serves as the absolute "Source of Truth" for the Oneon Browser project. It details the technical specifications, architectural decisions, and core features of the application. It should be referenced whenever updating the marketing website or onboarding new developers to ensure no information is missed or misrepresented.

## 1. Project Overview
- **Name**: Oneon (formerly Adaptive Browser)
- **Version**: 0.1.0-alpha
- **Tagline**: Uncompromising Privacy Control / Your Window to Total Privacy
- **Description**: A heavily hardened, privacy-first desktop web browser designed to defend digital sovereignty by aggressively blocking trackers, fingerprinting, and telemetry.
- **Repository**: `https://github.com/Manjeetjay/oneon`
- **Target Platform**: Windows (64-bit initially, provided via `.exe` NSIS installer and portable formats).

## 2. Core Architecture
The browser is built using modern cross-platform web technologies:
- **Framework**: Electron (v31.x)
- **Engine**: Chromium (bundled within Electron). It acts as a "De-googled" base since we strip out backend syncing and background phoning.
- **Frontend/UI Engine**: React 19 + TypeScript.
- **Build Tools**: Vite (for blistering fast frontend bundling) and `electron-builder` (for packaging the final distribution executable for Windows).

## 3. The 4 Pillars of Oneon Security

The marketing website and any public-facing material MUST accurately reflect these four key features, as they distinguish Oneon from standard browsers.

### Pillar I: Onion Routing Integration (Tor)
- **How it works**: The browser comes with native integration capabilities for the Tor network. It is capable of routing traffic transparently through a local Tor daemon (typically port `9050`).
- **User Benefit**: Traffic is encrypted and bounced through three randomized global relays. This makes it mathematically nearly impossible for ISPs or websites to determine the user's real geographical IP address or origin.

### Pillar II: Hardware Obfuscation (Anti-Fingerprinting)
- **How it works**: Websites use tiny details about a user's computer (screen resolution, battery level, graphics card rendering style) to create a unique "Fingerprint" used for tracking when cookies are blocked.
- **Oneon's Defense**: 
  - **Canvas Noise Injection**: Slightly alters how the graphics card renders hidden pixels.
  - **Header Normalization**: Strips unique browser headers to blend in with the majority of web traffic.
  - **API Masking**: Blocks or normalizes the Battery Status API, AudioContext, and WebGL outputs.

### Pillar III: WebRTC Leak Protection
- **The Threat**: Even behind a VPN or Proxy (like Tor), modern browsers can accidentally leak a user's true local IP address via WebRTC (a protocol used for real-time video/audio).
- **Oneon's Defense**: We intentionally disable dangerous WebRTC APIs by default to ensure perfect network isolation.

### Pillar IV: Automated Sanitization (Amnesia)
- **How it works**: A true privacy browser shouldn't accumulate data over time. 
- **User Benefit**: When the user closes the Oneon browser run-time, it executes a complete and immediate wipe of the session state. Local cache, cookies, IndexedDB, rendering states, and local storage cease to exist. 

## 4. The Privacy Manifesto (Company Philosophy)
The project is built on the following ethical guidelines:
1. **Zero Telemetry**: The browser does not track crash reports, feature usage statistics, or "opt-in" analytics. It does not phone home to backend servers.
2. **No User Accounts**: There is no forced ecosystem. Users do not sign in, sync bookmarks to the cloud, or create profiles.
3. **Open Source**: The code is completely transparent.

## 5. Directory Structure
The repository is split into two perfectly isolated environments:

### The Application (`m:\projects\browser\`)
- **`electron/`**: Contains the backend node/backend thread for Electron (`main.ts` and `preload.ts`). Handles OS-level window management and network proxying.
- **`src/`**: Contains the React-based frontend UI for the actual browser window (search bars, tabs, settings).
- **`package.json`**: Controls the Electron build (`npm run dist` -> builds `.exe`).

### The Marketing Website (`m:\projects\browser\web\`)
- **Framework**: Vite + React + Tailwind CSS v3.
- **Purpose**: A static, 4-page promotional website (Home, Features, Privacy, Download) to pitch the browser to new users and provide the installer.
- **Design System**: Built on a highly-elegant Slate, Zinc, and Indigo color palette. Uses deep glassmorphism (`backdrop-blur-3xl`) and ambient CSS mesh-gradient animations.
- **Build Command**: `npm run build` outputs static files to `web/dist/` ready to be hosted on GitHub Pages, Vercel, or Netlify.

## 6. Build Information
- **Packaging**: We use `electron-builder` with targets specifically configured for Windows `nsis` (which generates the setup installer) and `portable` executables.
- **Artifacts**: The final `.exe` and `.blockmap` (used for future auto-updating logic) are ejected into `m:\projects\browser\dist\`.

---
*Document last updated: April 2026. Maintainers must ensure this file is updated alongside any architectural shifts within the codebase.*
