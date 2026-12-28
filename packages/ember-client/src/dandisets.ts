import type { ArchiveConfig } from "./types.js";
import { apiFetch, listedTitle, type DandisetListResponse } from "./api.js";
import { TASK_FORCE_URL } from "./instances.js";

export interface IncomingDandiset {
  identifier: string;
  title: string;
  embargoed: boolean;
}

export interface IncomingDandisetsResult {
  datasets: IncomingDandiset[];
  /**
   * How many "Incoming: " candidates were dropped because their owner check could not be completed at
   * all (the list of task force members or the owners could not be read), as opposed to answering "no".
   * Reported so the UI can say "couldn't verify" instead of the indistinguishable "you have no datasets".
   */
  unverified: number;
}

export interface ListIncomingOptions {
  /** Where the list of task force members is read from; overridable for tests. */
  taskForceUrl?: string;
  /** Hears about a check that could not complete. Defaults to `console.warn`. */
  onUnverified?: (identifier: string, error: unknown) => void;
}

/** The BBQS convention for a lab's staging dataset. */
export const INCOMING_PREFIX = "Incoming: ";

/** The members' usernames, lowercased, since GitHub takes a username in any case. Read without the user's
 * token, which goes to the archive alone. */
async function readTaskForce(url: string): Promise<Set<string>> {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Reading the list of task force members failed with HTTP ${resp.status}`);
  const { members } = (await resp.json()) as { members?: unknown };
  if (!Array.isArray(members) || !members.length) throw new Error("The list of task force members names nobody");
  return new Set(members.map((username) => String(username).toLowerCase()));
}

/** Whether a member of the data ingest task force is a listed owner of the given dandiset. The archive tells
 * a dandiset's owners who the others are, embargoed or not. */
async function hasTaskForceOwner(
  cfg: ArchiveConfig,
  identifier: string,
  members: Promise<Set<string>>,
): Promise<boolean> {
  const [names, owners] = await Promise.all([
    members,
    apiFetch<{ username: string }[]>(cfg, `/dandisets/${identifier}/users/`),
  ]);
  return owners!.some(({ username }) => names.has(username.toLowerCase()));
}

/**
 * Dandisets the signed-in user owns whose title starts with "Incoming: " and that are also
 * co-owned by a member of the data ingest task force, so an arbitrary DANDI user can't self-provision
 * an "Incoming: " dataset to use these tools unsupervised. page_size=1000 is the archive's max page size and
 * comfortably covers any one user's owned dandisets, so further pages are never followed.
 */
export async function listIncomingDandisets(
  cfg: ArchiveConfig,
  { taskForceUrl = TASK_FORCE_URL, onUnverified = warnUnverified }: ListIncomingOptions = {},
): Promise<IncomingDandisetsResult> {
  const resp = await apiFetch<DandisetListResponse>(cfg, "/dandisets/?user=me&embargoed=true&page_size=1000");
  const candidates = (resp?.results ?? [])
    .map((d) => ({
      identifier: d.identifier,
      title: listedTitle(d),
      embargoed: d.embargo_status === "EMBARGOED",
    }))
    .filter((d) => d.title.startsWith(INCOMING_PREFIX));

  // Fail closed: a dandiset whose owner list can't be confirmed is excluded rather than shown.
  // null (the check never completed) is tracked apart from false (it completed and said no), so an
  // outage doesn't masquerade as "you own no incoming datasets".
  if (!candidates.length) return { datasets: [], unverified: 0 };
  const members = readTaskForce(taskForceUrl);
  const checks = await Promise.all(
    candidates.map((d) =>
      hasTaskForceOwner(cfg, d.identifier, members).catch((e: unknown) => {
        onUnverified(d.identifier, e);
        return null;
      }),
    ),
  );

  return {
    datasets: candidates.filter((_, i) => checks[i] === true).sort((a, b) => a.title.localeCompare(b.title)),
    unverified: checks.filter((c) => c === null).length,
  };
}

function warnUnverified(identifier: string, e: unknown): void {
  console.warn(`Could not verify the owners of dandiset ${identifier}:`, e);
}
