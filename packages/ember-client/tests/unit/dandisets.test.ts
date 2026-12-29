import { afterEach, describe, expect, it, vi } from "vitest";
import { INCOMING_PREFIX, listIncomingDandisets } from "../../src/dandisets.js";
import { TASK_FORCE_URL } from "../../src/instances.js";
import { cfg, jsonResponse } from "./helpers.js";

interface FakeDandiset {
  identifier: string;
  title?: string;
  publishedTitle?: string;
  embargoed?: boolean;
}

/** Stubs what listIncomingDandisets reads: the archive's listing, each dandiset's owners, and the list of
 * task force members. */
function stubArchive(
  dandisets: FakeDandiset[],
  memberOwned: (identifier: string) => boolean | "error",
  members: Response = jsonResponse({ members: ["A-Member"] }),
): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn((input: string) => {
    const url = String(input);
    if (url.endsWith("data-ingest-task-force.json")) return Promise.resolve(members);
    const identifier = /\/dandisets\/(\d+)\/users\/$/.exec(url)?.[1];
    if (identifier) {
      const owned = memberOwned(identifier);
      if (owned === "error") return Promise.resolve(jsonResponse({}, false, 500));
      return Promise.resolve(jsonResponse([{ username: "a-lab" }, ...(owned ? [{ username: "a-MEMBER" }] : [])]));
    }
    return Promise.resolve(
      jsonResponse({
        results: dandisets.map((d) => ({
          identifier: d.identifier,
          embargo_status: d.embargoed === false ? "OPEN" : "EMBARGOED",
          ...(d.title ? { draft_version: { name: d.title } } : {}),
          ...(d.publishedTitle ? { most_recent_published_version: { name: d.publishedTitle } } : {}),
        })),
      }),
    );
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("listIncomingDandisets", () => {
  it("asks the archive for the signed-in user's embargoed dandisets, one page of 1000", async () => {
    const fetchMock = stubArchive([], () => true);
    await listIncomingDandisets(cfg);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.example.org/api/dandisets/?user=me&embargoed=true&page_size=1000");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });

  it("keeps only member-owned datasets titled 'Incoming: …', sorted by title", async () => {
    stubArchive(
      [
        { identifier: "000002", title: `${INCOMING_PREFIX}Zebra lab` },
        { identifier: "000003", title: "Some other dataset" },
        { identifier: "000001", title: `${INCOMING_PREFIX}Ant lab`, embargoed: false },
      ],
      () => true,
    );
    const { datasets, unverified } = await listIncomingDandisets(cfg);
    expect(datasets).toEqual([
      { identifier: "000001", title: "Incoming: Ant lab", embargoed: false },
      { identifier: "000002", title: "Incoming: Zebra lab", embargoed: true },
    ]);
    expect(unverified).toBe(0);
  });

  it("prefers the published version's title over the draft's", async () => {
    stubArchive(
      [{ identifier: "000100", title: "Incoming: Draft Title", publishedTitle: "Incoming: Published Title" }],
      () => true,
    );
    const { datasets } = await listIncomingDandisets(cfg);
    expect(datasets.map((d) => d.title)).toEqual(["Incoming: Published Title"]);
  });

  it("sends the access token to the archive alone, not to where the list of task force members is", async () => {
    const fetchMock = stubArchive([{ identifier: "000001", title: "Incoming: Lab A" }], () => true);
    await listIncomingDandisets(cfg);
    const calls = fetchMock.mock.calls as unknown as [string, RequestInit?][];
    expect(calls.filter(([url]) => url === TASK_FORCE_URL)).toEqual([[TASK_FORCE_URL]]);
    const owners = calls.find(([url]) => url === "https://api.example.org/api/dandisets/000001/users/");
    expect((owners?.[1]?.headers as Record<string, string>).Authorization).toBe("Bearer tok");
  });

  it("reads the list of task force members once however many datasets there are, and not at all for none", async () => {
    const reads = (mock: ReturnType<typeof vi.fn>): number =>
      mock.mock.calls.filter(([url]) => String(url) === TASK_FORCE_URL).length;
    const two = stubArchive(
      [
        { identifier: "000001", title: "Incoming: Lab A" },
        { identifier: "000002", title: "Incoming: Lab B" },
      ],
      () => true,
    );
    await listIncomingDandisets(cfg);
    expect(reads(two)).toBe(1);
    const none = stubArchive([{ identifier: "000003", title: "Something else" }], () => true);
    await listIncomingDandisets(cfg);
    expect(reads(none)).toBe(0);
  });

  it("reads another list when told to", async () => {
    const fetchMock = stubArchive([{ identifier: "000001", title: "Incoming: Lab A" }], () => true);
    await listIncomingDandisets(cfg, { taskForceUrl: "https://lists.test/data-ingest-task-force.json" });
    expect(fetchMock.mock.calls.some(([url]) => String(url) === "https://lists.test/data-ingest-task-force.json")).toBe(
      true,
    );
  });

  it.each([
    ["cannot be read", jsonResponse({}, false, 503), "Reading the list of task force members failed with HTTP 503"],
    ["names nobody", jsonResponse({ members: [] }), "The list of task force members names nobody"],
    ["is not a list", jsonResponse({ members: "a-member" }), "The list of task force members names nobody"],
  ])(
    "offers nothing when the list of task force members %s, and reports every dataset as unverified",
    async (_, members, message) => {
      stubArchive([{ identifier: "000001", title: "Incoming: Lab A" }], () => true, members);
      const onUnverified = vi.fn();
      expect(await listIncomingDandisets(cfg, { onUnverified })).toEqual({ datasets: [], unverified: 1 });
      expect(onUnverified).toHaveBeenCalledWith("000001", new Error(message));
    },
  );

  it("drops an 'Incoming: ' dataset no member owns, so it can't be self-provisioned", async () => {
    stubArchive(
      [
        { identifier: "000001", title: "Incoming: Member backed" },
        { identifier: "000002", title: "Incoming: Self provisioned" },
      ],
      (identifier) => identifier === "000001",
    );
    const { datasets, unverified } = await listIncomingDandisets(cfg);
    expect(datasets.map((d) => d.identifier)).toEqual(["000001"]);
    // A completed "no" is not an outage: nothing to warn the user about.
    expect(unverified).toBe(0);
  });

  it("fails closed when a dataset's owners cannot be read, and reports it as unverified", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    stubArchive([{ identifier: "000001", title: "Incoming: Lab A" }], () => "error");
    const { datasets, unverified } = await listIncomingDandisets(cfg);
    expect(datasets).toEqual([]);
    expect(unverified).toBe(1);
    expect(warn).toHaveBeenCalledWith("Could not verify the owners of dandiset 000001:", expect.any(Error));
  });

  it("separates a verified dataset from one whose check could not complete, telling the caller which", async () => {
    stubArchive(
      [
        { identifier: "000001", title: "Incoming: Reachable" },
        { identifier: "000002", title: "Incoming: Unreachable" },
      ],
      (identifier) => (identifier === "000001" ? true : "error"),
    );
    const onUnverified = vi.fn();
    const { datasets, unverified } = await listIncomingDandisets(cfg, { onUnverified });
    expect(datasets.map((d) => d.identifier)).toEqual(["000001"]);
    expect(unverified).toBe(1);
    expect(onUnverified).toHaveBeenCalledWith("000002", expect.any(Error));
  });

  it("returns an empty list when the response has no results", async () => {
    vi.stubGlobal("fetch", () => Promise.resolve(jsonResponse({})));
    expect(await listIncomingDandisets(cfg)).toEqual({ datasets: [], unverified: 0 });
  });

  it("treats a dandiset with neither a published nor a draft title as untitled and excludes it", async () => {
    stubArchive([{ identifier: "000100" }], () => true);
    expect((await listIncomingDandisets(cfg)).datasets).toEqual([]);
  });
});
