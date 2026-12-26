// Whole runs (KEPT.md, bugs 6 and 7, promises 23 and 24), each step of them held to Tier 0's deep checks (sim's `tier0Step`): what
// a step tells adds up to the state after it, the health the page foretells is what he loses, no card is lost, and there
// is always something to press.

import { describe, expect, it } from "vitest";
import type { CaseId, Difficulty, Game, GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { cloneState, dealsOf, faceOf, gameForRun, legalAction, legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import type { Rand } from "../../../packages/sim/src/index.ts";
import { emptyStats, encounterState, greedyPolicy, makeBot, playMeasuredRun, playRun, rand, randomPolicy, tier0Step } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { UNDEALT } from "../content/undealt.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { keyOf } from "../mechanics/cage/foes/index.ts";
import { CAGE, DARE } from "../mechanics/types.ts";
import { cageIn } from "./helpers/cage-fixture.ts";

/** Presses no run and no fight comes near. */
const CAP = 4000;
/** The runs whose every step is checked and that are saved on the way: the rest are played to meet what is left. */
const DEEP = 4;
const newRunOf = (n: number, tuning?: string): GameState => newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "hard" : "regular", ...(tuning === undefined ? {} : { tuning }) });

type Taken = { readonly key: string; readonly state: string };
/** A run to its end by one who presses at random. In a fight he is healed for its first turns, a card's Fright breaks whoever it lands on and his bars hold them, so he sees the whole site. `deep`: every step is checked. `look` is given each state he comes to. */
function walk(s0: GameState, r: Rand, look: (s: GameState, n: number) => void = () => {}, deep = true): Taken[] {
  const pack = gameForRun(game, s0.run), taken: Taken[] = [];
  let s = s0;
  for (let i = 0; s.screen.screen !== "over"; i++) {
    if (i === CAP) throw new Error("the run stands still");
    s = eased(s);
    look(s, i);
    const legal = legalActions(pack, s), plays = legal.filter((l) => l.action.t === "play"), pick = randomPolicy(r, plays.length > 0 && r.below(5) > 0 ? plays : legal);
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
  if (e.screen.screen !== "encounter") return s;
  e.run.maxHp = 999;
  e.run.hp = e.screen.enc.turn > 30 ? 1 : 999;
  for (const x of e.screen.enc.enemies) x.hp = Math.min(x.hp, 1);
  cageIn(e, game).bars = Math.max(cageIn(e, game).bars, 99);
  return e;
}

type Bag = Record<string, unknown>;
const bagsOf = (s: GameState): Bag[] => {
  const { run, screen } = s, enc = screen.screen === "encounter" ? screen.enc : null;
  return [CAGE, DARE].flatMap((id) => [run.mech?.[id], enc?.mech?.[id]]).map((x) => (x ?? {}) as Bag);
};
const OPENS = Object.values(game.content.cases).map((c) => encounterState(game, { caseId: c.id, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70, act: c.act }, 1));
/** What every fight and every run has from its first moment: the rest came later, or may have come with a later build. */
const NEEDED = ((): readonly ReadonlySet<string>[] => {
  const first = OPENS.map((s) => bagsOf({ ...s, run: newRunOf(1).run }).map((b) => Object.keys(b)));
  return first[0]!.map((keys, i) => new Set(keys.filter((k) => first.every((f) => f[i]!.includes(k)))));
})();
/** And what each with a rule of their own holds as a fight opens. */
const HOLDS = new Map(OPENS.flatMap((s) => Object.values(cageIn(s, game).foes ?? {}).map((x) => [x.ask, Object.keys(x)] as const)));
/** A run as an older build could have saved it: without what need not be there. */
function older(s: GameState): GameState {
  const old = JSON.parse(JSON.stringify(s)) as GameState;
  bagsOf(old).forEach((bag, i) => {
    for (const k of Object.keys(bag)) if (!NEEDED[i]!.has(k) && k !== "foes") delete bag[k];
    for (const x of Object.values((bag["foes"] ?? {}) as Record<string, Bag>)) for (const k of Object.keys(x)) if (HOLDS.get(x["ask"] as string)?.includes(k) === false) delete x[k];
  });
  return old;
}

describe("whole runs of the game", () => {
  it("every card, trophy and person a run can meet is met on some run, and a run saved on the way by an older build goes on", () => {
    const { cards, relics, enemies } = game.content;
    const left = new Set([cards, relics, enemies].flatMap((x) => Object.keys(x)));
    // The Thing with a Thousand Eyes and The Hall Monitor stand only in the two measured fights, which no map deals.
    for (const id of [...game.content.notOffered!, ...UNDEALT, "beast_eyes", "beast_monitor"]) left.delete(id);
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
      for (const s of [1, 2]) expect([s, difficulty, playRun(game, s, difficulty, rand(s), { cap: 40_000, deep: true, policy: greedyPolicy }).result]).not.toEqual([s, difficulty, "capped"]);
    const bot = makeBot(game, { bot: "t2", t2: { beam: 4, maxNodes: 24, chanceSamples: 0, habitSamples: 1, maxSteps: 300 } });
    expect(playMeasuredRun(game, 1, bot, emptyStats(), { difficulty: "hard", cap: 40_000, tier0: "deep" }).result).not.toBe("capped");
  });
});

type Player = { readonly hp: number; readonly deck: readonly KindKey[]; /** Which of his cards he plays first, by its Loud. */ readonly first: (loud: number) => number; readonly holds: boolean };
const loudOf = (s: GameState, l: LegalAction): number => {
  const last = l.action.t === "play" ? faceOf(game, s.run, l.action.card)?.effect.at(-1) : undefined;
  return last?.op === "mech" && last.id === CAGE && last.ev === "loud" ? (last.n as number) : 0;
};
/** Whether the fight comes to its end for him: he plays what he will, each aimed card at whoever stands in front, and holds the door where he may and does. */
function ends(id: CaseId, difficulty: Difficulty, { hp, deck, first, holds }: Player): boolean {
  let s = encounterState(game, { caseId: id, difficulty, soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp, act: game.content.cases[id]!.act }, 1);
  for (let i = 0; i < CAP; i++) {
    if (s.screen.screen !== "encounter") return true;
    const legal = legalActions(game, s), plays = legal.filter((l) => l.action.t === "play");
    const best = Math.max(...plays.map((l) => first(loudOf(s, l)))), door = holds ? legal.find((l) => l.key === "endTurn:hold") : undefined;
    s = stepped(game, s, plays.find((l) => first(loudOf(s, l)) === best) ?? door ?? legal.find((l) => l.key === "endTurn:press") ?? legal[0]!);
  }
  return false;
}
const PLAYERS: readonly (readonly [string, Player])[] = [
  ["plays every loud card he has", { hp: 70, deck: STARTER, first: (loud) => loud, holds: false }],
  ["never answers what anybody asks", { hp: 1000, deck: STARTER, first: () => 0, holds: true }],
  ["has only the three kept cards", { hp: 70, deck: STARTER.filter((k) => ["put_up_bars", "duck", "hello"].includes(k)), first: (loud) => loud, holds: false }],
];

describe("every fight of the game ends", () => {
  it.each(PLAYERS)("for one who %s", (_name, player) => {
    const stuck: string[] = [];
    // Alone with SCP-1370, which forgets its Fright as each turn ends, the three kept cards neither win nor lose (told 2026-12-25).
    const rooms = Object.values(game.content.cases).filter((c) => player.deck.length === STARTER.length || !c.enemies.some((e) => keyOf(e.enemy) === "robot"));
    for (const c of rooms) for (const difficulty of ["regular", "hard"] as const) if (!ends(c.id, difficulty, player)) stuck.push(`${c.id}, ${difficulty}`);
    expect(stuck).toEqual([]);
  });
});
