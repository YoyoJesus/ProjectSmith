# ProjectSmith

Create polished project report PDFs without fighting with document formatting.

ProjectSmith is a privacy-first member of the Toolsmith suite, intended for
`project.toolsmith.online`. It runs entirely in the browser: report drafts are
stored in the browser and Typst compiles the finished PDF locally.

## Features

- Final, progress, and student project report structures
- New reports default to today's date in your local time zone.
- Tabbed editor for details, summary, sections, and style
- Editable, reorderable, and removable report sections
- Paragraph and simple bullet-list formatting
- Editorial, classic, and minimal document styles with a custom accent color
- Live paginated preview with zoom and fullscreen, plus a Typst code view with copy feedback and manual copy instructions if clipboard access fails
- PDF and Typst downloads preserve accented letters and non-Latin scripts in filenames.
- Browser-local autosave with a delete-saved-data control

## Development

Requirements: Node.js 22 or newer and npm.

```sh
npm install
npm run dev
```

The first install copies the Typst WebAssembly modules into `static/`. No API
keys, database, or server process are required.

The fonts in `static/fonts/` are unmodified copies from typst-assets v0.13.1,
under the licenses in [static/fonts/LICENSE.txt](static/fonts/LICENSE.txt).

Fonts download only when a report needs them. After changing the fonts or
typst.ts, regenerate `src/lib/font-info.json` with
`npx vitest --run -u src/lib/pdf-compiler.wasm.test.ts`.

## Verification

```sh
npm test
npm run check
npm run lint
npm run build
```

## Deployment

The app uses SvelteKit's static adapter and produces its deployable output in
`build/`.

For Vercel, import this repository, keep the repository root as the project
root, and use the detected SvelteKit settings. After the initial deployment,
attach `project.toolsmith.online` in the Vercel project settings and configure
the DNS record Vercel provides.

`vercel.json` sets the Vercel build command, which compresses the WebAssembly files
in `static/` with `scripts/compress-wasm.js` before `vite build`, and serves them
with `Content-Encoding: br`. Local builds leave them uncompressed.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and follow the
[Code of Conduct](CODE_OF_CONDUCT.md). Automated contributors should follow [AGENTS.md](AGENTS.md).

Report security issues privately through the process in [SECURITY.md](SECURITY.md).

## Privacy

Project report content is not sent to ProjectSmith servers. Drafts are stored
in the browser's local storage under `projectsmith-report-v1`, and PDF
compilation happens in the browser via Typst WebAssembly. Use **More > Delete
saved data** or clear site data to remove the saved draft.
