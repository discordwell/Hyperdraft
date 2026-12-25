// Part P-keepsakes's tests (A3 r1): every keepsake the skeleton gives P-keepsakes written as its skeleton says, with words
// from data (T10) and, where its hook is core's, the passive that hook names. The contract seat wrote the first two
// failing (2026-12-12); P-keepsakes made them pass in content/keepsakes/ and mechanics/course/keepsakes.ts, holding the
// seven that wait on a reader the game lacks out of the pack, each with its ask, and added a test that plays each
// keepsake: through core's passives in a real fight, and at its point (`atPoint`), first alone and then through the
// course where the part that owns the point's file calls it.

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, EncSim, GameEvent, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, relicId, statusTableOf, step } from "../../../../packages/core/src/index.ts";
import { foldEvents, projectView } from "../../../../packages/core/src/view.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { STARTER_DECK } from "../../content/pool/skeleton.ts";
import type { CourseKeepsake } from "../../mechanics/course/keepsakes.ts";
import { KEEP, atPoint, keepsakeId } from "../../mechanics/course/keepsakes.ts";
import type { CourseState, NoiseState } from "../../mechanics/types.ts";
import { COURSE, NOISE } from "../../mechanics/types.ts";
import { NOISE_TUNING } from "../../mechanics/noise/tuning.ts";

// ---- a real fight of the pack -------------------------------------------------------------------------------------

const STARTER = STARTER_DECK.map((k) => ({ card: `delve_${k}` as CardId, upgraded: true, tier: 1 }));

/** A fight of the pack by its number, with these keepsakes held. */
function fightWith(n: number, keys: readonly CourseKeepsake[], opts: { readonly deck?: typeof STARTER; readonly seed?: number; readonly log?: boolean } = {}): GameState {
  return encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck: opts.deck ?? STARTER, relics: keys.map((k) => relicId(keepsakeId(k))), flags: [], hp: 70 }, opts.seed ?? 1, createLog(opts.log === true));
}

const esOf = (s: GameState, log = false): EncSim => encSim({ game, state: s, log: createLog(log) });

/** The first card of a kind in the hand. */
const inHand = (s: GameState, card: string): CardUid => esOf(s).enc.piles.hand.find((h) => s.run.deck[h.uid]!.card === card)!.uid;
const courseIn = (es: EncSim): CourseState => es.enc.mech![COURSE] as unknown as CourseState;

/** A copy of a fight with the keepsakes held set to `keys`, as the run would hold them from here on. */
function holding(s: GameState, keys: readonly CourseKeepsake[]): GameState {
  const c = cloneState(s);
  c.run.relics = keys.map((k) => relicId(keepsakeId(k)));
  return c;
}

// ---- each point, alone ------------------------------------------------------------------------------------------------

// ---- the points that act on a fight ------------------------------------------------------------------------------------

describe("P-keepsakes: the points that act on a fight of the pack", () => {

  // Regression (the integrator, 2026-12-12; the fire census's Tier 0, "events do not add up after endTurn"): Heavy
  // Pack's Rubble and the cards the keepsakes make for a fight joined the deck with no event, so a fight's events did
  // not fold to its next state.
  it("a fight won holding Heavy Pack says each Rubble it makes (core cardGained), so its events fold to its next state", () => {
    // The caves' Shell-Beast: one foe, no wave behind it.
    const s = holding(fightWith(9, []), ["heavypack"]);
    const es = esOf(s);
    es.enc.enemies[0]!.hp = 1;
    es.enc.enemies[0]!.block = 0;
    const won = step(game, s, legalAction(game, s, `endTurn:${inHand(s, "delve_pick")}@0`)!.action, { events: true });
    if (!won.ok) throw new Error("refused");
    expect(won.state.screen.screen).not.toBe("encounter");
    expect(JSON.stringify(foldEvents(projectView(s), won.events, statusTableOf(game)))).toBe(JSON.stringify(projectView(won.state)));
    const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
    expect(flat(won.events as unknown as readonly LogEntry[]).filter((e) => e.e === "cardGained").length).toBe(KEEP.heavypack.rubble);
  });

  // Regression (the integrator, 2026-12-12; P-noise's report, open 1): Rope and Bell's words promised ore for each foe
  // the noise woke, and no close paid it, since the noise writes none of the course's run state.
  it("close: Rope and Bell's ore for each arrival felled is paid by the course's close", () => {
    const s = holding(fightWith(4, []), ["ropebell" as CourseKeepsake]);
    const es = esOf(s);
    const noise = es.enc.mech![NOISE] as unknown as NoiseState & { came?: { uid: number; level: number }[] };
    noise.came = [{ uid: 999, level: 1 }];
    es.enc.enemies = [];
    expect(atPoint("close", { es, c: courseIn(es), n: 3 })).toBe(3 + NOISE_TUNING.ropeOre);
    expect(atPoint("close", { es: esOf(holding(s, [])), c: null, n: 3 })).toBe(3);
  });
});

// ---- through the course, where the part that owns the point's file calls it --------------------------------------
