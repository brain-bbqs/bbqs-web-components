import type { DandiInstance } from "./types.js";

export const EMBER_INSTANCE: DandiInstance = {
  api: "https://api-dandi.emberarchive.org/api",
  web: "https://dandi.emberarchive.org",
  oauth: "https://api-dandi.emberarchive.org/oauth",
};

/**
 * The members of the data ingest task force, by their EMBER username (which is their GitHub one):
 * data-ingest-task-force.json at the root of this repository, read off `main` so that a change to it
 * reaches every deployed app within minutes, with no release. GitHub serves it to any origin.
 */
export const TASK_FORCE_URL =
  "https://raw.githubusercontent.com/brain-bbqs/bbqs-web-components/main/data-ingest-task-force.json";

// Each app registers its own public (PKCE, no client secret) OAuth2 application on the archive,
// deliberately kept separate so the tools can be revoked and audited independently. The client id
// therefore stays in the app (see createOAuthClient), not here.
