// The dark draws in on a fight that stands still (rule noise.draws-in; 2026-12-22). Regression (the players' reading of
// Delve!: "a fight can stand still for ever"): Caught Out on Hard, seed 2000150. Behind walls that lights feed, two wolves
// of the fight's own stood untouched while each wolf the noise woke was felled as it came, and turn 101 was like turn 8:
// the Rise of foes standing alone (LN291) waits for the last of the fight's own to fall. And A Mender at the Wall on Hard,
// seed 1004308: the Wedge Bag's Cracks took 4 a turn off a Miner of 300 and a Mender of 500, and Wren stood unhurt behind
// her walls for 60 turns, laying a Brace. And An Old Tunnel on Hard, seeds 1004903 to 1004938: a Root Gnawer brings down
// a wall a turn and bit only on an empty course, so its Rise meant nothing while she laid one, and 60 turns went by.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, endTurnPlan, legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { foeIdTwo } from "../../content/act2/foes.ts";
import { game } from "../../content/index.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { NoiseFight, NoiseView } from "../../mechanics/noise/index.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { noneSleeps, withTuning } from "../helpers/course-fixture.ts";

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

/** The same with nobody asleep by its seam. */
function noneToWake(): GameState {
  const s = stoodStill();
  noneSleeps(fightOf(s));
  return s;
}

/** A Mender at the Wall as it stood: a Miner of 300 and a Mender of 500 with the Wedge Bag's Cracks, walls that hold them. */
function chipped(): GameState {
  const s = board("delve_fight_16", 2, ["cracks", 4], [{ kind: "wall", at: 1, health: 4000 }, { kind: "hurdle", at: 3, health: 4000 }]);
  const n = fightOf(s).mech![NOISE] as unknown as NoiseFight;
  noneSleeps(fightOf(s));
  for (const [i, health] of [300, 500].entries()) {
    const e = { ...fightOf(s).enemies[i]!, hp: health, maxHp: health };
    fightOf(s).enemies[i] = e;
    n.least![e.uid] = health;
  }
  return s;
}

/**
 * The game with no blow from behind her. Since 2026-12-23 half of each comes from there on Hard from turn two in Acts 2 and 3
 * (course.behind), so no wall keeps her whole and she falls on turn 6 with the dark never in it: this rule's part shows
 * only where the walls hold.
 */
const HELD = withTuning({ behindFrom: [0, 0, 0] }, game);

/** An Old Tunnel once its rock has split and the Root Gnawer has come up, whole; a deck of walls. */
function gnawed(): GameState {
  const deck = (["pick", "pick", ...Array.from({ length: 10 }, () => "wall")] as KindKey[]).map((k) => ({ card: kindId(k), upgraded: false, tier: 1 }));
  const s = cloneState(encounterState(game, { caseId: caseId("delve_fight_2"), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 1));
  const enc = fightOf(s), picks = uidsOf(s, "pick") as never[];
  enc.enemies[0]!.hp = 1;
  enc.piles.unseen = [...enc.piles.unseen, ...enc.piles.hand.map((h) => h.uid)].filter((u) => !picks.includes(u as never));
  enc.piles.hand = picks.map((uid) => ({ uid, paired: false }));
  // The first card sticks in the rock, the second fells it.
  return work(s, picks.map((uid, i) => `${uid}@${i}`).join(","));
}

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
const riseOf = (s: GameState): number[] => fightOf(s).enemies.map((e) => (e.statuses as Record<string, number>)["rise"] ?? 0);

describe("the dark draws in on a fight that stands still (rule noise.draws-in)", () => {
  it.each([["fells the wolf the noise woke", waits], ["lays nothing", () => ""]] as const)("nobody sits behind that wall for ever: Wren, who %s, falls within 25 turns", (_, row) => {
    let s = stoodStill();
    for (let t = 1; t <= 25 && s.screen.screen === "encounter"; t++) {
      expect(ownOf(s).map((e) => e.hp), "nobody touches the fight's own two").toEqual([16, 16]);
      s = work(s, row(s));
    }
    expect(s.screen.screen === "encounter" ? "still fighting" : s.run.lastEncounter?.result).toBe("loss");
  });

  it("a foe worn down a little each turn is no nearer: Wren, whose Cracks take 4 a turn off 300 and 500, falls within 25 turns", () => {
    let s = chipped();
    for (let t = 1; t <= 6; t++) s = work(s, "", HELD);
    // The Mender sits the first turn out, and his Cracks with him.
    // By who they are: the Gate sends whoever strikes it to the back, and on Hard one more has come in (2026-12-24).
    expect([300, 500].map((whole) => fightOf(s).enemies.filter((e) => e.maxHp === whole).map((e) => e.maxHp - e.hp)), "each wears down").toEqual([[24], [20]]);
    expect(s.run.hp, "nothing has reached her: only the dark can fell her").toBe(70);
    for (let t = 7; t <= 25 && s.screen.screen === "encounter"; t++) s = work(s, "", HELD);
    expect(s.screen.screen === "encounter" ? "still fighting" : s.run.lastEncounter?.result).toBe("loss");
  });

  it("a Root Gnawer brings a wall down and bites as well: Wren, who lays a wall every turn, falls within 25 turns", () => {
    let s = gnawed();
    const lays = () => `${fightOf(s).piles.hand.find((h) => uidsOf(s, "wall").includes(h.uid))!.uid}@0`;
    const shown: string[] = [];
    for (let t = 1; t <= 25 && s.screen.screen === "encounter"; t++) {
      expect(fightOf(s).enemies.map((e) => [e.enemy, e.hp]), "nobody touches it").toEqual([["delve_gnawer", 16]]);
      const drawn = riseOf(s)[0]! > 0, says = "The dark has drawn in, so it brings a thing down and bites you as well.";
      expect(renderObservation(observe(game, s)).includes(says)).toBe(drawn);
      const move = endTurnPlan(game, s, lays())!.actors.find((a) => a.uid !== null)?.intent;
      if (move != null) shown.push(move.name);
      expect(drawn || s.run.hp === 70, "it does not bite before").toBe(true);
      s = work(s, lays());
    }
    expect(s.screen.screen === "encounter" ? "still fighting" : s.run.lastEncounter?.result).toBe("loss");
    expect([...new Set(shown)]).toEqual(["Bring Down", "Bring Down and Bite"]);
  });

  it("a foe another called in does not count while the fight's own stand: felling each Watch the Foreman calls is no way to wait", () => {
    let s = board("delve_a2_foreman", 9, ["shaken", 0], [{ kind: "wall", at: 1, health: 90_000 }, { kind: "hurdle", at: 3, health: 90_000 }]);
    // More than what goes past her walls takes of her in six turns: the Gate Blinds nobody since 2026-12-24.
    Object.assign(s.run, { hp: 400, maxHp: 400 });
    // On Hard one more of the fight's own comes in as turn two starts; only the Watch is called.
    const watch = foeIdTwo("watch");
    let felled = 0;
    for (let t = 1; t <= 6; t++) {
      // On Hard what he strikes off his number goes past her walls (2026-12-24): she is whole again each turn, and outlives the six.
      s.run.hp = s.run.maxHp = 900;
      s = cloneState(work(s, ""));
      const enc = fightOf(s);
      felled += enc.enemies.filter((e) => e.enemy === watch).length;
      enc.enemies = enc.enemies.filter((e) => e.enemy !== watch);
    }
    expect(felled, "he called some in").toBeGreaterThan(0);
    expect(noiseOf(s).draws).toMatchObject({ still: 6, rise: 2 });
  });

  it("adds up what a foe loses over several Works, and shows what is left of a quarter", () => {
    let s = chipped();
    const quarter = Math.ceil(fightOf(s).enemies[0]!.maxHp / 4);
    for (let t = 1; t <= 3; t++) s = work(s, "");
    expect(noiseOf(s).draws!.foes[0]!.more).toBe(quarter - 12);
    fightOf(s).enemies[0]!.hp -= quarter - 12;
    s = work(s, "");
    expect(noiseOf(s).draws).toBeNull();
  });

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

  it("says so in the text game, and that a foe the noise woke does not count while the fight's own stand", () => {
    let s = noneToWake();
    while (noiseOf(s).draws === null) s = work(s, "");
    expect(renderObservation(observe(game, s))).toContain("No foe has fallen or lost a quarter of its health in 3 turns. In 3 turns the dark draws in: every foe gains Rise 1, then twice as much each turn, until one has.");
    s = stoodStill();
    while (noiseOf(s).draws === null || !noiseOf(s).draws!.own) s = work(s, "");
    expect(renderObservation(observe(game, s))).toContain("None of the fight's own foes has fallen or lost a quarter of its health in ");
  });

  it("stops at a blow that brings one of them lower, and starts its count again", () => {
    let s = noneToWake();
    const pick = () => fightOf(s).piles.hand.find((h) => uidsOf(s, "pick").includes(h.uid));
    while ((noiseOf(s).draws?.rise ?? 0) < 4 || pick() === undefined) s = work(s, "");
    const due = noiseOf(s).draws!.rise;
    const [front, other] = fightOf(s).enemies.map((e) => e.uid);
    const before = riseOf(s)[1]!;
    s = work(s, `${pick()!.uid}@${FREE}`);
    expect(fightOf(s).enemies.find((e) => e.uid === front)?.hp ?? 0, "the front wolf is hurt").toBeLessThan(16);
    expect(noiseOf(s).draws).toBeNull();
    // The other wolf's own howl gives it 2 at most.
    const wolf = fightOf(s).enemies.find((e) => e.uid === other)!;
    expect((wolf.statuses as Record<string, number>)["rise"]! - before).toBeLessThan(due);
  });
});
