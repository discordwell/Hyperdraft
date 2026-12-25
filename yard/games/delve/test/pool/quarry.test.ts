// Part P-quarry's tests (A3 r1): the status ops S1 to S8, each played once on a fake fight (test/pool/kit.ts), and the
// quarry road's cards written. The contract seat wrote them failing (2026-12-12); P-quarry makes each pass by building
// its op in mechanics/course/ops/status.ts, and adds its cards' and statuses' own tests here: each quarry card played as
// its words say, the statuses in the real engine (Cracks tick at a foe's turn start past Guard and never fall), the
// status table, the real port's verbs, and the leaf's price of what stands and what is on the foes.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { M } from "./kit.ts";
import { game } from "../../content/index.ts";
import { POOL } from "../../content/pool/skeleton.ts";
import { STATUSES } from "../../content/statuses.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import type { CourseCardData } from "../../mechanics/types.ts";
import { fightOf, fixture, inHand, read, work } from "../helpers/course-fixture.ts";

// ---- the quarry's cards, as the pack holds them ---------------------------------------------------------------------

// ---- the statuses ---------------------------------------------------------------------------------------------------

// A4 r2 (2026-12-18; the owner's LN452, LN453, LN460): a player offered a card that reads Cracks can expect to find a
// starter. Before the mend the starters were Wedge (front) and Rock Drill (on the face), both common.
describe("LN452: the pool's starters of Cracks", () => {
  /** Who a card starts Cracks on, a foe that has none: a status op of Cracks on a foe, in its ops or on the face. */
  const startsOn = (d: CourseCardData): string[] =>
    [...d.ops, ...(d.onFace ?? [])].flatMap((o) => (o.op === "status" && o.status === "cracks" && o.who !== "self" ? [o.who] : o.op === "statusOnHits" && o.status === "cracks" && (o.from ?? 0) === 0 ? ["hit"] : []));
  const starters = Object.entries(POOL).filter(([k]) => k in KINDS && startsOn(KINDS[k as keyof typeof KINDS].course).length > 0);

  it("starters of Cracks come at more than one rarity, and some start them on more than the front foe", () => {
    const rarities = new Set(starters.map(([, c]) => c.rarity));
    const who = new Set(starters.flatMap(([k]) => startsOn(KINDS[k as keyof typeof KINDS].course)));
    expect([rarities.has("common"), rarities.has("uncommon"), rarities.has("rare")]).toEqual([true, true, true]);
    expect([...who].some((w) => w !== "front")).toBe(true);
  });

  // A4 r3 (2026-12-19; the owner's LN465: "Crack needs more common cards that add some crack ... so we need a common that
  // does damage and cracks"; LN478): several commons start Cracks wherever they are laid, round 2's counted, and one of
  // them hits the foe it cracks in one card. Before the mend two did (Wedge, Starter Crack) and Rock Drill only on the face.
  it("several commons start Cracks wherever they are laid, and a common hits the front foe and cracks it in one card (LN465)", () => {
    const anywhere = (d: CourseCardData): string[] => d.ops.flatMap((o) => (o.op === "status" && o.status === "cracks" && o.who !== "self" ? [o.who] : []));
    const commons = starters.filter(([k, c]) => c.rarity === "common" && anywhere(KINDS[k as keyof typeof KINDS].course).length > 0).map(([k]) => k);
    expect(commons.length).toBeGreaterThanOrEqual(3);
    const hitsWhatItCracks = commons.filter((k) => {
      const ops = KINDS[k as keyof typeof KINDS].course.ops;
      return anywhere(KINDS[k as keyof typeof KINDS].course).some((who) => ops.some((o) => (o.op === "hit" || o.op === "hitStatus") && o.who === who));
    });
    expect(hitsWhatItCracks).toContain("spalling");
    expect(hitsWhatItCracks.length).toBeGreaterThanOrEqual(1);
  });
});

/** The fixture's game with delve's own status table: the course alone, the pack's kinds, the five statuses. */
const G: Game = { ...fixture, statuses: STATUSES };
const foeOf = (s: GameState, i = 0) => read(s, G).enc.enemies[i]!;

describe("P-quarry: the statuses in the real engine", () => {
  it("promise 35: a Wedge's Cracks take the foe's health as its turn starts, past its Guard, and stay for the next turn (they never fall)", () => {
    const s = fightOf("wolf", Array.from({ length: 10 }, () => "wedge" as const), { game: G });
    const [w] = inHand(s, "wedge", G);
    const after = work(s, `${w}@0`, G).state;
    const e = foeOf(after);
    expect([e.hp, (e.statuses as Record<string, number>)["cracks"]]).toEqual([30 - M(), M()]);
    const [w2] = inHand(after, "wedge", G);
    const twice = foeOf(work(after, `${w2}@0`, G).state);
    expect([twice.hp, (twice.statuses as Record<string, number>)["cracks"]]).toEqual([30 - M() - 2 * M(), 2 * M()]);
  });
});

// ---- the leaf -----------------------------------------------------------------------------------------------------------
