# Cardiac Case Log

A private, offline surgical case log for cardiac surgery. It installs to your phone's home screen as a web app.

## Privacy
- **The data stays on the phone.** The app sends nothing to any server, and a Content-Security-Policy blocks outside connections.
- **There is no PIN.** The logs are protected by your phone's own lock (Face ID / passcode). Anyone who can use your unlocked phone can open the app.
- **The screen is blurred** in the app switcher.
- **Excel export is the only backup.** Tap **Export Excel** on Home, then pick **Mail** in the share sheet.

## Putting it on your phone
Installing and offline mode need **HTTPS**. Host these files on any static HTTPS host, for example GitHub Pages, Netlify or Cloudflare Pages. The host only serves the app's code. Your cases are never uploaded.

1. Upload these files to the host: `index.html`, `styles.css`, `app.js`, `xlsx.js`, `sw.js`, `manifest.webmanifest` and the 3 `.png` icons.
2. On iPhone, open the URL in **Safari**, tap Share, then **Add to Home Screen**. On Android, open it in Chrome, tap ⋮, then **Install app**.
3. Open the app from the home-screen icon.

> Always use the app from the home-screen icon. On iPhone, Safari can delete website data that has not been used for a while. Home-screen apps are exempt.
