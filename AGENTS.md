# AGENTS.md

Personal homepage of Leo Fang: one static page (HTML and CSS) with a short bio, selected projects and writing.

## Setup commands

- Install deps: none. There is no package manager, build step or dependency.
- Start dev: open `index.html` in a browser, or serve the repo root with any static file server, for example `python -m http.server 5173`.
- Build: none.
- Test: none; see "Testing instructions".

## Project layout

- `index.html` — the page: markup, copy and one inline script (anchor links glide for 1 s)
- `styles.css` — all styling; the design tokens are the custom properties in `:root`
- `assets/` — images used by the page (`banner-photo.jpg`, `favicon.svg`)
- `README.md` — human-facing overview

## Code style

- Two-space indentation, LF line endings, double-quoted HTML attributes.
- Type: the system sans for language, the system mono for data; three greys; one accent colour (`--accent`). New styles use the tokens in `:root` instead of new values.
- No frameworks and no third-party requests: no web fonts, no CDNs, no build output.
- Page copy stays between the `CONTENT START` and `CONTENT END` comments in `index.html`; keep the About / Projects / Writing structure.

## Testing instructions

There is no test suite. After a change, open `index.html` at 1280 px and at 390 px wide and check:

- no console errors and no failed requests
- no horizontal overflow
- the banner spans the text column (600 px on desktop) and keeps its 3:1 ratio

## PR & commit conventions

- Default branch: `main`.
- Commit or push only when the user asks.

## Security

- The page loads nothing from third parties. Keep it that way: no external scripts, fonts or images.
