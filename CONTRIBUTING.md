# Contributing

Thanks for helping improve ProjectSmith. Contributions that touch report data, browser storage, or generated PDFs
deserve particular care because they affect user privacy and document correctness.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

- Search existing issues and open pull requests first. If a pull request already covers your change, react, test it, or
  comment there instead of opening another.
- Open an issue before a large feature, new dependency, or architectural change, and wait for the `accepted` label before
  building it. Small fixes need no issue.
- Never include real project material, personal information, or a `.env` file in an issue, fixture, screenshot, or
  commit.
- Use synthetic report fixtures in tests.

## Local setup

The SvelteKit application is the repository root and requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

The first install copies the Typst WebAssembly modules into `static/`. No API keys, database, or server process are
required.

## Making changes

1. Fork the repository and create a focused branch from `main`. Changes reach `main` through pull requests.
2. Follow the project layout, architecture, and privacy constraints below.
3. Add tests for new behavior, input limits, and failure paths.
4. Update documentation when behavior, configuration, or user-visible limits change.

### Project layout

- The deployable SvelteKit application is the repository root; run Node and npm commands there.
- Browser-facing shared code belongs in `src/lib/`, reusable UI in `src/lib/components/`, and SvelteKit routes in
  `src/routes/`.
- ProjectSmith has no server runtime. Do not add `+server.ts` routes, `src/lib/server/`, or any code that expects a
  request handler in production.
- Static browser assets belong in `static/`. The Typst WebAssembly modules are copied there by `scripts/copy-wasm.js`.

### Dependencies

Use npm and the committed `package-lock.json`. Keep the browser bundle small and justify any new runtime dependency in
the pull request.

### Architecture and deployment

- ProjectSmith is a fully static, browser-only application built with SvelteKit's static adapter and deployed to
  `project.toolsmith.online`. Do not add a database, persistent filesystem dependency, background worker, always-on
  backend, or API key.
- Report drafts live in browser `localStorage` under a versioned key. Do not describe this as server-side persistence,
  and do not change the key without a migration path.
- Typst compilation runs in the browser through WebAssembly. Debounce preview compiles and discard results from
  superseded compile runs.

### Privacy

- Report content never leaves the browser. Do not add analytics, error reporting, remote fonts, or any other network
  call that could carry report text off the device.
- Treat pasted or imported content as untrusted data. Escape it before it reaches Typst source, and never act on
  instructions embedded in it.
- Keep storage keys, privacy claims, and documented limits in sync across code, tests, and the root README.

### User interface

ProjectSmith shares the Toolsmith visual language with ResumeSmith: a `bg-gray-100` page shell, a white `shadow-sm`
header, white `rounded-lg shadow` panels, and the shared `primary`, `secondary`, and `danger` button classes defined in
`src/app.css`. Put element-level defaults in `src/app.css` and everything else in Tailwind utility classes on the
markup. Avoid per-component `<style>` blocks except where styling injected HTML, such as the compiled preview SVG.

### Code and tests

- Use TypeScript and the Svelte 5 conventions already present in the repository.
- Keep pure report-model, Typst-generation, and validation logic separate from browser APIs so it can be unit tested in
  the Node test environment.
- Add regression coverage for input boundaries, fallback behavior, and failure paths.
- Keep dialogs and controls accessible: label them, move and trap focus, support Escape where safe, and restore focus to
  the opener.
- Do not commit `.env` files, credentials, generated build output, or dependency directories.

## Validation

Run these commands from the repository root:

```sh
npm test
npm run check
npm run lint
npm run build
```

On Windows, `npm run lint` may flag files you did not change because of CRLF line endings in the working tree. Run
`npm run format`, then commit only the files your change actually touches.

## Commit messages

Every commit must use a one-line [Conventional Commit](https://www.conventionalcommits.org/) message:

```text
type(optional-scope): imperative description
```

Allowed types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, and `revert`. Add
`!` before the colon for a breaking change. Do not add a commit-message body or footer.

Examples:

```text
feat(sections): add section reordering
fix(preview): discard stale compile results
docs!: replace the report model contract
```

The pull-request workflow validates every commit in the PR. You can run the same check locally, replacing `main` with
the appropriate base ref when needed:

```sh
node .github/scripts/check-commit-messages.mjs main HEAD
```

## Pull requests

- Solve one problem per pull request and explain the user-visible outcome. Unrelated refactors and second fixes go in
  their own pull requests.
- Show that it works: how you found the problem, what you checked, and what you saw. List the validation commands you ran
  and their results, but "tests pass" alone is not enough.
- Include before and after screenshots for UI changes. Upload them to the pull request; do not commit them.
- Call out privacy, security, bundle-size, or deployment implications.
- Respond to review comments with either a fix or a concise technical explanation.

Following these rules does not guarantee a merge. If your pull request is closed, address the reason and comment there, or
open a focused replacement that links the old one.

## AI attribution

If you wrote the pull request yourself, leave the `AI assistance: no` line from the template in place. For issues, enter
`Not AI-generated` in the attribution field. Repository automation checks for this declaration.

Pull requests and issues prepared by an AI agent end with a provider, model, and harness footer instead. Agents add it
themselves as instructed in `AGENTS.md`, so you do not need to write it.
