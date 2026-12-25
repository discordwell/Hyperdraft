// The parts of the wiki's frame that decide something: where a name and an answer stand, what a foe's next turns are, what is
// lit on a page and as what, and where the page itself stands meanwhile.

import { readFileSync } from "node:fs";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CardEntry, Entries, FightRow, FoeEntry, TurnSign } from "../../wiki/src/entries.ts";
import { ALL_SEEN, noEntries, wayAt } from "../../wiki/src/entries.ts";
import { ON_PAPER } from "../../wiki/src/plan/look.ts";
import { few, listWide, unsaid } from "../src/wiki/frame/bits.tsx";
import { resultsOf } from "../src/wiki/frame/Found.tsx";
import { addressOf, apartIn, madeOf, placeFrom, shutBy } from "../src/wiki/frame/made.ts";
import { besides, fewTurns, nowSaid, sheetAt } from "../src/wiki/frame/Peek.tsx";
import { costOf, pageWide } from "../src/wiki/frame/pages/cards.tsx";
import { unstopped } from "../src/wiki/frame/pages/foes.tsx";
import { namedAs, namesAt, readingOrder, tagOf } from "../src/wiki/frame/Table.tsx";
import { ENTRIES } from "../src/wiki/entries.ts";
import type { LitKind, LitThing } from "../src/wiki/lit.ts";
import { cardsIn, moreLit, pilesIn, standsAt, standsIn, together } from "../src/wiki/lit.ts";
import { kindOf, readOn } from "../src/wiki/lit-read.ts";
import { reading } from "../src/wiki/frame/state.ts";
import { entryPages, hasPage, setFramed } from "../src/wiki/pages.ts";
import { textFactor } from "../src/theme/text.ts";
import { ROOM, holeOf, railOf, stoodBack, wikiForm } from "../src/wiki/room.ts";
import type { WikiState } from "../src/wiki/store.ts";
import { planSheet } from "../src/wiki/Planned.tsx";
import { overShelf } from "../src/wiki/frame/Root.tsx";
import { WikiFrameView, stepAmong } from "../src/wiki/frame/Frame.tsx";
import { BoxContext } from "../src/app/box.ts";
import type { CardFace, WikiFrame } from "../src/game.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, render, tagsWith, testStore } from "./helpers.ts";

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
const meets = (a: { x: number; y: number; w: number; h: number }, b: typeof a): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("a card on the page", () => {
  // Regression (2026-12-24): Delve! deals its cards at tier 1, and the wiki showed the hand as if each card were raised once.
  it("is read with the face it has there, in a game that counts its tiers from 1 too", () => {
    const from = (first: number) => [0, 1, 2, 3].map((n) => ({ tier: first + n }));
    expect([1, 2, 4].map((tier) => stepAmong(from(1), { upgraded: false, tier }))).toEqual([0, 1, 3]);
    expect([0, 1].map((tier) => stepAmong(from(0), { upgraded: tier > 0, tier }))).toEqual([0, 1]);
    expect([false, true].map((upgraded) => stepAmong([{}, {}], { upgraded }))).toEqual([0, 1]);
  });
});

describe("the names on the lit page", () => {
  const room = { w: 1400, h: 800 };

  it("stand under a foe, and on the seam over its plate where a card of the hand lies there", () => {
    const foe = { w: 120, h: 22, of: box(600, 300, 240, 260), seam: 500, foe: true };
    expect(namesAt([foe], [], room)).toEqual([{ x: 660, y: 562 }]);
    const card = box(560, 555, 208, 200);
    expect(namesAt([foe], [card], room)).toEqual([{ x: 660, y: 477 }]);
  });

  it("never stand on each other where there is another place", () => {
    const names = [300, 360].map((x) => ({ w: 130, h: 22, of: box(x, 300, 100, 80), foe: false }));
    const [one, other] = namesAt(names, [], room).map((p, i) => ({ ...p, w: names[i]!.w, h: names[i]!.h }));
    expect(meets(one!, other!)).toBe(false);
  });

  // Regression (2026-12-24, Last Train): a foe's name lay over the first small sign on the edge of its plate.
  it("stand beside a sign on the plate's edge, and still at the foe", () => {
    const [at] = namesAt([{ w: 160, h: 26, of: box(600, 300, 240, 260), seam: 500, foe: true }], [box(560, 555, 208, 200), box(612, 484, 30, 30), box(560, 250, 320, 44)], room);
    expect(at).toEqual({ x: 644, y: 473 });
  });

  // Regression (2026-12-24, Last Train on a phone): the plates stand in a row under the figures and not each under its own.
  it("stand each at its own small figure, off the plates and off each other", () => {
    const figures = [box(335, 200, 47, 47), box(427, 200, 47, 47), box(513, 200, 84, 47)], plates = [205, 337, 470].map((x) => box(x, 250, 128, 21)), size = [{ w: 95, h: 17 }, { w: 95, h: 17 }, { w: 125, h: 17 }];
    const at = namesAt(figures.map((of, i) => ({ ...size[i]!, of, foe: true })), plates, room).map((p, i) => ({ ...p, ...size[i]! }));
    at.forEach((a, i) => {
      expect(Math.abs(a.x + a.w / 2 - (figures[i]!.x + figures[i]!.w / 2))).toBeLessThan(12);
      expect([...plates, ...at.filter((b) => b !== a)].some((b) => meets(a, b))).toBe(false);
    });
  });

  // Regression: over an office and a shop "HP" and "Money" lay on the very numbers they name.
  it("cover no number: not their own thing's, and not the one under it", () => {
    const row = (y: number) => ({ w: 34, h: 25, of: box(170, y, 170, 62), reads: [box(230, y + 4, 60, 54)], foe: false });
    const names = [row(150), row(214)], at = namesAt(names, [], room).map((p) => ({ ...p, w: 34, h: 25 }));
    for (const name of at) for (const { reads } of names) expect(meets(name, reads[0]!)).toBe(false);
    expect(meets(at[0]!, at[1]!)).toBe(false);
  });

  it("stay on the page", () => {
    expect(namesAt([{ w: 200, h: 22, of: box(-20, 770, 60, 60), foe: true }], [], room)).toEqual([{ x: 0, y: 746 }]);
  });

  it("are written on what does not say it itself, and once", () => {
    const thing = (kind: "foe" | "thing" | "card" | "sign", wears = "") => ({ to: "x:1", kind, wears });
    expect(tagOf(thing("thing"), "Locomotive", false, undefined)).toBe("Locomotive");
    expect(tagOf(thing("thing"), "Locomotive", true, undefined)).toBeNull();
    expect(tagOf(thing("foe"), "Heeler", true, undefined)).toBeNull();
    expect(tagOf(thing("thing", "END TURN 3"), "End turn", false, undefined)).toBeNull();
    expect(tagOf(thing("thing", "Remove a card 75"), "Shop", false, undefined)).toBeNull();
    expect(tagOf(thing("thing", "75 / 80"), "Health", false, undefined)).toBe("Health");
    expect(tagOf(thing("foe", "In the way 39"), "Heeler", false, undefined)).toBe("Heeler");
    expect(tagOf(thing("card"), "Brace", false, undefined)).toBeNull();
    expect(tagOf(thing("sign"), "Block", false, undefined)).toBeNull();
    expect(tagOf(thing("thing"), "Heat", false, ["x:1"])).toBeNull();
  });

  // Regression (2026-12-24, Last Train on a phone): a foe's plate stands apart from its figure there, and each of three foes was named twice.
  it("name each of two foes of a kind, and a foe once whose plate stands apart from it", () => {
    const things = [{ who: "e2" }, { who: "e3" }, { who: "e2" }, {}, {}].map((t) => ({ to: "e:model", kind: "foe" as const, ...t }));
    expect(new Set(things.map(namedAs)).size).toBe(4);
    expect(namedAs(things[0]!, 0)).toBe(namedAs(things[2]!, 2));
    expect(namedAs({ to: "t:carriage", kind: "thing" }, 0)).toBe(namedAs({ to: "t:carriage", kind: "thing" }, 1));
  });

  // Regression: the office's bed, lamp and deck were lit with no name, for a label nobody sees until he points there was taken for one.
  it("are missing only where the thing's own words can be seen", () => {
    const text = (textContent: string) => ({ nodeType: 3, textContent });
    const part = (opacity: string, ...childNodes: readonly object[]) => ({ nodeType: 1, opacity, childNodes, getBoundingClientRect: () => ({ width: 40 }) });
    const label = part("0", text("REST")), bed = part("1", label, part("1", text("$75"))) as unknown as Element;
    vi.stubGlobal("getComputedStyle", (e: { readonly opacity: string }) => ({ opacity: e.opacity }));
    expect(readOn(bed)).toBe("$75");
    label.opacity = "1";
    expect(readOn(bed)).toBe("REST $75");
    vi.unstubAllGlobals();
  });

  it("are gone through by the keys as one reads", () => {
    expect(readingOrder([box(500, 400, 50, 50), null, box(10, 12, 50, 50), box(300, 20, 50, 50), box(20, 410, 50, 50)])).toEqual([2, 3, 4, 0]);
  });
});

describe("an answer beside a thing", () => {
  const room = { w: 1400, h: 800 }, size = { w: 300, h: 240 };
  it("stands at the side of what is large and under what is small, and hides neither", () => {
    expect(besides(box(400, 200, 240, 260), size, room)).toEqual({ x: 652, y: 210 });
    expect(besides(box(1100, 200, 240, 260), size, room)).toEqual({ x: 788, y: 210 });
    expect(besides(box(400, 100, 60, 24), size, room)).toEqual({ x: 280, y: 136 });
    expect(besides(box(400, 700, 60, 24), size, room)).toEqual({ x: 280, y: 448 });
  });

  // Regression (Only Skating on a phone, 2026-12-24): a foe's answer lay under the deck, the map and the wiki's own sign, and "12 health" could not be read.
  it("keeps clear of the signs in the corner, and stands beside a small thing it has no room over or under", () => {
    const phone = { w: 844, h: 390 }, corner = { w: 196, h: 40 }, tall = { w: 340, h: 370 };
    for (const near of [box(487, 95, 90, 36), box(673, 95, 90, 36), box(647, 232, 145, 38), box(600, 80, 130, 150), box(700, 300, 40, 40)]) {
      const at = { ...besides(near, tall, phone, corner), ...tall };
      expect([at.x + at.w <= phone.w - corner.w || at.y >= corner.h, meets(at, near), at.x >= 0]).toEqual([true, false, true]);
    }
    expect(besides(box(660, 60, 60, 24), { w: 200, h: 90 }, phone, corner)).toEqual({ x: 590, y: 96 });
    expect(besides(box(700, 6, 60, 60), { w: 200, h: 300 }, phone, corner)).toEqual({ x: 630, y: 78 });
  });

  it("says what the page says of a thing now, where the wiki's own words do not, and never how it is pressed", () => {
    const thing = (says: string) => ({ to: "t:x", kind: "thing" as const, parts: [], title: "", wears: "", says });
    expect(nowSaid(thing("It burns off next turn.\nDrag it onto a carriage."), "Fire burns.")).toBe("It burns off next turn.");
    expect(nowSaid(thing("Fire burns"), "Fire: Fire burns. It does.")).toBeNull();
    expect(nowSaid(null, "Fire")).toBeNull();
  });
});

describe("a phone held upright", () => {
  const phone = { w: 390, h: 844 };
  it("has a form of its own, whatever its host takes it for, and nothing else has", () => {
    expect([phone, { w: 430, h: 932 }, { w: 360, h: 740 }].map((box) => wikiForm(box, "phone"))).toEqual(["tall", "tall", "tall"]);
    expect([wikiForm({ w: 844, h: 390 }, "phone"), wikiForm({ w: 1440, h: 900 }, "desk"), wikiForm({ w: 600, h: 700 }, "desk"), wikiForm({ w: 768, h: 1024 }, "desk")]).toEqual(["phone", "desk", "desk", "desk"]);
  });

  it("keeps the page under the wiki whole between the line and the foot, and in the foot while something is read", () => {
    const { line, foot } = ROOM.tall, table = stoodBack("table", phone, "phone"), rail = stoodBack("rail", phone, "phone");
    expect([table.y >= line, table.y + phone.h * table.k <= phone.h - foot, table.x >= 0, table.x + phone.w * table.k <= phone.w]).toEqual([true, true, true, true]);
    expect([rail.y > phone.h - foot, rail.y + phone.h * rail.k < phone.h, Math.round(phone.h * rail.k)]).toEqual([true, true, holeOf(phone, "phone")]);
  });

  it("has the short answer on the foot or hung from the line, where the thing it explains stays in sight", () => {
    const { line, foot } = ROOM.tall, low = phone.h - foot;
    expect(sheetAt(box(40, 200, 120, 150), 300, phone)).toMatchObject({ y: low - 300, hangs: false });
    expect(sheetAt(box(40, 620, 70, 120), 300, phone)).toMatchObject({ y: line, hangs: true });
    // Higher than the room beside the thing: as high as that, and the rest is slid to.
    const long = sheetAt(box(40, 200, 120, 200), 700, phone);
    expect([long.hangs, long.y > 400, long.y + long.most]).toEqual([false, true, low]);
  });
});

// Regression: beside two rats a Goon was left out of what a turn takes, for which of his blows comes is luck.
describe("what a turn takes if nothing of it is stopped", () => {
  it("counts whoever's blow is luck by the least and the most of them", () => {
    const hit = (takes: number) => ({ signs: [], takes });
    const rat = { foe: "rat", regular: { turns: [hit(0), hit(3), hit(6)] } }, goon = { foe: "goon", regular: { turns: [hit(0)], then: { line: "One of these.", moves: [hit(9), hit(4)] } } };
    expect(unstopped([rat, goon] as unknown as readonly FightRow[], false, 3)).toEqual([{ takes: 0, most: 0, other: 0 }, { takes: 7, most: 12, other: 0 }, { takes: 10, most: 15, other: 0 }]);
  });
});

describe("the next turns of a foe", () => {
  const sign = (s: string, n: number): TurnSign => ({ sign: s, n: `${n}`, say: `${n}.` });
  const course = (...ns: readonly number[]) => ({ turns: ns.map((n) => ({ signs: [sign("hit", n)] })) });
  const row = (foe: string, ...ns: readonly number[]): FightRow => ({ foe, regular: course(...ns), hard: course(...ns.map((n) => n * 2)) }) as FightRow;
  const foe = { id: "a", name: "A", act: 1, hp: "10", fights: ["one"] } as unknown as FoeEntry;
  const w = madeOf({ ...noEntries({ id: "x", title: "X" }), foes: [foe], fights: [{ id: "one", name: "One", act: 1, kind: "first", rows: [row("a", 5, 6, 7, 8, 9)] }] } as unknown as Entries);
  const numbers = (got: ReturnType<typeof fewTurns>) => got.turns.map((t) => Number(t.signs[0]!.n));

  it("begin with what stands over it, and go on where the fight has come to", () => {
    const got = fewTurns(w, foe, false, { id: "one", turn: 2 }, [sign("hit", 4)]);
    expect([got.now, numbers(got)]).toEqual([true, [4, 7, 8, 9]]);
  });
  it("are only what stands over it where its book says another turn", () => {
    const got = fewTurns(w, foe, false, { id: "one", turn: 2 }, [sign("guard", 4)]);
    expect([got.now, numbers(got)]).toEqual([true, [4]]);
  });
  it("are its first ones where it is not in the fight, as hard as the run is", () => {
    expect(numbers(fewTurns(w, foe, false, null, null))).toEqual([5, 6, 7, 8]);
    const hard = fewTurns(w, foe, true, null, null);
    expect([hard.now, numbers(hard)]).toEqual([false, [10, 12, 14, 16]]);
  });
  // Regression (Only Skating, 2026-12-24): of a foe that waits here and then hits for 23 it was said that he hits for 3 from the first turn on, as in another fight.
  it("are those of the fight it stands in, and where each fight has its own order, only what it does", () => {
    const one = w.e.fights[0]!, two = madeOf({ ...w.e, foes: [{ ...foe, fights: ["one", "two"] }], fights: [one, { ...one, id: "two", rows: [row("a", 0, 23)] }, { ...one, id: "three", rows: [] }] } as unknown as Entries);
    const at = two.e.foes[0]!, told = (got: ReturnType<typeof fewTurns>) => [numbers(got), got.any.map((t) => Number(t.signs[0]!.n))];
    expect(told(fewTurns(two, at, false, { id: "two", turn: 1 }, null))).toEqual([[0, 23], []]);
    expect([null, { id: "three", turn: 1 }].map((fight) => told(fewTurns(two, at, false, fight, null)))).toEqual([[[], [5, 6, 7, 8, 9, 0]], [[], [5, 6, 7, 8, 9, 0]]]);
  });
  // Harrow's Goon: its page told one turn, and what he does from the second on was left out.
  it("end with the moves it makes one of, as the luck falls, once no turn is sure any more", () => {
    const some = [{ name: "Punch", signs: [sign("hit", 9)] }, { name: "Grab", signs: [sign("hit", 4)] }];
    const luck = madeOf({ ...w.e, fights: [{ ...w.e.fights[0]!, rows: [{ foe: "a", regular: { turns: [{ signs: [sign("wait", 0)] }], then: { line: "", moves: some } } }] }] } as unknown as Entries);
    expect(fewTurns(luck, foe, false, null, null).any).toEqual(some);
    expect(fewTurns(luck, foe, false, { id: "one", turn: 3 }, [sign("hit", 9)])).toMatchObject({ now: true, any: some });
    expect(fewTurns(w, foe, false, { id: "one", turn: 2 }, [sign("guard", 4)]).any).toEqual([]);
  });
});

describe("what the frame takes from a game", () => {
  it("sorts by a number beside a cost that is written in signs", () => {
    const card = (...tiers: readonly { cost?: string; worth?: number }[]) => ({ id: "a", name: "A", kind: "", tiers: tiers.map((t) => ({ text: [], ...t })) }) as unknown as CardEntry;
    expect(costOf(card({ cost: "2" }, { cost: "1" }), true)).toBe("1");
    expect(costOf(card({ cost: "2" }, {}), true)).toBe("2");
    expect(costOf(card({ cost: "{1}{B}{B}", worth: 3 }), false)).toBe("3");
    expect(costOf(card({}), false)).toBe("");
  });

  it("holds back what waits, and nothing from a client that has no runs", () => {
    const late = { waits: { act: 3, met: ["a"] } };
    expect(shutBy(late, { act: 1, met: new Set() }, new Set(), "e:a")).toBe("met");
    expect(shutBy(late, { act: 1, met: new Set() }, new Set(["e:a"]), "e:a")).toBeNull();
    expect(shutBy(late, ALL_SEEN, new Set(), "e:a")).toBeNull();
  });

  it("finds a place by its address", () => {
    const w = madeOf({ ...noEntries({ id: "x", title: "X" }), foes: [{ id: "town_model", name: "Model T-Bone", act: 1, hp: "1", fights: [] }] } as unknown as Entries);
    expect(placeFrom(w, null)).toEqual({ on: "table" });
    expect(placeFrom(w, "/foes/town-model")).toMatchObject({ on: "entry", to: "e:town_model" });
    expect(placeFrom(w, "e:town_model")).toMatchObject({ on: "entry", to: "e:town_model" });
    expect(placeFrom(w, "/nowhere/at-all")).toEqual({ on: "nothing" });
  });

  it("finds one way of an event by its address, and writes it", () => {
    const w = madeOf({ ...noEntries({ id: "x", title: "X" }), events: [{ id: "stairs", name: "The Stairs", kind: "", ways: [{ id: "down", name: "Down", gives: "He falls." }] }] });
    const page = wayAt("v:stairs", "down"), at = addressOf(w, page);
    for (const from of [page, at]) expect(placeFrom(w, from), from).toMatchObject({ on: "entry", to: "v:stairs", way: "down" });
    expect(placeFrom(w, "v:stairs")).toMatchObject({ on: "entry", to: "v:stairs", way: null });
  });

  // Regression (2026-12-24): a game's map led from an Unknown stop to the word, which says that one does not know what it is;
  // the events that can stand there were on the stop's page, and nothing led to it.
  it("opens the stop where a word names one, whichever way one comes to it, and finds the two as one", () => {
    const e = { ...noEntries({ id: "x", title: "X" }), words: [{ id: "unknown", name: "unknown", short: "You see when you get there." }, { id: "elite", name: "Elite", short: "A hard fight." }], stops: [{ id: "unknown", name: "Unknown", line: "An event.", word: "unknown" }, { id: "hard", name: "A hard case", line: "It pays more.", word: "elite" }], moved: { "u:stops.unknown": "t:unknown" } } as unknown as Entries;
    const w = madeOf(e);
    for (const from of ["t:unknown", "/words/unknown", "u:stops.unknown", "s:unknown"]) expect(placeFrom(w, from), from).toMatchObject({ on: "entry", to: "s:unknown" });
    // One of another name says something of its own.
    expect(placeFrom(w, "t:elite")).toMatchObject({ on: "entry", to: "t:elite" });
    expect(resultsOf(w, "unknown", ALL_SEEN, new Set())!.order.map((r) => r.to)).toEqual(["s:unknown"]);
  });
});

describe("the page under the wiki", () => {
  it("stands whole between the rail and the line, and small over the tabs while something is read", () => {
    const desk = { w: 1665, h: 900 }, at = stoodBack("table", desk, "desk"), small = stoodBack("rail", desk, "desk");
    expect(at.x + desk.w * at.k).toBeLessThanOrEqual(desk.w);
    expect(at.y + desk.h * at.k).toBeLessThanOrEqual(desk.h);
    expect(at.k).toBeGreaterThan(0.9);
    expect(desk.w * small.k).toBeCloseTo(104);
  });

  // Regression (a stranger on a phone, 2026-12-24): the names on the shelf stayed small at Largest, for the longest of them filled it.
  it.each([["desk", { w: 1440, h: 900 }], ["phone", { w: 844, h: 390 }]] as const)("has a shelf as much wider as the words are larger, the page beside it and its hole in the middle, on a %s", (form, box) => {
    const at = (text: string | null) => (vi.stubGlobal("document", { documentElement: { getAttribute: () => text } }), { rail: railOf(form), table: stoodBack("table", box, form), hole: stoodBack("rail", box, form) });
    const [normal, largest] = [at(null), at("largest")];
    vi.unstubAllGlobals();
    expect([normal.rail, largest.rail / normal.rail]).toEqual([ROOM[form].rail, expect.closeTo(textFactor("largest"))]);
    for (const { rail, table, hole } of [normal, largest]) {
      const wide = box.w * hole.k;
      expect([table.x >= rail, table.x + box.w * table.k <= box.w, Math.abs(hole.x - (rail - hole.x - wide)) < 0.01]).toEqual([true, true, true]);
    }
    expect(largest.hole.k).toBe(normal.hole.k);
  });

  const el = (x: number, y: number, w: number, h: number, isConnected = true) => ({ isConnected, getBoundingClientRect: () => ({ left: x, top: y, right: x + w, bottom: y + h, width: w, height: h }) }) as unknown as Element;
  const page = { left: 100, top: 50, width: 800 };

  it("tells where a thing stands in its own px, with the seam where a figure's plate begins", () => {
    const foe = { parts: [[el(300, 150, 200, 200)], [el(320, 340, 160, 40)], [el(380, 120, 40, 20)]] };
    expect(standsAt(foe, page, 1600)).toEqual({ x: 400, y: 140, w: 400, h: 520, seam: 580, signs: [box(440, 580, 320, 80), box(560, 140, 80, 40)] });
    expect(standsAt({ parts: [[el(300, 150, 200, 200)]] }, page, 800)).toEqual({ x: 200, y: 100, w: 200, h: 200 });
  });


  // Regression (2026-12-24, the Beast on a phone): "CAGE" lay over the count of its bars.
  it("keeps a thing's name off the numbers that stand in its box, which take no touch of their own there", () => {
    const at = (left: number, top: number, width: number, height: number) => ({ r: { left, top, width, height } });
    const cage = at(209, 172, 87, 96), plate = at(210, 233, 86, 34), away = at(359, 233, 114, 34);
    expect(standsIn(cage.r, [cage, plate, away])).toEqual([plate]);
    const [name] = namesAt([{ w: 33, h: 16, of: box(209, 172, 87, 96), foe: false }], [box(210, 233, 86, 34), box(179, 272, 68, 43), box(249, 272, 68, 43)], { w: 667, h: 331 });
    expect(meets({ ...name!, w: 33, h: 16 }, box(210, 233, 86, 34))).toBe(false);
  });

  it("follows a card that was held up back into its row, and forgets what is gone", () => {
    expect(standsAt({ parts: [[el(0, 0, 9, 9, false), el(300, 150, 100, 130)]] }, page, 800)).toEqual({ x: 200, y: 100, w: 100, h: 130 });
    expect(standsAt({ parts: [[el(0, 0, 9, 9, false)]] }, page, 800)).toBeNull();
  });

  // Regression (2026-12-24, one game's lead): what came to the page after the wiki had opened over it stayed dark.
  it("lights what comes to it, each thing by the number it had, and is the same where nothing came", () => {
    const [plate, figure, card, sign] = [1, 2, 3, 4].map((n) => el(n, 0, 9, 9)) as [Element, Element, Element, Element];
    const thing = (to: string, ...parts: readonly Element[]): LitThing => ({ to, kind: "thing", parts: parts.map((p) => [p]), title: "", says: "", wears: "" });
    const was = [thing("e:wolf", plate), thing("c:brace", card)];
    expect(moreLit(was, [thing("c:brace", card), thing("e:wolf", plate)])).toBe(was);
    // The figure is here now, a sign beside it, and the card is gone from the page.
    const now = [thing("e:wolf", figure, plate), thing("t:burn", sign)];
    expect(moreLit(was, now)).toEqual([now[0], was[1], now[1]]);
    // Two of a kind are two, and one that is drawn anew is another.
    expect(moreLit([thing("e:wolf", plate)], [thing("e:wolf", figure), thing("e:wolf", plate)]).map((t) => t.parts[0]![0])).toEqual([plate, figure]);
  });

  it("takes a figure and the plate at its feet for one, and two foes beside each other for two", () => {
    const edges = (x: number, y: number, w: number, h: number) => ({ left: x, top: y, right: x + w, bottom: y + h, width: w });
    expect(together(edges(0, 0, 200, 200), edges(20, 210, 160, 40), 24)).toBe(true);
    expect(together(edges(0, 0, 200, 200), edges(20, 260, 160, 40), 24)).toBe(false);
    expect(together(edges(0, 0, 200, 200), edges(210, 0, 200, 200), 24)).toBe(false);
  });
});

describe("the run's map under the wiki", () => {
  /** Where it leads, its name, the stop it is, what it is where it is none, what can be read on it, its box and how large its name is written. */
  type Row = readonly [to: string, name: string, stop: string, kind: LitKind, says: string, x: number, y: number, w: number, h: number, tagW: number, tagH: number];
  type Map_ = { readonly game: string; readonly form: "desk" | "phone" | "small"; readonly k: number; readonly room: readonly [number, number]; readonly things: readonly Row[] };
  // Both games' maps in Act 1 as they were lit on 2026-12-24, in px as drawn: a desk of 1728 by 934, phones of 844 by 390 and 667 by 331.
  const MAPS = JSON.parse(readFileSync(new URL("./fixture/lit-maps.json", import.meta.url), "utf8")) as readonly Map_[];

  // Regression (the coordinator, 2026-12-24, both games' maps): on a phone every stop was lit and none but the foes' said what it is,
  // one of those three times; and on the desk STARVING WOLF lay over the sign of the Stall under it.
  it.each(MAPS.map((m) => [`${m.game}, ${m.form}`, m] as const))("has no stop and nobody by it without a name, and no name over a stop's sign or another name: %s", (_, { form, k, room, things }) => {
    const seen = new Set<string>();
    const all = things.map(([to, name, stop, was, says, x, y, w, h, tagW, tagH], i) => {
      const kind = stop === "" && !to.startsWith("e:") ? was : kindOf({ to, w: w / k, h: h / k, face: false, stop: stop !== "", fights: false }, form === "desk" ? "desk" : "phone"), as = namedAs({ to, kind }, i);
      const tag = tagOf({ to, kind, wears: says }, name, seen.has(as), undefined);
      seen.add(as);
      return { name, stop, kind, says, of: box(x, y, w, h), tag, size: { w: tagW, h: tagH } };
    });
    const tags = all.filter((t) => t.tag !== null).sort((a, b) => Number(b.kind === "foe") - Number(a.kind === "foe")), stops = all.filter((t) => t.stop !== ""), named = all.filter((t) => t.stop !== "" || t.kind === "foe");
    expect(stops.length).toBeGreaterThan(10);
    expect(named.filter((t) => !t.says.includes(t.name) && !tags.some((n) => n.tag === t.name)).map((t) => t.name)).toEqual([]);
    expect(tags.map((t) => t.tag)).toEqual([...new Set(tags.map((t) => t.tag))]);
    const signs = all.filter((t) => t.tag === null && t.kind !== "thing").map((t) => t.of);
    const at = namesAt(tags.map((t) => ({ ...t.size, of: t.of, foe: t.kind === "foe", ...(t.stop === "" ? {} : { stop: true as const }) })), signs, { w: room[0], h: room[1] }, stops.map((t) => t.of)).map((p, i) => ({ ...p, ...tags[i]!.size }));
    // Where the stops stand close their edges are all the room there is: a sign is the middle of its stop.
    const signOf = ({ x, y, w, h }: (typeof stops)[number]["of"]) => box(x + 0.15 * w, y + 0.15 * h, 0.7 * w, 0.7 * h);
    expect(at.flatMap((name, i) => stops.filter((t) => meets(name, signOf(t.of))).map((t) => `${tags[i]!.tag} over ${t.name} ${t.stop}`))).toEqual([]);
    expect(at.flatMap((name, i) => at.flatMap((other, j) => (j > i && meets(name, other) ? [`${tags[i]!.tag} on ${tags[j]!.tag}`] : [])))).toEqual([]);
  });
});

describe("the page a run is planned on, inside the wiki", () => {
  // Regression (2026-12-24, one game's lead): it took the wiki's ground alone, and pale letters stood on pale paper.
  it("takes every colour of its letters and grounds from the wiki", () => {
    const given = [...planSheet((name) => `<${name}>`).matchAll(/--pl-(\w+): <([\w-]+)>;/g)].map((m) => [m[1]!, m[2]!] as const);
    // The mark under a word has dark letters of its own on every ground.
    expect(given.map(([of]) => of).sort()).toEqual(Object.keys(ON_PAPER).filter((c) => c !== "mark").sort());
    expect(Object.fromEntries(given)).toMatchObject({ paper: "leaf", ink: "ink" });
  });
});

describe("the cards on a page", () => {
  it("go by their numbers, wherever a run's observation names one", () => {
    const card = (uid: number, id: string, more = {}) => ({ uid, card: id, name: id.toUpperCase(), type: "skill", ...more });
    const obs = { run: { deck: [card(3, "brace", { upgraded: true, tier: 1 }), card(4, "graze")], relics: [{ id: "lamp" }] }, screen: { inner: { hand: [card(3, "brace", { upgraded: true, tier: 1 })], enemies: [{ uid: 1, enemy: "corgi" }] } } };
    expect([...cardsIn(obs)]).toEqual([["3", { id: "brace", title: "BRACE", upgraded: true, tier: 1 }], ["4", { id: "graze", title: "GRAZE", upgraded: false, tier: 0 }]]);
    expect(cardsIn(null).size).toBe(0);
  });

  it("lie in the piles the game lets one look into, by name and never in the order they are drawn", () => {
    const card = (uid: number, id: string, tier = 0) => ({ uid, card: id, name: id.toUpperCase(), tier });
    const deck = [card(1, "wall"), card(2, "graze"), card(3, "brace", 1), card(4, "brace"), card(5, "bite")];
    const seen = (screen: object) => ({ run: { deck }, screen: { view: "encounter", hand: [card(5, "bite")], window: [card(1, "wall")], unseenCount: 2, discard: [card(3, "brace", 1)], exhausted: [], habits: [], ...screen } });
    const names = { deck: "Deck", draw: "Draw pile", discard: "Discard pile" }, told = (at: unknown, by: Readonly<Record<string, string>> = names) => pilesIn(at, by).map((p) => [p.name, p.things.map((t) => `${t.to} ${t.tier}`)]);
    expect(told(seen({}))).toEqual([["Draw pile", ["c:brace 0", "c:graze 0", "c:wall 0"]], ["Discard pile", ["c:brace 1"]]]);
    // A card that was put out of the fight in a way nobody tells of here: the draw pile is not guessed at.
    expect(told(seen({ unseenCount: 1 }))).toEqual([["Discard pile", ["c:brace 1"]]]);
    expect([told(seen({}), { deck: "Deck" }), told(seen({ view: "map" })), told(null)]).toEqual([[], [], []]);
  });
});

describe("a list of the wiki's", () => {
  // The owner (docs/yard/HIS-WORDS.md): words stand there whole or not at all. (lasttrain's lead, 2026-12-24: "end at a sentence".)
  it("says whole sentences, as many as have room and at least one", () => {
    const [one, two, three] = ["It works every turn.", "An empty one changes nothing.", "The caboose is not one."];
    expect(few([one, two, three].join(" "), 60)).toBe(`${one} ${two}`);
    expect(few(three, 5)).toBe(three);
    expect(few("No full stop here", 5)).toBe("No full stop here");
  });

  // Regression (Only Skating, 2026-12-24): the page of Stale told its rule twice, once short and once to the letter.
  it("tells of a word only what its rules to the letter leave out", () => {
    const rules = ["The same card again in one line, or in one [[t:turn|turn]], counts half, then a quarter, then nothing.", "Land the line, and everything is fresh."];
    expect(unsaid("The same card again counts half, then a quarter, then nothing.", rules)).toBeNull();
    expect(unsaid("The same card again counts half, then a quarter, then nothing. Another card of its name counts in full.", rules)).toBe("Another card of its name counts in full.");
  });

  // cardgames' lead, 2026-12-24: "one column of 168 with 120 px empty beside it: two of 138 would fit, or one as wide as the page".
  it("has cards as wide as fill its row, and one alone no wider than it reads well", () => {
    for (const leaf of [316, 390, 612, 1100, 1460]) {
      const wide = listWide(leaf, 168, false), many = Math.max(1, Math.floor((leaf + 14) / (168 + 14)));
      expect([leaf, wide * many + 14 * (many - 1) <= leaf, wide >= 168 || many === 1]).toEqual([leaf, true, true]);
    }
    expect(listWide(316, 168, false)).toBeGreaterThan(168);
    expect(listWide(2000, 168, false)).toBeLessThanOrEqual(168 * 1.25);
  });
});

describe("a card's own page on a phone", () => {
  // Regression (Delve!'s, 2026-12-24): beside a card's four faces its words had a column of 40 px.
  it("has its faces side by side where they can be read, and is never wider than the page", () => {
    for (const leaf of [517, 694]) {
      const wide = pageWide(leaf, "phone", 4), inRow = Math.floor((leaf + 36) / (wide + 36));
      expect([leaf, wide >= 140, inRow >= 3, inRow * wide + (inRow - 1) * 36 <= leaf]).toEqual([leaf, true, true, true]);
    }
    expect(pageWide(694, "phone", 4)).toBe(146);
  });
});

describe("entries of one name", () => {
  const foe = (id: string, act: number, health: string, beside?: string) => ({ id, name: "Diver", act, role: "plain", health: { regular: health }, rule: "It dives.", fights: [], ...(beside === undefined ? {} : { beside }) });
  const card = (id: string, text: string) => ({ id, name: "Plumb", kind: "x", tiers: [{ text: [{ text }] }] });
  const apart = (e: object): readonly string[] => {
    const w = madeOf({ ...noEntries({ id: "x", title: "X" }), ...e } as unknown as Entries);
    return [...w.at.keys()].map((to) => apartIn(w, [...w.at.keys()], false).get(to) ?? "");
  };

  it("are told apart by the act, by what the game says of them, by their health, by the first word that differs", () => {
    expect(apart({ foes: [foe("a", 1, "20"), foe("b", 2, "20")] })).toEqual(["Act 1", "Act 2"]);
    expect(apart({ foes: [foe("a", 2, "20"), foe("b", 2, "20", "on the ferry")] })).toEqual(["", "on the ferry"]);
    expect(apart({ foes: [foe("a", 2, "20"), foe("b", 2, "35")] })).toEqual(["20 health", "35 health"]);
    expect(apart({ cards: [card("a", "Deal 30 damage."), card("b", "Deal 45 damage.")] })).toEqual(["30", "45"]);
  });

  it("go on to the next where one of these leaves two the same, and say nothing where their lines differ from the start on", () => {
    expect(apart({ foes: [foe("a", 1, "20"), foe("b", 2, "20"), foe("c", 2, "35")] })).toEqual(["Act 1", "Act 2, 20 health", "Act 2, 35 health"]);
    expect(apart({ cards: [card("a", "Draw a card."), card("b", "Gain 5 Block.")] })).toEqual(["", ""]);
    expect(apart({ cards: [card("a", "Draw a card.")], foes: [{ ...foe("b", 1, "20"), name: "Else" }] })).toEqual(["", ""]);
  });
});

describe("what has a page in the wiki", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Regression (2026-12-24): the frame's parts are fetched behind the title, and the pages were made anew only where the
  // list of pages itself had asked for them. Of three offered cards none was lit, only the money, the health and the map.
  it("is known as the entries come, whoever asked for them", async () => {
    const cards = [{ id: "brace", name: "Brace", kind: "skill", tiers: [{ text: "Gain 5 Block." }] }];
    vi.stubGlobal("document", { baseURI: "http://localhost/play/" });
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ ...noEntries({ id: "x", title: "X" }), cards })));
    setFramed(true);
    expect(hasPage("c:brace")).toBe(false);
    await ENTRIES.want();
    expect(hasPage("c:brace")).toBe(true);
  });

  // Regression (2026-12-24): the sign "Hits a carriage" leads to a rule's page, which the entries tell under the word it is
  // about. The way to it was taken off the explanation, and with the wiki open the sign lay in the dark.
  it("holds under its old address what another entry tells now, once that one is open", () => {
    const e = { ...noEntries({ id: "x", title: "X" }), words: [{ id: "carriage", name: "Carriage", short: "It carries." }, { id: "late", name: "Late", short: "Later.", waits: { unsaid: true, act: 3 } }], moved: { "u:car-hit": "t:carriage", "u:late": "t:late" } } as unknown as Entries;
    const { ids } = entryPages(e, { act: 1, met: new Set() });
    expect([ids.has("u:car-hit"), ids.has("u:late")]).toEqual([true, false]);
  });
});

describe("what a game draws in the wiki itself", () => {
  afterEach(() => vi.unstubAllGlobals());

  const card = { id: "brace", name: "Brace", kind: "skill", tiers: [{ text: "Gain 5 Block." }], goes: [{ head: "With", with: ["r:cup"] }] };
  const entries = { ...noEntries({ id: "x", title: "X" }), cards: [card], relics: [{ id: "cup", name: "Cup", text: "Shines." }] } as unknown as Entries;
  const face: CardFace = { uid: 0, id: "brace", title: "Brace", first: "Gain 5 Block.", text: "", kind: "skill", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };
  const drawn = (dress: WikiFrame, e: Entries = entries, page = "c:brace"): string => {
    vi.stubGlobal("location", { origin: "http://localhost", pathname: "/play/" });
    const { store } = testStore({ game: { ...tiny, wiki: { ...tiny.wiki, cardFace: () => face } } });
    const state = { stack: [page], why: null } as unknown as WikiState;
    return render(store, createElement(BoxContext.Provider, { value: boxAt(1440, 900) }, createElement(WikiFrameView, { state, entries: e, dress })));
  };

  // Regression (the Beast's, 2026-12-24): its things break at a Fright, and "8 health" stood on their pages.
  it("calls what a foe loses by the game's word", () => {
    const foes = [{ id: "crab", name: "Crab", act: 1, role: "plain", health: { regular: "20" }, rule: "It hits twice.", fights: [] }];
    const of = (say: Entries["say"]) => drawn({}, { ...entries, foes, say } as unknown as Entries, "e:crab").replace(/<[^>]*>/g, "");
    expect(of({})).toContain("20health");
    expect(of({ health: "shell left" })).toContain("20shell left");
  });

  it("is its own card and its own pictures, with the frame's under what it has none of", () => {
    const m = drawn({
      Card: (p) => createElement("i", { "data-own-card": p.face.title }),
      Pic: (p) => (p.pic === "r:cup" ? createElement("i", { "data-own-pic": p.pic }) : p.otherwise),
    });
    expect(tagsWith(m, { "data-own-card": "Brace" }).length).toBeGreaterThan(0);
    expect(tagsWith(m, { "data-own-pic": "r:cup" }).length).toBeGreaterThan(0);
    expect(m).not.toContain('data-art="relic/cup"');
  });

  // Regression (the Starving Wolf's page, 2026-12-24): the row of a foe that picks its moves was empty, and "If you stop none
  // of it" counted the other foe alone.
  it("shows in a foe's row what it picks its moves from, however few turns the others tell, and counts it where every other's turn is told", () => {
    const hits = (n: number) => ({ name: "Bite", signs: [{ sign: "hit", n: String(n), say: `Hits you for ${n}.` }], takes: n });
    const foe = (id: string, name: string) => ({ id, name, act: 1, role: "plain", health: { regular: "20" }, rule: "It hits.", fights: ["den"] });
    const wolf = { foe: "wolf", regular: { turns: [], then: { line: "One of these, as the luck falls.", moves: [{ ...hits(10), chance: 0.5 }, { ...hits(12), chance: 0.5 }] } } };
    const table = (...rows: readonly unknown[]) => {
      const m = drawn({}, { ...entries, foes: [foe("bear", "Bear"), foe("wolf", "Wolf")], fights: [{ id: "den", name: "The Den", act: 1, kind: "plain", rows }] } as unknown as Entries, "e:wolf");
      return { rows: m.split('class="wk-trow').slice(1).map((r) => r.split('class="wk-tsum')[0]!.includes("as the luck falls")), under: m.includes('class="wk-then"'), sum: /class="wk-tsum">(.*?)<\/div>/.exec(m)?.[1]!.match(/\d+ to \d+/g) ?? [] };
    };
    const bear = (...turns: readonly number[]) => ({ foe: "bear", regular: { turns: turns.map(hits) } });
    expect(table(bear(7, 6, 5), wolf)).toEqual({ rows: [true, false], under: false, sum: ["17 to 19", "16 to 18", "15 to 17"] });
    expect(table(bear(7, 6), wolf)).toEqual({ rows: [true, false], under: false, sum: ["17 to 19", "16 to 18"] });
    expect(table(wolf, wolf, { ...wolf, from: 2 })).toMatchObject({ rows: [true, true, true], under: false });
    expect(table(wolf)).toMatchObject({ rows: [], under: true });
  });

  // Regression (Fieldstone's page, 2026-12-24): the sum of turn 1 counted a foe that comes in once nobody else is standing.
  it("adds up only who is there: nobody that something else brings, and on Regular nobody that only Hard has", () => {
    const bite = (n: number) => ({ name: "Bite", signs: [{ sign: "hit", n: String(n), say: `Hits you for ${n}.` }], takes: n });
    const foe = (id: string, name: string) => ({ id, name, act: 1, role: "plain", health: { regular: "20" }, rule: "It hits.", fights: ["den"] });
    const rows = [
      { foe: "bear", regular: { turns: [bite(7), bite(6)] } },
      { foe: "wolf", when: "Once nobody else is standing", regular: { turns: [bite(20), bite(20)] } },
      { foe: "crow", when: "Only on Hard", from: 2, regular: { turns: [bite(3)] } },
    ];
    const den = { ...entries, foes: [foe("bear", "Bear"), foe("wolf", "Wolf"), foe("crow", "Crow")], fights: [{ id: "den", name: "The Den", act: 1, kind: "plain", rows }] } as unknown as Entries;
    const sum = (hard: boolean) => {
      reading.set({ hard });
      return /class="wk-tsum">(.*?)<\/div>/.exec(drawn({}, den, "e:bear"))?.[1]!.match(/\d+/g);
    };
    expect(sum(false)).toEqual(["7", "6"]);
    expect(sum(true)).toEqual(["7", "9"]);
    reading.set({ hard: null });
  });

  it("is what stands for a section on the shelf, by the section's name: a picture as it is, where a card is the first of a pile", () => {
    const shelf = (pic: string) => drawn({ Pic: (p) => createElement("i", { "data-own-pic": p.pic }) }, { ...entries, sections: { cards: { pic } } } as unknown as Entries);
    expect(tagsWith(shelf("section/cards"), { "data-own-pic": "section/cards" })).toHaveLength(1);
    expect([shelf("section/cards"), shelf("c:brace")].map((m) => m.includes('class="wk-tab wk-tab-cards'))).toEqual([false, true]);
  });

  it("is the shell's card and the game's table of pictures where its dress says nothing", () => {
    const m = drawn({});
    expect(m).toContain('class="card');
    expect(m).toContain('data-art="relic/cup"');
  });

  // A card the page explains wears its address (`data-thing`), and a finger's tap on it opens that explanation.
  it("leaves the tap on a card to the wiki, which opens its page", () => {
    const cards = tagsWith(drawn({}), { class: "card" });
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((c) => c.includes("data-thing"))).toEqual([]);
  });
});

// Regression (somebody new with Harrow's wiki, 2026-12-24): BACK from a page went to the game, and to press the next thing
// on the picture one had to open the wiki again.
describe("the way back", () => {
  const did: string[] = [];
  const over = (stack: readonly (string | null)[], on: "table" | "entry" | "now", o: { lit?: boolean; backToLit?: boolean } = {}): string => {
    did.length = 0;
    const at = overShelf({ stack, on, lit: o.lit ?? true, backToLit: o.backToLit ?? true, go: (to) => did.push(`to ${to}`), nav: { back: () => did.push("back"), close: () => did.push("out") } });
    const does = "back" in at ? at.back : "out" in at ? at.out : at.list;
    does?.();
    return did.join();
  };
  it("leads from a page to the lit page and from there out, where a client asks for it", () => {
    expect(over([null, "v:stairs"], "entry")).toBe("to null");
    expect(over([null, "v:stairs", null], "table")).toBe("out");
    expect(over([null], "table")).toBe("to /now");
  });
  it("leads out at once from a page one did not come to by the lit page, and in every other client", () => {
    expect(over(["v:stairs"], "entry")).toBe("out");
    expect(over([null, "v:stairs"], "entry", { lit: false })).toBe("out");
    expect(over([null, "v:stairs"], "entry", { backToLit: false })).toBe("out");
    expect(over([null, "v:stairs", null], "table", { backToLit: false })).toBe("to /now");
  });
});
