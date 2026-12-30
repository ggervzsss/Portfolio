# Gervy Masbate · Portfolio

[ggervzsss.vercel.app](https://ggervzsss.vercel.app/) · [All projects](https://ggervzsss.vercel.app/#folder/work/all) · [Skills & tools](https://ggervzsss.vercel.app/#folder/skills) · [Reading view](https://ggervzsss.vercel.app/#reading)

Scroll to open the folder, browse the documents on the desk, and write a message that folds into an envelope. Switch to **Reading view** at any point to keep reading in a conventional layout.

Astro generates static HTML. Strict TypeScript drives the interactions and pure CSS draws the desk, folder, stationery and pen. The site uses no client-side UI framework.

The site presents nine projects and 31 screenshots. TANAW, Gasta and Brownford University Portal have featured case studies. The downloadable résumé focuses on project experience. Only public repositories have source links.

**Contact form** — The envelope and confirmation run entirely in the browser. The site has no message delivery or server storage yet.

Screenshots appear by default. Select **Screens** in **Selected work** to toggle between screenshots and illustrations across both project sections. In **More projects**, select the image or title to open its gallery, or expand **Project notes** to read inline. The left and right arrow keys move through its screenshots. Select a screenshot for a larger view and choose **Actual size** to inspect the text. **All projects** opens a visual index of the nine projects.

**Skills & tools** groups the technologies by category. Select a row for an example from Gervy’s projects, or choose **Show examples** to expand every category. The labels, logos and individual disclosures work without JavaScript.

## Run locally

Use Node.js 24 and npm. If you have nvm, run `nvm use` in the project directory to select the version in `.nvmrc`.

```sh
git clone https://github.com/ggervzsss/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open [the folder](http://localhost:4321/), [the screenshot gallery](http://localhost:4321/#folder/work/screens), [all nine projects](http://localhost:4321/#folder/work/all), [More projects](http://localhost:4321/#folder/career), [Reading view](http://localhost:4321/#reading) or [the contact form](http://localhost:4321/#folder/contact). If port 4321 is busy, use the address printed by Astro.

## Edit the portfolio

| File | What to edit |
| --- | --- |
| [src/data/portfolio.ts](src/data/portfolio.ts) | Name, profile, education, projects, contributions, skills, portrait and résumé paths. Both views share this data. |
| [src/data/gallery.ts](src/data/gallery.ts) | Project order, screens, tab labels and captions. See [capture notes](CAPTURES.md). |
| [src/components/Skills.astro](src/components/Skills.astro) and [src/styles/skills.css](src/styles/skills.css) | Responsive technology lists, examples and print layout. |
| [src/components/art/SkillMarks.astro](src/components/art/SkillMarks.astro) | Embedded SVG symbols. Each ID starts with `tech-` followed by the lowercased skill name without spaces or punctuation. |
| [src/styles/gallery.css](src/styles/gallery.css) | Work cards, project sheets and the enlarged screenshot viewer. |
| [src/pages/index.astro](src/pages/index.astro) | Page structure, metadata and script entry point. |
| [src/components/ProjectCover.astro](src/components/ProjectCover.astro) | Shared desktop and phone covers across the portfolio and project index. |
| [src/components](src/components) | Desk, folder, reading layout, projects, background, correspondence and SVG illustrations. |
| [src/styles/portfolio.css](src/styles/portfolio.css) | Colors, paper textures, 3D styling, responsive layouts and reduced motion. |
| [src/scripts](src/scripts) | Navigation, scroll positions, pen motion, form state and envelope choreography. |
| [public/assets](public/assets) | Portrait, paper texture, project screenshots, résumé PDF, local fonts and font licenses. |

Setting `profile.publicEmail` shows the optional email and copy controls. The form still needs a server-side email provider before it can deliver messages.

Skill artwork comes from [Devicon](https://github.com/devicons/devicon) via `@iconify-json/devicon` 1.2.96. The SVG includes its MIT license. SQL and Room use custom database illustrations. All marks are decorative and paired with visible text. When adding a technology to `skills`, add the corresponding symbol, for example `tech-nextjs` for Next.js.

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

The gallery tests check screenshots, keyboard controls, focus return and the handoff to the contact form. The tests start their own production preview on port 4389. They exercise desktop and mobile layouts, switching views, form validation, the envelope sequence, keyboard access, reduced motion and the no-JavaScript fallback. To use an existing Chromium installation, set `CHROMIUM_PATH` to the browser executable.

See [implementation and deployment notes](STACK.md) for details on the rendering and animation code.
