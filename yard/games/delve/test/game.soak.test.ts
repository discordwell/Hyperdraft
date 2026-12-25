// One round of whole runs (KEPT.md, promises 11 to 15, bugs 15 and 25), each step of them held to Tier 0's deep checks
// (sim's `tier0Step`): what a step tells adds up to the state after it, the health the page foretells is what she loses,
// no card is lost, and there is always something to press.

import { describe, expect, it } from "vitest";
import type { Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { cloneState, dealsOf, gameForRun, legalAction, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { emptyStats, encounterState, greedyPolicy, makeBot, playMeasuredRun, playRun, rand, randomPolicy, tier0Step } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { EVENTS } from "../content/events.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";

/** Presses no run comes near. */
const CAP = 3000;
/** The runs whose every step is checked and that are saved on the way: the rest are played to meet what is left. */
const DEEP = 4;
const newRunOf = (n: number, tuning?: string): GameState => newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "hard" : "regular", ...(tuning === undefined ? {} : { tuning }) });

type Taken = { readonly key: string; readonly state: string };
/** A run to its end by one who presses at random, and in a fight lays the most she can. She is healed each turn and a hit fells a foe, so she sees the whole mountain. `deep`: every step is checked. `look` is given each state she comes to. */
function walk(s0: GameState, r: ReturnType<typeof rand>, look: (s: GameState, step: number) => void = () => {}, deep = true): Taken[] {
  const pack = gameForRun(game, s0.run), taken: Taken[] = [];
  let s = s0;
  for (let i = 0; s.screen.screen !== "over"; i++) {
    if (i === CAP) throw new Error("the run stands still");
    s = eased(s);
    look(s, i);
    const legal = legalActions(pack, s), pick = s.screen.screen === "encounter" ? greedyPolicy(r, legal, s, pack) : randomPolicy(r, legal);
    const before = deep ? JSON.stringify(s) : "", next = deep ? tier0Step(pack, s, pick, true).state : stepped(pack, s, pick);
    if (deep && JSON.stringify(s) !== before) throw new Error(`${pick.key} changed the state it was given`);
    s = next;
    if (deep) taken.push({ key: pick.key, state: JSON.stringify(s) });
  }
  return taken;
}
function stepped(pack: Game, s: GameState, pick: LegalAction): GameState {
  const r = step(pack, s, pick.action, { events: false });
  if (!r.ok) throw new Error(`${pick.key} was refused`);
  return r.state;
}
function eased(s: GameState): GameState {
  if (s.screen.screen !== "encounter") return s;
  const e = cloneState(s);
  e.run.hp = e.run.maxHp = 999;
  if (e.screen.screen === "encounter") for (const foe of e.screen.enc.enemies) foe.hp = Math.min(foe.hp, 1);
  return e;
}

type Bag = Record<string, unknown>;
const bagsOf = (s: GameState): Bag[] => {
  const { run, screen } = s, enc = screen.screen === "encounter" ? screen.enc : null;
  return [COURSE, NOISE].flatMap((id) => [run.mech?.[id], enc?.mech?.[id]]).map((x) => (x ?? {}) as Bag);
};
/** What every fight and every run has from its first moment: the rest came later, or may have come with a later build. */
const NEEDED = ((): readonly ReadonlySet<string>[] => {
  const opens = Object.values(game.content.cases).map((c) => encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70, act: c.act }, 1));
  const first = opens.map((s) => bagsOf({ ...s, run: newRunOf(1).run }).map((b) => Object.keys(b)));
  return first[0]!.map((keys, i) => new Set(keys.filter((k) => first.every((f) => f[i]!.includes(k)))));
})();
/** A run as an older build could have saved it: without what need not be there, and with no foe's own state. */
function older(s: GameState): GameState {
  const old = JSON.parse(JSON.stringify(s)) as GameState;
  bagsOf(old).forEach((bag, i) => {
    for (const k of Object.keys(bag)) if (!NEEDED[i]!.has(k) || k === "foes") delete bag[k];
  });
  return old;
}

describe("whole runs of the game", () => {
  it("every card, keepsake, foe, fight and event is met on some run, and a run saved on the way by an older build goes on", () => {
    const { cards, relics, enemies, cases } = game.content;
    const left = new Set([...[cards, relics, enemies, cases].flatMap((x) => Object.keys(x)), ...EVENTS.map((e) => e.id)]);
    for (const id of game.content.notOffered!) left.delete(id);
    for (let n = 1; left.size > 0 && n <= 60; n++)
      walk(newRunOf(n), rand(n), (s, i) => {
        for (const id of JSON.stringify([s.screen, s.run.deck, s.run.relics, s.run.mech]).match(/[a-z][a-z0-9_-]+/g) ?? []) left.delete(id);
        if (n <= DEEP && i % 5 === n % 5) {
          let old = older(s);
          const r = rand(i);
          for (let k = 0; k < 4 && old.screen.screen !== "over"; k++) old = tier0Step(game, old, greedyPolicy(r, legalActions(game, old), old, game), true).state;
        }
      }, n <= DEEP);
    expect([...left]).toEqual([]);
  });

  it("the same start and the same presses give the same run", () => {
    for (const n of [101, 102]) {
      const first = walk(newRunOf(n), rand(n)), again: string[] = [];
      let s = newRunOf(n);
      for (const { key } of first) {
        s = eased(s);
        s = tier0Step(game, s, legalAction(game, s, key)!, false).state;
        again.push(JSON.stringify(s));
      }
      expect(again.findIndex((x, i) => x !== first[i]!.state)).toBe(-1);
    }
  });

  it.each(dealsOf(game).map((d, i) => [d.name, d.tuning, i] as const))("a run under %s goes to its end", (_, tuning, i) => {
    walk(newRunOf(201 + i, tuning), rand(i));
  });

  it("a careless player's runs and a searching player's come to an end", () => {
    for (const difficulty of ["regular", "hard"] as const)
      for (const s of [1, 2, 3]) expect([s, difficulty, playRun(game, s, difficulty, rand(s), { cap: CAP, deep: true, policy: greedyPolicy }).result]).not.toEqual([s, difficulty, "capped"]);
    expect(playMeasuredRun(game, 1, makeBot(game, { bot: "t2" }), emptyStats(), { difficulty: "hard", cap: CAP, tier0: "deep" }).result).not.toBe("capped");
  });
});
