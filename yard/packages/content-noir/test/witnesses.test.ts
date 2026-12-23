// The witnesses (src/witnesses/): each deal does what its sentence says, the turn can always be ended under it, and a run
// with none is the run it was before there were any.

import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, CaseDef, Game, GameState } from "@yard/core";
import { continueRetired, contentHash, createLog, dealsOf, fightOffer, gameForRun, legalActions, newRun, observe, seed, step, withNamedTuning } from "@yard/core";
import { damage } from "../src/dsl.ts";
import { WITNESSES, content, noir as shipped, witnessOf } from "../src/index.ts";
import { POST, attackCard, caseOf, caseShape, enc, end, gameWith, play, start, symbolsGoal } from "./verify/helpers.ts";

const opened = (id: string, n = 1): GameState => newRun(shipped, { seed: seed(n), difficulty: "hard", tuning: `deal-${id}` });
const gameOf = (s: GameState): Game => gameForRun(shipped, s.run);
const go = (s: GameState, a: Action): GameState => { const r = step(gameOf(s), s, a); if (!r.ok) throw new Error(JSON.stringify(r.rejected)); return r.state; };
const choice = (s: GameState) => { const v = observe(gameOf(s), s).screen; if (v.view !== "reward") throw new Error(v.view); return v.choice; };

describe("the witnesses", () => {
  it("each file is one of them, by its own name, and a run under one names it", () => {
    const files = readdirSync(join(import.meta.dirname, "../src/witnesses")).map((f) => f.replace(".ts", "")).filter((f) => f !== "index" && f !== "witness");
    expect(Object.keys(WITNESSES).sort()).toEqual(files.sort());
    for (const { id, tuning, face } of dealsOf(shipped)) {
      const s = opened(id);
      expect([s.run.tuning, witnessOf(s.run.tuning)?.id, observe(gameOf(s), s).run.tuning?.deal]).toEqual([tuning, id, face]);
    }
  });

  it("a run with none is the run it was: the pack's own hash, and no tuning named", () => {
    const s = newRun(shipped, { seed: seed(3), difficulty: "hard" });
    expect(s.contentHash).toBe(contentHash(content));
    expect("tuning" in s.run).toBe(false);
  });

  it("a run under one saved by an earlier build goes on under it", () => {
    const s = opened("dot");
    expect(continueRetired(shipped, s)).toBeNull();
    expect(continueRetired(shipped, { ...s, contentHash: "of-yesterday" })).toEqual(s);
  });
});

describe("June Lacey", () => {
  it("starts in Act 3 with no deck, drafts twenty cards, five relics and two boss relics, and then the act begins", () => {
    let s = opened("june");
    expect([s.run.act, s.run.gold, Object.values(s.run.deck).map((c) => c.card)]).toEqual([3, 250, ["hangover"]]);
    const seen: string[] = [];
    while (s.screen.screen === "reward") {
      const c = choice(s);
      if (!("draft" in c) || c.draft === undefined) throw new Error("no draft");
      if (seen.at(-1)?.startsWith(`${c.choice}/${c.draft.after}/`) !== true) seen.push(`${c.choice}/${c.draft.after}/${c.options.length} take ${c.picks}`);
      // Only a boss relic may be left: it can cost more than it gives.
      const legal = legalActions(gameOf(s), s).map((l) => l.action.t);
      expect(legal.includes("skipCard")).toBe(false);
      expect(legal.includes("leaveRelic")).toBe(c.choice === "bossRelic");
      s = go(s, c.choice === "card" ? { t: "takeCard", card: c.options[0]!.card } : { t: "takeRelic", relic: (c.options[0] as { relic: never }).relic });
    }
    expect(seen).toEqual(["card/5/12 take 5", "card/4/12 take 5", "card/3/12 take 5", "card/2/12 take 5", "eliteRelic/1/10 take 5", "bossRelic/0/6 take 2"]);
    const boss = s.run.relics.filter((r) => content.relics[r]!.rarity === "boss").length;
    expect([Object.keys(s.run.deck).length, s.run.relics.length - boss, boss]).toEqual([21, 5, 2]);
    expect([s.run.act, s.run.day, s.screen.screen, s.run.kit !== undefined]).toEqual([3, 1, observe(gameOf(s), s).screen.view, true]);
  });
});

/** One ordinary case with a man in it, a step of three boots and one that asks for a single key; and a hard one that asks for him by name and for two boots. */
const QUIET = caseOf("verify_quiet", { enemies: [POST], steps: [{ key: "legs", goals: [symbolsGoal(3, "boot")] }, { key: "knock", goals: [symbolsGoal(1, "key")] }], beats: [[0, 1]] });
const HARD: CaseDef = { ...caseOf("verify_hard", { enemies: [POST], steps: [{ key: "him", goals: [{ goal: "defeat", enemy: POST }] }, { key: "legs", goals: [symbolsGoal(2, "boot")] }], beats: [[0, 1]] }), tier: "elite" };
const BARE: CaseDef = { ...QUIET, id: "verify_bare" as CaseDef["id"], beats: [] };
const HIT = attackCard("verify_hit", ["boot"], [damage(200)]);
const pack = gameWith({ cases: [QUIET, HARD, BARE], cards: [HIT] });
const under = (id: string): Game => withNamedTuning({ ...pack, tunings: { ...shipped.tunings!, base: pack.content } }, `deal-${id}`);
const HITS = Array<string>(12).fill("verify_hit");
const sizes = (s: GameState) => caseShape(s).flatMap((x) => (x.includes("/") ? [Number(x.split("/")[1])] : []));

describe("Dot Pruitt", () => {
  const game = under("dot");

  it("beating everybody closes nothing: he lies for two of your turns and stands with half his health", () => {
    expect(play(pack, start(pack, { case: "verify_quiet", deck: HITS }), 1, 1).screen.screen).not.toBe("encounter");
    let s = play(game, start(game, { case: "verify_quiet", deck: HITS }), 1, 1);
    expect([enc(s).outcome, enc(s).enemies.length, enc(s).down!.length]).toEqual([null, 0, 1]);
    s = end(game, end(game, s));
    expect(enc(s).enemies.length).toBe(0);
    s = end(game, s);
    expect(enc(s).enemies.map((e) => e.hp)).toEqual([100]);
  });

  it("a step of two symbols or more asks half as much again, the page says so, and no page offers to close it by fighting", () => {
    expect([sizes(start(pack, { case: "verify_quiet", deck: HITS })), sizes(start(game, { case: "verify_quiet", deck: HITS }))]).toEqual([[3, 1], [5, 1]]);
    const o = observe(game, start(game, { case: "verify_quiet", deck: HITS })).screen;
    expect(o.view === "encounter" ? [o.fightThrough, o.beats[0]!.steps[0]!.goals[0]] : null).toMatchObject([null, { count: 5 }]);
  });

  it("the whole hand may be spent on the steps, and that closes the case", () => {
    const deck = [...Array<string>(5).fill("verify_hit"), ...Array<string>(5).fill("verify_hit")];
    const s = start(game, { case: "verify_quiet", deck });
    const hand = enc(s).piles.hand.map((h) => h.uid as number);
    expect(hand.length).toBe(5);
    expect(() => end(pack, start(pack, { case: "verify_quiet", deck }), hand)).toThrow();
    expect(caseShape(end(game, s, hand))[0]).toBe("done");
  });

  it("a step that asks for a man fills the first time he goes down, in a hard case too, and he gets up all the same", () => {
    let s = play(game, start(game, { case: "verify_hard", deck: HITS }), 1, 1);
    expect([caseShape(s), enc(s).outcome]).toEqual([["done", "0/3"], null]);
    s = end(game, end(game, end(game, s)));
    expect([enc(s).enemies.length, caseShape(s)]).toEqual([1, ["done", "0/3"]]);
    // The last symbols close it, with him on his feet.
    s = end(game, s, enc(s).piles.hand.slice(0, 3).map((h) => h.uid as number));
    expect(s.screen.screen).not.toBe("encounter");
  });

  it("a case with no steps closes as it always has", () => {
    expect(play(game, start(game, { case: "verify_bare", deck: HITS }), 1, 1).screen.screen).not.toBe("encounter");
  });
});

describe("Abe Sorkin", () => {
  it("starts with three relics; a case pays one of two and no card, and the fight's page promises no card", () => {
    expect(opened("sorkin").run.relics.length).toBe(3);
    const game = under("sorkin");
    const f = start(game, { case: "verify_quiet", deck: HITS });
    expect(fightOffer({ game, state: f, run: f.run, enc: enc(f), log: createLog(false) } as never)).toBe(0);
    const v = observe(game, play(game, f, 1, 1)).screen;
    expect(v.view === "reward" ? [v.choice.choice, v.choice.options.length] : v.view).toEqual(["eliteRelic", 2]);
  });
});
