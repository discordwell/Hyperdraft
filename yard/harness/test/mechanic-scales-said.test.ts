// `mechanic.scales-said` (harness/checks/mechanic/scales-said.check.ts; harness unit HR-C): what a module's card states
// it grows with is read against the card's own words, by the words the plan gives each count. The second game's T4
// verifier broke its course's statement five ways and `mechanic.scales` caught one (none stated); a module game of the
// fixture's here carries the same kinds of card, and each of the other four breaks fails this gate. Fixed and fixture
// games only (live-games.test.ts).

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { Check, Ctx, Game, Plan, Plant } from "../checks/types.ts";
import { loadGame } from "../cmd/check.ts";
import type { CardDef } from "../../packages/core/src/index.ts";
import { fixture } from "../../packages/sim/test/contract/fixture.ts";
import { WAGER, bet, herdGame } from "../../packages/sim/test/contract/herd.ts";
import { YARD } from "./toy.ts";

const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctxOf = (gameId: string, plan: Partial<Plan> = {}): Ctx => ({ gameId, plan: { source: "test plan", counts: {}, ...plan }, root: YARD, stamp, workers: 1, plant: null });
const codes = (v: { readonly faults?: readonly { readonly code: string }[] }) => (v.faults ?? []).map((f) => f.code);

/** The kinds of card the second game's course fires, as a module game of the fixture's: their words and statements. */
const KINDS = {
  drive: { words: "Hit 3, or 9 with two things standing on the course.", grows: ["m:things standing on the course"] },
  burst: { words: "Hit every foe 1 for each ore dug this fight.", grows: ["m:ore dug this fight"] },
  topple: { words: "Throw down every wall to the left: hit the front foe for their health.", grows: ["m:health of the walls to its left"] },
  spike: { words: "Its number goes up by 1 each time it fires, with no limit; every foe takes 3 for each point of its number.", grows: ["turns"] },
  wall: { words: "Stays on its block as a wall with 6 health.", grows: [] },
} as const;
type Kind = keyof typeof KINDS;

/** The plan's words for each count, as the module game's T4 would give them. */
const SAID: Plan["scalesSaid"] = {
  "m:things standing on the course": "things standing on the course",
  "m:ore dug this fight": "for each ore dug this fight",
  "m:health of the walls to its left": /wall to the left: hit .* for their health/,
  turns: /goes up by \d+ each time it fires/,
};

type Statement = (kind: Kind) => readonly string[];

/** The fixture with five of its cards made the module's, each a kind above, worded by the module and stated by `statement`. */
function moduleGame(statement: Statement): { readonly game: Game; readonly kinds: ReadonlyMap<string, Kind> } {
  const ids = Object.values(fixture.content.cards).filter((c) => c.type !== "junk").map((c) => c.id).slice(0, 5);
  const kinds = new Map<string, Kind>(ids.map((id, i) => [id, Object.keys(KINDS)[i] as Kind]));
  const { defining } = fixture.rules.mechanics;
  const cards = Object.fromEntries(Object.entries(fixture.content.cards).map(([id, c]) => [id, kinds.has(id) ? { ...c, mech: { [defining.id]: { kind: kinds.get(id)! } } } : c]));
  const module = {
    ...defining,
    cardText: (_g: Game, c: CardDef) => (kinds.has(c.id) ? KINDS[kinds.get(c.id)!].words : null),
    scales: (_g: Game, c: CardDef) => (kinds.has(c.id) ? statement(kinds.get(c.id)!) : []),
  };
  return { game: { ...fixture, content: { ...fixture.content, cards }, rules: { ...fixture.rules, mechanics: { ...fixture.rules.mechanics, defining: module } } } as Game, kinds };
}

const asBuilt: Statement = (k) => KINDS[k].grows;

describe("mechanic.scales-said", async () => {
  const { registry } = await openHarness(join(YARD, "harness"));
  const check = registry.checks.get("mechanic.scales-said") as Check;
  const first = await loadGame("four-dollars");
  const stub = await loadGame("stub");
  const run = (game: Game, said: Plan["scalesSaid"] | null = SAID) => check.run(game, ctxOf("x4-fixture", said === null ? {} : { scalesSaid: said }));

  it("is a gate of T4 with a plant for each way a statement disagrees", () => {
    expect(registry.refused.filter((r) => r.id.startsWith("mechanic."))).toEqual([]);
    expect([check.cls, check.stages, check.rows, check.plants]).toEqual(["gate", ["T4"], ["B5.24-scales-said"], ["mechanic.scales-missed", "mechanic.scales-other-count", "mechanic.scales-stray"]]);
  });

  it("passes a game whose cards carry no module data: the stub, the fixture", async () => {
    for (const [id, game] of [["stub", stub], ["x4-fixture", fixture]] as const) {
      const v = await check.run(game, ctxOf(id));
      expect([id, v.state, v.examined, codes(v)]).toEqual([id, "pass", 0, []]);
    }
  });

  // A module whose cards grow with nothing has no count to give words for, so no plan could pass it (2026-12-22: a card of
  // the first game came to carry its module's `owe`).
  it("a plan that says no card grows with a count passes empty statements, the first game's among them, and no others", async () => {
    const flat = await run(moduleGame(() => []).game, {});
    expect([flat.state, flat.examined, codes(flat)]).toEqual(["pass", 5, []]);
    expect(codes(await run(first, {}))).toEqual([]);
    expect(codes(await run(moduleGame(() => []).game, null))).toEqual(["mechanic.scales-unsaid"]);
    expect(new Set(codes(await run(moduleGame(asBuilt).game, {})))).toEqual(new Set(["mechanic.scales-stray"]));
  });

  it("catches each plant on any game, each by its own fault", async () => {
    const want: Readonly<Record<string, readonly string[]>> = {
      "mechanic.scales-missed": ["mechanic.scales-missed"],
      "mechanic.scales-other-count": ["mechanic.scales-missed", "mechanic.scales-stray"],
      "mechanic.scales-stray": ["mechanic.scales-stray"],
    };
    for (const [id, game] of [["four-dollars", first], ["stub", stub], ["x4-fixture", fixture]] as const)
      for (const p of check.plants) {
        const made = await (registry.plants.get(p) as Plant).make(game, ctxOf(id));
        expect([id, p, codes(await check.run(made.game, made.ctx))]).toEqual([id, p, want[p]]);
      }
  });

  it("passes a module game whose statements agree with its cards' words, at every tier", async () => {
    const v = await run(moduleGame(asBuilt).game);
    expect([v.state, codes(v)]).toEqual(["pass", []]);
    expect(v.evidence).toMatch(/^5 cards carry a module's data, read at every tier against the plan's words for 4 counts; 4 state one/);
  });

  it("fails a module game with no words in its plan: nothing could be read", async () => {
    expect(codes(await run(moduleGame(asBuilt).game, null))).toEqual(["mechanic.scales-unsaid"]);
  });

  // The second game's T4 verifier's breaks of its course's statement (results/T4/r3/p0/verifier.md, S01 to S05), each
  // made the same way on the module game. S02 (no statement) is mechanic.scales's.
  const breaks: readonly (readonly [string, Statement, readonly (readonly [Kind, string])[]])[] = [
    ["S01, Topple missed", (k) => (k === "topple" ? [] : asBuilt(k)), [["topple", "mechanic.scales-missed"]]],
    ["S03, the ore dug for every hit by a count (a spike's own number too)", (k) => (k === "spike" ? ["m:ore dug this fight", "turns"] : asBuilt(k)), [["spike", "mechanic.scales-stray"]]],
    ["S04, the standing word changed", (k) => (k === "drive" ? ["m:things built this fight"] : asBuilt(k)), [["drive", "mechanic.scales-missed"], ["drive", "mechanic.scales-stray"]]],
    ["S05, the spikes' turns dropped", (k) => (k === "spike" ? [] : asBuilt(k)), [["spike", "mechanic.scales-missed"]]],
    ["a wall stated as a scaler", (k) => (k === "wall" ? ["turns"] : asBuilt(k)), [["wall", "mechanic.scales-stray"]]],
  ];
  for (const [name, statement, want] of breaks)
    it(`fails the verifier's break ${name}, on the card it breaks`, async () => {
      const { game, kinds } = moduleGame(statement);
      // Before this gate, T4's only reading of the statement passed every one of them.
      expect((await (registry.checks.get("mechanic.scales") as Check).run(game, ctxOf("x4-fixture"))).state).toBe("pass");
      const v = await run(game);
      expect(v.state).toBe("fail");
      expect((v.faults ?? []).map((f) => [kinds.get(f.path.replace(/^cards\./, "")), f.code])).toEqual(want);
    });

  it("reads a card's words at each tier: a count said only once upgraded is stated", async () => {
    const { game, kinds } = moduleGame(asBuilt);
    const drive = [...kinds].find(([, k]) => k === "drive")![0];
    const { defining } = game.rules.mechanics;
    const later = { ...defining, cardText: (g: Game, c: CardDef, tier: number) => (c.id === drive ? (tier === 0 ? "Hit 3." : KINDS.drive.words) : defining.cardText!(g, c, tier)) };
    const upgraded = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: later } } } as Game;
    expect(codes(await run(upgraded))).toEqual([]);
    const none = { ...later, scales: (g: Game, c: CardDef) => (c.id === drive ? [] : defining.scales!(g, c)) };
    expect(codes(await run({ ...upgraded, rules: { ...upgraded.rules, mechanics: { ...upgraded.rules.mechanics, defining: none } } } as Game))).toEqual(["mechanic.scales-missed"]);
  });

  // The herd fixture's cards speak to its modules by a `mech` operation on their faces, with no `mech` table (ask
  // T3-card-mech), and its risk module states what its own card grows with. The gate read only the table and only the
  // defining module's statement: it examined none of them and passed a wager stated as nothing (HR check, 2026-12-10).
  it("reads a card whose face speaks to a module, by either module's statement", async () => {
    const withBet = (scales: (g: Game, c: CardDef) => readonly string[]): Game =>
      ({ ...herdGame, rules: { ...herdGame.rules, mechanics: { ...herdGame.rules.mechanics, risk: { ...bet, scales } } } }) as unknown as Game;
    const said = { "bet:coins wagered": "wager" };
    const agrees = await run(withBet((_g, c) => (c.id === WAGER ? ["bet:coins wagered"] : [])), said);
    expect([agrees.state, agrees.examined, codes(agrees)]).toEqual(["pass", 4, []]);
    const missed = await run(withBet(() => []), said);
    expect([missed.state, (missed.faults ?? []).map((f) => [f.path, f.code])]).toEqual(["fail", [[`cards.${WAGER}`, "mechanic.scales-missed"]]]);
  });
});
