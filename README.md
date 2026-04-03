# Oneon Browser 🧅

Oneon is a privacy-focused, hardened desktop web browser engineered for absolute anonymity. It combines the power of Electron and Tor with custom security layers to prevent identity leaks and digital fingerprinting.

![Oneon Logo](resources/icon.png)

## 🛡️ Key Features

- **Onion Mode:** Integrated Tor SOCKS5 proxy routing (`9050/9150`) with one-click activation.
- **Session Vaporization:** Automatically flushes cookies, localStorage, and site cache whenever Onion mode is toggled to prevent cross-session tracking.
- **WebRTC Protection:** Native lockdown of non-proxied UDP traffic to prevent hardware IP leaks.
- **HTTPS Enforcement:** Global network interceptor upgrades all `http://` requests to `https://` automatically.
- **Fingerprint Defense:** Built-in User-Agent spoofing masks your identity as a generic Chrome installation.
- **AI Command Bar:** Integrated overlay for intelligent page interaction and browser control.

## 🚀 Getting Started

### Prerequisites

- **Node.js:** v18 or later.
- **Java JDK:** v17 or later (for the Spring Boot backend).
- **Maven:** For building the Java component.
- **Tor:** (Optional but Recommended) A local Tor daemon must be running for Onion mode to function correctly.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_GITHUB/oneon.git
   cd oneon
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development environment:
   ```bash
   npm run dev
   ```
   *This will concurrently start the React frontend, Electron main process, and Spring Boot backend.*

## 📦 Production Deployment

To bundle Oneon into a standalone `.exe` for Windows:
1. Run the build command:
   ```bash
   npm run build
   ```
2. Follow the detailed [Production Guide](PRODUCTION_DEPLOYMENT.md) for packaging instructions.

## 📜 Documentation

- **[System Architecture](documentation.md):** Deep-dive into the browser's technical design.
- **[Onion Protocol](documentation.md#onion-routing):** How we handle secure traffic routing.

## 🤝 Contributing

We welcome contributions! Please see our [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on how to get started.

## ⚖️ License

Oneon is released under the [MIT License](LICENSE).

---

*Built with ❤️ for a more private and secure web.*
