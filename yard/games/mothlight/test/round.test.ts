// Round She Goes (2026-12-24): while the energy left counts as 1, what a card aims at one foe goes to every foe.

import { describe, expect, it } from "vitest";
import { cardUid, faceNow, needsTarget } from "../../../packages/core/src/index.ts";
import { GONE, cardKey, cards } from "../content/cards.ts";
import { game } from "../content/index.ts";
import { wickOf } from "../mechanics/wick.ts";
import { enc, fight, flame, hand, legal, lost, marks, page, play, says, withEnergy } from "./table.ts";

const FILL = ["fold", "fold", "fold", "fold", "fold"];
/** The Power in play, then this much energy, and the card as card 2 of the hand. */
const lit = (energy: number, card: string, set: Parameters<typeof fight>[1] = {}, power = "goesround") => withEnergy(play(withEnergy(fight([power, card, ...FILL], { room: "1_pool", ...set }), 9), "play:1"), energy);
/** What each foe has of its own that a card can change. */
const each = (s: ReturnType<typeof fight>) => enc(s).enemies.map((e) => ({ hp: e.maxHp - e.hp, block: e.block, statuses: e.statuses, still: e.intent?.hesitate ?? false }));

describe("Round She Goes", () => {
  it("gives 2 Fireflies, and the card that leaves 1 energy hits every foe", () => {
    expect(hand(lit(2, "ember")).filter((n) => n === "Firefly")).toHaveLength(2);
    expect(lost(play(lit(2, "ember"), "play:2:e1"))).toEqual([11, 11]);
    // Held on 1 it leaves 0, and goes to the one it is aimed at.
    expect(lost(play(lit(1, "ember"), "play:2:e1"))).toEqual([11, 0]);
    expect(lost(play(lit(3, "ember"), "play:2:e1"))).toEqual([11, 0]);
  });
  it("upgraded, does it on 2 energy as well, and Smoulder has 0 count", () => {
    expect(lost(play(lit(3, "ember", {}, "goesround+"), "play:2:e1"))).toEqual([11, 11]);
    expect(lost(play(lit(2, "ember", {}, "goesround+"), "play:2:e1"))).toEqual([11, 11]);
    const s = play(withEnergy(fight(["goesround", "ember", "smoulder", ...FILL], { room: "1_pool" }), 9), "play:1", "play:3");
    expect(lost(play(withEnergy(s, 1), "play:2:e1"))).toEqual([11, 11]);
  });
  it("gives you your share once", () => {
    const buoy = play(lit(2, "buoy+"), "play:2:e1");
    expect([marks(buoy, 0), marks(buoy, 1), flame(buoy)]).toEqual([{ exposed: 2, bleeding: 5 }, { exposed: 2, bleeding: 5 }, 2]);
  });
  it("asks about the foe it was aimed at where a card asks whether it fell", () => {
    const s = (aim: string) => page(play(lit(2, "diver", { foes: [10, 400] }), `play:2:${aim}`)).energy;
    expect([s("e1"), s("e2")]).toEqual([2, 1]);
  });
  it("does it both times for a card that happens twice, and for what it sets for next turn", () => {
    const twice = play(withEnergy(fight(["goesround", "twins", "ember", ...FILL], { room: "1_pool" }), 9), "play:1", "play:2");
    expect(lost(play(withEnergy(twice, 2), "play:3:e1"))).toEqual([30, 30]);
    const later = play(lit(2, "under+"), "play:2:e1");
    expect(enc(later).delayed.map((l) => JSON.stringify(l.effect).includes("chosen"))).toEqual([false]);
  });

  /** Every card that is for one foe, on both its sides. */
  const aimed = cards.filter((c) => c.type !== "junk" && !GONE.includes(c.id)).flatMap((c) => ["", "+"].map((up) => c.id.replace("moth_", "") + up)).filter((key) => {
    const s = fight([key, ...FILL]), face = faceNow({ game, run: s.run, enc: enc(s) } as never, cardUid(1));
    return face !== null && needsTarget(face);
  });
  it.each(aimed)("%s does the same to both of two foes alike, and says so before", (key) => {
    const s = lit(9, key), { cost } = page(s).hand.find((c) => c.uid === cardUid(2))!;
    withEnergy(s, cost! + 1);
    for (const e of enc(s).enemies) Object.assign(e, { block: 6, enemy: enc(s).enemies[0]!.enemy, intent: structuredClone(enc(s).enemies[0]!.intent), statuses: { ...e.statuses, grit: 3, bleeding: 4 } });
    const name = game.content.cards[cardKey(key.replace("+", ""))]!.name, words = says(s, name);
    expect(legal(s).filter((k) => k.startsWith("play:2"))).toEqual(["play:2:e1", "play:2:e2"]);
    let out = play(s, "play:2:e1");
    while (enc(out).pending !== null) out = play(out, legal(out)[0]!);
    const [one, other] = each(out);
    if (!key.startsWith("prism")) expect(other).toEqual(one);
    expect(each(s)[0]).not.toEqual(one);
    if (key.startsWith("prism")) return;
    expect(wickOf(page(s))!.beams).toContain(cardUid(2));
    expect(words).toMatch(/[Ee]very foe|They bleed/);
    expect(words).not.toMatch(/\b[Aa] foe\b|[Ii]t bleeds|its Bleeding\./);
    // On 1 more energy it is for one foe, and says that.
    expect(says(withEnergy(s, cost! + 2), name)).not.toMatch(/Deal [^.]*to every foe/);
  });
});
