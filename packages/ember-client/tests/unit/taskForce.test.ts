// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TASK_FORCE_URL } from "../../src/instances.js";

const FILE = "data-ingest-task-force.json";
const { members } = JSON.parse(readFileSync(new URL(`../../../../${FILE}`, import.meta.url), "utf8")) as {
  members: string[];
};

// Every deployed app reads this file off `main`, so a slip in it is caught here, before it is merged.
describe("data-ingest-task-force.json", () => {
  it("names at least one member, each by something GitHub allows as a username", () => {
    expect(members.length).toBeGreaterThan(0);
    expect(members.filter((name) => !/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name))).toEqual([]);
  });

  it("names nobody twice", () => {
    expect(new Set(members.map((name) => name.toLowerCase())).size).toBe(members.length);
  });

  it("is the file the package reads", () => {
    expect(TASK_FORCE_URL.endsWith(`/brain-bbqs/bbqs-web-components/main/${FILE}`)).toBe(true);
  });
});
