# Margin — Multipage React Journal

A responsive multipage journal built with **React, Vite, React Router and Three.js**. The original editorial look is preserved and extended with a motion and depth layer.

## Pages
- Home (`/`) — Three.js hero, journal cards, quote band
- About (`/about`) — studio story, image reveal and values
- Post details (`/posts/:slug`) — dynamic article route
- Custom 404 page for unmatched routes

## Motion & interaction features
- **Three.js hero** (`src/three/HeroScene.jsx`): a kinetic gyroscope sculpture — a faceted dark green gem inside three tumbling coral, sage and pearl rings, with an orbit line, travelling beads, low-poly satellites and a particle field for depth. Camera and objects tilt with the mouse, and everything pauses to a static frame for reduced motion. A CSS fallback appears if WebGL is unavailable.
- **Scroll animations** (`useScrollReveal` in `src/App.jsx`): IntersectionObserver reveals for headings, images, paragraphs and footer items, with staggered delays for cards and values.
- **Interactive cards** (`src/components/TiltCard.jsx`): cursor-following 3D tilt, spotlight glow, image zoom, floating index badge and animated arrow/read link.
- **Animated buttons**: sliding color sweep, animated nav CTA and read links (text-only buttons, no arrow icons).
- **Custom cursor** (`src/components/CustomCursor.jsx`): fine-pointer only; dot and trailing ring with contextual labels such as “Read story”.
- **Page transitions** (`AnimatedRoutes` + `PageTransition` in `src/App.jsx`): curtain wipe on route changes, scroll reset and route remount for fresh reveals.
- **Animated background** (`src/components/AmbientBackground.jsx`): drifting gradient orbs, paper grain, faint grid and a slow orbit ring.
- **Back-to-top button** (`src/components/BackToTop.jsx`): appears after scrolling, with a live reading-progress ring. A thin progress bar is also pinned to the top of the viewport.

## Project structure
```
src/
  App.jsx                  routes, reveal observer, page transition, pages
  effects.css              Three.js hero, reveal, tilt, cursor and transition styles
  styles.css               base editorial layout and typography
  data.js                  local sample posts
  three/HeroScene.jsx      Three.js scene
  components/              TiltCard, CustomCursor, AmbientBackground, BackToTop, ScrollProgress
public/
  _redirects               SPA fallback for Netlify-style hosts
  .nojekyll                tells GitHub Pages to serve files as-is
.github/workflows/deploy.yml   builds and deploys to GitHub Pages on push
vercel.json                SPA fallback for Vercel
```

## Run locally
1. Install Node.js (LTS).
2. In this folder run:

```bash
npm install
npm run dev
```

3. Open the local URL shown by Vite (usually `http://localhost:5173`).

## Production build
```bash
npm run build
npm run preview
```

`wrangler.jsonc` serves the built `dist/` folder as an assets-only Worker with single-page-application fallback, so routes such as `/about` and `/posts/designing-for-the-in-between` work on refresh.

## Put it live

### Option 1 — GitHub Pages (free, automatic)
1. Create a new repository on GitHub (for example `margin-journal`) and upload this project. Leave out `node_modules` and `dist`; the workflow builds them.
2. In the repository open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to the `main` branch (or run **Actions → Deploy to GitHub Pages → Run workflow**).
4. The workflow installs packages, runs `npm run build`, copies `index.html` to `404.html` and publishes `dist/`. Your site appears at `https://<username>.github.io/<repo>/`.

How the sub-path works: the workflow sets `BASE_PATH=/<repo>/`, `vite.config.js` passes it to Vite's `base`, and `BrowserRouter` in `src/main.jsx` uses the same value as its `basename`. For a `<username>.github.io` repository the workflow automatically uses `/` instead. Deep links such as `/about` or `/posts/designing-for-the-in-between` work on refresh because `404.html` is a copy of the app shell.

> If the repository is private, GitHub Pages needs a paid plan; make it public or use Vercel/Netlify instead.

### Option 2 — Vercel
Import the GitHub repository at vercel.com → **Add New → Project**. Vercel detects Vite: build command `npm run build`, output directory `dist`. `vercel.json` already rewrites every path to `index.html` so client routes work on refresh. No environment variables are needed.

### Option 3 — Netlify
Import the repository at app.netlify.com. Use build command `npm run build` and publish directory `dist`. `public/_redirects` (copied into `dist/`) handles the SPA fallback automatically. You can also drag the `dist` folder onto Netlify Drop for a quick deploy without Git.

### Notes for hosting
- Run deployments from the repository root — `index.html` and `vite.config.js` must sit at the top level.
- Only `src/`, `public/`, `index.html`, `package.json`, `package-lock.json` and the config files are needed; `node_modules` and `dist` stay untracked via `.gitignore`.
- Working locally first? `npm install` then `npm run build` produces the same `dist` folder the hosts use.

## Notes
- Three.js is installed from npm (`three`). No 3D model or texture files are required.
- Editorial photos load from Unsplash and fonts from Google Fonts. If those requests are blocked or offline, the app stays usable: photos are replaced by art-directed gradient covers and system fonts are used.
- `prefers-reduced-motion` is respected across the hero, reveals, cursor, tilt cards and transitions.
