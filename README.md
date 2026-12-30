# Gervy Masbate · Portfolio

[ggervzsss.vercel.app](https://ggervzsss.vercel.app/)

Scroll to open the folder, browse the documents on the desk, and write a message that folds into an envelope. Switch to **Reading view** at any point to keep reading in a conventional layout.

Astro generates static HTML. Strict TypeScript drives the interactions and pure CSS draws the desk, folder, stationery and pen. The site uses no client-side UI framework.

**Content status** — The projects, work history, education, skills and résumé are examples. The contact form simulates sending a message in the browser. It does not transmit or store messages on a server.

## Run locally

Use Node.js 24 and npm. If you have nvm, run `nvm use` in the project directory to select the version in `.nvmrc`.

```sh
git clone https://github.com/ggervzsss/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open [the folder](http://localhost:4321/), [Reading view](http://localhost:4321/#reading) or [the contact form](http://localhost:4321/#folder/contact). If port 4321 is busy, use the address printed by Astro.

## Edit the portfolio

| File | What to edit |
| --- | --- |
| [src/data/portfolio.ts](src/data/portfolio.ts) | Name, profile, education, projects, experience, skills, portrait and résumé paths. Both views share this data. |
| [src/pages/index.astro](src/pages/index.astro) | Page structure, metadata and script entry point. |
| [src/components](src/components) | Desk, folder, reading layout, projects, background, correspondence and SVG illustrations. |
| [src/styles/portfolio.css](src/styles/portfolio.css) | Colors, paper textures, 3D styling, responsive layouts and reduced motion. |
| [src/scripts](src/scripts) | Navigation, scroll positions, pen motion, form state and envelope choreography. |
| [public/assets](public/assets) | Portrait, paper texture, résumé PDF, local fonts and font licenses. |

Setting `profile.publicEmail` shows the optional email and copy controls. The form still needs a server-side email provider before it can deliver messages.

## Check your changes

```sh
npm run check
npm run build
npm run preview
```

The static production site is written to `dist/`. To run the browser tests, install Playwright's Chromium once and run the suite.

```sh
npx playwright install chromium
npm test
```

The tests start their own production preview on port 4389. They exercise desktop and mobile layouts, switching views, form validation, the envelope sequence, keyboard access, reduced motion and the no-JavaScript fallback. To use an existing Chromium installation, set `CHROMIUM_PATH` to the browser executable.

See [implementation and deployment notes](STACK.md) for details on the rendering and animation code.
