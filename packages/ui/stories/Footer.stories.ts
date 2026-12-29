import { buildPageFooter, renderVersion, type FooterBrand } from "@brain-bbqs/ui";
import { withTheme } from "./utils.js";

declare const __APP_VERSION__: string;

const mark = (fill: string, width = 64) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 64"><rect width="${width}" height="64" rx="12" fill="${fill}"/></svg>`,
  );

const TALMO_LAB: FooterBrand = {
  href: "https://talmolab.org/",
  label: "Talmo Lab",
  logoSrc: { onLight: mark("#1c2333"), onDark: mark("#ffffff") },
  caption: "Talmo Lab",
};
const CON: FooterBrand = {
  href: "https://centerforopenneuroscience.org",
  label: "Center for Open Neuroscience",
  logoSrc: mark("#4f46e5"),
};
/** A wordmark four times as wide as it is tall, which at its neighbors' height would dwarf them. */
const WIDE_WORDMARK: FooterBrand = {
  href: "https://example.org/institute",
  label: "Example Institute",
  logoSrc: mark("#0e7490", 256),
  height: "2rem",
};
/** Pale artwork, which at the shared opacity would all but vanish in the light theme. */
const PALE_MARK: FooterBrand = {
  href: "https://example.org/center",
  label: "Example Center",
  logoSrc: mark("#a5b4fc"),
  opacity: 0.6,
};

/** A lone CON mark at the default 5rem, the way bbqs-uploader and the template draw theirs. */
function buildSingleMarkFooter(): HTMLElement {
  const footer = buildPageFooter({ repoUrl: "https://github.com/brain-bbqs/companion-app", brands: [CON] });
  renderVersion(footer.querySelector(".version-link")!, __APP_VERSION__);
  footer.style.position = "static";
  return footer;
}

/** encoding-helper's sizes, set through the knobs rather than a stylesheet of its own. */
function buildEncodingHelperFooter(): HTMLElement {
  const footer = buildFooter(true);
  footer.style.setProperty("--footer-bar-padding", "0 0.75rem 0.35rem 0.5rem");
  footer.style.setProperty("--footer-brand-height", "60px");
  return footer;
}

function buildFooter(withExtras: boolean, brands = [TALMO_LAB, CON]): HTMLElement {
  const clear = document.createElement("button");
  clear.type = "button";
  clear.className = "footer-button-link";
  clear.textContent = "Clear cache";
  const footer = buildPageFooter({
    repoUrl: "https://github.com/brain-bbqs/companion-app",
    versionRowExtras: withExtras ? [clear] : [],
    brands,
  });
  // clip-extractor's pair height; the default 5rem is for a lone mark.
  footer.style.setProperty("--footer-brand-height", "4rem");
  renderVersion(footer.querySelector(".version-link")!, __APP_VERSION__);
  // In the story the bar sits in the flow rather than fixed to the preview's bottom edge.
  footer.style.position = "static";
  return footer;
}

const WIDE_MODE = { wide: { viewport: 1440 } };

export default {
  title: "Shell/Footer",
};

export const Light = {
  name: "Footer (light)",
  render: () => withTheme("light", () => buildFooter(false)),
};

export const Dark = {
  name: "Footer (dark)",
  render: () => withTheme("dark", () => buildFooter(false)),
};

export const WithCacheControl = {
  name: "With a control beside the version",
  render: () => withTheme("light", () => buildFooter(true)),
};

export const SingleMark = {
  name: "One mark (bbqs-uploader, template)",
  render: () => withTheme("light", () => buildSingleMarkFooter()),
};

export const FourMarksLight = {
  name: "Four marks, two with their own height or opacity (light)",
  // Above the 1400px breakpoint, so the snapshot shows the row wrapped toward its corner. The dark
  // story keeps the default narrower width, where the row is one centered line. Argos needs its own
  // copy: with `argos` set in the preview, it does not read Chromatic's modes.
  parameters: { chromatic: { modes: WIDE_MODE }, argos: { modes: WIDE_MODE } },
  render: () => withTheme("light", () => buildFooter(false, [TALMO_LAB, CON, WIDE_WORDMARK, PALE_MARK])),
};

export const FourMarksDark = {
  name: "Four marks, two with their own height or opacity (dark)",
  render: () => withTheme("dark", () => buildFooter(false, [TALMO_LAB, CON, WIDE_WORDMARK, PALE_MARK])),
};

export const EncodingHelperSizes = {
  name: "Knobs set to encoding-helper's sizes",
  render: () => withTheme("light", () => buildEncodingHelperFooter()),
};
