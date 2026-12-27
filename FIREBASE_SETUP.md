# Firebase Hosting Preview Setup

This repository is pre-configured for **Firebase Hosting** (SPA rewrites, immutable asset caching, PWA service worker, and automatic GitHub Actions deploys on every push/PR).

## One-time setup to go live

1. **Create a Firebase project** at https://console.firebase.google.com/ (or pick an existing project ID).
2. **Sign in & bind your project locally:**
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add
   ```
   Select your Firebase project (this updates `.firebaserc`).
3. **Deploy your preview right away:**
   ```bash
   npm run build
   npx firebase-tools deploy --only hosting
   ```
   Or create a temporary preview channel URL without touching live:
   ```bash
   npx firebase-tools hosting:channel:deploy preview
   ```

## Automatic GitHub Actions deploys (optional)

1. Run:
   ```bash
   npx firebase-tools init hosting:github
   ```
   Or manually create a Firebase service account JSON key and add it as a GitHub repository secret named `FIREBASE_SERVICE_ACCOUNT`.
2. Optionally add a repository variable `FIREBASE_PROJECT_ID` matching your project ID (defaults to `scripta-ai-preview`).
3. Every push to `main` will type-check, build, and deploy live; every pull request will get its own preview URL!
