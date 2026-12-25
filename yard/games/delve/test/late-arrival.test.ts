// LN466 (the owner, 2026-12-19: "Artifact that makes everything cracked doesn't fire on new entrants") and LN476: a
// keepsake whose words give every foe something as a fight opens gives it to a foe that comes into the fight later too.
// Regression: Bag of Wedges, Loose Floorboard, Glass of Glowworms and Sun-Stone gave their status through core's
// `encounterStart` alone, so the noise's arrival, a wave the cleared room brought and a summoned foe came in with none.
// The mend is core's `enemyArrived` hook, fired by `addEnemy` as each later foe comes in (content/keepsakes/core.ts
// `everyFoe`). Played here in fights of the pack, through each way a foe comes in.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, EncSim, GameState, Trigger } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, loseHp } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { KEEPSAKES } from "../content/keepsakes/index.ts";
import { STARTER_DECK } from "../content/pool/skeleton.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { preview } from "../mechanics/course/forecast.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { payloadOf } from "../mechanics/course/row.ts";

const STARTER = STARTER_DECK.map((k) => ({ card: `delve_${k}` as CardId, upgraded: true, tier: 1 }));
/** The four keepsakes whose words give every foe something as a fight opens. */
const GIFTS: readonly CourseKeepsake[] = ["wedgebag", "coldchisel", "glowglass", "sunstone"];
/** With those that give a few Cracks beside what else they do (2026-12-23). */
const GIVERS: readonly CourseKeepsake[] = [...GIFTS, "colours", "splitting", "frostwedge"];

const esOf = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });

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
});

describe("LN466: what every foe gains as a fight opens reaches a foe that comes in later", () => {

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
});
