# Implementation and deployment

## Rendering

Astro builds [one static page](src/pages/index.astro). The folder and reading introductions use the same [profile and education data](src/data/portfolio.ts). Project notes, role credits and skills are present in the generated HTML before any scrolling. With JavaScript disabled, the reading layout and résumé links remain available.

The initial HTML includes a small script that prevents a flash of the reading layout while the folder starts. The load event restores the reading layout if initialization fails. Astro bundles the remaining browser code from TypeScript.

## Motion and accessibility

- [portfolio.ts](src/scripts/portfolio.ts) handles menus, keyboard controls, section links and view changes. Fragments such as `#folder/contact` and `#reading/contact` describe the same section in two views, with one canonical URL.
- [gallery.ts](src/scripts/gallery.ts) loads the cover images as visitors approach the projects. The project index and individual screenshot viewers load their images on demand. Arrow keys change screenshots and Escape returns to the previous view.
- [Skills.astro](src/components/Skills.astro) renders the skill names, local SVG marks and expandable examples. The individual rows use native HTML disclosures, and JavaScript adds a control to expand or collapse them together.
- [desk.ts](src/scripts/desk.ts) measures the layout on resize, then uses a single scheduled animation frame to update the folder, pen, shadows and paper positions as the visitor scrolls.
- [contact.ts](src/scripts/contact.ts) validates the form, previews the draft, manages focus and controls when each animation begins. **Done** leaves a blank sheet at rest. **Write another** also focuses the first field.
- [envelope.ts](src/scripts/envelope.ts) folds the written sheet, turns it over to reveal the confirmation and waits for a button press before sending it off the desk.
- [portfolio.css](src/styles/portfolio.css) stays global so the same selectors apply to the printed sheet, the moving panels created in TypeScript and the final confirmation. Reduced motion keeps the information and controls available without the 3D transitions.

## Deployment

| Setting | Value |
| --- | --- |
| Vercel project | `ggervzsss` |
| Production address | [ggervzsss.vercel.app](https://ggervzsss.vercel.app/) |
| Framework preset | Astro |
| Node.js | 24.x |
| Install | `npm ci` |
| Build | `npm run build` |
| Output | `dist` |

[Static Astro sites on Vercel](https://docs.astro.build/en/guides/deploy/vercel/) need no server adapter. The project keeps the source files in `src/` and serves fonts, images and the single résumé PDF from `public/assets/`. Build output and credentials stay outside Git.

The npm overrides for SVGO select patched CSS selector dependencies. Revisit them when SVGO adopts those releases upstream.

## Before accepting real inquiries

1. Review the project credits and the public résumé. Confirm a working contact method for visitors and check the download in both views.
2. Add a server-side POST endpoint with validation, rate limits, a fixed recipient and provider credentials stored on the server. With Astro, install the Vercel adapter and opt only the contact endpoint out of prerendering.
3. Start the success animation after the email provider accepts the submission. Preserve the draft on failure and offer a retry. Mock this endpoint in the browser tests.
4. Check the deployed URL in Search Console and profile the scroll animation on physical phones. Keep image dimensions explicit when optimizing the portrait and paper texture.
