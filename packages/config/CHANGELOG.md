# @brain-bbqs/config

## 0.2.3

### Patch Changes

- 7a60a1a: Accepts TypeScript 6 as well as 5: the peer range of `typescript` is now `^5.6.0 || ^6.0.0`.

## 0.2.2

### Patch Changes

- 680cf7b: Accepts Storybook 11 as well as 10: the peer range of `@storybook/html-vite` is now `^10.0.0 || ^11.0.0`.

## 0.2.1

### Patch Changes

- 40f1b85: Fixes from adopting utils and test-utils in the apps: `bytes` and `fmtBytes` print a sub-KB count exactly as given and send NaN to their top unit, as the apps' own formatters did (new `exactBytes` option on `formatBytes`); `createChoiceStore` and `createFlagStore` take an `onError` so an app keeps its own warning; `bodyOf` takes `stripScripts`; the shared Playwright preview runs with `--strictPort`, so a busy port fails instead of silently testing another app.

## 0.2.0

### Minor Changes

- ee91cc3: Fixes from adopting the configs in the apps: the pre-paint script is prepended to `<head>` again, `createStorybookMain` drops it from Storybook, the Storybook preview has its own browser-safe `@brain-bbqs/config/storybook-preview` entry point, and `createVitestConfig` takes a `coverageReporter` list.

## 0.1.0

### Minor Changes

- 096309f: First release: the tooling configs, EMBER archive client, page shell, utilities and test helpers
  that clip-extractor, encoding-helper and bbqs-uploader each carried a copy of, generalized into
  independently versioned packages.
