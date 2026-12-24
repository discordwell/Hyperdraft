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
import { raise } from "../../../../packages/shell/src/ui/hand/raise.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { HandLaid as Laid, HandRoom, Measure } from "../hand/lay.ts";
import { HAND_CSS, phoneNeeds, sumOf } from "../hand/Entry.tsx";
import { OVER_A_FOE } from "../hand/Dragged.tsx";
import { figuresOf } from "../hand/figures.ts";
import { AGAIN, AT_A_FOE, CLOSE_SUM, CLOSE_X, HEAD, LINE, NAME_PX, NAME_SMALL, ROWS, WORDS_PX, WORDS_X, closeName, layDrawn, layEntries, linesIn, linesOf, longName, nameAt, namedTo, slipIn, slipOf, sumWide, tooDear, wordsFrom } from "../hand/lay.ts";
import client from "../index.tsx";
import { CORNER } from "../stage/Corner.tsx";
import { phoneSpots } from "../stage/phone.tsx";
import { meansBeside, raisedTo, withComing } from "../hand/raised.ts";
import letters from "./letters.json" with { type: "json" };
import { END_COLUMN, HAND_H, encounterOf, faceOf, layoutOf } from "../table.tsx";

// Nothing is painted here: a beast without a picture is drawn as its outline, on a canvas.
vi.mock(import("../stage/outline.ts"), async (real) => ({ ...(await real()), standIn: () => ({ canvas: { toDataURL: () => "outline" }, w: 1, h: 1 }) as never }));

/** The letters' own widths at 700, thousandths of an em, as a page measures them (hand/measure.ts), with what the fonts' `size-adjust` adds. */
const wide = new Map<string, number>();
const measure: Measure = (text, px, hand) => {
  const key = hand + text, w = wide.get(key) ?? [...text].reduce((w, c) => w + ((letters[hand] as Readonly<Record<string, number>>)[c] ?? 500), 0) / 1000;
  wide.set(key, w);
  return w * px;
};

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
const DESK = 1000, SMALL = 730, HIGH = 274, FIVE = ["cut", "plate", "crusher", "claw", "legs"], TEN = ["cut", "plate", "four", "crusher", "over", "tomorrow", "set", "legs", "claw", "bigger"];
const ALL = Object.values(game.content.cards as Readonly<Record<string, CardDef>>).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_")) as readonly Exclude<CardDef, { readonly type: "junk" }>[];

/** What stands at the foot of a slip: what a press does, or why it cannot be played. */
const FEET = [undefined, AGAIN, AT_A_FOE, tooDear(2, 0), tooDear(2, 1)], OWN: Readonly<Record<string, string>> = { "Back Half First": "Half your Shell is not enough for 1 Might.", "Have a Stretch": "You have not shed 3 Shell this turn." };

describe("how a hand is written", () => {
  const says = (words: number) => ({ title: "Cut", text: "shell ".repeat(words).trim() });
  const words = ALL.flatMap((c) => ["", "+"].map((up) => ((face) => ({ title: `${c.name}${up}`, text: face.text, sum: sumOf(face), why: OWN[c.name] }))(faceOf(handOf([c.id], 3)[0]!))));
  /** Hands of so many, every card in some. */
  const handsOf = (n: number) => words.map((_, k) => Array.from({ length: n }, (_x, i) => words[(k * 7 + i * 5) % words.length]!));
  const wholeIn = (hand: Parameters<typeof layEntries>[0], room: number) => layEntries(hand, { w: room, h: HAND_H, high: HIGH }, measure);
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
  // They go aside for it (packages/shell/src/ui/hand/raise.ts), and there is room for that.
  it.each([DESK, 797, SMALL].flatMap((room) => [1, 2, 5, 7, 8, 9, 10].map((n) => [n, room] as const)))("of %i cards on %i px, any one is raised as large as it asks, all it says on it, and covers no name", (n, room) => {
    for (const hand of handsOf(n)) {
      const { at, tight } = wholeIn(hand, room);
      for (const [i, own] of at.entries()) for (const lift of [0, 12]) {
        const { rect: r, by } = raise(at, i, own.lifted!, { left: 0, right: room, tight }, { lift }), { title } = hand[i]!;
        expect([Math.round(r.w), Math.round(r.h)], title).toEqual([own.lifted!.w, own.lifted!.h]);
        expect(r.w, title).toBeGreaterThan(own.w);
        for (const [k, o] of at.entries()) if (k !== i && o.y + (namedTo(o.as) ?? ROWS.top + nameAt(hand[k]!.title, o.w, ROWS.lines, NAME_PX, measure).lines * 16) > r.y && o.y < r.y + r.h) {
          const x = o.x + by[k]!;
          expect(x >= r.x + r.w - 0.5 || x + o.w <= r.x + 0.5, `${title} on ${hand[k]!.title}`).toBe(true);
          expect([x > -0.5, x + o.w < room + 0.5], hand[k]!.title).toEqual([true, true]);
        }
        for (const foot of [...FEET, OWN[title.replace("+", "")]]) {
          const l = slipIn(hand[i]!, r, own.as.form !== "long", foot, measure);
          expect(slipOf(hand[i]!, r.w, l.px, r.h, foot, measure, l.close).h, `${title}: ${foot}`).toBeLessThanOrEqual(r.h);
        }
      }
    }
  });
  // Moult was pressed with limbs gone: every blow said "(Might ×2)" while the button was pointed at, in a place measured for the
  // words before. A word wider than its place takes no number of lines, and the page stopped (a stranger's run, 2026-12-24).
  it.each([DESK, SMALL].flatMap((room) => [3, 5, 7, 9, 10].map((n) => [n, room] as const)))("of %i cards on %i px, each has room for what it would say after the moult that is pointed at", (n, room) => {
    const size = { w: room, h: HAND_H, high: HIGH }, after = (c: (typeof words)[number]) => ({ ...c, text: c.text.replace(/Deal \d+ damage\./, "Deal 130 damage. (Might ×2)") });
    let moved = 0;
    for (const hand of handsOf(n)) {
      const drawn = hand.map(after), { at } = layDrawn(hand, drawn, size, measure);
      if (at.some((s, i) => s.w !== layEntries(hand, size, measure).at[i]!.w)) moved++;
      for (const [i, { as, w, lifted }] of at.entries()) {
        const { title, text } = drawn[i]!, l = slipIn(drawn[i]!, lifted!, as.form !== "long", undefined, measure);
        if (as.form === "long") expect(HEAD + as.mini + linesOf(text, as.px, w - WORDS_X, "book", measure), title).toBeLessThanOrEqual(linesIn(HAND_H));
        if (as.form === "close" && as.whole) expect(wordsFrom(as.head) + linesOf(text, as.px, w - CLOSE_X, "book", measure), title).toBeLessThanOrEqual(linesIn(HAND_H));
        expect(slipOf(drawn[i]!, lifted!.w, l.px, lifted!.h, undefined, measure, l.close).h, title).toBeLessThanOrEqual(lifted!.h);
      }
      expect(layDrawn(hand, hand, size, measure)).toEqual(layEntries(hand, size, measure));
    }
    expect(moved).toBeLessThan(handsOf(n).length);
  });
  // Room was kept beside the entries for a raised one, and ten in a window 1440 px wide fell into two rows of names and slices of pictures (2026-12-23).
  it("stands in one row with ten cards in a window 1440 px wide, with the sums of a good turn", () => {
    const hits = (sum: string) => ({ glyph: "hit", text: sum }) as const;
    for (const ids of [["four", "four", "crusher", "crusher", "after", "plate", "cut", "cut", "better", "eyes"], TEN]) {
      const hand = handOf(ids, 3).map((h) => faceOf(h)).map((f) => ({ title: f.title, text: f.text, sum: sumOf(f)?.glyph === "hit" ? hits(f.title.startsWith("All Four") ? "4×27" : "54") : sumOf(f) }));
      expect(wholeIn(hand, 797).at.map(({ y, as }) => [y, as.form])).toEqual(hand.map(() => [0, "close"]));
    }
  });
  it("leaves out the longest first", () => {
    const at = wholeIn(Array.from({ length: 10 }, (_, i) => says(i === 1 ? 50 : 6)), 797).at;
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
    const names = (room: number) => new Set(handsOf(10).flatMap((hand) => wholeIn(hand, room).at.flatMap(({ as, ...spot }, i) => (as.form === "close" ? [closeName(hand[i]!.title, spot.w, as.head, measure).px] : []))));
    expect(names(DESK)).not.toContain(NAME_SMALL);
    expect(Math.min(...names(797))).toBe(NAME_SMALL);
    expect(NAME_SMALL).toBeGreaterThanOrEqual(15);
  });
  it.each([DESK, SMALL].flatMap((room) => [1, 5, 6, 7, 8, 9, 10].map((n) => [n, room] as const)))("stands in its row with %i cards on %i px, none over another, every name and every word in its own place", (n, room) => {
    for (const hand of handsOf(n)) {
      const { at } = wholeIn(hand, room);
      for (const [i, { as, ...s }] of at.entries()) {
        const { title, text } = hand[i]!;
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.x + s.w).toBeLessThanOrEqual(room);
        expect(s.y + s.h).toBeLessThanOrEqual(HAND_H);
        for (const o of at.slice(i + 1)) expect(o.x >= s.x + s.w || o.y >= s.y + s.h).toBe(true);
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

describe.each([[1366, 768], [1440, 810], [1728, 934]])("a card raised at %i px", (w, h) => {
  const at = boxFor({ w, h }, "desk", client.fillsWindow);
  if (!at.ok) throw new Error("no box");
  // The slip of the card pointed at lay over the health it is weighed against (2026-12-23).
  it("taken up too stands under everybody's health", () => {
    for (const caseId of ["a1_tempers", "a2_men", "a3_coursers"]) {
      const enc = fightOf(caseId), l = layoutOf(at.box, enc, enc.enemies), high = raisedTo(l);
      expect(high).toBe(HIGH);
      for (const f of l.figures) expect(l.hand.y + l.hand.h - 12 - high).toBeGreaterThan(f.plate.y + f.plate.h);
    }
  });
  // What Might is, of the card furthest right, stood half a screen to the left of it, over her feet (a player, 2026-12-23).
  it("has what its words mean beside it, under the names of the others and on the hand's own ground", () => {
    const enc = fightOf("a1_tempers"), { hand } = layoutOf(at.box, enc, enc.enemies);
    const said = ["Might Every hit deals that much more, for the rest of the fight.", "Shell What is left of your Shell stays on from turn to turn. A shell holds 30 at first; what goes over is lost."];
    for (const under of w < 1440 ? [44] : [44, 66, 88]) for (let x = hand.x; x + 160 <= hand.x + hand.w; x += 20) {
      const by = { x, y: hand.y - 19, w: 160, h: HIGH }, means = meansBeside(by, hand, under, said, measure)!;
      expect([means.x - by.x - by.w, by.x - means.x - means.w].filter((d) => d > 0 && d < 20)).toHaveLength(1);
      expect([means.x >= hand.x, means.x + means.w <= hand.x + hand.w, means.foot]).toEqual([true, true, hand.y + hand.h]);
      const lines = said.reduce((n, x) => n + linesOf(x, 16, means.w - 28, "book", measure), 0);
      expect(lines * 20).toBeLessThan(hand.h - under);
    }
  });
});

describe("a hand that is being dealt", () => {
  const of = (...uids: number[]) => uids.map((uid) => ({ uid }));
  it("has the places of the cards to come from the first card on", () => {
    expect(withComing(of(), of(1, 2, 3))).toEqual(of(1, 2, 3));
    expect(withComing(of(1, 2), of(1, 2, 3))).toEqual(of(1, 2, 3));
  });
  it("and one that is put away or played from stays as it is", () => {
    expect(withComing(of(1, 2, 3), of(4, 5, 6, 7))).toEqual(of(1, 2, 3));
    expect(withComing(of(1, 2, 3), of(1, 3))).toEqual(of(1, 2, 3));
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
    expect([["drag", 0, "with a fifth of its full health as Shell (38)."], ["drag", 1, "as Shell (38) and all the Shell of your old shell (34)."], ["stand", 0, "stands in front of you with all its Shell (30)."]].map(([id, tier, words]) => figuresOf(id as string, tier as number, words as string))).toEqual([38, 72, 30].map((n) => [{ glyph: "stand", text: String(n) }]));
    // What Loy offers for her Shell is energy, and one of it (mechanics/beasts/loy.ts).
    expect(figuresOf("offer", 0, "Loy takes 8 Shell off you. Gain 1 energy.")).toEqual([{ glyph: "energy", text: "1" }]);
  });
  it("has room for that beside its cost", () => {
    const hand = handOf(TEN, 3).map(faceOf).map((f) => ({ title: f.title, text: f.text, sum: sumOf(f) }));
    for (const [i, { as, ...spot }] of layEntries(hand, { w: 797, h: HAND_H, high: HIGH }, measure).at.entries()) if (as.form === "close" && !as.whole && hand[i]!.sum !== undefined) expect(CLOSE_SUM.x + sumWide(hand[i]!.sum!, CLOSE_SUM.px, true, measure), hand[i]!.title).toBeLessThanOrEqual(spot.w);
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
