# Gervy Masbate · Software engineer portfolio

An interactive folder opens on a silver desk as the visitor scrolls. Reading view presents the same information in a conventional layout. Both views share the contact form, which folds a written sheet into an envelope and turns it over to show a signed confirmation.

**Private working copy.** The portrait is personal. The project descriptions, professional history, education, skills and résumé still need Gervy's review. The form simulates success entirely in the browser. No email gets sent.

## Run locally

The site uses HTML, CSS and browser JavaScript. No package installation or build is required. From the project root, start a local static server with Python 3.

```sh
python3 -m http.server 3000 --bind 127.0.0.1 --directory public
```

On Windows, use `py -3` in place of `python3`. A local editor's static server also works with `public/` as its root.

- [Open the folder](http://127.0.0.1:3000/)
- [Read the portfolio](http://127.0.0.1:3000/#reading)
- [Try the contact form](http://127.0.0.1:3000/#folder/contact)

## Edit the portfolio

| File | Purpose |
| --- | --- |
| `public/index.html` | Metadata, folder and reading introductions, work, education, skills, contact and inline illustrations. Update the introduction and education in both views. |
| `public/portfolio.css` | Layouts, textures, perspective, responsive styles and reduced motion. |
| `public/portfolio.js` | Scroll positions, folder and pen motion, view switching, form validation and the envelope sequence. |
| `public/assets/images/` | Portrait and shared paper texture. |
| `public/assets/fonts/` | Locally served fonts and their licenses. |
| `public/assets/gervy-masbate-resume.pdf` | Single download used by every résumé link. Replace this document before publishing. |

## Check changes

1. Scroll from the closed folder through the introduction, projects, skills and contact area. Switch views midway and check that you stay near the same section.
2. Disable JavaScript and reload. The reading layout should show the name, work, employment, education and skills. Turn JavaScript back on to use the animated form.
3. Try a missing field, preview a valid message, edit it and send. The sealed envelope should flip and wait. **Done** should bring in an empty sheet. **Write another** should also focus the name field.
4. Repeat on a narrow screen and with reduced motion enabled. Try keyboard navigation and the résumé download.

## Production plan

See [the stack comparison and launch checklist](STACK.md) for the Astro and TypeScript recommendation, local test results, search considerations, and the future email endpoint.
