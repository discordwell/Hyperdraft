// What a word or a number on the fight's page says is what then happens. Each of these met a player on Hard who had believed
// the page and lost a turn, a bet or health by it (an evening of two runs, 2026-12-24).

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { buildExampleState, cardId, caseId, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { bandOf } from "../../src/encounter/band.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { setHand } from "../../../content-noir/test/verify/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { enc } from "./helpers.ts";

/** A fight on its first turn with these cards in hand. */
function fight(id: string, ids: readonly string[], more: { readonly difficulty?: "hard" | "regular"; readonly relics?: readonly string[] } = {}): GameState {
  const deck = ids.map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
  return buildExampleState(noir, { difficulty: more.difficulty ?? "regular", hp: 70, gold: 99, relics: (more.relics ?? []) as never, flags: [], case: caseId(id), deck, shuffles: [deck.map((d) => d.label)], picks: [], enemies: {} });
}

function open(state: GameState): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: memoryStore(), profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  return store;
}

const INPUTS = { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} };

describe("a swing that is coming as the case closes", () => {
  it("is told by the last step: it lands in most ordinary cases of Hard's later acts and where counsel asks, and nowhere else", () => {
    const says = (id: string, difficulty: "hard" | "regular") => bandOf(enc(open(fight(id, ["jab"], { difficulty }))), INPUTS).beats.map((b) => b.tiles.map((t) => /still lands/.test(t.tip.line) ? "lands" : /stops every swing/.test(t.tip.line) ? "stops" : "").join());
    expect(says("the_bag_man_act2", "hard").at(-1)).toContain("lands");
    expect(says("yes_or_no", "hard").at(-1)).toContain("lands");
    expect(says("the_wire_chief", "hard").at(-1)).toContain("stops");
    expect(says("the_women_at_the_gate", "hard").at(-1)).toContain("stops");
    // Only the step that closes it says so, and nobody is told where it is the same in every case.
    expect(says("yes_or_no", "hard").slice(0, -1).join("")).toBe("");
    for (const [id, difficulty] of [["the_bag_man_act2", "regular"], ["the_ice_house", "hard"]] as const) expect(says(id, difficulty).join(""), id).toBe("");
  });
});

describe("a card that draws", () => {
  /** The first `held` cards of a deck of `ids` in the hand, the first of them upgraded. */
  const holding = (held: number, ids: readonly string[]): GameState => {
    const s = setHand(fight("the_ice_house", ids), Array.from({ length: held }, (_, i) => i + 1));
    s.run.deck[1 as never] = { ...s.run.deck[1 as never]!, tier: 1 };
    return s;
  };
  const drawn = (s: GameState): number => {
    const r = step(noir, s, { t: "play", card: 1 as never, target: null });
    if (!r.ok) throw new Error("Case File is not played");
    return enc(open(r.state)).hand.length - (enc(open(s)).hand.length - 1);
  };
  const DECK = ["case_file", ...Array<string>(6).fill("jab"), ...Array<string>(6).fill("duck")];

  it("says how many it will draw now, and to whoever points at it why it is fewer than is printed", () => {
    for (const [held, n, why] of [
      [5, 3, undefined],
      // Nine held, those in the slots among them, and it goes itself: room for two.
      [9, 2, "Draw 3 cards. Your hand holds 10 cards at most, those you're about to spend too."],
      [10, 1, "Draw 3 cards. Your hand holds 10 cards at most, those you're about to spend too."],
    ] as const) {
      const s = holding(held, DECK);
      const face = enc(open(s)).hand.find((h) => h.card === "case_file")!;
      expect([face.text, face.rule, drawn(s)], `${held} held`).toEqual([`Draw ${n} card${n === 1 ? "" : "s"}. Once a turn.`, why, n]);
    }
    const last = holding(5, DECK.slice(0, 6));
    const face = enc(open(last)).hand.find((h) => h.card === "case_file")!;
    expect([face.text, face.rule, drawn(last)]).toEqual(["Draw 1 card. Once a turn.", "Draw 3 cards. You have only 1 more to draw.", 1]);
  });
});
