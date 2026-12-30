# Gervy Masbate · Portfolio

Scroll to open a folder on a silver desk, browse the papers inside, and write a message that folds into an envelope. Switch to **Reading view** at any point for a conventional portfolio layout.

**Prototype status** — The projects, work history, education, skills and résumé use example content. The contact form shows the full send interaction locally. It does not send email or store messages on a server.

## Run locally

The site uses HTML, pure CSS and browser JavaScript. No package installation or build step is required. With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/ggervzsss/Portfolio.git
cd Portfolio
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
| `public/assets/gervy-masbate-resume.pdf` | Shared example PDF. Replace this file before launching the website. |

## Check changes

1. Scroll from the closed folder through the introduction, projects, skills and contact area. Switch views midway and check that you stay near the same section.
2. Disable JavaScript and reload. The reading layout should show the name, work, employment, education and skills. Turn JavaScript back on to use the animated form.
3. Try a missing field, preview a valid message, edit it and send. The sealed envelope should flip and wait. **Done** should bring in an empty sheet. **Write another** should also focus the name field.
4. Repeat on a narrow screen and with reduced motion enabled. Try keyboard navigation and the résumé download.

## Production plan

See [the implementation notes and launch checklist](STACK.md) for the pure CSS approach, local test results, search considerations, and the proposed Astro and TypeScript migration.
