# Production Deployment Guide: Adaptive Browser

To convert this development project into a standalone, double-clickable Windows executable (`.exe` file) for production, you need to bundle the React frontend, the Electron Node backend, and ideally the Spring Boot Java server.

Here is exactly what you need to do to hit production.

## Step 1: Install Electron Builder
First, you need a desktop bundler. `electron-builder` is the industry standard for taking your code and turning it into an `.exe` file.
Run this command in the terminal:
```bash
npm install -D electron-builder
```

## Step 2: Configure `package.json`
You need to tell the builder how to package your app. Open your `package.json` and add these two blocks:

Add a new script inside `"scripts"`:
```json
"scripts": {
  "dist": "npm run build && electron-builder"
}
```

Add a whole new `"build"` configuration block at the root of the file:
```json
"build": {
  "appId": "com.adaptive.browser",
  "productName": "Adaptive Browser",
  "directories": {
    "output": "dist",
    "buildResources": "build"
  },
  "win": {
    "target": ["nsis"]
  }
}
```

## Step 3: Handle the Java Backend (CRUCIAL)
Right now, your application uses a Spring Boot backend (`scripts/dev-backend.cjs` and the `com.adaptivebrowser` java code). 
For physical production, you have two choices for your backend architecture:
1. **Cloud Hosted (Recommended):** Build the Java component into a `.jar`, deploy it to Render/Heroku/AWS, and change your React frontend URLs to point to your live internet `https://api.yourdomain.com`. 
2. **Local Hosted:** If the backend is heavily private and must run entirely offline alongside the desktop browser, you must compile your Java project into a `backend.jar`, place it inside your electron directory, and register it inside `package.json`'s `extraResources` flag so the `.exe` bundles the jar inside itself.

## Step 4: Run the Production Build
Once your backend architecture is decided and `package.json` is updated, execute:
```bash
npm run dist
```
Electron-vite will compile your React and Main script code, and Electron Builder will compress it all into a crisp `Adaptive Browser Setup.exe` file located inside a new `/dist/` folder!
