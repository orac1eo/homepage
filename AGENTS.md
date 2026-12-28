# AGENTS.md

Personal homepage of Leo Fang: one static page (HTML and CSS) with a short bio, selected projects and writing.

## Setup commands

- Install deps: none. There is no package manager and nothing to install; the two libraries the writing build needs are vendored in `tools/vendor/`.
- Start dev: open `index.html` in a browser, or serve the repo root with any static file server, for example `python -m http.server 5173`.
- Build writing: `node tools/build-writing.mjs` (needs Node 18 or later); run it after adding or changing a post. The page itself has no build step.
- Test: none; see "Testing instructions".

## Project layout

- `index.html` — the page: markup, copy and one inline script (anchor links glide for 1 s)
- `styles.css` — all styling; the design tokens are the custom properties in `:root`
- `assets/` — images used by the page (`banner-photo.jpg`, `favicon.svg`)
- `posts/` — Markdown sources of the Writing entries, one file per post
- `writing/` — generated article pages, plus the images they use in `writing/images/`
- `tools/` — `build-writing.mjs` and the vendored libraries it imports (`tools/vendor/`)
- `README.md` — human-facing overview

## Code style

- Two-space indentation, LF line endings, double-quoted HTML attributes.
- Type: the system sans for language, the system mono for data; three greys; one accent colour (`--accent`). New styles use the tokens in `:root` instead of new values.
- No frameworks and no third-party requests in the browser: no web fonts, no CDNs. The only third-party code is the two build-time libraries in `tools/vendor/`.
- Page copy stays between the `CONTENT START` and `CONTENT END` comments in `index.html`; keep the About / Projects / Writing structure. The Writing list inside it is generated between the `WRITING START` and `WRITING END` markers.
- Posts are Markdown with `title`, `date` (YYYY-MM-DD) and optional `summary` front matter. Math is LaTeX in `$…$` or `$$…$$`, turned into MathML at build time. Images live in `writing/images/`.
- Everything in `writing/` except `images/` is generated. Edit the Markdown in `posts/`, then run the build.

## Testing instructions

There is no test suite. After a change, open `index.html` at 1280 px and at 390 px wide and check:

- no console errors and no failed requests
- no horizontal overflow
- the banner spans the text column (600 px on desktop) and keeps its 3:1 ratio

After adding or changing a post, run the build, then open the article page at the same two widths and check the same three things, plus that formulas and images render.

## PR & commit conventions

- Default branch: `main`.
- Commit or push only when the user asks.

## Security

- The page loads nothing from third parties. Keep it that way: no external scripts, fonts or images.
- The writing build fails if a post loads or embeds an external resource. A post may link out, but not embed.
