# Homepage

A personal site with a short bio, selected projects, and writing.

```text
index.html    Homepage
styles.css    Shared styles
assets/       Banner and favicon
posts/        Markdown source files
writing/      Generated article pages and their images
tools/        Build script and bundled libraries
```

After editing a post in `posts/`, run `node tools/build-writing.mjs` to update the article pages and the homepage list.
