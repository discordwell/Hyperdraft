// A game whose runs the site's store refuses is told by its page run.

import { afterEach, expect, it } from "vitest";
import { stateHash } from "../packages/protocol/src/runlog/hash.ts";
import { type Kept, type RunStore, keptRun, openRunStore } from "./run-store.ts";
import type { Client } from "./whole.ts";

/** A game of one number, that ends at 2. */
const client = {
  id: "counting",
  engine: {
    schema: 1,
    contentHash: () => "c0",
    profiles: { parse: (p: unknown) => p },
    newRun: () => ({ n: 0 }),
    observe: (s: unknown) => s,
    legal: () => [{ key: "add" }],
    name: () => "ADD",
    step: (s: { readonly n: number }) => ({ ok: true, state: { n: s.n + 1 }, log: [s.n + 1] }),
    ended: (log: readonly number[]) => (log[0] === 2 ? "won" : null),
    narrate: () => [],
  },
} as unknown as Client;

/** What its page sends of a run of two actions. */
const chunk = (profile: unknown): string => JSON.stringify({
  runId: "run-test-0001",
  chunk: 0,
  lines: [
    { t: "head", format: 1, game: "counting", runId: "run-test-0001", playerId: "player-test-0001", startedAt: null, who: { kind: "human" }, build: { commit: null, contentHash: "c0", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "", profile }, start: stateHash({ n: 0 }), source: "live" },
    { t: "act", n: 1, key: "add" },
    { t: "act", n: 2, key: "add" },
    { t: "end", n: 2, hash: stateHash({ n: 2 }), endedAt: null, summary: { result: "won" } },
  ],
});

let store: RunStore | null = null;
afterEach(() => store?.close());

it("takes a record a browser would send, and finds nothing wrong with it", async () => {
  store = await openRunStore();
  expect(await store.take(chunk({ runs: 1 }))).toBe(200);
  expect(await store.judge(client, { n: 2 }, 0)).toBeNull();
  expect(await store.judge(client, { n: 3 }, 0)).toMatch(/another state/);
});

// Regression (2026-12-22): HOLD FAST kept its wins in a row as an object inside the profile, and every run was refused.
it("says why the site would refuse the runs", async () => {
  store = await openRunStore();
  expect(await store.take(chunk({ rows: { hard: { now: 1 } } }))).toBe(400);
  expect(await store.judge(client, { n: 2 }, 0)).toMatch(/refuses this game's runs.*setup\.profile/);
});

it("says when the page never sent the run's end", async () => {
  store = await openRunStore();
  expect(await store.judge(client, { n: 2 }, 0)).toMatch(/no end/);
});

// Regression (2026-12-24): PONDEROUS thinks a captain's orders out in the page, and the page run called every such run "another run than the rules do".
it("says where a page's run stands by its save, with the steps an undo may still take back, and nothing where the rules play it otherwise", () => {
  const { lines } = JSON.parse(chunk(null)) as Pick<Kept, "lines">, [head, one, two] = lines;
  expect(keptRun(client, { lines: [head!, one!], tentative: [{ line: two! }] })?.final).toEqual({ n: 2 });
  expect(keptRun(client, { lines: [head!], tentative: [{ line: one! }] })?.result).toBe("unfinished");
  expect(keptRun({ ...client, engine: { ...client.engine, contentHash: () => "c1" } } as Client, { lines: [head!, one!], tentative: [] })).toBeNull();
});
