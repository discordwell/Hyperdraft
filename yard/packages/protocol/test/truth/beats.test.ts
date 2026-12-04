// Rule 183 on the screen (encounter v2's A3, 2026-12-04; the owner: "For each
// case you have to decide also whether the actions need to be done
// concurrently or they can be done in parallel."): the observation says which
// beat is open, and the text screen marks every step that takes progress now.
// Big Sal's office, converted from today's steps: the door, then Defeat Big
// Sal beside the ledger.

import { describe, expect, it } from "vitest";
import { observe } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { edit, enc, end, flat, act, noir, play, screen, start } from "./helpers.ts";

const opened = (deck: string[]) => start(noir, { case: "big_sals_back_office", deck, hp: 999 });
const beatsOf = (s: ReturnType<typeof opened>) => screen(noir, s).beats.map((b) => [b.state, b.steps.map((x) => (x.filled ? `${x.name} done` : x.name))]);
const lines = (s: ReturnType<typeof opened>) => renderObservation(observe(noir, s)).split("\n");
/** The uids of these cards in hand. */
const inHand = (s: ReturnType<typeof opened>, cards: string[]) => enc(s).piles.hand.filter((h) => cards.includes(s.run.deck[h.uid]!.card)).map((h) => h.uid);

describe("rule 183: which steps are open", () => {
  it("the door's beat is open and the next is locked; once the door is through, Sal and the ledger are open together", () => {
    // Tip-Off [lips, key] and Duck [key] put 3 on the door.
    let s = opened(["tip_off", "duck", "jab", "jab", "snoop", "case_file", "gumshoe", "rough_up", "sweet_talk", "duck"]);
    expect(beatsOf(s)).toEqual([["open", ["Past the door"]], ["locked", ["Defeat Big Sal", "The ledger"]]]);
    expect(lines(s)).toContain("  [now]  1. Past the door: 3 of lips or key, 0 of 3");
    expect(lines(s)).toContain("  Together, in any order:");
    expect(lines(s)).toContain("         3. The ledger: 3 of lens or book, 0 of 3");
    s = end(noir, s, inHand(s, ["tip_off", "duck"]));
    expect(beatsOf(s)).toEqual([["done", ["Past the door done"]], ["open", ["Defeat Big Sal", "The ledger"]]]);
    expect(lines(s)).toContain("  [now]  2. Defeat Big Sal: Defeat Big Sal");
    expect(lines(s)).toContain("  [now]  3. The ledger: 3 of lens or book, 0 of 3");
    // Case File [lens, book] and Gumshoe [lens, key]: the ledger fills while Sal stands; the beat stays open on him alone.
    s = end(noir, s, inHand(s, ["case_file", "gumshoe"]));
    expect(beatsOf(s)).toEqual([["done", ["Past the door done"]], ["open", ["Defeat Big Sal", "The ledger done"]]]);
    expect(lines(s)).toContain("No open step takes symbols: symbols spent now are lost (rules 28, 33).");
  });

  it("rule 35: Sal defeated before his beat opened fills his step the moment it opens, and the spend's rest goes on the ledger", () => {
    let s = opened(["jab", "tip_off", "case_file", "duck", "snoop", "jab", "jab", "jab", "jab", "jab"]);
    s = edit(s, (c) => {
      enc(c).enemies.find((e) => e.enemy === "big_sal")!.hp = 1;
    });
    s = play(noir, s, 1, enc(s).enemies.findIndex((e) => e.enemy === "big_sal") + 1);
    expect(enc(s).enemies.some((e) => e.enemy === "big_sal")).toBe(false);
    expect(beatsOf(s)).toEqual([["open", ["Past the door"]], ["locked", ["Defeat Big Sal", "The ledger"]]]);
    // Tip-Off [lips, key], Case File [lens, book] and Duck [key] (a Hunch of 4 kinds adds a wild): the door fills, Sal's step
    // fills as the beat opens, and the lens, the book and the wild go on the ledger.
    s = edit(s, (c) => {
      enc(c).encounterSpendDelta = 1;
    });
    const r = act(noir, s, { t: "endTurn", spend: inHand(s, ["tip_off", "case_file", "duck"]), optionalFirst: false });
    const filled = flat(r.events).flatMap((e) => (e.e === "stepFilled" ? [e.step as string] : []));
    expect(filled.slice(0, 2)).toEqual(["past_the_door", "defeat_big_sal"]);
    expect(r.state.screen.screen).not.toBe("encounter");
  });
});
