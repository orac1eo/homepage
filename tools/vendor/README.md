# Vendored libraries

`tools/build-writing.mjs` imports these files directly, so the repository needs no
package manager and no install step. They run only at build time: nothing here is
served to visitors.

| Library | Version | File | Source | License |
| --- | --- | --- | --- | --- |
| Temml | 0.14.1 | `temml-0.14.1/temml.mjs` | npm `temml@0.14.1`, `dist/temml.mjs`; https://github.com/ronkok/Temml | MIT, `temml-0.14.1/LICENSE` |
| Marked | 15.0.12 | `marked-15.0.12/marked.esm.mjs` | npm `marked@15.0.12`, `lib/marked.esm.js`; https://github.com/markedjs/marked | MIT, `marked-15.0.12/LICENSE.md` |

Both files are copied unmodified from the npm tarballs. Marked's file is saved with
the `.mjs` extension so Node loads it as an ES module without a `package.json`.
Marked 15 is the last release line that supports Node 18; Marked 16 and later
require Node 20.

## Updating

1. Download the release: `npm pack <name>@<version>`, then unpack the tarball.
2. Copy the file into a new `tools/vendor/<name>-<version>/` directory, next to its license file.
3. Change the import in `tools/build-writing.mjs`, run the build, and check a post with math.
4. Delete the old directory.
