// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack, round 1). Promise 22 on the pack's own foes: each state a
// party drives her into, made every turn (the foe's move that makes it, alone in its pattern), and the searching player
// ends the fight from it, won or lost, inside the turn cap. And no fight of the 44 is left at the cap: by the greedy
// player on 40 dev seeds, by the searching player on 10; with the break a foe that undoes her every turn makes.
//
// The fights are played step by step with the engine's own `step`, not the sim's Tier 0 walk: Tier 0's Incoming check
// holds a landing to the screen's Incoming, which plays a ride (game.test.ts reads it, and ask T4-incoming-payload).

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameState, LegalAction, Op } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { FIGHT_KEYS, STARTER, card, fight, foe } from "../content/keys.ts";
import { LINE } from "../mechanics/types.ts";

const SEEDS = seedsOf("dev", 40);
/**
 * The turn a fight is called stuck at: the sim's fight frames stop a fight there (packages/sim/src/frames.ts
 * `FIGHT_TURN_CAP`).
 */
const TURN_CAP = 60;

/** A deck that has crossed an act: the starter and a route's worth of cards (the grind route's, the commonest kinds). */
const CROSSED: readonly CardKey[] = [...STARTER, "fifty_fifty", "boardslide", "pop_out", "kickflip", "tail_grab", "frontside_180", "kick_turn", "lockdown"];

function start(f: string, runSeed: number, g: Game = game, keys: readonly CardKey[] = STARTER): GameState {
  const deck = keys.map((k) => ({ card: card(k), upgraded: false, tier: 0 }));
  return encounterState(g, { caseId: fight(f), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: g.content.economy.maxHp }, runSeed);
}

type Pick = (legal: readonly LegalAction[], s: GameState, g: Game) => LegalAction;

/** The searching player (t2) as a pick; a card's own choice by the first way offered. */
function searcher(g: Game): Pick {
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  return (legal, s) => {
    if (s.screen.screen !== "encounter" || s.screen.enc.pending !== null) return legal[0]!;
    const l = legalAction(g, s, bot.decide(observe(g, s), publicModel(g, s)).key);
    if (l === null) throw new Error("t2 chose an action that is not legal");
    return l;
  };
}

/** The greedy player as a pick. */
const greedy = (seedN: number): Pick => {
  const r = rand(seedN);
  return (legal, s, g) => greedyPolicy(r, legal, s, g);
};

/** A fight played to its end by a player: "victory", "loss", or "capped" past the turn cap. */
function playOut(g: Game, s0: GameState, pick: Pick): string {
  let s = s0;
  for (let i = 0; s.screen.screen === "encounter"; i++) {
    if (s.screen.enc.turn > TURN_CAP || i > 20_000) return "capped";
    const r = step(g, s, pick(legalActions(g, s), s, g).action);
    if (!r.ok) throw new Error(`a legal action was refused: ${r.rejected.reason}`);
    s = r.state;
  }
  return s.run.lastEncounter?.result ?? s.screen.screen;
}

// ---- promise 22 -----------------------------------------------------------------------------------------------------------

/** Whether a move holds a word to the line, or a mend. */
const says = (ev: string) => (op: Op): boolean => (ev === "mend" ? op.op === "mend" : op.op === "mech" && op.id === LINE && op.ev === ev);

/** The pack with a foe's move that holds `ev` made every turn: that move alone, its whole pattern. */
export function everyTurn(g: Game, key: FoeKey, ev: string): Game {
  const def = g.content.enemies[foe(key)]!;
  const m = def.pattern.actions.find((a) => a.effect.some(says(ev)));
  if (m === undefined) throw new Error(`${key} has no move that says ${ev}`);
  const only: EnemyDef = { ...def, pattern: { ...def.pattern, opener: [], then: { kind: "cycle", order: [m.id] }, swaps: [] } };
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [only.id]: only } } };
}

/** Each state a party drives her into (4.1; 4's list), on a fight whose foe makes it, every turn. */
const STATES: readonly { readonly name: string; readonly fight: string; readonly foe: FoeKey; readonly ev: string }[] = [
  { name: "Grabbed every turn by a Greedygut", fight: "a2-first-scouts", foe: "brute", ev: "grab" },
  { name: "a Greedygut's mending bite every turn", fight: "a2-larder", foe: "brute", ev: "mend" },
  { name: "Roped every turn by Attendants", fight: "a1-marble", foe: "attendant", ev: "rope" },
  { name: "polish on a riding line every turn by Attendants", fight: "a1-label", foe: "attendant", ev: "polish" },
  { name: "Whistled every turn by a Provost's man", fight: "a1-poster", foe: "provost", ev: "whistle" },
  { name: "the Huntsman's net every turn", fight: "a2-hunt", foe: "huntsman", ev: "mark" },
  { name: "the lord's heave every turn", fight: "a3-boss", foe: "lord", ev: "heave" },
  { name: "the lord's sand every turn", fight: "a3-boss", foe: "lord", ev: "sand" },
];

describe("promise 22 on the probe pack's own foes", () => {
  for (const p of STATES)
    it(`promise 22: ${p.name}: the searching player ends the fight, won or lost, inside the turn cap on three dev seeds`, () => {
      const g = everyTurn(game, p.foe, p.ev);
      const ends = SEEDS.slice(0, 3).map((sd) => playOut(g, start(p.fight, sd, g, CROSSED), searcher(g)));
      expect(ends.filter((o) => o !== "victory" && o !== "loss")).toEqual([]);
    });
});

// ---- every fight ends -------------------------------------------------------------------------------------------------------

/** The fights left at the cap, each fight on each seed, by a player. */
function capped(g: Game, fights: readonly string[], seeds: readonly number[], player: (g: Game, seedN: number) => Pick, keys: readonly CardKey[] = STARTER): string[] {
  const out: string[] = [];
  for (const f of fights) for (const sd of seeds) if (playOut(g, start(f, sd, g, keys), player(g, sd)) === "capped") out.push(`${f} on ${sd}`);
  return out;
}

/** The pack with the Sergeant undoing her every turn and answering nothing: all his health back and Block no landing passes, and no hit on her. */
function undoer(g: Game): Game {
  const def = g.content.enemies[foe("sergeant")]!;
  const hold: Op[] = [
    { op: "mend", amount: 999, target: { sel: "self" } },
    { op: "gainBlock", amount: 999, target: { sel: "self" } },
  ];
  const actions = def.pattern.actions.map((a) => ({ id: a.id, name: "Hold the Line", effect: hold })) as unknown as typeof def.pattern.actions;
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [def.id]: { ...def, pattern: { ...def.pattern, actions } } } } };
}

describe("every fight of the probe ends", () => {
  it("no fight of the 44 is left at the turn cap: by the greedy player on 40 dev seeds, by the searching player on 10", () => {
    expect(capped(game, FIGHT_KEYS, SEEDS, (_g, sd) => greedy(sd))).toEqual([]);
    expect(capped(game, FIGHT_KEYS, SEEDS.slice(0, 10), (g) => searcher(g), CROSSED)).toEqual([]);
  });

  it("break: a foe that undoes her every turn with no answer leaves its fight at the cap, caught by this reading (and fights.every-fight-ends)", () => {
    expect(capped(undoer(game), ["a1-sacks"], SEEDS.slice(0, 1), (_g, sd) => greedy(sd))).toEqual([`a1-sacks on ${SEEDS[0]!}`]);
  });
});
