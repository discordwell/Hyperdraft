// The probe pack's slow tests (`pnpm game:soak`; T4 unit pack, round 4). Promise 39 on the pack's own foes (LN154): each
// state a party drives her into, made every turn (the foe's move that makes it, alone in its pattern), and the searching
// player ends the fight from it, won or lost, inside the turn cap. And no fight of the pack is left at the cap: by the
// greedy player on 40 dev seeds, by the searching player on 10; with the break a foe that undoes her every turn makes.
// The planted states of synthesis 4.3 on the fixture are unit line-foes' (test/foes.test.ts); these are the pack's foes.
//
// The fights are played step by step with the engine's own `step`, not the sim's Tier 0 walk.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Game, GameState, LegalAction, Op } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { encounterState, greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FoeKey } from "../content/keys.ts";
import { FIGHT_KEYS, STARTER, card, fight, foe } from "../content/keys.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { LineFoeEv } from "../mechanics/types.ts";
import { LINE } from "../mechanics/types.ts";
import { withTuning } from "./helpers/fixture.ts";

const SEEDS = seedsOf("dev", 40);
/** The turn a fight is called stuck at: the sim's fight frames stop a fight there (packages/sim/src/frames.ts `FIGHT_TURN_CAP`). */
const TURN_CAP = 60;

/** A deck that has crossed an act: the starter and a trick or two of each kind. */
const CROSSED: readonly CardKey[] = [...STARTER, "fifty_fifty", "boardslide", "kickflip", "heelflip", "tail_grab", "melon", "frontside_180", "kick_turn", "lockdown"];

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

// ---- promise 39 -----------------------------------------------------------------------------------------------------------

/** Whether a move holds a word to the line, or a mend. */
const says = (ev: LineFoeEv | "mend") => (op: Op): boolean => (ev === "mend" ? op.op === "mend" : op.op === "mech" && op.id === LINE && op.ev === ev);

/** The pack with a foe's move that holds `ev` made every turn: each of its moves is that one, by its own name, since a fight may name the one it opens on. */
function everyTurn(g: Game, key: FoeKey, ev: LineFoeEv | "mend"): Game {
  const def = g.content.enemies[foe(key)]!;
  const m = def.pattern.actions.find((a) => a.effect.some(says(ev)));
  if (m === undefined) throw new Error(`${key} has no move that says ${ev}`);
  const only: EnemyDef = { ...def, pattern: { ...def.pattern, actions: def.pattern.actions.map((a) => ({ ...m, id: a.id })) as unknown as typeof def.pattern.actions } };
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [only.id]: only } } };
}

/** Each state a party drives her into (synthesis 2.12, 4.3), on a fight whose foe makes it, every turn. */
const STATES: readonly { readonly name: string; readonly fight: string; readonly foe: FoeKey; readonly ev: LineFoeEv | "mend" }[] = [
  { name: "grabbed every turn by a Greedygut", fight: "a2-first-scouts", foe: "brute", ev: "grab" },
  { name: "a Greedygut's mending bite every turn", fight: "a2-larder", foe: "brute", ev: "mend" },
  { name: "roped every turn by Attendants", fight: "a1-marble", foe: "attendant", ev: "rope" },
  { name: "polish on a riding line every turn by Attendants", fight: "a1-label", foe: "attendant", ev: "polish" },
  { name: "whistled every turn by a Provost", fight: "a1-poster", foe: "provost", ev: "whistle" },
  { name: "the Huntsman's net every turn", fight: "a2-hunt", foe: "huntsman", ev: "net" },
  { name: "the lord's sand every turn", fight: "a3-boss", foe: "lord", ev: "sand" },
  { name: "a trick seized every turn by Wrights", fight: "a1-hung", foe: "wright", ev: "seize" },
  { name: "the spot eaten every turn by the Teeming", fight: "a2-first-swarm", foe: "crawler", ev: "eat" },
];

describe("promise 39 on the probe pack's own foes (LN154)", () => {
  for (const p of STATES)
    it(`promise 39: ${p.name}: the searching player ends the fight, won or lost, inside the turn cap on three dev seeds`, () => {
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

/** The pack with the Sergeant undoing her every turn and answering nothing: all his health back and Block no landing passes, and no hit on her. They never have enough of it either: from the turn they do, the closing-in hit ends every fight. */
function undoer(pack: Game): Game {
  const g = withTuning({ closing: { ...lineTuning(pack).closing, enough: TURN_CAP * 2 } }, pack);
  const def = g.content.enemies[foe("sergeant")]!;
  const hold: Op[] = [
    { op: "mend", amount: 999, target: { sel: "self" } },
    { op: "gainBlock", amount: 999, target: { sel: "self" } },
  ];
  const actions = def.pattern.actions.map((a) => ({ id: a.id, name: "Hold the Line", effect: hold })) as unknown as typeof def.pattern.actions;
  return { ...g, content: { ...g.content, enemies: { ...g.content.enemies, [def.id]: { ...def, pattern: { ...def.pattern, actions } } } } };
}

describe("every fight of the probe ends", () => {
  it("no fight of the pack is left at the turn cap: by the greedy player on 40 dev seeds, by the searching player on 10", () => {
    expect(capped(game, FIGHT_KEYS, SEEDS, (_g, sd) => greedy(sd))).toEqual([]);
    expect(capped(game, FIGHT_KEYS, SEEDS.slice(0, 10), (g) => searcher(g), CROSSED)).toEqual([]);
  });

  it("break: a foe that undoes her every turn with no answer leaves its fight at the cap, caught by this reading (and fights.every-fight-ends)", () => {
    // A deck of plain cards (the starter before LN661): it lands every turn, so the closing-in hit never grows to end it.
    const plain: readonly CardKey[] = ["ollie", "ollie", "ollie", "ollie", "ollie", "brace", "brace", "brace", "brace", "boneless"];
    expect(capped(undoer(game), ["a1-sacks"], SEEDS.slice(0, 1), (_g, sd) => greedy(sd), plain)).toEqual([`a1-sacks on ${SEEDS[0]!}`]);
  });
});
