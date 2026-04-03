# Adaptive Browser - Project Documentation

Welcome to the Adaptive Browser documentation! This project is a modern, lightweight, privacy-focused desktop web browser built with Electron, React, and Tailwind CSS. 

Below is a detailed breakdown of the application architecture, feature implementation, and how the various components interact with one another.

---

## 1. System Architecture

The project splits horizontally between an **Electron Node.js Backend** handling native desktop processes, and a **Vite + React Frontend** acting as the user interface layer.

### Main Process (Electron Backend)
Located entirely within the `/electron/` directory:
- **`main.ts`**: The entry point. Handles application lifecycles, spawns browser windows, and intercepts network traffic (`session.defaultSession.webRequest.onBeforeRequest`) to forcibly upgrade `http://` requests to encrypted `https://`.
- **`browser-manager.ts`**: Defines strict window sizes, constraints, and controls external navigation (e.g., launching `mailto:` links outside the app securely).
- **`ipc-handlers.ts`**: Manages the Inter-Process Communication channels. Crucially, it houses the `Onion Mode` mechanism—using `session.defaultSession.setProxy()` on a `setInterval` loop to bounce IP addresses every 10 seconds.
- **`preload.ts`**: The security bridge exposing safe API endpoints via `contextBridge` to the frontend react code (`window.adaptiveBrowser`).

### Renderer Process (React Frontend)
Located inside `/src/`:
- **`App.tsx`**: The core component that glues the browser interface together. It binds the Tabs, Address Bar, Browser Views, Modals, and Command Bar into a sleek, dark-glassmorphism layout.
- **Component Specifics:** Modern React functional components styled natively utilizing utility-first Tailwind CSS.

---

## 2. State Management (Zustand)

State is managed globally using **Zustand**, categorized distinctly in `/src/store/`:

- **`tabStore.ts`**: Handles the array of open browser tabs, tracks which tab is actively focused (`activeTabId`), and manages real-time values like the `addressDraft` input bar string.
- **`userStore.ts`**: Responsible for syncing User settings (e.g. toggling `syncEnabled` and `onionMode`) to local storage, as well as preserving JWT authentication states.
- **`overlayStore.ts`**: Works alongside the AI integrations to store analytical snapshots of active pages (capturing DOM noise or overrides) for immediate retrieval.

---

## 3. Core Features & Modals

### The Browser Engine
- **`BrowserViewContainer.tsx`**: Instead of iframes, the browser uses Electron’s native `<webview>` tags to securely render external URLs. This container hooks event listeners (`did-start-loading`, `did-navigate`, `page-title-updated`) to automatically sync the Chromium engine’s internal state seamlessly with the `tabStore`.

### Authentication Flow
- **`AuthModal.tsx` & `/api/auth.ts`**: A high-priority glass-pane overlay that blocks access to the browser unless authenticated. It ties into an external Spring Boot backend to support user registration, standard sign-ins, and guest modes.

### Floating AI Command Bar
- **`CommandBar.tsx`**: A minimalist, "Spotlight-style" command interface fixed near the bottom of the screen. Triggered via `Ctrl+/`, it leverages natural language capabilities to interpret and perform commands across active webviews. 

### Security & Onion Mode
- **HTTPS Enforcement**: Requests initialized over `http://` are permanently blocked by Electron's native session controllers and seamlessly rewritten to `https://`. 
- **Onion Mode (`OnionStatus.tsx`)**: Toggled via settings, this feature mimics Tor jump-routing. The Node backend iterates rapidly through proxy nodes every 10 seconds, dispatching an event to the UI which renders a pulsing animated `ShieldAlert` with the live exit-node location shown inside the Address Bar.

---

## 4. Key Design Philosophies

- **Minimalism:** Use strict padding constraints (`h-7`, `w-7` icons) and multi-layered gradient layouts `[#0e0f14]` to keep the active browsing area immersive. 
- **Reactive Engineering:** Ensure the `main.ts` IPC layer is solely focused on heavy lifting (IP bouncing, HTTPS) allowing frontend UI components to simply act sequentially on broadcasts (`onProxyJump`) without blocking rendering queues.
