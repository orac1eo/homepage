// Build the Writing section of the homepage.
//
//   posts/<slug>.md  ->  writing/<slug>.html
//   index.html       ->  the list between <!-- WRITING START --> and <!-- WRITING END -->
//
// Usage: node tools/build-writing.mjs
//
// Nothing to install: the two libraries in tools/vendor/ are imported directly.
// Pages under writing/ are generated. Edit the Markdown in posts/, then run this.

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Marked } from "./vendor/marked-15.0.12/marked.esm.mjs";
import temml from "./vendor/temml-0.14.1/temml.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsDir = path.join(root, "posts");
const writingDir = path.join(root, "writing");
const indexFile = path.join(root, "index.html");

const START = "<!-- WRITING START";
const END = "<!-- WRITING END -->";
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = ["title", "date", "summary"];

// The site loads nothing from third parties. A post may link out, but not embed.
const EMBEDS = [
  /<(?:script|iframe|link|base|object|embed)\b/i,
  /\b(?:src|srcset|poster|data)\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]*)/i,
  /@import|url\(\s*["']?((?:https?:)?\/\/[^)"'\s]*)/i
];

const escapeHtml = (value) =>
  value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]);

// A post starts with front matter: `key: value` lines between two `---` lines.
function readPost(source, file) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
  if (!block) throw new Error(`${file}: start the file with front matter (title and date)`);

  const data = {};
  for (const line of block[1].split(/\r?\n/)) {
    if (!line.trim()) continue;
    const pair = /^([a-z]+):[ \t]*(.*)$/.exec(line);
    if (!pair) throw new Error(`${file}: cannot read the front matter line "${line}"`);
    if (!KEYS.includes(pair[1])) throw new Error(`${file}: unknown front matter key "${pair[1]}"`);
    data[pair[1]] = pair[2].trim();
  }

  if (!data.title) throw new Error(`${file}: front matter needs a title`);

  const date = new Date(`${data.date}T00:00:00Z`);
  if (!DATE.test(data.date || "") || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.date) {
    throw new Error(`${file}: front matter needs a date as YYYY-MM-DD`);
  }

  return { title: data.title, date: data.date, summary: data.summary || "", body: source.slice(block[0].length) };
}

function math(tex, displayMode, file) {
  try {
    return temml.renderToString(tex, { displayMode, throwOnError: true });
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
}

// $x$ is inline math and $$x$$ is display math. A price such as $5 and $10 stays text.
function mathExtensions(file) {
  return [
    {
      name: "mathBlock",
      level: "block",
      start(source) {
        return source.indexOf("$$");
      },
      tokenizer(source) {
        const match = /^\$\$([\s\S]+?)\$\$[ \t]*(?:\n+|$)/.exec(source);
        return match ? { type: "mathBlock", raw: match[0], text: match[1].trim() } : undefined;
      },
      renderer(token) {
        return math(token.text, true, file) + "\n";
      }
    },
    {
      name: "math",
      level: "inline",
      start(source) {
        return source.indexOf("$");
      },
      tokenizer(source) {
        const block = /^\$\$([\s\S]+?)\$\$/.exec(source);
        if (block) return { type: "math", raw: block[0], text: block[1].trim(), display: true };
        const inline = /^\$(?!\s)((?:\\.|[^\\$\n])+?)(?<!\s)\$(?!\d)/.exec(source);
        return inline ? { type: "math", raw: inline[0], text: inline[1], display: false } : undefined;
      },
      renderer(token) {
        return math(token.text, token.display, file);
      }
    }
  ];
}

function renderBody(body, file) {
  const parser = new Marked({ extensions: mathExtensions(file) });

  // The post title is the page's only h1, so a "#" heading in the body becomes h2.
  parser.use({
    renderer: {
      heading({ tokens, depth }) {
        const level = Math.max(depth, 2);
        return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
      }
    }
  });

  const html = parser.parse(body);

  // Code is escaped text, not markup, so it is left out of the check.
  const scannable = html.replace(/<(pre|code)\b[\s\S]*?<\/\1>/g, "");
  for (const pattern of EMBEDS) {
    const found = pattern.exec(scannable);
    if (found) {
      throw new Error(`${file}: a post cannot load or embed external resources (${found[1] || found[0]})`);
    }
  }

  return html;
}

// Indent the rendered HTML to sit in the template; <pre> content keeps its own.
function indent(html, pad) {
  let inPre = false;
  return html
    .split("\n")
    .map((line) => {
      if (line.includes("<pre")) inPre = true;
      const out = inPre || line === "" ? line : pad + line;
      if (line.includes("</pre>")) inPre = false;
      return out;
    })
    .join("\n");
}

function page(post, body) {
  const title = escapeHtml(post.title);
  const description = escapeHtml(post.summary || post.title);

  return `<!doctype html>
<html lang="en">
  <!-- Generated by tools/build-writing.mjs from posts/${post.slug}.md. Edit the post, not this page. -->
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="description" content="${description}" />
    <link rel="icon" href="../assets/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="../styles.css" />
    <title>${title} — Leo Fang</title>
  </head>
  <body>
    <div class="page">
      <header class="masthead">
        <a class="name" href="../">Leo Fang<span class="mark" aria-hidden="true">.</span></a>
        <nav aria-label="Sections">
          <a href="../#about">About</a>
          <a href="../#projects">Projects</a>
          <a href="../#writing">Writing</a>
        </nav>
      </header>

      <main>
        <article class="post">
          <h1 class="post-title">${title}</h1>
          <p class="post-meta"><time datetime="${post.date}">${post.date}</time></p>
          <div class="post-body">
${indent(body, "            ")}          </div>
        </article>
      </main>

      <footer>
        <p>© 2026 Leo Fang · San Francisco</p>
      </footer>
    </div>
  </body>
</html>
`;
}

function entryLines(post) {
  return [
    "<article class=\"entry\">",
    `  <h3><a href="writing/${post.slug}.html">${escapeHtml(post.title)}</a></h3>`,
    `  <span class="meta"><time datetime="${post.date}">${post.date}</time></span>`,
    "</article>"
  ];
}

function updateIndex(index, posts) {
  const eol = index.includes("\r\n") ? "\r\n" : "\n";
  const lines = index.split(/\r?\n/);
  const start = lines.findIndex((line) => line.includes(START));
  const end = lines.findIndex((line) => line.includes(END));
  if (start === -1 || end <= start) {
    throw new Error(`index.html: keep the ${START} --> and ${END} markers in the Writing section`);
  }

  const pad = lines[start].match(/^\s*/)[0];
  const block = posts.length ? posts.flatMap(entryLines) : ["<p class=\"empty\">Nothing here yet.</p>"];
  lines.splice(start + 1, end - start - 1, ...block.map((line) => pad + line));
  return lines.join(eol);
}

async function readPosts() {
  let names;
  try {
    names = await readdir(postsDir);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }

  const posts = [];
  for (const name of names.filter((name) => name.endsWith(".md")).sort()) {
    const slug = name.slice(0, -3);
    if (!SLUG.test(slug)) throw new Error(`posts/${name}: name the file in lower-case words joined by hyphens`);
    const source = await readFile(path.join(postsDir, name), "utf8");
    posts.push({ slug, ...readPost(source, `posts/${name}`) });
  }

  // Newest first; posts on the same day in file-name order.
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

async function main() {
  const posts = await readPosts();

  // Render everything first, so a bad post leaves no half-built output behind.
  const pages = posts.map((post) => {
    const file = `posts/${post.slug}.md`;
    return { name: `${post.slug}.html`, html: page(post, renderBody(post.body, file)) };
  });

  await mkdir(writingDir, { recursive: true });
  for (const item of pages) {
    await writeFile(path.join(writingDir, item.name), item.html, "utf8");
  }

  // A page without a post is left over from a rename or a delete.
  const keep = new Set(pages.map((item) => item.name));
  for (const item of await readdir(writingDir, { withFileTypes: true })) {
    if (item.isFile() && item.name.endsWith(".html") && !keep.has(item.name)) {
      await rm(path.join(writingDir, item.name));
    }
  }

  const index = await readFile(indexFile, "utf8");
  const updated = updateIndex(index, posts);
  if (updated !== index) await writeFile(indexFile, updated, "utf8");

  if (posts.length === 0) {
    console.log("No posts in posts/; the Writing list is empty.");
    return;
  }
  console.log(`Built ${posts.length} post${posts.length === 1 ? "" : "s"}:`);
  for (const post of posts) console.log(`  writing/${post.slug}.html  ${post.date}  ${post.title}`);
}

try {
  await main();
} catch (error) {
  console.error(`build-writing: ${error.message}`);
  process.exitCode = 1;
}
