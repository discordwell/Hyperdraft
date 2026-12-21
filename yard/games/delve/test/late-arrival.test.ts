// LN466 (the owner, 2026-12-19: "Artifact that makes everything cracked doesn't fire on new entrants") and LN476: a
// keepsake whose words give every foe something as a fight opens gives it to a foe that comes into the fight later too.
// Regression: Bag of Wedges, Cold Chisel, Glass of Glowworms and Sun-Stone gave their status through core's
// `encounterStart` alone, so the noise's arrival, a wave the cleared room brought and a summoned foe came in with none.
// The mend is core's `enemyArrived` hook, fired by `addEnemy` as each later foe comes in (content/keepsakes/core.ts
// `everyFoe`). Played here in fights of the pack, through each way a foe comes in.

import { describe, expect, it } from "vitest";
import type { CardId, EncSim, EnemyId, EnemyState, GameState, Trigger } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, loseHp, relicId, runEffect, step } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { KEEPSAKES } from "../content/keepsakes/index.ts";
import { STARTER_DECK } from "../content/pool/skeleton.ts";
import { BLINDED, CRACKS, RISE, UNDERMINED } from "../content/statuses.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { KEEP, KEEPSAKE_WORDS, keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { NoiseFight } from "../mechanics/noise/index.ts";
import { weightOf } from "../mechanics/noise/index.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";

const STARTER = STARTER_DECK.map((k) => ({ card: `delve_${k}` as CardId, upgraded: true, tier: 1 }));
/** The four keepsakes whose words give every foe something as a fight opens. */
const GIFTS: readonly CourseKeepsake[] = ["wedgebag", "coldchisel", "glowglass", "sunstone"];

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
    // The four are the pool's whole list today.
    expect(KEEPSAKES.filter((r) => r.passives.triggers.some(opening)).map((r) => r.id).sort()).toEqual(GIFTS.map((k) => keepsakeId(k)).sort());
  });

  it("their words say it reaches a foe as it comes into a fight, the game's words for an arrival", () => {
    for (const k of GIFTS) expect([k, KEEPSAKE_WORDS[k]]).toEqual([k, expect.stringContaining("as it comes into a fight")]);
    for (const k of GIFTS) expect([k, KEEPSAKE_WORDS[k]]).toEqual([k, expect.not.stringContaining("starts each fight")]);
  });
});
