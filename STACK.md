# Portfolio implementation notes

**Styling decision** — Use pure CSS for both views. Keep the color palette, paper textures, typography, responsive layout, 3D transforms and reduced-motion rules in `public/portfolio.css`. The browser runs `public/portfolio.js` to update scroll positions and animate the folder, pen and envelope.

**Proposed next step** — When the portfolio grows to include individual project pages, Astro can generate static HTML from a shared profile and project data. The interaction code can move to TypeScript incrementally. Both changes can reuse the current CSS.

## When is a framework worth it?

| Choice | Fit for this site | Trade-off |
| --- | --- | --- |
| Plain HTML, CSS and JavaScript | The current one-page design already works. No build step. | The two introductions and education sections can drift apart when edited separately. More project pages would repeat navigation, metadata and layout. |
| **Astro + TypeScript** | [Pre-render](https://docs.astro.build/en/guides/on-demand-rendering/) both views from one profile. Generate a page per project. Use [browser scripts](https://docs.astro.build/en/guides/client-side-scripts/) for motion, without a React runtime. | Adds a build step and a few conventions. The benefit grows when the same data appears in several places. |
| Next.js + TypeScript | Viable if the portfolio itself should demonstrate React or grow into an app with authenticated workflows. It [supports static exports](https://nextjs.org/docs/app/guides/static-exports). | Static exports only generate GET responses. A live contact POST needs a runtime or a separate function. The extra React infrastructure has little payoff for this particular site. |

TypeScript is the language. Astro is the build framework. Browsers run the generated JavaScript. Types can catch a missing element, a wrong field or an invalid animation state during development. Frame rate depends on the work the browser does.

## From one HTML file to separate assets

| Measurement | Single-file prototype | Current project |
| --- | ---: | ---: |
| Uncompressed HTML | 2,155,782 bytes | 41,222 bytes |
| Uncompressed resources on first load | 2,155,782 bytes | 1,438,954 bytes |
| Résumé data included in the initial page | Five embedded copies | One linked PDF, fetched on demand |

The HTML size matters because [Googlebot for Search](https://developers.google.com/search/docs/crawling-indexing/googlebot) documents a 2 MB limit on the uncompressed HTML it fetches. The form in the original file starts at byte offset 2,098,666. Splitting the files keeps the full page within the limit and lets the browser cache assets separately. The byte counts describe resource sizes before transfer compression. Download time and Google rankings need separate measurement.

In local Chromium checks at 1280 × 800 and 390 × 844, the reading content was visible with JavaScript off. With JavaScript enabled, both layouts, the folder opening, the project and contact sections, the envelope flip, both reset choices and the PDF download worked. Reduced motion and keyboard navigation were checked separately. These tests do not establish performance on physical phones.

## What matters for launch

1. **Search.** Replace example material with verified projects and clear descriptions of your role and results. Keep those details [in the generated HTML](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). Google [does not scroll or click](https://developers.google.com/search/docs/crawling-indexing/javascript/lazy-loading) to reveal new content. Keep the two views on one canonical page and use real links to project pages such as `/projects/project-name/`. Add a title and description for each, then submit the sitemap and inspect URLs in Search Console after deploying to a public domain.
2. **Motion.** Keep the existing scroll listener, one scheduled animation frame at a time, and [CSS transforms and opacity](https://web.dev/articles/animations-guide). Profile the grain texture, blur, shadows and folding layers on a midrange phone before adding a library. Keep Reading view and reduced motion.
3. **Loading.** The original portrait accounts for 882,996 bytes. Use [Astro’s image pipeline](https://docs.astro.build/en/guides/images/) to generate appropriately sized WebP or AVIF images with explicit dimensions. Store the source portrait outside the public directory and publish the optimized sizes. Test the public output. Target [Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile on mobile and desktop separately. Aim for LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. Measure dropped frames separately while scrolling.
4. **Email.** Keep the pages static. Add one [on-demand POST endpoint](https://docs.astro.build/en/guides/endpoints/) at `/api/contact` with a server adapter, or a separate serverless function on a static host. Validate and rate-limit requests, use a fixed recipient, and keep provider credentials on the server. Wait for provider acceptance before showing **Message sent**. Keep the draft and offer a retry on failure. No database is needed for a simple forwarding form.
