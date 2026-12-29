import { afterEach, describe, expect, it } from "vitest";
import {
  buildAccountMenu,
  buildBrandWatermark,
  buildDropzone,
  buildHumanSubjectsBanner,
  buildPageFooter,
  buildSegmented,
  buildThemeToggle,
  type FooterBrand,
} from "../../src/shell.js";
import { buildWhatsNew } from "../../src/whatsNew.js";
import { fragment } from "./fragments.js";

afterEach(() => {
  document.body.innerHTML = "";
});

/**
 * Compares built DOM to a reference fragment element by element: tag, every attribute (sorted, so
 * the order createElement sets them in does not matter), the hidden flag, and the element's own
 * text with whitespace collapsed the way prettier wraps the fragments.
 */
function skeleton(root: Element): string[] {
  return Array.from(root.querySelectorAll("*")).map((el) => {
    const attrs = Array.from(el.attributes)
      .map((a) => `${a.name}="${a.value}"`)
      .sort()
      .join(" ");
    const text = Array.from(el.childNodes)
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent?.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");
    return `${el.tagName.toLowerCase()}[${attrs}]:${text}`;
  });
}

function fragmentRoot(name: string): HTMLElement {
  const holder = document.createElement("div");
  holder.innerHTML = fragment(name);
  return holder;
}

describe("buildThemeToggle", () => {
  it("matches the reference fragment", () => {
    const holder = document.createElement("div");
    holder.append(buildThemeToggle());
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("theme-toggle")));
  });

  it("takes the app's id", () => {
    expect(buildThemeToggle("theme-toggle").id).toBe("theme-toggle");
  });
});

describe("buildAccountMenu", () => {
  it("matches the reference fragment", () => {
    const { signIn, signedIn } = buildAccountMenu();
    const holder = document.createElement("div");
    holder.append(signIn, signedIn);
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("account-menu")));
  });

  it("takes the app's ids and sign-in label", () => {
    const { signIn, signedIn } = buildAccountMenu({
      ids: { oauthSigninBtn: "oauth-signin-btn", oauthUsername: "oauth-username" },
      signInLabel: "Sign in",
    });
    expect(signIn.id).toBe("oauth-signin-btn");
    expect(signIn.textContent).toBe("Sign in");
    expect(signedIn.querySelector("#oauth-username")).not.toBe(null);
    expect(signedIn.querySelector("#oauthUsername")).toBe(null);
    // Ids not overridden keep their defaults.
    expect(signedIn.id).toBe("oauthSignedIn");
    expect(signedIn.querySelector("#oauthAvatar")).not.toBe(null);
  });
});

describe("buildBrandWatermark", () => {
  it("matches the reference fragment", () => {
    const holder = document.createElement("div");
    holder.append(buildBrandWatermark({ logoSrc: "/src/assets/bbqs-logo.png" }));
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("brand-watermark")));
  });

  it("takes another destination and label", () => {
    const link = buildBrandWatermark({ logoSrc: "/x.png", href: "https://example.org", label: "Example" });
    expect(link.href).toBe("https://example.org/");
    expect(link.title).toBe("Example");
    expect(link.querySelector("img")?.alt).toBe("Example");
  });
});

describe("buildPageFooter", () => {
  it("matches the reference fragment's structure", () => {
    const footer = buildPageFooter({
      repoUrl: "https://github.com/brain-bbqs/APP",
      brands: [
        {
          href: "https://talmolab.org/",
          label: "Talmo Lab",
          logoSrc: { onLight: "/src/assets/talmolab-logo.svg", onDark: "/src/assets/talmolab-logo-on-dark.svg" },
          caption: "Talmo Lab",
        },
        {
          href: "https://centerforopenneuroscience.org",
          label: "Center for Open Neuroscience",
          logoSrc: "/src/assets/con-logo.png",
        },
      ],
    });
    const holder = document.createElement("div");
    holder.append(footer);
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("page-footer")));
    const links = footer.querySelectorAll<HTMLAnchorElement>(".footer-text-link");
    expect(links[0].href).toBe("https://github.com/brain-bbqs/APP/issues/new?template=bug_report.yml");
    expect(links[1].href).toBe("https://github.com/brain-bbqs/APP/issues/new?template=feature_request.yml");
    expect(footer.querySelector<HTMLAnchorElement>("#version-indicator")?.href).toBe(
      "https://github.com/brain-bbqs/APP",
    );
  });

  it("puts leading rows first and extras after the version stamp, each behind a dot", () => {
    const whatsNew = document.createElement("button");
    whatsNew.textContent = "What's New";
    const clear = document.createElement("button");
    clear.textContent = "Clear cache";
    const footer = buildPageFooter({
      repoUrl: "https://r",
      versionIndicatorId: "ver",
      leadingRows: [whatsNew],
      versionRowExtras: [clear],
    });
    const rows = footer.querySelectorAll(".footer-row");
    expect(rows).toHaveLength(4);
    expect(rows[0].firstElementChild).toBe(whatsNew);
    const versionRow = rows[3];
    expect(versionRow.children[0].id).toBe("ver");
    expect(versionRow.children[1].className).toBe("footer-dot");
    expect(versionRow.children[2]).toBe(clear);
    expect(footer.querySelector(".footer-brands")).toBe(null);
  });

  it("captions a single-logo mark too, leaving the image alt to the caption", () => {
    const footer = buildPageFooter({
      repoUrl: "https://r",
      brands: [{ href: "https://lab.test", label: "Lab", logoSrc: "/lab.png", caption: "Lab" }],
    });
    const link = footer.querySelector<HTMLAnchorElement>(".footer-brand-link")!;
    expect(link.className).toBe("footer-brand-link captioned");
    expect(link.querySelector("img")?.alt).toBe("");
    expect(link.querySelector(".footer-brand-name")?.textContent).toBe("Lab");
  });

  describe("one mark's own size and fade", () => {
    const LAB: FooterBrand = { href: "https://lab.test", label: "Lab", logoSrc: "/lab.png" };
    const brandLinks = (...brands: FooterBrand[]) =>
      Array.from(
        buildPageFooter({ repoUrl: "https://r", brands }).querySelectorAll<HTMLAnchorElement>(".footer-brand-link"),
      );
    /** The declarations on a link's own style attribute. */
    const own = (link: HTMLAnchorElement) =>
      Object.fromEntries(Array.from(link.style, (name) => [name, link.style.getPropertyValue(name)]));

    it("sets a plain mark's height on its link", () => {
      const [link] = brandLinks({ ...LAB, height: "2.5rem" });
      expect(own(link)).toEqual({ "--footer-brand-height": "2.5rem" });
    });

    it("sets a captioned mark's height through the knob a captioned mark reads", () => {
      const [link] = brandLinks({ ...LAB, caption: "Lab", height: "3rem" });
      expect(own(link)).toEqual({ "--footer-brand-captioned-height": "3rem" });
    });

    it("sets the opacity, zero included", () => {
      const [faint, gone] = brandLinks({ ...LAB, opacity: 0.6 }, { ...LAB, opacity: 0 });
      expect(own(faint)).toEqual({ "--footer-brand-opacity": "0.6" });
      expect(own(gone)).toEqual({ "--footer-brand-opacity": "0" });
    });

    it("leaves the marks beside it, and a mark with neither option, without a style attribute", () => {
      const links = brandLinks(LAB, { ...LAB, height: "2rem", opacity: 0.5 }, { ...LAB, caption: "Lab" });
      expect(links.map((link) => link.hasAttribute("style"))).toEqual([false, true, false]);
    });
  });
});

describe("buildHumanSubjectsBanner", () => {
  it("matches the reference fragment", () => {
    const holder = document.createElement("div");
    holder.append(buildHumanSubjectsBanner());
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("human-subjects-banner")));
  });

  it("takes an intro paragraph and the app's ids", () => {
    const banner = buildHumanSubjectsBanner({ intro: "Blur first.", ids: { banner: "human-subjects-banner" } });
    expect(banner.id).toBe("human-subjects-banner");
    expect(banner.querySelectorAll(".human-subjects-body")[0].textContent).toBe("Blur first.");
  });
});

describe("buildDropzone", () => {
  it("matches the reference fragment", () => {
    const dz = buildDropzone({
      prompt: "Drop your dataset folder here, or ",
      browseLabel: "browse for a folder",
      browseButtonId: "browseFolderBtn",
      hint: "Everything inside the folder is scanned first; you choose what to include next.",
    });
    const holder = document.createElement("div");
    holder.append(dz);
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("dropzone")));
  });

  it("leaves the browse button without an id when none is given", () => {
    const dz = buildDropzone({ prompt: "Drop here, or ", browseLabel: "browse" });
    const browse = dz.querySelector<HTMLButtonElement>(".dz-browse")!;
    expect(browse.textContent).toBe("browse");
    expect(browse.id).toBe("");
  });

  it("takes the reject line's id and the file input inside the zone (bbqs-uploader, the template)", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.id = "folder-input";
    const dz = buildDropzone({ prompt: "Drop here, or ", browseLabel: "browse", rejectId: "dropzone-reject", input });
    expect(dz.querySelector(".dz-reject")?.id).toBe("dropzone-reject");
    expect(dz.lastElementChild).toBe(input);
    expect(dz.querySelector(".dz-inner")?.nextElementSibling).toBe(input);
  });

  it("can leave out the reject line, and take a prompt with markup in it (clip-extractor)", () => {
    const code = document.createElement("code");
    code.textContent = ".slp";
    const dz = buildDropzone({
      prompt: ["Drop a SLEAP ", code, " here, or click to browse "],
      browseLabel: "files",
      reject: false,
    });
    expect(dz.querySelector(".dz-reject")).toBe(null);
    const prompt = dz.querySelector(".dz-inner > p")!;
    expect(prompt.querySelector("code")).toBe(code);
    expect(prompt.textContent).toBe("Drop a SLEAP .slp here, or click to browse files.");
    expect(dz.lastElementChild?.className).toBe("dz-inner");
  });

  it("can be compact, carry a logo instead of an emoji, and have no browse button", () => {
    const logo = document.createElement("img");
    const dz = buildDropzone({ id: "slpDropzone", prompt: "Drop a pose file here.", icon: logo, compact: true });
    expect(dz.id).toBe("slpDropzone");
    expect(dz.className).toBe("dropzone compact");
    expect(dz.querySelector(".dz-icon")?.firstElementChild).toBe(logo);
    expect(dz.querySelector(".dz-browse")).toBe(null);
    expect(dz.querySelector(".dz-hint")).toBe(null);
  });
});

describe("buildWhatsNew", () => {
  it("matches the reference fragment, the link in its footer row", () => {
    const { button, dialog } = buildWhatsNew();
    const holder = document.createElement("div");
    const row = document.createElement("div");
    row.className = "footer-row";
    row.append(button);
    holder.append(row, dialog);
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("whats-new")));
  });

  it("slots into the footer as its first row", () => {
    const { button } = buildWhatsNew();
    const footer = buildPageFooter({ repoUrl: "https://r", leadingRows: [button] });
    expect(footer.querySelector(".footer-left > .footer-row")?.firstElementChild).toBe(button);
  });

  it("takes the app's ids and wording", () => {
    const { button, dialog } = buildWhatsNew({
      ids: {
        button: "whatsNewBtn",
        dialog: "whatsNewModal",
        close: "whatsNewClose",
        content: "whatsNewContent",
        showMore: "whatsNewMore",
      },
      label: "What's new",
      title: "Recent changes",
    });
    expect(button.id).toBe("whatsNewBtn");
    expect(button.textContent).toBe("What's new");
    expect(dialog.id).toBe("whatsNewModal");
    expect(dialog.querySelector("h2")?.textContent).toBe("Recent changes");
    expect(Array.from(dialog.querySelectorAll("[id]"), (el) => el.id)).toEqual([
      "whatsNewModal-title",
      "whatsNewClose",
      "whatsNewContent",
      "whatsNewMore",
    ]);
  });

  it("names the dialog by its heading", () => {
    const { dialog } = buildWhatsNew({ title: "Recent changes" });
    const labelId = dialog.getAttribute("aria-labelledby");
    expect(labelId).toBe("whats-new-modal-title");
    expect(dialog.querySelector(`#${labelId}`)?.textContent).toBe("Recent changes");
  });
});

describe("buildSegmented", () => {
  const flame = (): HTMLImageElement => {
    const img = document.createElement("img");
    img.src = "/src/assets/ember-mark.svg";
    img.alt = "";
    img.width = 12;
    img.height = 15;
    return img;
  };

  it("matches the reference fragment", () => {
    const seg = buildSegmented({
      id: "srcSeg",
      label: "Video source",
      dataKey: "src",
      stackable: true,
      options: [
        { value: "local", label: "Load local file", icon: "📁" },
        { value: "browse", label: "Browse EMBER", icon: flame() },
        { value: "ember", label: "Stream from a URL", icon: "🔗" },
      ],
    });
    const holder = document.createElement("div");
    holder.append(seg);
    expect(skeleton(holder)).toEqual(skeleton(fragmentRoot("segmented")));
  });

  it("writes plain segments to data-value, with the small variant and no id by default", () => {
    const seg = buildSegmented({
      label: "Playback speed",
      small: true,
      options: [
        { value: "1", label: "1×" },
        { value: "2", label: "2×" },
      ],
    });
    expect(seg.className).toBe("seg small");
    expect(seg.id).toBe("");
    expect(Array.from(seg.querySelectorAll("button"), (b) => [b.dataset.value, b.textContent])).toEqual([
      ["1", "1×"],
      ["2", "2×"],
    ]);
    expect(seg.querySelector(".seg-icon")).toBeNull();
  });

  it("builds an empty group from no options", () => {
    const seg = buildSegmented({ label: "Nothing yet", options: [] });
    expect([seg.getAttribute("role"), seg.childElementCount]).toEqual(["group", 0]);
  });

  it.each([
    ["the given value", "url", ["false", "false", "true"]],
    ["none, for null", null, ["false", "false", "false"]],
  ])("starts with %s active", (_, selected, pressed) => {
    const seg = buildSegmented({
      label: "Table source",
      selected,
      options: [
        { value: "local", label: "Load local file" },
        { value: "ember", label: "Browse EMBER", disabled: true, title: "Coming soon" },
        { value: "url", label: "Load from a URL" },
      ],
    });
    const segments = Array.from(seg.querySelectorAll("button"));
    expect(segments.map((b) => b.getAttribute("aria-pressed"))).toEqual(pressed);
    expect(segments.map((b) => b.disabled)).toEqual([false, true, false]);
    expect(segments[1].title).toBe("Coming soon");
  });
});
