// "After this Work" (2026-12-22; mechanics/course/work.ts, ops/family.ts `FireCtx.later`): what a card does once the whole
// row has fired, the card on the face last of all. Each goes left to right, once for each fire, at the tier that fire had;
// Long Shift's rounds come after them. Played with the cards that act after the Work: Set Aside, Wheelbarrow, Long Shift.

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { fires, forecast, forecastWork } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { COURSE } from "../../mechanics/types.ts";
import { deckOf, flat, read, work } from "../helpers/course-fixture.ts";
import { callsOf, lay } from "../helpers/fake-port.ts";
import { built, workOnce } from "./kit.ts";

/** The meadow's face: block 4. */
const FACE = 3;
const pack = (key: KindKey) => ({ card: kindId(key), data: KINDS[key].course });

describe("after this Work, on the Work alone", () => {
  it("each card does it once the card on the face has fired, left to right, once for each fire and at that fire's tier; Long Shift's rounds come last", () => {
    // Cairn, Swing Through and Set Aside (a tier up, twice), Wheelbarrow, Long Shift, and a Pick on the face of a longer course.
    const row = [lay(1, "swing", 1), lay(2, "aside", 2), lay(3, "longshift", 3), lay(4, "barrow", 4), lay(5, "pick", 5)];
    const { f } = workOnce(row, { foes: [{ hp: 999 }], cards: [pack("cairn")], course: { len: 6, built: [built(9, pack("cairn"), 0)] }, fight: (f) => void (f.hand = [11, 12, 13].map((uid) => ({ uid, card: kindId("pick"), tier: 1, width: 1, junk: false }))) });
    const said = f.calls.flatMap((c) => {
      if (c.k === "fired") return [`activates ${c.card}`];
      if (c.k === "acts") return [`after ${c.card} at ${c.at}, level ${c.tier}, activate ${c.times}`];
      if (c.k === "pool") return [`${c.verb} ${String(c.args[0])}`];
      if (c.k === "emit" && c.ev === "kept") return [`keeps ${c.about?.card}`];
      return c.k === "emit" && c.ev === "again" ? ["again"] : [];
    });
    expect(said).toEqual([
      "activates 9", "activates 1", "activates 2", "activates 2", "activates 3", "activates 4", "activates 5",
      "after 2 at 2, level 2, activate 1", "keeps 11", "keeps 12",
      "after 2 at 2, level 2, activate 2", "keeps 11", "keeps 12",
      "after 4 at 4, level 2, activate 1", "returnNext 5",
      "again", "activates 9",
    ]);
  });

  it("a fight that ends in the Work does none of it", () => {
    const { f } = workOnce([lay(1, "aside", 0), lay(2, "longshift", 1), lay(3, "pick", 2)], { foes: [{ hp: 1 }] });
    expect([callsOf(f.calls, "acts"), callsOf(f.calls, "pool"), callsOf(f.calls, "emit").filter((c) => c.ev === "again")]).toEqual([[], [], []]);
  });
});

describe("after this Work, in the pack's own fight", () => {
  const s = encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: (["aside", "pick", "brace", "brace"] as const).map((k) => ({ card: kindId(k), upgraded: true, tier: 1 })), relics: [], flags: [], hp: 70 }, 1);
  const [aside] = deckOf(s, "aside");
  const [pick] = deckOf(s, "pick");
  const payload = `${aside!}@0,${pick!}@${FACE}`;

  it("the forecast says it as the Work then does, and it is a turn of the card and no fire more", () => {
    const said = forecastWork(game, s, payload)!;
    const pressed = work(s, payload, game);
    const shown = flat(said.events);
    expect(flat(pressed.events).slice(0, shown.length)).toEqual(shown);
    const lines = shown.flatMap((e) => (e.e === "mech" && e.by === COURSE && (e.ev === "fired" || e.ev === "acted" || e.ev === "dug") ? [`${e.ev} ${e.about?.card}`] : []));
    expect(lines).toEqual([`activated ${aside}`, `activated ${pick}`, `dug ${pick}`, `acted ${aside}`]);
    expect(shown.flatMap((e) => (e.e === "mech" && e.ev === "acted" ? [e.told] : []))).toEqual(["After this Work, block 1: Set Aside."]);
    expect(forecast(game, s, payload)).toEqual([
      { at: 0, uid: aside, tier: 1, times: 1 },
      { at: FACE, uid: pick, tier: 1, times: 1 },
      { at: 0, uid: aside, tier: 1, times: 1, after: true },
    ]);
    expect(fires(read(s, game), payload)!.map((f) => f.card)).toEqual([aside, pick]);
  });
});
