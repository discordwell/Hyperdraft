// LN466 (the owner, 2026-12-19: "Artifact that makes everything cracked doesn't fire on new entrants") and LN476: a
// keepsake whose words give every foe something as a fight opens gives it to a foe that comes into the fight later too.
// Regression: Bag of Wedges, Loose Floorboard, Glass of Glowworms and Sun-Stone gave their status through core's
// `encounterStart` alone, so the noise's arrival, a wave the cleared room brought and a summoned foe came in with none.
// The mend is core's `enemyArrived` hook, fired by `addEnemy` as each later foe comes in (content/keepsakes/core.ts
// `everyFoe`). Played here in fights of the pack, through each way a foe comes in.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, EncSim, EnemyId, EnemyState, GameState, Trigger } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, loseHp, relicId, runEffect, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { KEEPSAKES } from "../content/keepsakes/index.ts";
import { STARTER_DECK } from "../content/pool/skeleton.ts";
import { BLINDED, CRACKS, RISE, UNDERMINED } from "../content/statuses.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { KEEP, KEEPSAKE_WORDS, keepsakeId } from "../mechanics/course/keepsakes.ts";
import { foeIdTwo } from "../content/act2/foes.ts";
import { preview } from "../mechanics/course/forecast.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { payloadOf } from "../mechanics/course/row.ts";
import type { NoiseFight } from "../mechanics/noise/index.ts";
import { weightOf } from "../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";

const STARTER = STARTER_DECK.map((k) => ({ card: `delve_${k}` as CardId, upgraded: true, tier: 1 }));
/** The four keepsakes whose words give every foe something as a fight opens. */
const GIFTS: readonly CourseKeepsake[] = ["wedgebag", "coldchisel", "glowglass", "sunstone"];
/** With those that give a few Cracks beside what else they do (2026-12-23). */
const GIVERS: readonly CourseKeepsake[] = [...GIFTS, "colours", "splitting", "frostwedge"];

function fightWith(n: number, keys: readonly CourseKeepsake[], seed = 1): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: STARTER, relics: keys.map((k) => relicId(keepsakeId(k))), flags: [], hp: 70 }, seed, createLog(false));
}

const esOf = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });
const stacks = (e: EnemyState, id: string): number => (e.statuses as Readonly<Record<string, number>>)[id] ?? 0;
const gifts = (e: EnemyState) => ({ cracks: stacks(e, CRACKS), undermined: stacks(e, UNDERMINED), blinded: stacks(e, BLINDED), rise: stacks(e, RISE) });
/** What the four keepsakes give a foe, on top of the Rise it comes with. */
const given = (rise = 0) => ({ cracks: KEEP.wedgebag.cracks, undermined: KEEP.coldchisel.undermined, blinded: KEEP.glowglass.blinded, rise: rise + KEEP.sunstone.rise });

/** Ends the turn laying nothing: the state after. */
function pass(s: GameState): GameState {
  const l = legalAction(game, s, "endTurn:");
  if (l === null) throw new Error("endTurn: is not legal");
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error("endTurn: was refused");
  return r.state;
}

/** A copy with the noise owing an arrival at level 1, due at the next turn's start, as a Work that passed a mark leaves it. */
function told(s: GameState): GameState {
  const c = cloneState(s);
  const es = esOf(c);
  const n = es.enc.mech![NOISE] as unknown as NoiseFight;
  n.told = [{ kind: n.sends, level: 1, due: es.enc.turn + 1 }];
  return c;
}

// Regression (a fresh player, 2026-12-22): Ambush hits "every foe that came in this fight", and did nothing to a foe of the
// next wave, of which its own tip and the log say it comes in: only one the noise woke counted.
describe("Ambush hits every foe that came in this fight, whichever way it came, and none that stood there from the start", () => {
  const hard = (id: string, seed = 1): GameState => {
    const s = cloneState(encounterState(game, { caseId: id as CaseId, difficulty: "hard", soured: false, deck: STARTER, relics: [], flags: [], hp: 70 }, seed, createLog(false)));
    Object.assign(s.run, { hp: 9999, maxHp: 9999 });
    return s;
  };
  /** The foes an Ambush alone in the row hits, by uid, in the run of the turn's end every page and Work shares. */
  const struck = (s: GameState): number[] => {
    const c = cloneState(s), uid = esOf(c).enc.piles.hand[0]!.uid;
    Object.assign(c.run.deck[uid]!, { card: kindId("ambush") });
    return preview(game, c, payloadOf([{ uid: uid as number, at: 0 }]))!.dealt.filter((d) => d.card === (uid as number)).map((d) => d.foe).sort((a, b) => a - b);
  };
  const standing = (s: GameState): number[] => esOf(s).enc.enemies.map((e) => e.uid as number).sort((a, b) => a - b);
  /** Turns passed until a foe has come in, and those that stood there from the start and stand yet. */
  const until = (from: GameState, turns: number) => {
    const first = standing(from);
    let s = from;
    for (let i = 0; i < turns && standing(s).every((u) => first.includes(u)); i++) s = pass(s);
    const now = standing(s);
    return { s, came: now.filter((u) => !first.includes(u)), stay: now.filter((u) => first.includes(u)) };
  };
  const cases = Object.entries(game.content.cases);

  it("none of those the fight began with, in any fight of the pack", () => {
    for (const [id, c] of cases) if (c.enemies.length > 0) expect(struck(hard(id)), id).toEqual([]);
  });

  it("a later wave, once the room is cleared", () => {
    const [id] = cases.find(([, c]) => c.waves.length > 0 && c.waves[0]!.turn == null)!;
    const s = hard(id), es = esOf(s), first = standing(s);
    for (const uid of es.enc.enemies.map((e) => e.uid)) loseHp(es, { unit: "enemy", uid }, 9999);
    const now = standing(s);
    expect([now.length > 0, now.some((u) => first.includes(u))]).toEqual([true, false]);
    expect(struck(s)).toEqual(now);
  });

  it("a later wave whose turn has come, and not the first foes, who still stand", () => {
    // On Hard, as here, the eel of Shell and Eel is no later wave: it stands there from the start.
    const due = cases.filter(([, c]) => c.waves[0]?.turn != null && c.waves[0].hardFromTheStart !== true);
    expect(due.length).toBeGreaterThan(0);
    for (const [id] of due) {
      const { s, came, stay } = until(hard(id), 8);
      expect([came.length > 0, stay.length > 0], id).toEqual([true, true]);
      expect(struck(s), id).toEqual(came);
    }
  });

  it("the Ravine's second two, who climb out after the Work that felled the first two", () => {
    const [id] = cases.find(([, c]) => c.enemies.every((e) => e.enemy === foeIdTwo("climber")) && c.enemies.length === 2)!;
    const s = hard(id), es = esOf(s), first = standing(s);
    for (const uid of es.enc.enemies.map((e) => e.uid)) loseHp(es, { unit: "enemy", uid }, 9999);
    const up = standing(s).length > 0 ? s : pass(s), now = standing(up);
    expect([now.length, now.some((u) => first.includes(u))]).toEqual([2, false]);
    expect(struck(up)).toEqual(now);
  });

  it("one another foe calls in, on its own move", () => {
    const calls = (enemy: string): boolean => JSON.stringify(game.content.enemies[enemy as EnemyId]).includes('"summon"');
    const [id] = cases.find(([, c]) => c.waves.length === 0 && c.enemies.some((e) => calls(e.enemy)))!;
    const { s, came, stay } = until(hard(id), 8);
    expect([came.length > 0, stay.length > 0]).toEqual([true, true]);
    expect(struck(s)).toEqual(came);
  });

  it("one the noise woke, out of the rock", () => {
    const { s, came, stay } = until(told(hard(fightId(5))), 4);
    expect([came.length, stay.length > 0]).toEqual([1, true]);
    expect(struck(s)).toEqual(came);
  });
});

describe("LN466: what every foe gains as a fight opens reaches a foe that comes in later", () => {
  it("the foes the fight opens with gain each keepsake's gift once", () => {
    const es = esOf(fightWith(5, GIFTS));
    expect(es.enc.enemies.length).toBeGreaterThan(0);
    for (const e of es.enc.enemies) expect(gifts(e)).toEqual(given());
  });

  it("the noise's arrival, on a later turn, comes in with Cracks, Undermined, Blinded and Sun-Stone's Rise", () => {
    let s = told(fightWith(5, GIFTS));
    for (let i = 0; i < 3 && ((esOf(s).enc.mech![NOISE] as unknown as NoiseFight).came ?? []).length === 0; i++) s = pass(s);
    const es = esOf(s);
    const came = (es.enc.mech![NOISE] as unknown as NoiseFight).came ?? [];
    expect(came.length).toBe(1);
    expect(es.enc.turn).toBeGreaterThan(1);
    const arrival = es.enc.enemies.find((e) => e.uid === came[0]!.uid)!;
    expect(gifts(arrival)).toEqual(given(weightOf(game, s.run, (es.enc.mech![NOISE] as unknown as NoiseFight).sends, 1).rise));
    // Sun-Stone's light is the fight's, so the arrival is lit too: its move shows.
    expect(game.rules.mechanics.defining.intentHidden!(es, es.enc.mech![COURSE]!, arrival.uid)).toBe(false);
    // Without the keepsakes it comes with its own Rise alone.
    let bare = told(fightWith(5, []));
    for (let i = 0; i < 3 && ((esOf(bare).enc.mech![NOISE] as unknown as NoiseFight).came ?? []).length === 0; i++) bare = pass(bare);
    const b = esOf(bare);
    const alone = b.enc.enemies.find((e) => e.uid === ((b.enc.mech![NOISE] as unknown as NoiseFight).came ?? [])[0]!.uid)!;
    expect([stacks(alone, CRACKS), stacks(alone, UNDERMINED), stacks(alone, BLINDED)]).toEqual([0, 0, 0]);
  });

  it("the second wave the cleared room brings comes in with them too", () => {
    const n = [...Array(40).keys()].find((i) => (game.content.cases[fightId(i)]?.waves.length ?? 0) > 0)!;
    const s = cloneState(fightWith(n, GIFTS));
    const es = esOf(s);
    const first = es.enc.enemies.map((e) => e.uid);
    for (const uid of first) loseHp(es, { unit: "enemy", uid }, 9999);
    const wave = es.enc.enemies.filter((e) => !first.includes(e.uid));
    expect(wave.length).toBeGreaterThan(0);
    for (const e of wave) expect(gifts(e)).toEqual(given(stacks(e, RISE) - KEEP.sunstone.rise));
    for (const e of wave) expect([stacks(e, CRACKS), stacks(e, UNDERMINED), stacks(e, BLINDED)]).toEqual([KEEP.wedgebag.cracks, KEEP.coldchisel.undermined, KEEP.glowglass.blinded]);
  });

  it("a foe a summon brings in comes in with them too, and so does a second of its kind", () => {
    const s = cloneState(fightWith(5, GIFTS));
    const es = esOf(s);
    const kind = es.enc.enemies[0]!.enemy as EnemyId;
    const before = es.enc.enemies.map((e) => e.uid);
    runEffect(es, [{ op: "summon", enemy: kind, count: 2, upTo: 9 }], { source: { src: "scene" }, target: null, subject: null, paired: false }, null);
    const summoned = es.enc.enemies.filter((e) => !before.includes(e.uid));
    expect(summoned.length).toBe(2);
    for (const e of summoned) expect([stacks(e, CRACKS), stacks(e, UNDERMINED), stacks(e, BLINDED), stacks(e, RISE)]).toEqual([KEEP.wedgebag.cracks, KEEP.coldchisel.undermined, KEEP.glowglass.blinded, KEEP.sunstone.rise]);
    // The foes already standing gain nothing more.
    for (const e of es.enc.enemies.filter((x) => before.includes(x.uid))) expect(gifts(e)).toEqual(given());
  });

  it("census: every keepsake of the pack that gives every foe something as a fight opens gives the same to each later arrival", () => {
    const opening = (t: Trigger) => t.on === "encounterStart" && t.effect.some((op) => "target" in op && (op.target as { sel?: string } | undefined)?.sel === "allEnemies");
    const missing = KEEPSAKES.flatMap((r) => {
      const starts = r.passives.triggers.filter(opening);
      if (starts.length === 0) return [];
      const arrives = r.passives.triggers.filter((t) => t.on === "enemyArrived");
      const same = starts.every((t) =>
        t.effect.every((op) => arrives.some((a) => a.effect.some((x) => JSON.stringify({ ...x, target: null }) === JSON.stringify({ ...op, target: null }) && (x as { target?: { sel?: string } }).target?.sel === "subject"))),
      );
      return same ? [] : [r.id];
    });
    expect(missing).toEqual([]);
    // These are the pool's whole list today.
    expect(KEEPSAKES.filter((r) => r.passives.triggers.some(opening)).map((r) => r.id).sort()).toEqual(GIVERS.map((k) => keepsakeId(k)).sort());
  });

  it("their words say it reaches a foe as it comes into a fight, the game's words for an arrival", () => {
    for (const k of GIVERS) expect([k, KEEPSAKE_WORDS[k]]).toEqual([k, expect.stringMatching(/as it comes in\b|as it comes into a fight|(?:Foes come|Every foe comes) in(?:to a fight)? with/)]);
    for (const k of GIVERS) expect([k, KEEPSAKE_WORDS[k]]).toEqual([k, expect.not.stringContaining("starts each fight")]);
  });
});
