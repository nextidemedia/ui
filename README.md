# @nextide/ui

Developers use this React library to build Nextide applications with shared controls, interaction hooks and layouts. The playground shows how to use them through the same public imports as an application.

| Task                        | Start here                                                                                                                                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use the package             | [Install and load styles](packages/ui/README.md#install), [compose a trigger](packages/ui/README.md#use) or [show a notification](packages/ui/README.md#notifications).                                                                |
| Find a building block       | Browse [controls](docs/component-map.md#components), [layouts](docs/component-map.md#blocks) and [hooks](docs/component-map.md#hooks) by need. Check the [ownership rules](docs/component-map.md#upstream-workflow) before adding one. |
| Change a shared interaction | Follow the [component guidance](docs/component-map.md#where-to-look-first), then check [accessibility](PRODUCT.md#accessibility--inclusion) and [responsive behavior](docs/responsive-support.md).                                     |
| Style product UI            | Use the v2 [colors](DESIGN.md#colors), [type scale](DESIGN.md#typography) and [interaction states](DESIGN.md#glow). For the logo, follow the [brand guide](docs/brand_assets/NEXTIDE_BRAND_AGENT_GUIDE.md#4-logo-usage).               |
| Contribute                  | [Run the playground](#run-the-playground), [add a component](#adding-components) and [choose checks](#checks).                                                                                                                         |
| Publish a version           | Follow the [release procedure](#releasing).                                                                                                                                                                                            |

## Run the playground

Use the [Node version](.node-version) and [npm version](package.json)
(`packageManager`) pinned here, plus `just`. On Windows, put PowerShell 7.5+
(`pwsh`) on PATH. From the repository root run

```bash
just setup
npm run dev
```

Open [the catalogue](http://127.0.0.1:5174). The
[dev server](apps/playground/vite.config.ts) resolves public imports against
source without a library build. The production build resolves them against the
built library. To try that build in a sibling app, run
`npm run build --workspace @nextide/ui` here,
then `npm install "@nextide/ui@file:../nextide-ui/packages/ui"` in the app,
adjusting the path to your checkout.

### Development checks

`just setup` runs `npm ci` against the workspace lockfile and installs the
[commit hook](scripts/install_hooks.mjs). Run `just hooks-install` alone in a
prepared checkout. If setup finds custom hooks or a custom `core.hooksPath`, it
stops and leaves them intact. Add `just pre-commit` to those hooks yourself.
Each linked worktree needs its own tools because the tracked hook path is
relative. [Workspace settings](.npmrc) require strict peer dependencies,
approved install scripts and a seven-day release age except for `e2e` and
`@e2e-dev/*`.

`just pre-commit` checks formatting, full lint including size limits, the
supply-chain watchlist and TypeScript against source, including unstaged edits.
It uses installed tools and leaves files and staging untouched. A deliberate
one-off `git -c core.hooksPath=/dev/null commit` still requires CI before merge.

## Adding components

Follow the [upstream workflow](docs/component-map.md#upstream-workflow). For
shadcn additions, [review the proposed source](DESIGN.md#do) with a dry run and
diff before applying it to [the package](packages/ui/components.json). For
example, preview a control with
`npx shadcn@latest add button -c packages/ui --dry-run`. Keep Base UI
integration in the library. Exercise the public export in the
[playground](apps/playground) and update the [map](docs/component-map.md).

## Checks

See the [recipes](justfile), [npm scripts](package.json) and
[local lint and formatting choices](docs/coding-guidance.md). Run
`npm exec -- e2e-web install chromium` once before browser checks.

| Command                                                     | What it covers                                                                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `just fmt`, `just fmt-check`, `just lint`, `just typecheck` | Format, check formatting, lint or type-check separately.                                                                                                                             |
| `npm run check`                                             | Full lint, watchlist, types and both workspace builds.                                                                                                                               |
| `just check`                                                | Formatting, full lint, watchlist, types and `just test`.                                                                                                                             |
| `just test`                                                 | [Install a tarball](tests/package.e2e.ts) in an isolated consumer, verify exports, assets and regressions, and run [tooling probes](tests/tooling.e2e.ts). Requires registry access. |
| `just test-integration` or `npm run qualify`                | Build both workspaces and run package and browser tests.                                                                                                                             |
| `just quality`                                              | Formatting except the listed documentation paths, full lint, size limits and watchlist.                                                                                              |
| `just correctness` or `just qualify-deploy`                 | Correctness lint, watchlist, types and `npm run qualify`.                                                                                                                            |
| `just qualify`                                              | Quality and correctness together.                                                                                                                                                    |

[Browser tests](e2e.config.ts) use a temporary preview port, strict read-only
cache and zero retries. To focus on one journey after building, run
`node node_modules/e2e/dist/cli/bin.js run tests/schedule.e2e.ts --target mobile`.

[PR Checks](.github/workflows/ci.yml) runs the full profile on pull requests,
pushes to main and weekly. Manual runs offer full or deploy. For pull requests
and main pushes limited to listed documentation files, the summary can report
success without package or browser checks. The shipped README, design inputs and
unlisted paths still trigger qualification.

## Releasing

Only [Publish @nextide/ui](.github/workflows/publish.yml) publishes. Neither a
tag nor a successful qualification publishes on its own.

1. For a requested release, update [the version](packages/ui/package.json) and
   [install examples](packages/ui/README.md#install) together.
2. Run `just qualify-deploy` at the repository root. Then run
   `npm pack --dry-run --access public` in `packages/ui` and inspect its
   contents.
3. Merge the release change. On explicit request, tag that merge `v<version>`
   and push the tag.
4. Start **Publish @nextide/ui** manually with that existing tag. The workflow
   verifies the version and tag commit, qualifies that exact commit with the
   deploy profile, then rechecks the tag and package contents before publishing.

## Dead-code report

Run `just deadcode-setup` to install dependencies without changing Git hooks.
Then run `just deadcode` and review
`.artifacts/deadcode/knip.txt` or the
[monthly or manual report](.github/workflows/deadcode.yml). Findings are
advisory. Tool failures exit nonzero, but check for recoverable plugin errors
even on success. [Public exports](knip.json) are entry points even when the
playground never imports them.
