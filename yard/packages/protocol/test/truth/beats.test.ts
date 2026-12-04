// Rule 183 on the screen (encounter v2's A3, 2026-12-04; the owner: "For each
// case you have to decide also whether the actions need to be done
// concurrently or they can be done in parallel."): the observation says which
// beat is open, and the text screen marks every step that takes progress now.
// Big Sal's office as encounter v2 6.4 stages it (B1): Talk terms, then the
// ledger beside Defeat Big Sal.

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
  it("the text game's \"Together, in any order:\" header ends where its beat ends (ruling 15): a beat after it stands outside it", () => {
    const room = start(noir, { case: "somebodys_been_in_her_room", deck: ["jab", "duck", "jab", "duck", "snoop", "case_file", "gumshoe", "rough_up", "sweet_talk", "shot_of_rye"] });
    const l = lines(room);
    const at = l.indexOf("  Together, in any order:");
    expect(l.slice(at, at + 4)).toEqual([
      "  Together, in any order:",
      "    [now]  1. Who sent you: 1 of boot or lips, 0 of 1",
      "    [now]  2. The loose floorboard: 2 of lens or book, 0 of 2",
      "         3. Down the stairs: 3 of boot or key, 0 of 3",
    ]);
  });

  it("the talk's beat is open and the next is locked; once the talk is done, the ledger and Sal are open together", () => {
    // Turn 1: Tip-Off [lips, key] fills the talk, and Sal stands (rule 176). Turn 2: Case File [lens, book] and Gumshoe
    // [lens, key] put 3 on the ledger, the key lost. Turn 3: Snoop [lens] fills it while Sal stands.
    let s = opened(["tip_off", "duck", "jab", "jab", "duck", "case_file", "gumshoe", "rough_up", "sweet_talk", "duck", "snoop", "duck", "duck", "duck", "duck"]);
    expect(beatsOf(s)).toEqual([["open", ["Talk terms"]], ["locked", ["The ledger", "Defeat Big Sal"]]]);
    expect(lines(s)).toContain("  [now]  1. Talk terms: 2 of lips or key, 0 of 2. When it fills, the next wave comes in.");
    expect(lines(s)).toContain("  Together, in any order:");
    expect(lines(s)).toContain("           2. The ledger: 4 of lens or book, 0 of 4");
    s = end(noir, s, inHand(s, ["tip_off"]));
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["goon", "goon", "big_sal"]);
    expect(beatsOf(s)).toEqual([["done", ["Talk terms done"]], ["open", ["The ledger", "Defeat Big Sal"]]]);
    expect(lines(s)).toContain("    [now]  2. The ledger: 4 of lens or book, 0 of 4");
    expect(lines(s)).toContain("    [now]  3. Defeat Big Sal: Defeat Big Sal");
    s = end(noir, s, inHand(s, ["case_file", "gumshoe"]));
    expect(lines(s)).toContain("    [now]  2. The ledger: 4 of lens or book, 3 of 4");
    // The ledger fills while Sal stands; the beat stays open on him alone.
    s = end(noir, s, inHand(s, ["snoop"]));
    expect(beatsOf(s)).toEqual([["done", ["Talk terms done"]], ["open", ["The ledger done", "Defeat Big Sal"]]]);
    expect(lines(s)).toContain("No open step takes symbols: symbols spent now are lost (rules 28, 33).");
  });

  it("rule 35: Sal defeated before his beat opened fills his step the moment it opens, and the spend's rest goes on the ledger", () => {
    let s = opened(["jab", "jab", "jab", "tip_off", "case_file", "duck", "duck", "duck", "duck", "duck"]);
    // Both Goons down clears the room, so Sal comes in at once (rule 180); down too, his collectors come in.
    s = edit(s, (c) => {
      for (const e of enc(c).enemies) e.hp = 1;
    });
    s = play(noir, s, 1, 1);
    s = play(noir, s, 2, 2);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["big_sal"]);
    s = edit(s, (c) => {
      enc(c).enemies[0]!.hp = 1;
    });
    s = play(noir, s, 3, 3);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["goon", "mugger"]);
    expect(beatsOf(s)).toEqual([["open", ["Talk terms"]], ["locked", ["The ledger", "Defeat Big Sal"]]]);
    // Tip-Off [lips, key] and Case File [lens, book], a Hunch of 4 kinds adding a wild: the talk fills (its call brings
    // no one, every wave has come), Sal's step fills as the beat opens, and the lens, the book and the wild go on the ledger.
    const r = act(noir, s, { t: "endTurn", spend: inHand(s, ["tip_off", "case_file"]), optionalFirst: false });
    const filled = flat(r.events).flatMap((e) => (e.e === "stepFilled" ? [e.step as string] : []));
    expect(filled).toEqual(["talk_terms", "defeat_big_sal"]);
    expect(beatsOf(r.state)).toEqual([["done", ["Talk terms done"]], ["open", ["The ledger", "Defeat Big Sal done"]]]);
    expect(lines(r.state)).toContain("    [now]  2. The ledger: 4 of lens or book, 3 of 4");
  });
});
