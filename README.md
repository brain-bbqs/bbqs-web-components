# bbqs-web-components

[![Covered by Argos Visual Testing](https://argos-ci.com/badge-large.svg)](https://argos-ci.com?utm_source=cody-c-baker-ph-d&utm_campaign=oss)

Common components shared across the BBQS companion web apps ([clip-extractor](https://github.com/brain-bbqs/clip-extractor),
[encoding-helper](https://github.com/brain-bbqs/encoding-helper), [bbqs-uploader](https://github.com/brain-bbqs/bbqs-uploader)),
kept in one npm-workspaces monorepo and published as independently versioned `@brain-bbqs/*` packages.

| Package                                             | What it holds                                                                                                         | Adopted by                    |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| [`@brain-bbqs/config`](packages/config)             | ESLint, Prettier, tsconfig, Vite, Vitest, Playwright and Storybook configs; `resolveAppVersion`; the pre-paint script | all three                     |
| [`@brain-bbqs/utils`](packages/utils)               | Byte/ETA/initials formatting, `runQueue`, path sanitization, cooperative interruption, safe localStorage stores       | all three                     |
| [`@brain-bbqs/ember-client`](packages/ember-client) | PKCE sign-in, `apiFetch`, the Incoming dataset picker, the human-subjects gate, dandi-etag hashing, settings          | clip-extractor, bbqs-uploader |
| [`@brain-bbqs/ui`](packages/ui)                     | Theme tokens and toggle, account menu, watermark and footer, human-subjects banner, dropzone, DOM helpers, CSS        | all three                     |
| [`@brain-bbqs/test-utils`](packages/test-utils)     | Playwright viewport/overflow/sign-in helpers and the Chromatic per-viewport pattern; Vitest fixtures                  | all three                     |

Each package's README maps its exports back to the app files they replace. [docs/ADOPTION.md](docs/ADOPTION.md)
walks each app through the switch; [docs/VENDORING.md](docs/VENDORING.md) explains how the packages are
versioned and published, and the alternatives that were considered.

## Layout

```
packages/
  config/        plain ESM JavaScript + .d.ts (no build step, so eslint/prettier configs can load it)
  utils/         TypeScript, built to dist/ with declarations
  ember-client/  depends on utils
  ui/            depends on utils; ships styles/ and html/ reference fragments; has a Storybook
  test-utils/    depends on ember-client; two entry points, ./playwright and ./vitest
configs/
  aliases.ts           Vite aliases pointing @brain-bbqs/* at sibling source, for tests and Storybook
  tsconfig.base.json   the published base tsconfig plus monorepo-only `paths` to sibling source
  tsconfig.json        project references that typecheck every package
  tsconfig.build.json  project references that build every dist/ in dependency order
  eslint.config.js, prettier.config.js, vitest.config.ts   the root runs of each tool
.changeset/            pending version bumps (see below)
skills/                agent skills for the apps (see below)
```

The root configs live under `configs/`, as in the apps, and the npm scripts pass them with
`--config`. Editor extensions need pointing at them (`eslint.options.overrideConfigFile` and
`prettier.configPath` in VS Code); the per-package `tsconfig.json` files are found on their own.

Inside the repo, packages import each other by name and resolve to source (through `paths` and the
Vite aliases), so nothing needs building to typecheck, lint or test. `npm run build` emits each
package's `dist/` from its `tsconfig.build.json`, typing cross-package imports from the sibling's
`dist/` declarations the way an installed consumer will see them.

## Agent skills

The apps' agent skills live under `skills/`, one [APM](https://github.com/microsoft/apm) package per skill, as in [con/skills](https://github.com/con/skills).
Most of them are for every app to install; `find-reusable-components` compares the apps with each other and is mostly run from here, by asking an agent to follow its `SKILL.md`:

| Skill                                                                  | What it covers                                                                          |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| [`find-reusable-components`](skills/find-reusable-components/SKILL.md) | What the apps carry more than once, or still carry although a package offers it         |
| [`frontend-security`](skills/frontend-security/SKILL.md)               | The XSS surface, client-side token storage and CodeQL "clear text storage" alerts       |
| [`reuse-license-setup`](skills/reuse-license-setup/SKILL.md)           | REUSE compliance: `REUSE.toml`, `LICENSES/`, the root `LICENSE` and the pre-commit hook |
| [`visual-snapshots`](skills/visual-snapshots/SKILL.md)                 | Deterministic Chromatic snapshots and the `?test` live injections that reach a state    |

An app installs the ones it needs, each pinned to a reviewed commit, and commits only `apm.yml` and `apm.lock.yaml`, never the installed copies:

```sh
apm install brain-bbqs/bbqs-web-components/skills/frontend-security#<full-commit-SHA>
```

`apm install --frozen` then restores them on every clone, as `npm ci` does packages.
Each skill's `apm.yml` carries its version: bump it when the skill's text changes (skills take no changeset).

## Working on it

```sh
npm ci
npm run typecheck        # tsc -b over every package
npm run lint             # the same @brain-bbqs/config/eslint rules the apps use
npm test                 # every package's unit tests in one vitest run
npm run test:coverage    # per package, enforcing each package's coverage floor (100% on the TS packages)
npm run test:integration # @brain-bbqs/test-utils' Playwright specs (PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome reuses a local browser)
npm run test:live        # the live checks of the hosts the packages hard-code (see below)
npm run build            # dist/ for every package, in dependency order
npm run storybook        # the ui package's stories
```

`pre-commit` runs prettier, eslint, codespell and the REUSE check, as in the apps.

## The data ingest task force

[`data-ingest-task-force.json`](data-ingest-task-force.json) names the task force's members by GitHub
username, which is also their EMBER one. The apps offer a lab's "Incoming: " dataset as an upload
destination only if one of them is among its owners.

To change it, open the file on GitHub, press the pencil, add or remove a line and propose the change. Once
that is merged, the deployed apps follow within about five minutes, with no release.

- Copy a username from the person's GitHub profile: the tests catch a malformed one, not a wrong one.
- Removing somebody hides every "Incoming: " dataset they were the only member to own, so add another
  member to its owners first.

## Daily live checks

`npm run test:live` checks that the hosts `@brain-bbqs/ember-client` hard-codes still answer the
deployed apps the way the client calls them: the archive's web UI and sign-in page, and, from each
app's origin, an anonymous API call, the preflight a signed-in call sends, the sign-in token
exchange and the list of task force members. It runs against the live services rather than the stubs
the unit tests use, sending each cross-origin request with the app's origin, so a CORS allowlist that
drops an app fails it too.

## Releasing

Versions are managed with [Changesets](https://github.com/changesets/changesets). A pull request that
changes a package's published surface adds a changeset (`npx changeset`) naming the packages and the
bump for each. On `main`, `.github/workflows/release.yml` keeps a "Version Packages" pull request up
to date; merging it bumps the versions, rewrites each package's `CHANGELOG.md` and publishes to npm
with provenance. Internal dependencies (`@brain-bbqs/ui` on `@brain-bbqs/utils`) are bumped together.
