// The keys that play a card of a hand a game draws itself (src/ui/hand/keys.ts), by the shared hand's own rule.

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../src/game.ts";
import { keyDoes, type HandRow } from "../src/ui/hand/keys.ts";

const play = (key: string, target: number | null) => ({ key: key as ActionKey, target });
/** Five places: a scare with two things to go to, a hole where a card was played, a Duck, a card that can't be played, and one thing's card. */
const PLAYS: Readonly<Record<number, HandRow["playsOf"] extends (uid: number) => infer P ? P : never>> = { 11: [play("play:11:7", 7), play("play:11:8", 8)], 13: [play("play:13", null)], 14: [], 15: [play("play:15:7", 7)] };
const row = (aim: number | null, choosing = false): HandRow => ({ at: [11, undefined, 13, 14, 15], aim, playsOf: (uid) => PLAYS[uid]!, choosing });

describe("the keys that play a card", () => {
  it("pick the card in a number's place, and put it back by the same number", () => {
    expect(keyDoes("1", row(null))).toEqual({ t: "pick", uid: 11 });
    expect(keyDoes("3", row(11))).toEqual({ t: "pick", uid: 13 });
    expect(keyDoes("1", row(11))).toEqual({ t: "drop", uid: 11 });
  });

  it("play the card held where it goes one way, and else go between the things it can go to", () => {
    expect(keyDoes("Enter", row(13))).toEqual({ t: "play", key: "play:13" });
    expect(keyDoes("Enter", row(15))).toEqual({ t: "play", key: "play:15:7" });
    expect(keyDoes("Enter", row(11))).toEqual({ t: "place", step: 0 });
    expect([keyDoes("ArrowRight", row(11)), keyDoes("ArrowLeft", row(11))]).toEqual([{ t: "place", step: 1 }, { t: "place", step: -1 }]);
  });
});
