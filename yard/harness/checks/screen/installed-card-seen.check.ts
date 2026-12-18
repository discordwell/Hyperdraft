// A card a module stands on its board is seen there (LN222, the owner on the fourth game: "Every installed carriage
// visibly changes your train."). A module may keep a played card on its board, apart from the spent (core mechanic.ts
// `standing`: the fourth game's installed card in its carriage, the second game's stone on its block); no check read
// whether the page draws it. Read from the frame facts of every shell fight page that states where its cards are
// (page.ts `GamePageFacts.where`, from the game's `FactsTable.where`, as the client template's facts.tsx gives it):
//
// - **Seen**: each card the state places anywhere but the chassis's piles (hand, draw, discard, exhausted) is drawn
//   (`data-card-uid`), not as a dragged copy, shown, inside the window.
// - **In its place**: where the place names a slot ("car:3", "block:5"), the card is drawn in the zone of that name
//   (`data-card-zone`); a place with no slot ("board") is any zone but the hand.
//
// A game whose fights state no places has nothing to read here, and the evidence says so. The first game's own client
// (facts version 1) is not read. A frame held at a step's moment is not read either: it draws the replay part way, a
// card being played still in flight, while the places beside it are the step's end (ask beast T7-moment-installed:
// every moment frame of a play failed, the card stood at "played" and was not there yet; the same rule as
// screen.truth's, LN151). That step's end is read only where the game scripts a frame at rest there: the client
// template's blow frames have their twin at rest before the blow, not after it.

import type { Check, Fault, Verdict } from "../types.ts";
import type { Page } from "./facts.ts";
import { atMoment, gateVerdict, noFacts, openFacts, pageFault } from "./facts.ts";
import { isV2 } from "./screen.ts";

/** The chassis's piles: a card at one of these is no module's. */
const PILES: ReadonlySet<string> = new Set(["hand", "draw", "deck", "discard", "exhausted"]);
const FIX = "draw every card the state stands on the board where the state places it: in the zone the place names (data-card-zone, \"car:3\"), shown, inside the window, as the stage draws the board";

/** What one page fails: a card on the board that is not drawn there. Empty for a page that states no places. */
export function installedFaults(page: Page): { readonly faults: Fault[]; readonly held: number } {
  const f = page.facts;
  if (!isV2(f) || f.game?.where === undefined) return { faults: [], held: 0 };
  const { w, h } = f.page.window;
  const inside = (b: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }) => b.w > 0 && b.h > 0 && b.x + b.w > 0 && b.y + b.h > 0 && b.x < w && b.y < h;
  const faults: Fault[] = [];
  let held = 0;
  for (const [key, place] of Object.entries(f.game.where)) {
    const uid = /^card:(\d+)$/.exec(key)?.[1];
    if (uid === undefined || PILES.has(place)) continue;
    held++;
    const drawn = f.cards.filter((c) => String(c.uid) === uid && !c.ghost && c.rendered && inside(c.box));
    const slot = place.includes(":");
    const there = drawn.filter((c) => (slot ? c.zone === place : c.zone !== "hand"));
    if (there.length > 0) continue;
    faults.push(
      pageFault(
        "screen.installed-card-unseen",
        page,
        drawn.length === 0 ? `card ${uid} stands at ${place} and is not drawn on the page` : `card ${uid} stands at ${place} and is drawn in ${drawn.map((c) => c.zone || "no zone").join(", ")}, not there`,
        null,
        FIX,
      ),
    );
  }
  return { faults, held };
}

const check: Check = {
  id: "screen.installed-card-seen",
  rows: [],
  // A game's own row (the fourth game's LN222) binds to it.
  gameRows: true,
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a standing card not drawn; the game plays" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.installed-card-unseen"],
  needs:
    "a client states where each card is on a fight (`FactsTable.where`, `yard/packages/shell/src/game.ts`: `card:<uid>` at the observation's place, a card a module stands on its board at its place, as the client template's `facts.tsx` does) and draws each such card in the zone its place names (`data-card-zone`).",
  reads: ["facts"],
  async run(_game, ctx): Promise<Verdict> {
    const got = await openFacts(ctx);
    if (!("set" in got)) return noFacts(check.id, ctx, got);
    const faults: Fault[] = [];
    let stated = 0;
    let held = 0;
    let moments = 0;
    for (const page of got.set.pages()) {
      const f = page.facts;
      if (!isV2(f) || f.game?.where === undefined) continue;
      if (atMoment(page)) {
        moments++;
        continue;
      }
      stated++;
      const r = installedFaults(page);
      held += r.held;
      faults.push(...r.faults);
    }
    const said = [
      `${stated === 0 ? "no fight page read states where its cards are: nothing on a board to read" : `${stated} fight pages state where their cards are; ${held} cards stand on a board`}${moments > 0 ? `; ${moments} pages held at a step's moment, not read: they draw the replay part way` : ""}`,
    ];
    return { ...gateVerdict(check.id, ctx, got.set, faults, said), examined: held };
  },
};

export default check;
