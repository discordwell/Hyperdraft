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
    expect(lines(s)).toContain("  [now]  1. Talk terms: Defeat Big Sal, or 2 of lips or key, 0 of 2. When it fills, the next wave comes in.");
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
    // Big Sal's beat is the case's last: no later step can hold a spend (rule 28).
    expect(lines(s)).toContain("No open step takes symbols: symbols spent now are lost (rule 28).");
  });

  // Ruling 10 (2026-12-04): "symbols that no open step takes are held and placed when the next beat opens (they are lost
  // only when the case has no later step that takes them)".
  it("rule 28 on the screen: with a later step to come, the screen says a spend is held, shows what is held, and the held symbols land as the beat opens", () => {
    // The Ledger Cage's beat 3 is Defeat the Ragman beside Dot's page; the rag chute (3 of boot or key) comes after it.
    // Turn 1's hand is five Ducks [key]; turn 2's starts with a Jab.
    let s = start(noir, { case: "the_ledger_cage", deck: ["duck", "duck", "duck", "duck", "duck", "jab", "duck", "duck", "duck", "duck"], hp: 999 });
    s = edit(s, (c) => {
      const steps = enc(c).progress.beats.flatMap((b) => b.steps);
      for (const st of steps.filter((x) => x.key !== "defeat_the_ragman" && x.key !== "out_the_rag_chute")) {
        st.placed = 3;
        st.filled = true;
      }
    });
    expect(lines(s)).toContain("No open step takes symbols: symbols spent now are held for a later step that needs them, the rest lost (rule 28).");
    s = end(noir, s, enc(s).piles.hand.slice(0, 2).map((h) => h.uid));
    expect(screen(noir, s).held).toEqual({ symbols: ["key", "key"], wilds: 0 });
    expect(lines(s)).toContain("  Held for a later step: key, key (placed when the next beat opens, rule 28)");
    // The Ragman falls: his Defeat fills, the chute's beat opens, and the two keys land on it.
    s = edit(s, (c) => void (enc(c).enemies.find((e) => e.enemy === "ragman")!.hp = 1));
    const ragman = enc(s).enemies.find((e) => e.enemy === "ragman")!.uid;
    s = play(noir, s, inHand(s, ["jab"])[0]!, ragman);
    expect(screen(noir, s).held).toEqual({ symbols: [], wilds: 0 });
    expect(beatsOf(s).at(-1)).toEqual(["open", ["Out the rag chute"]]);
    expect(lines(s)).toContain("  [now]  5. Out the rag chute: 3 of boot or key, 2 of 3");
  });

  it("rule 35: Sal defeated before his beat opened fills his step the moment it opens; his talk fills as he falls (ruling 12), and the spend goes on the ledger", () => {
    let s = opened(["jab", "jab", "jab", "tip_off", "case_file", "duck", "duck", "duck", "duck", "duck"]);
    // Both Goons down clears the room, so Sal comes in at once (rule 180).
    s = edit(s, (c) => {
      for (const e of enc(c).enemies) e.hp = 1;
    });
    s = play(noir, s, 1, 1);
    s = play(noir, s, 2, 2);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["big_sal"]);
    s = edit(s, (c) => {
      enc(c).enemies[0]!.hp = 1;
    });
    // Down too: "Talk terms, or put Sal down" fills by its second way, its call brings his collectors, his beat opens and
    // his Defeat step, already true, fills with it (rules 35, 37).
    const k = act(noir, s, { t: "play", card: 3 as never, target: 3 as never });
    expect(flat(k.events).flatMap((e) => (e.e === "stepFilled" ? [e.step as string] : []))).toEqual(["talk_terms", "defeat_big_sal"]);
    s = k.state;
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["goon", "mugger"]);
    expect(beatsOf(s)).toEqual([["done", ["Talk terms done"]], ["open", ["The ledger", "Defeat Big Sal done"]]]);
    // Tip-Off [lips, key] and Case File [lens, book], a Hunch of 4 kinds adding a wild: the lens, the book and the wild go
    // on the ledger, and the lips and key, which no step left takes, are lost (rule 28).
    const r = act(noir, s, { t: "endTurn", spend: inHand(s, ["tip_off", "case_file"]), optionalFirst: false });
    expect(lines(r.state)).toContain("    [now]  2. The ledger: 4 of lens or book, 3 of 4");
  });
});
