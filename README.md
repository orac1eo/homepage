# Leo Fang — Personal Homepage

This is my personal homepage: a single static page with a short bio, selected projects and writing, and a full-width banner image.

## Requirements

None. The page is plain HTML and CSS, plus one small inline script that makes the anchor links glide. There is no build step and nothing to install.

## Preview

Open `index.html` in a browser. To serve the folder over HTTP instead, use any static file server, for example:

```sh
python -m http.server 5173
```

Then open <http://localhost:5173/>.

## Project structure

```
index.html    markup and page copy
styles.css    all styling; the design tokens are in :root
assets/       images used by the page
```

## Editing

- Page copy lives in `index.html`, between the `CONTENT START` and `CONTENT END` comments. The sections are About, Projects and Writing.
- Colours, type and spacing are CSS custom properties in `:root`, at the top of `styles.css`.
- The banner is one `<img>` across the text column. Replace `assets/banner-photo.jpg` and keep the 3:1 aspect ratio.

## Deploy

The folder is a complete static site. Upload it to any static host and it is served from `index.html`.
