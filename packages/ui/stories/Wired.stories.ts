import { bindDropzone, bindSegmented, buildDropzone, buildSegmented } from "@brain-bbqs/ui";
import { withCard, withTheme } from "./utils.js";

// The controls with their behaviour attached, for tests/integration to drive: each writes what its
// callback received into an <output>. They look the same as the stories of the bare controls, which
// the visual snapshots already cover, so these are not snapshotted.

function buildOutput(): HTMLOutputElement {
  const output = document.createElement("output");
  output.style.display = "block";
  output.style.marginTop = "1rem";
  return output;
}

function names(files: FileList): string {
  return Array.from(files, (file) => file.name).join(", ");
}

function buildWiredDropzone(): HTMLElement {
  const input = document.createElement("input");
  input.type = "file";
  input.hidden = true;
  const zone = buildDropzone({ prompt: "Drop a video here, or click to browse ", browseLabel: "files", input });
  const output = buildOutput();
  bindDropzone(zone, {
    input,
    browseButton: zone.querySelector<HTMLElement>(".dz-browse")!,
    onPick: (files) => {
      output.textContent = `Picked ${names(files)}`;
    },
    onDrop: ({ files }) => {
      output.textContent = `Dropped ${names(files)}`;
    },
  });
  return withCard([zone, output]);
}

function buildWiredSegmented(): HTMLElement {
  const group = buildSegmented({
    label: "Source",
    options: [
      { value: "local", label: "Load local file" },
      { value: "browse", label: "Browse EMBER", disabled: true },
      { value: "url", label: "Load from a URL" },
    ],
  });
  const output = buildOutput();
  bindSegmented(group, (value) => {
    output.textContent = `Selected ${value}`;
  });
  return withCard([group, output]);
}

export default {
  title: "Components/Wired controls",
  // "!test" keeps them out of the Argos run, which does not read Chromatic's own switch.
  tags: ["!test"],
  parameters: { chromatic: { disableSnapshot: true } },
};

export const Dropzone = { name: "Dropzone", render: () => withTheme("light", buildWiredDropzone) };
export const Segmented = { name: "Segmented control", render: () => withTheme("light", buildWiredSegmented) };
