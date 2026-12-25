// The dark draws in on a fight that stands still (rule noise.draws-in; 2026-12-22). Regression (the players' reading of
// Delve!: "a fight can stand still for ever"): Caught Out on Hard, seed 2000150. Behind walls that lights feed, two wolves
// of the fight's own stood untouched while each wolf the noise woke was felled as it came, and turn 101 was like turn 8:
// the Rise of foes standing alone (LN291) waits for the last of the fight's own to fall. And A Mender at the Wall on Hard,
// seed 1004308: the Wedge Bag's Cracks took 4 a turn off a Miner of 300 and a Mender of 500, and Wren stood unhurt behind
// her walls for 60 turns, laying a Brace. And An Old Tunnel on Hard, seeds 1004903 to 1004938: a Root Gnawer brings down
// a wall a turn and bit only on an empty course, so its Rise meant nothing while she laid one, and 60 turns went by.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { NoiseFight, NoiseView } from "../../mechanics/noise/index.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";

/** The deck of that run, its Clear the Rubble a fourth Brace. */
const DECK: readonly (readonly [KindKey, number])[] = [
  ["pick", 1], ["pick", 1], ["pick", 1], ["mattock", 2], ["chisel", 1], ["brace", 1], ["brace", 1], ["brace", 1],
  ["brace", 1], ["wall", 1], ["lamp", 1], ["lightroom", 1], ["glowworm", 1], ["moonstone", 1], ["anvil", 1], ["hurdle", 1], ["rampart", 1],
];

type Stood = { readonly kind: KindKey; readonly at: number; readonly health: number };

/**
 * What stood on the course on that run's turn 5: where (-1, beside it) and its health. Block 2 is free. Its Swinging Gate is
 * a Rampart here: a hurdle strikes for its health when a card beside it hits, since 2026-12-22, and nothing stands still then.
 */
const STOOD: readonly Stood[] = [
  { kind: "glowworm", at: -1, health: 0 }, { kind: "lightroom", at: -1, health: 0 }, { kind: "lamp", at: -1, health: 0 },
  { kind: "moonstone", at: 0, health: 0 }, { kind: "wall", at: 1, health: 175 }, { kind: "rampart", at: 3, health: 179 },
];
const FREE = 2;

const fightOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  return s.screen.enc;
};
const uidsOf = (s: GameState, kind: KindKey): number[] => Object.entries(s.run.deck).filter(([, d]) => d.card === kindId(kind)).map(([uid]) => Number(uid));
const wokenOf = (s: GameState): Set<number> => new Set(((fightOf(s).mech![NOISE] as unknown as NoiseFight).came ?? []).map((c) => c.uid));

/** A case on Hard with these things standing, its first `foes` foes at full health with `status` on each. */
function board(id: string, foes: number, status: readonly [string, number], stood: readonly Stood[]): GameState {
  const s = cloneState(encounterState(game, { caseId: caseId(id), difficulty: "hard", soured: false, deck: DECK.map(([k, tier]) => ({ card: kindId(k), upgraded: false, tier })), relics: [], flags: [], hp: 70 }, 1));
  const enc = fightOf(s);
  enc.enemies = enc.enemies.slice(0, foes);
  (enc.mech![NOISE] as unknown as NoiseFight).least = Object.fromEntries(enc.enemies.map((e) => [e.uid, e.hp]));
  for (const e of enc.enemies) (e.statuses as Record<string, number>)[status[0]] = status[1];
  for (const { kind, at, health } of stood) {
    const uid = uidsOf(s, kind)[0]! as never;
    enc.piles.hand = enc.piles.hand.filter((h) => h.uid !== uid);
    enc.piles.unseen = enc.piles.unseen.filter((u) => u !== uid);
    enc.piles.exhausted = [...enc.piles.exhausted, uid];
    (enc.mech![COURSE] as unknown as CourseState).built.push({ uid, card: kindId(kind), tier: 1, at, width: at < 0 ? 0 : 1, health, flat: false, n: 0 });
  }
  return s;
}

/** Caught Out as it stood: the two wolves of its own whole and Blinded, the pebble down, the walls and lights up. */
const stoodStill = (): GameState => board("delve_a1_tinker", 2, ["shaken", 6], STOOD);

/** The next turn's state after a Work laying `row`. */
function work(s: GameState, row: string, on = game): GameState {
  const r = step(on, s, legalAction(on, s, `endTurn:${row}`)!.action, { events: false });
  if (!r.ok) throw new Error(`the row ${row} was refused`);
  return r.state;
}

/** The row of a player who waits: a Pick at the one the noise woke while he stands in front, else nothing. */
function waits(s: GameState): string {
  const pick = fightOf(s).piles.hand.find((h) => uidsOf(s, "pick").includes(h.uid));
  return pick !== undefined && wokenOf(s).has(fightOf(s).enemies[0]!.uid) ? `${pick.uid}@${FREE}` : "";
}

/** The fight's own foes that stand. */
const ownOf = (s: GameState) => fightOf(s).enemies.filter((e) => !wokenOf(s).has(e.uid));

const noiseOf = (s: GameState): NoiseView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the fight is over");
  return o.screen.mech![NOISE] as unknown as NoiseView;
};

describe("the dark draws in on a fight that stands still (rule noise.draws-in)", () => {

  it("shows three turns before it bites, on the foes that must fall, and adds nothing in the first six Works", () => {
    let s = stoodStill();
    const shown: (string | null)[] = [];
    for (let t = 1; t <= 9; t++) {
      const d = noiseOf(s).draws;
      if (d !== null) expect(d.foes).toEqual(ownOf(s).map((e) => ({ uid: e.uid, more: 4 })));
      shown.push(d === null ? null : `Rise ${d.rise} in ${d.turns}`);
      s = work(s, waits(s));
    }
    expect(shown).toEqual([null, null, null, "Rise 1 in 3", "Rise 1 in 2", "Rise 1 in 1", "Rise 2 in 1", "Rise 4 in 1", "Rise 8 in 1"]);
  });
});
