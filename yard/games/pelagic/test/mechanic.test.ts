// The mechanic document's hand rule (T3 r1 referee, finding G1). docs/yard/pelagic/mechanic/synthesis.md says the
// hand's limit in three places: the turn (3.2), the build (section 6 and its `fall` table) and promise 3. The build
// once put the limit on `economy.handCap` and the act on `rulesAt`. Core's `drawCards` stops a draw at `handCap` and
// never spends a card, so a hand was never above the limit and promise 3's "a hand of ten at a turn's end" could not
// be staged; `rulesAt` reads the game, never the run's act. This reads the numbers each place says, holds them to one
// rule, and plays the build's own members on core's engine: the cap that lets a hand stand above the limit, and the
// spend down to it in Act 1 and from Act 3.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, drawCards, encSim, legalActions, newRun, seed, step, toDiscard } from "../../../packages/core/src/index.ts";
import { game as scaffoldGame } from "../../../harness/scaffold/content/index.ts";

const DOC = readFileSync(new URL("../../../../docs/yard/pelagic/mechanic/synthesis.md", import.meta.url), "utf8");

/** The text under a heading, up to the next heading of its level or higher. */
function section(heading: string): string {
  const lines = DOC.split("\n");
  const at = lines.findIndex((l) => l.startsWith("#") && l.includes(heading));
  if (at === -1) throw new Error(`no heading "${heading}" in the mechanic document`);
  const level = lines[at]!.match(/^#+/)![0].length;
  const end = lines.findIndex((l, i) => i > at && /^#+ /.test(l) && l.match(/^#+/)![0].length <= level);
  return lines.slice(at + 1, end === -1 ? undefined : end).join("\n");
}

const WORDS: Readonly<Record<string, number>> = { five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const num = (w: string): number => WORDS[w.toLowerCase()] ?? Number(w);

type Limit = { readonly limit: number; readonly later: number; readonly fromAct: number };

/** "above eight cards (seven from Act 3" as the turn and the promise say it. */
function limitAsRuled(text: string, where: string): Limit {
  const m = text.match(/above (\w+) cards \((\w+) from Act (\d+)/i);
  if (m === null) throw new Error(`${where} does not say the hand's limit as "above N cards (M from Act K"`);
  return { limit: num(m[1]!), later: num(m[2]!), fromAct: Number(m[3]) };
}

/** "eight, or seven when ... `run.act` ... is 3 or more" as the build says it. */
function limitAsBuilt(text: string, where: string): Limit {
  const m = text.match(/(\w+) cards?,? or (\w+) when [^.|]*?`run\.act`\)? is (\d+) or more/i) ?? text.match(/against (\w+), or (\w+) when [^.|]*?`run\.act`\)? is (\d+) or more/i);
  if (m === null) throw new Error(`${where} does not build the hand's limit on the run's act (\`run.act\`)`);
  return { limit: num(m[1]!), later: num(m[2]!), fromAct: Number(m[3]) };
}

const turn = section("3.2 The turn");
const contract = section("6. The contract with the engine");
const fallTable = section("6.1 `fall`");
const promises = section("14.2 The promises");
const promise3 = promises.split("\n").find((l) => l.startsWith("| 3 |")) ?? "";
const whereThingsLive = contract.split("\n\n").find((p) => p.includes("**Where things live.**")) ?? "";
const turnEndRow = fallTable.split("\n").find((l) => l.startsWith("| `hooks.turnEnd")) ?? "";

/** The cap the build gives `economy.handCap`. */
function capAsBuilt(): number {
  const m = whereThingsLive.match(/`economy\.handCap` is (\d+)/);
  if (m === null) throw new Error("section 6 does not give `economy.handCap` a number");
  return Number(m[1]);
}

/** A fight of the scaffold's pack with the build's cap and a deck larger than it, on the encounter screen. */
function fightUnder(cap: number): { readonly game: Game; readonly state: GameState } {
  const base = scaffoldGame;
  const game: Game = {
    ...base,
    content: { ...base.content, economy: { ...base.content.economy, handCap: cap }, starterDeck: [...base.content.starterDeck, ...base.content.starterDeck, ...base.content.starterDeck] },
  };
  let state = newRun(game, { seed: seed(282), difficulty: "regular" });
  for (let i = 0; state.screen.screen !== "encounter"; i++) {
    if (i > 50) throw new Error(`no fight after ${i} steps; on ${state.screen.screen}`);
    const legal = legalActions(game, state);
    const r = step(game, state, legal[0]!.action);
    if (!r.ok) throw new Error(`rejected ${legal[0]!.key}: ${r.rejected.reason}`);
    state = r.state;
  }
  return { game, state };
}

const simIn = (game: Game, state: GameState): EncSim => encSim({ game, state, log: createLog(false) });

/** The build's spend, played on core: above the act's limit, the newest (the rightmost) go to the spent pile by `toDiscard`. */
function spendAsBuilt(es: EncSim, rule: Limit): readonly CardUid[] {
  const limit = es.run.act >= rule.fromAct ? rule.later : rule.limit;
  const extra = es.enc.piles.hand.slice(limit).map((h) => h.uid);
  for (const uid of [...extra].reverse()) toDiscard(es, uid);
  return extra;
}

describe("the hand's limit says one thing (T3 r1 referee, G1)", () => {
  it("the turn, the build, its `fall` table and promise 3 give the same limit", () => {
    const step6 = turn.slice(turn.indexOf("6. **End the turn.**"));
    const said = [
      limitAsRuled(step6, "3.2's step 6"),
      limitAsRuled(promise3, "promise 3"),
      limitAsBuilt(whereThingsLive, "section 6's Where things live"),
      limitAsBuilt(turnEndRow, "6.1's `hooks.turnEnd` row"),
    ];
    for (const s of said) expect(s).toEqual(said[0]);
    expect(said[0]!.later).toBeLessThan(said[0]!.limit);
  });

  it("the build spends the extra with a member that spends, and never sets the act's number through `rulesAt`", () => {
    expect(whereThingsLive).toContain("`toDiscard`");
    expect(turnEndRow).toContain("`toDiscard`");
    expect(whereThingsLive).not.toMatch(/(seven|eight|\d) from Act \d+ through `rulesAt`/);
  });

  it("gives `economy.handCap` a cap above the limit, so a hand can stand above it", () => {
    const rule = limitAsBuilt(whereThingsLive, "section 6");
    expect(capAsBuilt()).toBeGreaterThan(rule.limit);
  });
});

describe("the build's members on core's engine (promise 3)", () => {
  it("stages a hand of ten, and a draw at the cap draws nothing", () => {
    const cap = capAsBuilt();
    const { game, state } = fightUnder(cap);
    const es = simIn(game, cloneState(state));
    drawCards(es, 99);
    expect(es.enc.piles.hand.length).toBe(cap);
    expect(es.enc.piles.hand.length).toBeGreaterThanOrEqual(10);
    expect(drawCards(es, 1)).toBe(0);
  });

  for (const act of [1, 3] as const) {
    it(`spends a hand of ten down to the limit at a turn's end in Act ${act}, the newest first`, () => {
      const rule = limitAsBuilt(whereThingsLive, "section 6");
      const { game, state } = fightUnder(capAsBuilt());
      const s = cloneState(state);
      s.run.act = act as GameState["run"]["act"];
      const es = simIn(game, s);
      drawCards(es, 10 - es.enc.piles.hand.length);
      expect(es.enc.piles.hand.length).toBe(10);
      const before = es.enc.piles.hand.map((h) => h.uid);
      const discardBefore = es.enc.piles.discard.length;
      const spent = spendAsBuilt(es, rule);
      const limit = act >= rule.fromAct ? rule.later : rule.limit;
      expect(es.enc.piles.hand.map((h) => h.uid)).toEqual(before.slice(0, limit));
      expect(spent).toEqual(before.slice(limit));
      expect(es.enc.piles.discard.slice(discardBefore).sort()).toEqual([...spent].sort());
    });
  }
});
