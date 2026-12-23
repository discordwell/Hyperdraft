// The hand as entries of the page: that the words come before the pictures, what an entry says that has no room for its
// words, and that what she can play is painted and what she cannot is not.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { CardDef } from "../../../../packages/core/src/index.ts";
import * as core from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { type Form, boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { HandLaid as Laid, Measure } from "../hand/lay.ts";
import { HAND_CSS, phoneNeeds, sumOf } from "../hand/Entry.tsx";
import { OVER_A_FOE } from "../hand/Dragged.tsx";
import { figuresOf } from "../hand/figures.ts";
import { CLOSE_SUM, CLOSE_X, LINE, NAME_PX, NAME_SMALL, SLIP, WORDS_PX, closeName, layEntries, lifted, linesOf, longName, nameAt, slipLies, sumWide, wordsFrom } from "../hand/lay.ts";
import { measure } from "../hand/measure.ts";
import client from "../index.tsx";
import { CORNER } from "../stage/Corner.tsx";
import { phoneSpots } from "../stage/phone.tsx";
import { END_COLUMN, HAND_H, encounterOf, faceOf, layoutOf } from "../table.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** A fight with these cards in her hand, and so much energy. */
function holding(ids: readonly string[], energy: number) {
  const state = core.newRun(game, { seed: core.seed(7), difficulty: "regular" }) as any;
  state.run.deck = Object.fromEntries(ids.map((card, i) => [i + 1, { uid: i + 1, card, tier: 0, lifetime: "run", origin: String(i + 1) }]));
  state.run.nextCardUid = ids.length + 1;
  core.startEncounter({ game, state, log: core.createLog(false) } as never, { caseId: "a1_tempers", soured: false, street: null } as never);
  const enc = state.screen.enc;
  enc.piles = { ...enc.piles, hand: ids.map((_, i) => ({ uid: i + 1, paired: false })), unseen: [], discard: [] };
  enc.player.energy = energy;
  return state;
}
const handOf = (ids: readonly string[], energy: number) => (core.observe(game, holding(ids, energy)) as any).screen.hand as (Parameters<typeof faceOf>[0] & { readonly playable: boolean })[];

const fightOf = (caseId: string) => {
  const state = core.newRun(game, { seed: core.seed(1), difficulty: "regular" });
  core.startEncounter({ game, state, log: core.createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return encounterOf(core.observe(game, state))!;
};

const storeOf = (ids: readonly string[], energy: number) => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.loadFixture(holding(ids, energy));
  return store;
};
function pageOf(ids: readonly string[], energy: number, form: Form, size: { readonly w: number; readonly h: number }, store = storeOf(ids, energy)): string {
  const at = boxFor(size, form, client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: at.box })));
}

/** How wide the hand is in a window of 1728 px, and in one of 1280. */
const DESK = 1000, SMALL = 730, FIVE = ["cut", "plate", "crusher", "claw", "legs"], TEN = ["cut", "plate", "four", "crusher", "over", "tomorrow", "set", "legs", "claw", "bigger"];
const ALL = Object.values(game.content.cards as Readonly<Record<string, CardDef>>).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_")) as readonly Exclude<CardDef, { readonly type: "junk" }>[];

describe("how a hand is written", () => {
  const says = (words: number) => ({ title: "Cut", text: "shell ".repeat(words).trim() });
  const words = ALL.flatMap((c) => ["", "+"].map((up) => ({ title: `${c.name}${up}`, text: faceOf(handOf([c.id], 3)[0]!).text })));
  /** Hands of so many, every card in some. */
  const handsOf = (n: number) => words.map((_, k) => Array.from({ length: n }, (_x, i) => words[(k * 7 + i * 5) % words.length]!));
  const wholeIn = (hand: readonly { readonly title: string; readonly text: string }[], room: number) => layEntries(hand, room, HAND_H, measure);
  it("has a miniature over all its words while they leave it room, and then the picture gives way", () => {
    const [few, more] = [8, 30].map((n) => wholeIn(Array.from({ length: 5 }, () => says(n)), DESK)) as [Laid, Laid];
    expect([few.whole, few.at[0]!.as.form]).toEqual([true, "long"]);
    expect([more.whole, more.at[0]!.as.form]).toEqual([true, "close"]);
  });
  // A hand of seven became strips that end in "..." (a stranger, 2026-12-23).
  it.each([1, 5, 7, 8])("has all the words of any %i of her cards at 1728 px", (n) => {
    expect(handsOf(n).filter((hand) => !wholeIn(hand, DESK).whole).map((hand) => hand.map((c) => c.title).join(", "))).toEqual([]);
  });
  it.each([9, 10])("of %i cards at 1728 px has the words of half or more, and of the others none", (n) => {
    for (const hand of handsOf(n)) expect(wholeIn(hand, DESK).at.filter(({ as }) => as.form === "close" && as.whole).length).toBeGreaterThanOrEqual(n / 2);
  });
  // A lifted card is wider than its place, and lay over its neighbours' names (the owner, 2026-12-23, of a hand of nine).
  // One in 25 of the fullest hands in a small window lacks some of it: no name is broken for that, and no letter made smaller still.
  it.each([DESK, 797, SMALL].flatMap((room) => [5, 7, 8, 9, 10].map((n) => [n, room, (n === 10 && room < DESK) || (n === 9 && room === SMALL) ? 20 : 0] as const)).filter(([n, room]) => n < 10 || room > SMALL))("of %i cards on %i px has room for the neighbours of any of them to stand clear of its slip, but for %i px", (n, room, lack) => {
    for (const hand of handsOf(n)) {
      const { at } = wholeIn(hand, room), last = at.at(-1)!.spot;
      for (const [i, { spot: s, as }] of at.entries()) {
        const over = (lifted(hand[i]!, { spot: s, as }, true, measure).w - s.w) / 2, before = i === 0 ? 0 : s.x - at[i - 1]!.spot.x - at[i - 1]!.spot.w, after = i === n - 1 ? 0 : at[i + 1]!.spot.x - s.x - s.w;
        expect(over - before, hand[i]!.title).toBeLessThanOrEqual(at[0]!.spot.x + 8 + lack);
        // The penwork of the next one stands before it.
        expect(over - after + (i === n - 1 ? 0 : 9), hand[i]!.title).toBeLessThanOrEqual(room - last.x - last.w + 8 + lack);
      }
    }
  });
  it("leaves out the longest first", () => {
    const at = wholeIn([says(8), says(90), says(8), says(8), says(8), says(8), says(8), says(8), says(8)], DESK).at;
    const whole = at.map(({ as }) => as.form === "close" && as.whole);
    expect([whole[1], whole.filter(Boolean).length > 4]).toEqual([false, true]);
  });
  it("counts a rule's name on one line with its number, as it is drawn", () => {
    const wide = measure("Gain 14", 16, "book") + 1;
    expect(linesOf("Gain 14 cards.", 16, wide, "book", measure)).toBe(2);
    expect(linesOf("Gain 14 Shell.", 16, measure("14 Shell.", 16, "book") + 1, "book", measure)).toBe(2);
    expect(linesOf("Gain 14 Shell.", 16, wide, "book", measure)).toBe(Number.POSITIVE_INFINITY);
  });
  // In Safari's engine `text-wrap: pretty` takes ten lines for what is six, and the last of them ran out of the page (2026-12-23).
  it("breaks its lines as they are counted: as full as they get", () => {
    expect(/\.h-words \{([^}]*)\}/.exec(HAND_CSS)![1]).not.toContain("text-wrap");
  });
  // The pointer crosses the hand on its way to a foe: its note opened while a card was read, was never measured, and so never placed (2026-12-23).
  it("keeps a note out of sight while a card is read, and lets it have its size", () => {
    const hides = [...HAND_CSS.matchAll(/[^{}]*#yard-tip[^{}]*\{([^}]*)\}/g)].map((m) => m[1]!);
    expect(hides.length).toBeGreaterThan(0);
    for (const rule of hides) { expect(rule).toContain("visibility: hidden"); expect(rule).not.toContain("display"); }
  });
  it("never has a letter smaller than 16 px on a desk", () => {
    expect(Math.min(...WORDS_PX, ...NAME_PX) * (934 / 900)).toBeGreaterThanOrEqual(16);
  });
  // "Crush-er", "No-body" (a reader, 2026-12-23): with ten in a small window a name's letters go down a step before that, and no further.
  it("writes a long name a step smaller where a hand of ten has no other room for it, and never breaks it", () => {
    const names = (room: number) => new Set(handsOf(10).flatMap((hand) => wholeIn(hand, room).at.flatMap(({ spot, as }, i) => (as.form === "close" ? [closeName(hand[i]!.title, spot.w, as.head, measure).px] : []))));
    expect(names(DESK)).not.toContain(NAME_SMALL);
    expect(Math.min(...names(797))).toBe(NAME_SMALL);
    expect(NAME_SMALL).toBeGreaterThanOrEqual(15);
  });
  it.each([DESK, SMALL].flatMap((room) => [1, 5, 6, 7, 8, 9, 10].map((n) => [n, room] as const)))("stands in its row with %i cards on %i px, none over another, every name and every word in its own place", (n, room) => {
    for (const hand of handsOf(n)) {
      const { at } = wholeIn(hand, room);
      for (const [i, { spot: s, as }] of at.entries()) {
        const { title, text } = hand[i]!;
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w).toBeLessThanOrEqual(room);
        expect(s.y + s.h).toBeLessThanOrEqual(HAND_H);
        for (const { spot: o } of at.slice(i + 1)) expect(o.x >= s.x + s.w || o.y >= s.y + s.h).toBe(true);
        if (as.form === "long") expect(longName(title, s.w, measure).lines, title).toBeLessThanOrEqual(2);
        else if (as.form === "close") expect(closeName(title, s.w, as.head, measure).lines, title).toBeLessThanOrEqual(as.head.lines);
        // Under the initial, 38 px, where the sum is beside it.
        else ((of) => expect(of.lines * of.px * 1.02, title).toBeLessThanOrEqual(s.h - 38))(nameAt(title, s.w, 2, NAME_PX, measure));
        if (as.form === "close" && as.whole) expect((wordsFrom(as.head) + linesOf(text, as.px, s.w - CLOSE_X, "book", measure)) * LINE, title).toBeLessThanOrEqual(s.h);
      }
    }
  });
  it.each([1, 5, 6, 7, 8, 10])("on a phone has %i places a thumb hits, and every name stands in them at 14 px or more, whole", (n) => {
    const spots = phoneSpots(n, { x: 0, y: 0, w: 552, h: 101 });
    for (const s of spots) expect(Math.min(s.w, s.h)).toBeGreaterThanOrEqual(44);
    // Under the initial: 22 px of it where there are two rows, 35 where there is one.
    for (const c of ALL) expect((spots[0]!.h < 70 ? 22 : 35) + nameAt(c.name, spots[0]!.w, 2, [14], measure).lines * 14 * 1.02, c.name).toBeLessThanOrEqual(spots[0]!.h);
  });
});

// A name of three lines lay under the initial of the row below it, and "2x33 ..." ran into the next card's (2026-12-23).
describe.each([["844 by 390", 552, 101], ["740 by 360", 448, 94]] as const)("a phone's hand at %s", (_, w, h) => {
  /** Letters as wide as the book's pen has them at the most. */
  const wide: Measure = (text, px) => text.length * px * 0.6;
  const faces = ALL.map((c) => { const f = faceOf(handOf([c.id], 5)[0]!); return { ...f, title: `${f.title}+` }; });
  it.each([5, 6, 7, 8, 9, 10])("gives each of %i cards the room its name and its sum need, and none less than a thumb's", (n) => {
    for (let k = 0; k < faces.length; k++) {
      const hand = Array.from({ length: n }, (_x, i) => faces[(k * 7 + i * 5) % faces.length]!), needs = (high: number) => hand.map((f) => phoneNeeds(f, high, wide)), spots = phoneSpots(n, { x: 0, y: 0, w, h }, needs);
      const least = needs(spots[0]!.h), above = spots.filter((s) => s.y === spots[0]!.y).length, columns = Array.from({ length: above }, (_x, i) => Math.max(least[i]!, least[i + above] ?? 0));
      const fits = columns.reduce((a, b) => a + b, 0) + 10 * (above - 1) <= w;
      for (const [i, s] of spots.entries()) {
        expect(s.w).toBeGreaterThanOrEqual(44);
        expect(s.x + s.w).toBeLessThanOrEqual(w);
        if (fits) expect(s.w, hand[i]!.title).toBeGreaterThanOrEqual(least[i]!);
        if (i + 1 < above) expect(s.x + s.w).toBeLessThan(spots[i + 1]!.x);
      }
    }
  });
});

const NARROW: Parameters<typeof lifted>[1] = { spot: { x: 0, y: 0, w: 60, h: HAND_H, narrow: true, inSight: 60 }, as: { form: "close", px: 16, head: { beside: false, lines: 3 }, whole: false } };
// The slip of the card pointed at lay over the health it is weighed against (2026-12-23).
describe.each([[1366, 768], [1440, 810], [1728, 934]])("a slip at %i px", (w, h) => {
  const at = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  const words = ALL.map((c) => ({ title: `${c.name}+`, text: faceOf(handOf([c.id], 5)[0]!).text }));
  it.each([["pointed at", SLIP.read, undefined], ["pointed at, and not to be played", SLIP.read, "Needs 2 energy, and you have 1."], ["taken up", SLIP.held, "Press a foe"], ["of a close entry", SLIP.close, "Press a foe"]] as const)("%s, lies on nobody's plate and on nothing beside the hand, whole on the page and its words with it", (_, as, foot) => {
    for (const caseId of ["a1_tempers", "a2_men", "a3_coursers"]) {
      const enc = fightOf(caseId), l = layoutOf(at.box, enc, enc.enemies);
      const plates = l.figures.map((f) => f.plate);
      for (const c of words) for (const x of [0.06, 0.3, 0.5, 0.7, 0.94]) {
        const { laid, rect: r } = slipLies(c, "w" in as ? as.w : lifted(c, NARROW, true, measure).w, as, foot, { hand: l.hand, mid: l.hand.x + l.hand.w * x, plates }, measure);
        for (const p of plates) if (p.x < r.x + r.w && p.x + p.w > r.x) expect(r.y, c.title).toBeGreaterThanOrEqual(p.y + p.h);
        // Beside the hand stand her Shell and the moult, and Undo.
        expect(r.x).toBeGreaterThanOrEqual(l.hand.x - 10);
        expect(r.x + r.w).toBeLessThanOrEqual(l.hand.x + l.hand.w + 10);
        expect(r.y + laid.h).toBeLessThanOrEqual(l.window.y + l.window.h);
      }
    }
  });
});

// Taken up while the last blow was told, a card said "34 → 37": it counted from before that blow (a film, 2026-12-23).
it("a card taken up while a blow is told says what it leaves after both", () => {
  const ids = ["cut", "cut"], store = storeOf(ids, 3), healths = () => encounterOf(store.getSnapshot().obs)!.enemies.map((e) => e.hp);
  const cut = (uid: number) => store.getSnapshot().legal.find((l) => l.action.t === "play" && (l.action.card as unknown as number) === uid)!;
  const before = healths()[0]!;
  store.send({ kind: "act", key: cut(1).key });
  store.send({ kind: "local", msg: { t: "aim", card: 2 } } as never);
  const page = pageOf(ids, 3, "desk", { w: 1728, h: 934 }, store), after = 2 * healths()[0]! - before;
  expect(store.getSnapshot().model.shown).not.toBe(store.getSnapshot().obs);
  expect(after).toBeLessThan(before);
  expect(/data-region="play-says"[^>]*>\d+ → (\d+)/.exec(page)?.[1]).toBe(String(after));
});

// Held over a foe it lay on his sign, high as it was (2026-12-23): it is as high as its square, and its name stands beside that.
it("a card held over a foe is its cost and its whole name", () => {
  expect(ALL.map((c) => `${c.name}+`).filter((name) => closeName(name, OVER_A_FOE.w, { beside: true, lines: 2 }, measure).lines > 2)).toEqual([]);
});

describe("what an entry says that has no room for its words", () => {
  // "+1 ...", "2 ...", or only "..." (the owner, 2026-12-23): one could read one card at a time, and compare none. Then of ten
  // at 1440 px eight were a cost, a name and a picture, and Crusher's 14 stood nowhere (a reader, the same day).
  it.each([["desk", 1728, 934], ["desk", 1440, 900], ["phone", 844, 390]] as const)("is its cost, what it does first and how much of it, its name and its picture, and never a part of its words: %s %i", (form, w, h) => {
    for (const ids of [FIVE, TEN]) {
      const cards = pageOf(ids, 3, form, { w, h }).split(/(?=<span[^>]*data-card-zone="hand")/).slice(1), faces = handOf(ids, 3).map(faceOf);
      expect(cards.length).toBe(ids.length);
      for (const [i, card] of cards.entries()) {
        const words = card.includes('data-words="rules"'), sum = sumOf(faces[i]!), told = /data-card-marks.*?<\/svg>([^<]*)</.exec(card)?.[1];
        expect(card).toContain("data-card-name");
        expect(told, faces[i]!.title).toBe(words ? undefined : sum?.text);
      }
    }
  });
  it("has its number at a glance on every card that names one, whatever else it says", () => {
    expect(["cut", "crusher", "plate", "four"].map((id) => sumOf(faceOf(handOf([id], 3)[0]!))?.text)).toEqual(["6", "14", "7", "4×1"]);
    expect(sumOf(faceOf(handOf(["bigger"], 3)[0]!))).toBeUndefined();
    expect([["eyes", 0, "gain 12 Shell straight after."], ["plate", 1, "Gain 7 Shell, twice if you are Soft."]].map(([id, tier, words]) => figuresOf(id as string, tier as number, words as string)[0]?.text)).toEqual(["12", "7"]);
  });
  it("has room for that beside its cost", () => {
    const hand = handOf(TEN, 3).map(faceOf).map((f) => ({ title: f.title, text: f.text, sum: sumOf(f) }));
    for (const [i, { spot, as }] of layEntries(hand, 797, HAND_H, measure).at.entries()) if (as.form === "close" && !as.whole && hand[i]!.sum !== undefined) expect(CLOSE_SUM.x + sumWide(hand[i]!.sum!, CLOSE_SUM.px, true, measure), hand[i]!.title).toBeLessThanOrEqual(spot.w);
  });
  const BLOWS = new Set(["damage", "mech:pierce", "mech:pierceAll", "mech:topple"]);
  it.each(ALL.map((c) => [c.name, c] as const))("%s: what it does first, never what that is measured by", (_, c) => {
    const [first] = c.base.effect as readonly { readonly op: string; readonly ev?: string }[], mark = faceOf(handOf([c.id], 5)[0]!).marks![0]![0];
    const does = first === undefined ? "" : first.op === "mech" ? `mech:${first.ev}` : first.op;
    if (c.type === "attack" || BLOWS.has(does)) expect(mark?.glyph).toBe("hit");
    else if (first !== undefined) expect(mark?.glyph).not.toBe("hit");
    if (c.type !== "attack" && does === "block") expect(mark).toMatchObject({ glyph: "guard", text: expect.stringMatching(/^\d+$/) });
  });
});

describe("the way on", () => {
  const corner = /<button[^>]*data-control="end-turn"[^>]*>/;
  it("at a desk is the leaf's corner: low while she has something left to do, open with nothing left", () => {
    const [low, open] = [3, 0].map((energy) => corner.exec(pageOf(["cut", "plate", "crusher"], energy, "desk", { w: 1728, h: 934 }))![0]);
    expect(low).toContain("m-corner");
    expect(low).not.toContain("data-spent");
    expect(open).toContain("data-spent");
  });
  it("on a phone is a button under the thumb", () => expect(corner.exec(pageOf(FIVE, 3, "phone", { w: 844, h: 390 }))![0]).not.toContain("m-corner"));
  it("leaves Undo its place beside the hand", () => expect(CORNER.w + CORNER.gap + 46).toBeLessThanOrEqual(END_COLUMN));
});

describe("what she can play", () => {
  /** Each card in the hand, by its name, and whether it is painted. */
  const painted = (page: string): Readonly<Record<string, boolean>> => Object.fromEntries([...page.matchAll(/<span([^>]*data-card-zone="hand"[^>]*)>/g)].map(([, a]) => [/data-card="([^"]*)"/.exec(a!)![1]!, /data-paint="on"/.test(a!)]));
  it.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("is painted, and nothing else is: %s", (form, w, h) => {
    for (const energy of [0, 1, 3]) {
      const now = painted(pageOf(FIVE, energy, form, { w, h })), can = Object.fromEntries(handOf(FIVE, energy).map((c) => [c.name.replace("'", "&#x27;"), c.playable]));
      expect(now).toEqual(can);
      if (energy < 3) expect(Object.values(now)).toContain(false);
      if (energy > 0) expect(Object.values(now)).toContain(true);
    }
  });
});
