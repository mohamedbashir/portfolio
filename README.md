# Mohamed Bashir — Portfolio

Personal portfolio of **Mohamed Bashir**, Senior .NET Backend Engineer working with C#, ASP.NET Core, SQL Server and Oracle across transportation, government, and finance sectors.

Live: https://mohamedbashir.github.io/portfolio/

## Stack

Static site. Pure HTML, CSS and vanilla JavaScript. No build step, no dependencies.

- `index.html` holds the page and both languages: English in the markup, Arabic in `data-ar` attributes. The Arabic button is hidden for now: remove `hidden` from `#lang` in `index.html` to bring it back, or open `?lang=ar`
- `assets/site.css` and `assets/site.js` hold the design and the behaviour
- The idea: *Bashir* is Arabic for the one who brings good news. A paper plane carries one rose line down the page, a sheet of paper folds into a plane as you scroll, and the plane lands on the contact form
- Type: **Unbounded** (display), **Onest** (text), **Alexandria** (Arabic)
- Every project has its own papercraft illustration, drawn as SVG in `assets/`
- The contact form sends through EmailJS. Its three public ids are in `MAIL` in `assets/site.js`; if sending fails, the visitor's mail app opens with the message ready
- Respects `prefers-reduced-motion`, works offline after the first visit (`sw.js`)

## Run locally

Just open `index.html` in a browser, or serve the folder:

```bash
# Python
python -m http.server 8080
# Node
npx serve .
```

Then visit `http://localhost:8080`.

## Deploy on GitHub Pages

1. Push this repo to GitHub.
2. Repository → **Settings → Pages**.
3. Source: **Deploy from a branch**, Branch: `main` / root.
4. Wait ~1 minute. Your site will be live at `https://<user>.github.io/<repo>/`.

## Customising

- **Photo**: replace `photo.jpg` (500px square). It is shown at about 300px wide so that it stays sharp
- **Accent color**: change `--accent` in `:root` in `assets/site.css` (default rose `#ff3d63`)
- **Copy / projects**: all content lives inside `index.html`
- **After changing CSS or JS**: raise `?v=` in `index.html`, `cv.html` and `sw.js`, and `VERSION` in `sw.js`, so returning visitors get the new files

## Contact

- Email: mohamed.basher.daoud@gmail.com
- LinkedIn: [linkedin.com/in/mohamed-basher](https://linkedin.com/in/mohamed-basher)
- GitHub: [github.com/mohamedbashir](https://github.com/mohamedbashir)

---

© 2026 Mohamed Bashir
