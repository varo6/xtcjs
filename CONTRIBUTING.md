# Contributing to XTC.js

Thanks for helping. You don't need to write code to contribute. A clear bug report or a good idea helps a lot too.

## Reporting a problem

[Open an issue](https://github.com/varo6/xtcjs/issues/new), which needs a free GitHub account, and include:

- your reader and its firmware
- your browser and your device
- the settings you used
- a page or a small file that shows the problem, if you can share it

## Suggesting an idea

Check first if someone has already [asked for it](https://github.com/varo6/xtcjs/issues), and add your case there. If not, open an issue and tell us what you'd like to do and on which reader.

## Sending a pull request

1. For a big change, open an issue before you write the code so we can agree on it.
2. Keep each pull request to one change, and leave unrelated edits out.
3. Run the checks below.
4. In the description, say what was wrong or missing, what you changed and how you tested it. Tell us if you tried it on a real reader and which one.

You should understand every line you send and be able to explain it in the review.

## Running the project

You need [Bun](https://bun.sh). Run `bun install` once, and then `bun run dev` to work at `http://localhost:5173`.

| Command | What it does |
|---|---|
| `bun run check` | Runs the type checker, the import rules and the unit tests |
| `bun run e2e` | Builds the app and runs the browser tests |
| `bun run build` | Makes the production build |
| `bun run serve` | Serves the production build at `http://localhost:3000`. Run `bun run build` first. |

Before the first `bun run e2e`, install the browser with `bunx playwright install chromium`. On Linux, add `--with-deps` if system libraries are missing.

GitHub runs `bun run check` and `bun run e2e` on every pull request.

## Where things are

| To change | Go to |
|---|---|
| The list of readers and their page sizes | `src/lib/devices.ts` |
| How a page is cropped, split and dithered | `src/lib/conversion/render-page.ts` and `src/lib/processing/` |
| How each format gives its pages, title and chapters | `src/lib/conversion/sources.ts` |
| The file extensions the app accepts | `src/lib/input-kinds.ts` |
| Merging and splitting files | `src/lib/merge.ts` and `src/lib/split.ts` |
| Browser tests | `e2e/` |

The worker and the main thread both convert pages through `render-page.ts`, so keep that code in one place. If your change fixes a bug, add a browser test for it in `e2e/`.

If you change the converted pages on purpose, `e2e/golden.e2e.ts` fails. Record the new result with `UPDATE_GOLDEN=1 bun run e2e e2e/golden.e2e.ts --workers=1`, run the same command again without `UPDATE_GOLDEN=1`, and say in the pull request why the pages changed.

## Adding a blog post

1. Add a route in `src/routes/`, following `blog.introducing-sticky.tsx`.
2. Add its entry to `src/lib/blog.ts`, with the same fields as the existing posts, and export it for your route. The blog shows the posts in that order, and the first one also appears next to **New** at the top of the converter.
3. Use `BlogArticle` from `src/components/blog/` for the layout, and pass the banner through its `banner` prop.
4. Add the cover to `src/routes/blog.index.tsx`. The blog styles are in `src/styles/blog.css`.
5. Run `bun run build` to update `src/routeTree.gen.ts`, commit that file and check the result.
