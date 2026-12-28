import "../styles/index.css";
import { storybookPreview } from "@brain-bbqs/config/storybook-preview";

// Spread into an object literal: Storybook statically parses preview.ts and logs a "CSF Parsing
// error" for a bare identifier default export.
export default {
  ...storybookPreview,
  parameters: {
    ...storybookPreview.parameters,
    // Argos otherwise shrinks the page to the story's own box, which crops the What's New modal down
    // to the footer behind it and squeezes the footer and header out of their page-wide layout.
    argos: { fitToContent: false },
  },
};
