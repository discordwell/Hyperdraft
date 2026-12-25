// Whoever comes in during a fight, on Hard: what he takes past her walls the first time he acts (2026-12-23, as asked: "new
// foes should not attack right away", and whoever comes in "stands one whole turn with his move seen before a blow past her
// walls of 25 and more can come"). Regression: in A Lamp on the Stair the Ravine Climber came in behind the Stair Watch,
// where few cards reach him, and grabbed for 29 past every wall at the end of the turn he was first seen in; with the two
// who stood there that turn was 72 with nothing laid. He climbs out first now, and his arm reaches her a turn later.

import { describe, expect, it } from "vitest";
import type { CaseDef, EventBlock, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, loseHp, onDifficulty, opsIn, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { NOISE } from "../mechanics/types.ts";
import type { NoiseFight } from "../mechanics/noise/index.ts";
import { deckOf, edit, raise } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";

/** A blow past her walls that is seen a whole turn before it can come. */
const GREAT = 25;
const TURNS = 9;
const FULL = 9999;

type First = { readonly foe: string; readonly turn: number; readonly past: number };

const standing = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc.enemies : []);
const lostIn = (b: EventBlock): number => b.children.reduce((n, x) => n + ("block" in x ? lostIn(x) : x.e === "hp" && x.unit.unit === "player" && x.delta < 0 ? -x.delta : 0), 0);
const actsIn = (bs: EventBlock["children"]): EventBlock[] => bs.flatMap((x) => (!("block" in x) ? [] : x.block === "enemyAct" ? [x] : actsIn(x.children)));

/** Her turn anew: whole, with one wall on block 1 that nothing breaks, so what she loses came past it. */
const walled = (s: GameState, change: Parameters<typeof edit>[1] = () => {}): GameState =>
  edit(s, (es, c) => {
    Object.assign(es.run, { hp: FULL, maxHp: FULL });
    c.built.splice(0);
    delete c.stones;
    raise(es, c, deckOf(s, "wall")[0]!, 0, { health: FULL });
    change(es, c);
  }, game);

/** The first time each foe acts who came in after the fight began, with nothing laid and what the room began with felled on turn `fell`. */
function firsts(kase: CaseDef, fell: number, woken: boolean): First[] {
  let s = opening(kase.id, { deck: Array.from({ length: 12 }, () => "wall@1"), relics: [], flags: [] }, 1);
  const seen = new Set(standing(s).map((e) => e.uid)), out: First[] = [];
  const began = new Set(seen);
  for (let turn = 1; turn <= TURNS && s.screen.screen === "encounter"; turn++) {
    s = walled(s, (es) => {
      if (turn === fell) for (const uid of began) if (es.enc.enemies.some((e) => e.uid === uid)) loseHp(es, { unit: "enemy", uid }, FULL);
      const n = es.enc.mech![NOISE] as unknown as NoiseFight;
      if (woken && turn === 1) n.told = [{ kind: n.sends, level: 1, due: 2 }];
    });
    const act = legalAction(game, s, "endTurn:");
    if (act === null) break;
    const acting = standing(s).filter((e) => !e.justIn), r = step(game, s, act.action);
    if (!r.ok) throw new Error(r.rejected.reason);
    actsIn(r.events).forEach((b, i) => {
      const e = acting[i];
      if (e === undefined || seen.has(e.uid)) return;
      seen.add(e.uid);
      out.push({ foe: game.content.enemies[e.enemy]!.name, turn, past: lostIn(b) });
    });
    s = r.state;
  }
  return out;
}

/** The blows of 25 and more past her walls that stand as they are: found as this was first read, and left for a word on each. */
const LEFT: readonly string[] = ["The Ravine: Ravine Climber", "A Dry Fountain: Lamp-eater"];

describe("whoever comes in during a fight on Hard", () => {
  // The room left alone, its first foes felled in her first Work or her third, and with who sleeps by its seam awake.
  const read = (kase: CaseDef): First[] => [firsts(kase, 0, false), firsts(kase, 1, false), firsts(kase, 3, false), firsts(kase, 0, true)].flat();
  const all = Object.values(game.content.cases).map((kase) => ({ kase, came: read(kase) }));

  it("takes less than 25 past her walls the first time he acts, in every fight but two", () => {
    expect([...new Set(all.flatMap(({ kase, came }) => came.filter((f) => f.past >= GREAT).map((f) => `${kase.name}: ${f.foe}`)))]).toEqual(LEFT);
  });

  it("is read in every fight that has somebody come in", () => {
    for (const { kase, came } of all) if (kase.waves.length + (kase.hardWaves?.length ?? 0) > 0) expect(came.length, kase.name).toBeGreaterThan(0);
  });

  it("the Ravine Climber of A Lamp on the Stair climbs out on turn two and grabs on turn three", () => {
    const kase = Object.values(game.content.cases).find((c) => c.name === "A Lamp on the Stair")!;
    expect(firsts(kase, 0, false).map((f) => [f.foe, f.turn, f.past < GREAT])).toContainEqual(["Ravine Climber", 2, true]);
    const moves = [1, 2, 3].map((turn) => {
      let s = opening(kase.id, { deck: [], relics: [], flags: [] }, 1);
      for (let t = 1; t < turn; t++) s = bareTurn(edit(s, (es) => void Object.assign(es.run, { hp: FULL, maxHp: FULL }), game));
      return standing(s).filter((e) => game.content.enemies[e.enemy]!.name === "Ravine Climber").map((e) => e.intent?.action);
    });
    expect(moves).toEqual([[], ["climber_3"], ["climber_1"]]);
  });
});

/**
 * On Hard "one who joins later never strikes in the turn he comes" (2026-12-24, as asked): he comes a turn sooner and does nothing
 * that turn, and his blows keep their turns (content/second.ts `sooner`). These strike as they come and were left: each comes on turn
 * two, and a turn sooner is turn one. The second Hound of Miner, Hound and Mender would have to come with the first and
 * the Mender, and one wave comes in on a turn (core rule 177).
 */
const AT_ONCE: readonly string[] = [
  "Wolves at the Door: Starving Wolf 2", "Under the Floor: Digger 2",
  "A Lamp on the Stair: Ravine Climber 2", "The Flooded Stair: Crawler 2", "The Shell-Beast: Coiled Shell-Beast 2", "The Still Lake: Lake Eel 2", "Glow Moss: Crawler 2",
  "The Horn-blower: Stair Watch 2", "The Ravine: Ravine Climber 2", "Lake-iron: Lake Eel 2", "The Scaffold: Stair Watch 2", "The Foreman: Crawler 2",
  "The Miners: King's Miner 2", "Lamp-eaters: Lamp-eater 2", "Miner, Hound and Mender: Stone Hound 2", "Miner, Hound and Mender: Stone Hound 3", "The Menders' Yard: King's Miner 2",
  "The Horn Hall: King's Miner 2", "A Dry Fountain: King's Miner 2", "Stone Hounds: Stone Hound 2", "The King's Gate: King's Miner 2", "The Lamp-thief: Stone Hound 2", "The Shield-bearer: Stone Hound 2",
];

describe("whoever joins on a set turn on Hard", () => {
  const rooms = Object.values(game.content.cases).filter((c) => onDifficulty(c, "hard").waves.some((w) => typeof w.turn === "number"));

  /** Each who strikes in the first turn he stands in the room, with that turn: nothing is laid, so no room is cleared. */
  function atOnce(kase: CaseDef): string[] {
    let s = opening(kase.id, { deck: [], relics: [], flags: [] }, 1);
    const met = new Set<string>(), out: string[] = [];
    for (let turn = 1; turn <= TURNS && s.screen.screen === "encounter"; turn++) {
      for (const e of standing(s).filter((x) => /^w\d+s/.test(x.origin) && !met.has(x.origin))) {
        met.add(e.origin);
        const { name, pattern } = game.content.enemies[e.enemy]!;
        if (!e.justIn && opsIn(pattern.actions.find((a) => a.id === e.intent?.action)!.effect).some((op) => op.op === "attack")) out.push(`${kase.name}: ${name} ${turn}`);
      }
      s = bareTurn(edit(s, (es) => void Object.assign(es.run, { hp: FULL, maxHp: FULL }), game));
    }
    expect(met.size, kase.name).toBe(onDifficulty(kase, "hard").waves.flatMap((w) => (typeof w.turn === "number" ? w.enemies : [])).length);
    return out;
  }

  it("does not strike in the turn he comes, in any room of the three acts but those left", () => {
    expect(rooms.flatMap(atOnce)).toEqual(AT_ONCE);
  });

  // The one way of it: seen for a whole turn with his next move over his head, and the blow on the turn it had.
  it.each([["An Old Tunnel", "Root Gnawer"], ["Shell and Eel", "Lake Eel"]])("%s: on Hard the %s is there all of turn two and does nothing, and makes on turn three the move he shows; on Regular he comes on turn three", (name, who) => {
    const kase = Object.values(game.content.cases).find((c) => c.name === name)!;
    const by = (difficulty: "hard" | "regular") => {
      let s = encounterState(game, { caseId: kase.id, difficulty, soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
      return [1, 2, 3].map(() => {
        const he = standing(s).find((e) => game.content.enemies[e.enemy]!.name === who), now = he === undefined ? null : { justIn: he.justIn, move: he.intent!.action };
        s = bareTurn(edit(s, (es) => void Object.assign(es.run, { hp: FULL, maxHp: FULL }), game));
        return now;
      });
    };
    const [none, seen, strikes] = by("hard"), regular = by("regular");
    expect([none, seen!.justIn, strikes]).toEqual([null, true, { justIn: false, move: seen!.move }]);
    expect(regular).toEqual([null, null, { justIn: false, move: seen!.move }]);
  });
});
