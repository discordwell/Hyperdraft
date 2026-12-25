// The page run hands a game's runs to the store the site has (run-store.ts), on a game of one number that ends at 2.

import { expect, it } from "vitest";
import { stateHash } from "../packages/protocol/src/runlog/hash.ts";
import type { Kept } from "./run-store.ts";
import { keptRun, openRunStore } from "./run-store.ts";
import type { Client } from "./whole.ts";

const engine = { schema: 1, contentHash: () => "c0", profiles: { parse: (p: unknown) => p }, newRun: () => ({ n: 0 }), observe: (s: unknown) => s, legal: () => [{ key: "add" }], name: () => "ADD", step: (s: { readonly n: number }) => ({ ok: true, state: { n: s.n + 1 }, log: [s.n + 1] }), ended: (log: readonly number[]) => (log[0] === 2 ? "won" : null), narrate: () => [] };
const client = { id: "counting", engine } as unknown as Client;
const lines = (profile: unknown) => [
  { t: "head", format: 1, game: "counting", runId: "run-test-0001", playerId: "player-test-0001", startedAt: null, who: { kind: "human" }, build: { commit: null, contentHash: "c0", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "regular", coldOpen: "", profile }, start: stateHash({ n: 0 }), source: "live" },
  { t: "act", n: 1, key: "add" },
  { t: "act", n: 2, key: "add" },
  { t: "end", n: 2, hash: stateHash({ n: 2 }), endedAt: null, summary: { result: "won" } },
];

// 2026-12-22: a game kept its wins in a row in a form the site's store does not take, and every run of it was refused.
it("a game whose runs the site would refuse, or whose page never sends the end, is told so", async () => {
  const judged = async (profile: unknown, end = 2) => {
    const store = await openRunStore();
    try {
      if (profile !== undefined) await store.take(JSON.stringify({ runId: "run-test-0001", chunk: 0, lines: lines(profile) }));
      return await store.judge(client, { n: end }, 0);
    } finally {
      await store.close();
    }
  };
  expect(await judged({ runs: 1 })).toBeNull();
  expect([await judged({ rows: { hard: { now: 1 } } }), await judged(undefined), await judged({ runs: 1 }, 3)]).toEqual([expect.stringMatching(/refuses this game's runs.*setup\.profile/), expect.stringMatching(/no end/), expect.stringMatching(/another state/)]);
});

// 2026-12-24: a page that thinks a move out itself had made it before anyone asked, and was called one that plays another run.
it("where a page's run stands is read from its save, with the steps that can still be taken back", () => {
  const [head, one, two] = lines(null) as unknown as Kept["lines"], kept = { lines: [head!, one!], tentative: [{ line: two! }] };
  expect([keptRun(client, kept)?.final, keptRun({ ...client, engine: { ...engine, contentHash: () => "c1" } } as unknown as Client, kept)]).toEqual([{ n: 2 }, null]);
});
