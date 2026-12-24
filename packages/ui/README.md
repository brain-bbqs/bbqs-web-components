# @brain-bbqs/ui

The page shell the BBQS companion apps draw the same way: the theme palette and light/dark
toggle, the header's EMBER account menu, the BBQS watermark and the footer bar with its version
stamp and brand marks, the "What's New" modal that shows the app's `CHANGELOG.md`, the
human-subjects gate, the dropzone, the segmented control, the dataset picker, and the typed
element lookups that back them. Plain DOM and CSS; no framework.

```sh
npm install @brain-bbqs/ui
```

## Styles

```css
/* src/style.css */
@import "@brain-bbqs/ui/styles/index.css"; /* everything below, in cascade order */
/* ...the app's own rules, which may set any token or knob: */
:root {
  --page-max-width: 960px;
}
```

| File                 | What it draws                                                                   |
| -------------------- | ------------------------------------------------------------------------------- |
| `tokens.css`         | the light and dark palette                                                      |
| `base.css`           | box sizing, `[hidden]`, `body`, `main`, links, `<code>`, focus rings            |
| `shell.css`          | header grid, watermark, theme toggle, account menu, footer bar and brand marks  |
| `components.css`     | imports the five below                                                          |
| `controls.css`       | cards, buttons, the dropdown, `.hint`, `.badge`, `.progress`                    |
| `dropzone.css`       | the dashed drop target, its browse link, hint and reject line                   |
| `segmented.css`      | the segmented control: `.small`, marks before labels, `.stackable` on a phone   |
| `dataset-picker.css` | the "View on EMBER" pill, the single-dataset readout, the not-embargoed refusal |
| `human-subjects.css` | the human-subjects compliance banner                                            |
| `whats-new.css`      | the footer's "What's New" link and the changelog modal it opens                 |

An app that draws part of this its own way imports only the rest: encoding-helper, which lays
out `<body>` and its controls itself, imports `shell.css` and `whats-new.css` alone; the web-app
template skips `dropzone.css` and keeps its own. `whats-new.css` reads only the tokens
encoding-helper's own palette defines, and spells out the button resets, focus rings and code
spans that `base.css` and `controls.css` give the other apps, so it needs neither. The shared rules
select on classes only; the apps keep their ids.

### Knobs

Where the apps legitimately differ, a rule reads a custom property with the shared default as its
fallback. They are not declared in `tokens.css`, so `shell.css` works without it; set one on the
app's `:root` to change it.

| Knob                              | Sets                                | Default                    | Set by                                                                               |
| --------------------------------- | ----------------------------------- | -------------------------- | ------------------------------------------------------------------------------------ |
| `--page-max-width`                | `main`'s width cap                  | `860px`                    | clip-extractor `960px`                                                               |
| `--page-padding`                  | `main`'s padding                    | `2rem 1rem 5rem`           | clip-extractor `1.5rem 1rem 3rem`                                                    |
| `--code-font`                     | `<code>`'s font                     | `monospace`                | clip-extractor `var(--mono)`                                                         |
| `--site-title-size`               | the header's `<h1>`                 | `1.7rem`                   | encoding-helper `2em`                                                                |
| `--button-primary-disabled`       | a disabled `.primary` button's fill | `var(--muted)`             | clip-extractor `var(--accent)`                                                       |
| `--footer-bar-padding`            | the footer bar's padding            | `0 0.5rem 0.15rem 0.35rem` | clip-extractor `0 0.5rem 0.15rem 0.5rem`, encoding-helper `0 0.75rem 0.35rem 0.5rem` |
| `--footer-brand-height`           | an uncaptioned footer mark          | `5rem`                     | clip-extractor `4rem`, encoding-helper `60px`                                        |
| `--footer-brand-captioned-height` | a captioned mark's artwork          | `2.75rem`                  | no app yet                                                                           |
| `--footer-brand-opacity`          | every footer mark's opacity         | `0.312`                    | no app yet                                                                           |
| `--footer-brands-gap`             | the space between the marks         | `0.9rem`                   | no app yet                                                                           |
| `--footer-brands-max-width`       | the marks' width before they wrap   | `16rem`                    | no app yet                                                                           |
| `--whats-new-code-bg`             | a code span's fill in What's New    | `var(--accent-soft)`       | encoding-helper `var(--chip-bg)`                                                     |

### Classes the markup carries

The shared CSS keys on these; the `html/` fragments below already have them.

- `.oauth-signin-btn` beside `.primary` on the sign-in button (the red keys on both).
- `.header-logo-link` on the link around a `.header-logo`, when the logo is a link.
- `.header-actions` on the header's right-hand group.
- `.dropzone` on the drop target.
- `.seg` on a segmented control (plus `.small`, or `.stackable` to stack it below 600px), and
  `.seg-icon` on a mark before a segment's label.
- `.footer-brands` around the footer marks; `.footer-brand-link` (plus `.captioned` for a mark
  with a name under it), `.footer-brand-logo` (plus `.on-light`/`.on-dark` for a pair) and
  `.footer-brand-name`.
- `.site-subtitle` either inside `.site-title`, under the `<h1>` in the header's middle column,
  or on its own line under the header.

## Markup

Each piece exists twice, by design: as a reference fragment under `html/` to paste into
`index.html` (keeping the elements test that reads the real page), and as a DOM builder that
produces the identical structure at boot. The unit tests assert the two agree.

| Fragment                          | Builder                      |
| --------------------------------- | ---------------------------- |
| `html/theme-toggle.html`          | `buildThemeToggle()`         |
| `html/account-menu.html`          | `buildAccountMenu()`         |
| `html/brand-watermark.html`       | `buildBrandWatermark()`      |
| `html/page-footer.html`           | `buildPageFooter()`          |
| `html/human-subjects-banner.html` | `buildHumanSubjectsBanner()` |
| `html/dropzone.html`              | `buildDropzone()`            |
| `html/segmented.html`             | `buildSegmented()`           |
| `html/whats-new.html`             | `buildWhatsNew()`            |

`buildDropzone` takes what each app's zone differs by: a `prompt` of text or nodes (a `<code>` in
it), no `reject` line, the reject line's `rejectId`, and the file `input` placed inside the zone.
`buildSegmented` takes the group's `label`, its `options` (each a `value` and `label`, with an
optional emoji or element `icon`, `disabled` and `title`), the `dataKey` the values are written
under (`data-value` by default, `"src"` for clip-extractor's `data-src`), the `selected` value
(the first by default, none for `null`), and the `small` and `stackable` variants.

### Footer marks

The footer takes any number of supporting-institution marks, in order. Add one by copying a link in
`.footer-brands`, or with an entry in `buildPageFooter`'s `brands`:

```ts
import { buildPageFooter } from "@brain-bbqs/ui";
import logoA from "./assets/a.png";
import logoB from "./assets/b.svg";
import logoBOnDark from "./assets/b-on-dark.svg";
import logoC from "./assets/c.svg";

buildPageFooter({
  repoUrl: "https://github.com/brain-bbqs/APP",
  brands: [
    // A logo that carries its own name.
    { href: "https://a.example", label: "Institute A", logoSrc: logoA },
    // A wordless one: a name set under it, and a file for each theme.
    {
      href: "https://b.example",
      label: "Lab B",
      logoSrc: { onLight: logoB, onDark: logoBOnDark },
      caption: "Lab B",
    },
    // A wide, pale wordmark, sized and faded on its own.
    { href: "https://c.example", label: "Center C", logoSrc: logoC, height: "2rem", opacity: 0.5 },
  ],
});
```

Import each file, as here, rather than naming its path in a string: Vite rewrites an import to the
built file's URL, but leaves a string alone, so the built app would ask for a file it does not have.

`height` and `opacity` set `--footer-brand-height` (`--footer-brand-captioned-height` with a caption)
and `--footer-brand-opacity` on that link alone. With the pasted fragment, give the link a class of
the app's own and set them there:

```css
.center-c-brand {
  --footer-brand-height: 2rem;
  --footer-brand-opacity: 0.5;
}
```

An app's own rules on `.footer-brand-link.captioned`, such as clip-extractor's Talmo Lab lockup,
override these knobs on every captioned mark. Scope such rules to a class on the one link they are
for before sizing or fading another captioned mark.

A wide wordmark wants a smaller height, since one mark on its own does not wrap: 2rem draws a 4:1
logo 8rem wide. Above 1400px, where the bar is fixed, the row wraps at `--footer-brands-max-width`:
its 16rem fits beside the default 860px page column, and an app with a wider column sets a smaller
one before adding a third mark (13rem for clip-extractor's 960px). From 1400px down the bar is in
the page's flow, and the row is centered and may take the full width. An app that unfixes its bar at
a wider width than that repeats `.footer-brands { justify-content: center; max-width: none; }` in its
own media query.

## Behaviour

```ts
import {
  getShellElements,
  initThemeToggle,
  renderAuthState,
  refreshIdentity,
  bindAccountMenu,
  renderVersion,
} from "@brain-bbqs/ui";
import { fetchArchiveUser } from "@brain-bbqs/ember-client";

declare const __APP_VERSION__: string;
const shell = getShellElements(); // or getShellElements({ themeToggle: "theme-toggle", ... })

initThemeToggle(shell.themeToggle, { storageKey: THEME_KEY });
renderVersion(shell.versionIndicator, __APP_VERSION__);

if (shell.account) {
  bindAccountMenu(shell.account, { onSignIn: () => void oauth.startLogin(), onSignOut: signOut });
  renderAuthState(shell.account, isSignedIn());
  void refreshIdentity(shell.account, () => fetchArchiveUser(cfg));
}
```

`initThemeToggle` warns "Could not save theme preference:" when the browser refuses the write, as
the apps did; pass `onError` (or a `store`) for other wording. `refreshIdentity` resolves to the
user, or to null after a failed lookup, leaving the header for the next refresh.

`createHumanSubjectsGate` owns the confirmed-per-dataset set both upload tools kept in `main.ts`.
`bindDropzone` owns the dragover class, the click-to-browse plumbing, the file input's `change`
(through `onPick`) and the window-level guard, leaving what a drop means to the app;
`showDropzoneReject` writes a refusal into the reject line with blank lines as `<br><br>` gaps.
`bindSegmented(group, onSelect)` selects a clicked segment and hands its value, the segment's first
`data-*` attribute, to `onSelect`; `selectSegment` sets the selection from code (the active class
and `aria-pressed` together), `selectedSegment` reads it back, and `dispose()` unbinds.
`h`, `button`, `svgEl`, `escapeHtml` and `copyToClipboard` are encoding-helper's DOM helpers,
unchanged.

## What's New

The footer link and the modal come from `html/whats-new.html` (or `buildWhatsNew()`, whose link
goes to `buildPageFooter`'s `leadingRows`): the row first in `.footer-left`, the `<dialog>` after
the footer bar. The app hands its own `CHANGELOG.md` in through Vite's `?raw` import, so no build
plugin is involved:

```ts
import changelog from "../CHANGELOG.md?raw";
import { getWhatsNewElements, initWhatsNew } from "@brain-bbqs/ui";

initWhatsNew(getWhatsNewElements(), { changelog });
```

It renders the latest three versions (`recentVersions`), with "Show more" swapping in the rest;
opens from the link, and at boot or on navigation when the URL's fragment is `#changelog` (`hash`,
or `null` for no deep link), writing the fragment while open and removing it on every close; and
closes on the × button, a backdrop click, or Escape. Escape, initial focus and keeping focus inside
are the native modal `<dialog>`'s own. The ids default to the fragment's (`whats-new-button`,
`whats-new-modal`, `whats-new-close`, `whats-new-content`, `whats-new-show-more`);
`getWhatsNewElements({ ... })` takes others.

The renderer reads the subset the apps' changelogs use: `## x.y.z` versions (shown as plain text),
`#### ` subsections, `- ` items (indented ones join the same list), paragraphs, and inline code,
`**bold**` and `[text](https://...)` links, nested inside bold and link text. It never parses
markup: the Markdown is read into a tree of plain objects (`parseChangelog`), and the tree is
drawn with `createElement` and text nodes (`buildChangelog`, `renderChangelog`). The only elements
drawn are `section`, `h3`, `h4`, `ul`, `li`, `p`, `code`, `strong` and `a`; the only attributes
are the section's `class` and a link's `href`, `target="_blank"` and `rel="noopener"`. An `href` is
set only when it parses as an absolute URL on an allowed protocol, `https:` by default
(`linkProtocols` adds others; `javascript:`, `data:`, `vbscript:`, `blob:` and `file:` are refused
even when listed), and a refused link keeps its text. For the four apps' changelogs the result is,
node for node, what their old `innerHTML` renderer produced.

## Storybook

`npm run storybook` here shows every piece in both themes; the stories are what Chromatic
snapshots for this package.
