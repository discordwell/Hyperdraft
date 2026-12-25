// The first turn of every fight on Hard (2026-12-22, as asked: "Unavoidable damage on the first turn feels bad", and a
// new foe does not attack right away). Two questions of each room: what comes with nothing laid, and what the best row of
// ten first hands costs. A hand with no answer in it now and then is the deck's own doing. Mend a room that breaks this by
// what a foe does first (`opensApart`, a fight's `turnOne`, its `order`), never by less health.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FULL, bareTurn, firstHands, leastLost, opening, packsCarried } from "./helpers/first-turn.ts";

/**
 * What a room may cost in its ten first hands, seeds 1 to 10 in every room, each played by the best row the search finds:
 * the hands of the ten that lose health, and the health lost a hand, over all ten. Wide enough that a room keeps it when a
 * card changes (2026-12-22, as asked: the room is tested, not the deal), so no room's hands are dealt again to pass. When
 * set, the ordinary room that lost most was The Horn Hall (3 hands, 6.7 health a hand) and the harder one The Thing in the
 * Lake (2 and 4.1). The finer count, nine hands in ten of forty, is a script's: helpers/first-turn-count.ts.
 */
const HANDS = 4;
const HEALTH = 8;

/** The rows played for a hand: few at first, and more only while its room is still over. */
const ROWS = [30, 300, 1200] as const;

const handOf = (s: GameState): string => encSim({ game, state: s, log: createLog(false) }).enc.piles.hand.map((h) => `${s.run.deck[h.uid]!.card.replace("delve_", "")}@${s.run.deck[h.uid]!.tier}`).join(" ");

/**
 * The most an ordinary room of Acts 2 and 3 may bring on turn one with nothing laid (2026-12-22, as asked: "at most about
 * 20"; one plain blow of an act's strong foe is 22).
 */
const BARE = 22;

describe("the first turn of a fight on Hard", () => {
  it.each(Object.values(game.content.cases).filter((c) => c.act > 1 && c.tier === "normal").map((c) => [c.name, c] as const))("%s announces its great blows: with nothing laid, turn one brings about 20 at most", (_name, c) => {
    expect(FULL - bareTurn(opening(c.id, { deck: [], relics: [], flags: [] }, 1)).run.hp).toBeLessThanOrEqual(BARE);
  });

  it.each(Object.values(game.content.cases).map((c) => [c.name, c] as const))("%s costs little in ten first hands, each played well", (name, c) => {
    const hands = firstHands(c, 10).map((s) => ({ s, lost: FULL }));
    const losing = () => hands.filter((h) => h.lost > 0);
    const mean = () => hands.reduce((n, h) => n + h.lost, 0) / hands.length;
    const keeps = () => losing().length <= HANDS && mean() <= HEALTH;
    for (const most of ROWS)
      for (const h of losing()) {
        if (keeps()) break;
        h.lost = leastLost(h.s, most).lost;
      }
    const said = losing().map((h) => `${h.lost} with ${handOf(h.s)}`).join("; ");
    expect(keeps(), `${name}: ${losing().length} first hands of ${hands.length} lose health, ${HANDS} at most, and ${mean()} a hand, ${HEALTH} at most: ${said}`).toBe(true);
    // A second or two of work a room, and seven at most; the rest is for a busy machine.
  });

  // As asked, 2026-12-24, for the foot that comes down on turn one: "in at least nine of ten first hands a wall on that block or
  // her Guard takes it down to 10 or less". Over the 17 packs that had come to him, 40 hands each, 678 of 680 did.
  it("The King in His House brings 30 with nothing laid, and nine first hands of ten bring it down to 10 or less", () => {
    const c = Object.values(game.content.cases).find((x) => x.name === "The King in His House")!;
    expect(FULL - bareTurn(opening(c.id, { deck: [], relics: [], flags: [] }, 1)).run.hp).toBe(30);
    const over = firstHands(c, 40).map((s) => ({ s, lost: leastLost(s, 300).lost })).filter((h) => h.lost > 10);
    expect(over.length, over.map((h) => `${h.lost} with ${handOf(h.s)}`).join("; ")).toBeLessThanOrEqual(4);
  });

  // As asked, 2026-12-24: on Hard the Climber grabs past her walls from turn one, and fewer than one first hand in ten may have
  // nothing that hits it and no Guard. When set, 2 of 384 hands of all the packs lost the whole Grab, and 33 a part of it.
  it("Shell and Climber: fewer than one first hand in ten of the packs players carried through the act meets the whole Grab", () => {
    const id = Object.values(game.content.cases).find((c) => c.name === "Shell and Climber")!.id;
    const grab = FULL - bareTurn(opening(id, { deck: [], relics: [], flags: [] }, 1)).run.hp;
    const hands = packsCarried().flatMap((b) => [1, 2, 3, 4].map((seed) => leastLost(opening(id, b, seed), 200).lost));
    expect(grab).toBeGreaterThan(0);
    expect(hands.filter((lost) => lost >= grab).length).toBeLessThan(hands.length / 10);
  });
});
