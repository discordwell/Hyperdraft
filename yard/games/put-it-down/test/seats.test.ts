// The middle seat, the fifth of the nine: who falls into the piano from it, what a slide from it counts, and which seats a key speaks of. And his back in the pull.

import { describe, expect, test } from "vitest";
import { engine } from "../client/engine.ts";
import { book } from "../content/index.ts";
import { type Fight, MID, heldBy, people } from "../fight/beam.ts";
import { KEPT } from "../fight/cards.ts";
import { door, seatsHeld, seatsOf, upToDate, whyNot } from "../fight/door.ts";
import { type One, act, landing, wants } from "./landing.ts";

const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
const inside = (f: Fight): readonly string[] => people(f).filter((w) => w.inside !== undefined).map((w) => w.id);
/** These people, all of these keys in the hand, and black keys enough. */
const hand = (who: readonly One[], ...keys: readonly string[]): Fight => ({ ...landing([7, 7], who, keys), hand: keys.map((_, i) => `c${i + 1}`), breath: [9, 9] });

describe("In You Go", () => {
  const many: readonly One[] = [["sitter", MID, 90], ["widow", 7, 90]];
  test("whoever has the middle seat falls into the piano, off everybody's lid and end, and the key that did it strikes nobody", () => {
    const f = act(hand(many, "inyougo"), "play:c1");
    expect([inside(f), place(f, "sitter"), wants(f)]).toEqual([["sitter"], -1, { sitter: 90, widow: 90 }]);
  });
  test("each key played takes 12 more off him than the one before, whatever the key is, and off nobody else", () => {
    let f = act(hand(many, "inyougo", "brace", "grip", "brace"), "play:c1");
    const left = ["c2", "c3", "c4"].map((c) => wants((f = act(f, `play:${c}`)))["sitter"]);
    expect([left, wants(f)["widow"]]).toEqual([[78, 54, 18], 90]);
  });
  test("tuned it is 18, and it goes on counting in the next turn", () => {
    const f = act(act(act(hand([["sitter", MID, 200]], "inyougo+", "brace"), "play:c1"), "play:c2"), "end");
    expect([wants(f)["sitter"], inside(f)]).toEqual([182, ["sitter"]]);
    expect(wants(act({ ...f, hand: ["c2"], gone: ["c1"], pile: [] } as Fight, "play:c2"))["sitter"]).toBe(182 - 36);
  });
  test("he climbs out as the second turn ends, onto the middle seat, or the free one nearest to it", () => {
    const once = act(act(hand([["sitter", MID, 90]], "inyougo"), "play:c1"), "end"), twice = act(once, "end");
    expect([inside(once), once.who[0]!.plan, inside(twice), place(twice, "sitter")]).toEqual([["sitter"], { do: "out" }, [], MID]);
    const taken = { ...once, who: [...once.who, { ...landing([7, 7], [["night", MID, 90]]).who[0]!, uid: "w9" }] };
    expect([place(act(taken, "end"), "night"), [MID - 1, MID + 1].includes(place(act(taken, "end"), "sitter")!)]).toEqual([MID, true]);
  });
  test("in there no pull moves him, and what he would have done he does not do", () => {
    const f = act(hand([["widow", MID, 90], ["sitter", 1, 90]], "inyougo"), "play:c1"), after = act(act(f, "lift:1=5"), "end");
    expect([wants(after)["widow"], wants(after)["sitter"]! < 90, inside(after)]).toEqual([90, true, ["widow"]]);
  });
  test("a floor is not won over his head: at 0 he goes home", () => {
    const f = act(hand([["sitter", MID, 12]], "inyougo", "brace"), "play:c1");
    expect(door.over(f)).toBe(null);
    expect(people(act(f, "play:c2"))).toEqual([]);
  });
  test("with nobody in the middle seat it can't be played, and says so", () => expect(whyNot(hand([["sitter", 1, 90]], "inyougo"), "c1")).toBe("Nobody has the middle seat."));
});

describe("Best Seat in the House", () => {
  const takes = (from: number, ...keys: readonly string[]): number => ((f) => 200 - wants(act(f, "lift:1=5"))["sitter"]!)(keys.reduce((f, _, i) => act(f, `play:c${i + 1}`), hand([["sitter", from, 200]], ...keys)));
  test("a slide that begins on the middle seat or right beside it counts four times, and none from further out", () => {
    expect([MID, MID + 1, MID - 1, MID + 2, MID - 2].map((p) => takes(p, "bestseat") / takes(p))).toEqual([4, 4, 4, 1, 1]);
  });
  test("whoever got on at an end is on one of its seats after a Shove", () => {
    for (const from of [0, 1, 7, 8]) expect(seatsHeld(act(hand([["sitter", from, 200]], "bestseat"), "play:c1"))).toContain(place(act(hand([["sitter", from, 200]], "shove"), "play:c1@w1"), "sitter"));
  });
  test("a second one can't be played while the first one holds, a tuned one neither", () => {
    const f = act(hand([["sitter", 1, 90]], "bestseat", "bestseat", "bestseat+"), "play:c1");
    expect([whyNot(f, "c2"), whyNot(f, "c3")]).toEqual(["It holds already.", "It holds already."]);
  });
});

describe("Put Your Back into It", () => {
  test("every slide counts a place more for each strength he has, twice as many tuned, and he carries nothing this turn", () => {
    const base = hand([["sitter", 1, 400]], "yourback", "brace"), pulled = (f: Fight): number => 400 - wants(act(f, "lift:1=5"))["sitter"]!;
    const once = act(base, "play:c1"), plus = act(hand([["sitter", 1, 400]], "yourback+", "brace"), "play:c1"), each = 2;
    expect(heldBy(once, 0)).toBe(0);
    expect(pulled(once) - pulled(base)).toBe(6 * each);
    expect((pulled(plus) - pulled(base)) / (pulled(once) - pulled(base))).toBe(2);
    expect([heldBy(once, 1), heldBy(act(once, "end"), 0)]).toEqual([heldBy(base, 1), 6]);
  });
  test("a crate under his end carries on, and strength a key gives him goes into the pull", () => {
    const f = act(hand([["sitter", 1, 400]], "prop", "yourback", "brace"), "play:c1@e0"), pulled = (g: Fight): number => 400 - wants(act(g, "lift:1=5"))["sitter"]!;
    const with2 = act(f, "play:c2");
    expect(heldBy(with2, 0)).toBe(heldBy(f, 0) - 6);
    expect(pulled(act(with2, "play:c3"))).toBeGreaterThan(pulled(with2));
  });
});

describe("the nine seats", () => {
  test("a key that moves somebody speaks of the seat he stops on, one that asks for a seat of that one, and any other of none", () => {
    const f = hand([["sitter", 1, 90], ["widow", 8, 90]], "shove", "inyougo", "bestseat+", "brace");
    expect([seatsOf(f, "c1", act(f, "play:c1@w1")), seatsOf(f, "c1", null), seatsOf(f, "c2", null), seatsOf(f, "c3", null), seatsOf(f, "c4", null)]).toEqual([[MID], [], [MID], [MID - 1, MID, MID + 1], null]);
  });
  test("those of the Best Seat hold for the fight, and the middle one while In You Go lies in the hand", () => {
    const f = hand([["sitter", 1, 90]], "bestseat", "inyougo");
    expect([seatsHeld(f), seatsHeld({ ...f, hand: ["c1"] }), seatsHeld({ ...act(f, "play:c1"), hand: [] })]).toEqual([[MID], [], [MID - 1, MID, MID + 1]]);
  });
});

describe("keys that are no longer to be had", () => {
  const fresh = engine.newRun({ seed: 3, difficulty: "regular", variant: null }, engine.profiles.fresh);
  test("Let It Hang is never offered or sold, and a run that was saved with it plays it as before", () => {
    expect(KEPT).not.toContain("drop");
    expect(book.cards["drop"]!.rarity).toBe("starter");
    const f = hand([["sitter", 4, 90]], "drop");
    expect(whyNot(f, "c1")).toBe(null);
    const saved = { ...fresh, deck: [...fresh.deck, { uid: "c99", id: "drop", level: 1 }] };
    expect(engine.migrateSave!(JSON.parse(JSON.stringify(saved)), "", "")).toEqual(saved);
  });
  test("a fight that was saved before the seat and his back were in it goes on where it stood", () => {
    let s = fresh;
    for (let n = 0; n < 60 && !(s.place.at === "fight" && s.place.fight !== null && (s.place.fight as Fight).turn > 1); n++) {
      const legal = engine.legal(engine.observe(s)).map((l) => l.key as string), r = engine.step(s, (legal.find((k) => k === "f:end") ?? legal[0]!) as never);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    const fight = (s.place as { readonly fight: Fight }).fight, { seat: _seat, ...stay } = fight.stay, { back: _back, ...just } = fight.just;
    expect(fight.turn).toBeGreaterThan(1);
    const old = JSON.parse(JSON.stringify({ ...s, place: { ...s.place, fight: { ...fight, stay, just } } }));
    expect((engine.migrateSave!(old, "", "") as typeof s).place).toEqual(s.place);
    expect(upToDate({ ...fight, stay, just } as unknown as Fight)).toEqual(fight);
  });
});
