// The hand on the page: what an entry says, which of them she can play, and that every one has room for what it says.

import { createElement } from "react";
import { expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { Entry, EntrySlip, sumOf, wordedOf } from "../hand/Entry.tsx";
import { CLOSE_X, HEAD, WORDS_X, layDrawn, linesIn, slipIn, wordsFrom } from "../hand/lay.ts";
import { measure } from "../hand/measure.ts";
import { cardFace } from "../pack.tsx";
import { phoneSpots } from "../stage/phone.tsx";
import { HAND_H, encounterOf, faceOf, layoutOf } from "../table.tsx";
import type { Size } from "./page.tsx";
import { begin, boxAt, draw, encOf, fight, inStore, open } from "./page.tsx";

const ALL = Object.values(game.content.cards).filter((c) => c.type !== "junk" && !c.id.startsWith("jar_")).map((c) => c.id as string);
/** Hands of so many, every card of the game in one of them. */
const handsOf = (n: number): readonly (readonly string[])[] => Array.from({ length: Math.ceil(ALL.length / n) }, (_, k) => Array.from({ length: n }, (_x, i) => ALL[(k * n + i) % ALL.length]!));
/** A fight with these cards in her hand, and so much energy. */
function holding(ids: readonly string[], energy: number) {
  const state = fight("a1_tempers", { cards: ids.join(" ") }), { piles, player } = encOf(state);
  Object.assign(piles, { hand: ids.map((_, i) => ({ uid: i + 1, paired: false })), unseen: [], discard: [] });
  player.energy = energy;
  return state;
}

// "+1 ..." and "2 ...": one could compare no two cards (the owner, 2026-12-23). What she could play and what she could not looked alike (the same day).
it.each([["desk", 5], ["desk", 10], ["phone", 10]] as const)("has all of a card's words or its cost, its name and its sum, and is painted if she can play it: %s, %i cards", (size: Size, n) => {
  const wrong: string[] = [];
  handsOf(n).forEach((ids, k) => {
    const state = holding(ids, k % 4), hand = encounterOf(observe(game, state))!.hand, cards = draw(open(state), size).split(/(?=<span[^>]*data-card-zone="hand")/).slice(1);
    expect(cards.length).toBe(n);
    cards.forEach((card, i) => {
      const words = card.includes('data-words="rules"'), said = /data-card-marks.*?<\/svg>([^<]*)</.exec(card)?.[1], sum = words ? undefined : sumOf(faceOf(hand[i]!))?.text;
      if (said !== sum || !card.includes("data-card-name")) wrong.push(`${ids[i]}: "${said}" and not "${sum}"`);
      if (/data-paint="on"/.test(card) !== hand[i]!.playable) wrong.push(`${ids[i]} with ${k % 4} energy: ${hand[i]!.playable ? "not painted" : "painted"}`);
    });
  });
  expect(wrong).toEqual([]);
});

/** On how many lines the words of an entry stand as they are drawn: broken at a space, a new number (`mark`) written larger. */
function linesDrawn(entry: string, px: number, wide: number): number {
  const words = /data-words="rules"[^>]*>(.*)<\/span><\/span>$/s.exec(entry)![1]!.replace(/<mark[^>]*>/g, "[").replaceAll("</mark>", "]").replace(/<[^>]*>/g, "").replace(/&[#\w]+;/g, "'");
  let lines = 1, at = 0;
  for (const word of words.split(/[ \n]+/)) {
    const bare = word.replace(/[[\]]/g, ""), w = measure(bare, px, "book") + 0.2 * measure([...word.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1]).join(""), px, "book"), space = at > 0 ? measure(" ", px, "book") : 0;
    [lines, at] = at + space + w > wide + 0.01 && at > 0 ? [lines + 1, w] : [lines, at + space + w];
  }
  return lines;
}
// Moult was pressed with limbs gone: every blow said "(Might x2)" while the button was pointed at, in a place measured for the words before.
// A word wider than its place takes no number of lines, and the page stopped (2026-12-24). A new number is written larger and holds to the
// word after it, and was not counted so: the card's last line was cut by the page's edge (2026-12-27).
it("each entry has room for what it would say after the moult that is pointed at", () => {
  const wrong: string[] = [], store = open(holding(["cut"], 3));
  for (const n of [1, 5, 7, 10]) for (const ids of handsOf(n)) for (const w of [1000, 840, 730]) for (const says of ["Deal 130 damage. (Might ×2)", "Deal 34 damage."]) {
    const faces = encounterOf(observe(game, holding(ids, 3)))!.hand.map(faceOf), then = faces.map((f) => ({ ...f, text: f.text.replace(/Deal \d+ damage\./, says).replace(/\d+/, "88"), was: { text: f.text, cost: f.cost } })), of = (f: (typeof faces)[number]) => ({ ...wordedOf(f), sum: sumOf(f) });
    layDrawn(faces.map(of), then.map(of), { w, h: HAND_H, high: 274 }, measure).at.forEach(({ as, w: wide, h }, i) => {
      const room = as.form === "long" ? { from: HEAD + as.mini, x: WORDS_X, px: as.px } : as.form === "close" && as.whole ? { from: wordsFrom(as.head), x: CLOSE_X, px: as.px } : null;
      if (room !== null && room.from + linesDrawn(inStore(store, createElement(Entry, { face: then[i]!, w: wide, h, written: as, paint: true, measure })), room.px, wide - room.x) > linesIn(HAND_H)) wrong.push(`${ids[i]} of ${n} on ${w} px`);
    });
  }
  expect(wrong).toEqual([]);
});

// Pointed at the moult after a card, that card was still raised where its old words had stood, the new ones were too wide for it, and the page stopped (a player, 2026-12-28).
it("a card raised or written where a word of it is too wide has a height all the same", () => {
  const face = { ...cardFace("cut")!, text: "Deal 108 damage. (Might ×3)", was: { text: "Deal 10 damage twice.", cost: 1 } }, store = open(fight("a1_tempers"));
  for (const w of [30, 60, 100, 190]) for (const close of [false, true]) {
    const laid = slipIn(wordedOf(face), { w, h: 274 }, close, undefined, measure);
    expect(Object.entries(laid).filter(([, n]) => typeof n === "number" && !Number.isFinite(n)), `${w} px`).toEqual([]);
    expect(inStore(store, createElement(EntrySlip, { face, laid, paint: true }))).toContain("h-slip");
    const as = close ? { form: "close", px: 16, head: { beside: true, lines: 3 }, whole: true } as const : { form: "long", px: 16, mini: 3 } as const;
    expect(inStore(store, createElement(Entry, { face, w, h: HAND_H, written: as, paint: true, measure }))).not.toMatch(/Infinity|NaN/);
  }
});

// It said "34 → 37": it counted from before the blow that was being told (a film, 2026-12-23).
it("a card taken up while a blow is told says what it leaves after both", () => {
  const store = open(holding(["cut", "cut"], 3)), health = () => encounterOf(store.getSnapshot().obs)!.enemies[0]!.hp, before = health();
  begin(store, "play:1");
  store.send({ kind: "local", msg: { t: "aim", card: 2 } } as never);
  const after = 2 * health() - before;
  expect(store.getSnapshot().model.shown).not.toBe(store.getSnapshot().obs);
  expect(after).toBeLessThan(health());
  expect(/data-region="play-says"[^>]*>\d+ → (\d+)/.exec(draw(store))?.[1]).toBe(`${after}`);
});

/** What a press on this place of the page meets: of all that takes one there, what is drawn last. */
const metAt = (page: string, x: number, y: number): string | undefined =>
  [...page.matchAll(/<\w+[^>]*style="position:absolute;left:([\d.]+)(?:px)?;top:([\d.]+)(?:px)?;width:([\d.]+)px;height:([\d.]+)px;[^"]*pointer-events:auto[^>]*>/g)]
    .filter(([, left, top, w, h]) => x > +left! && x < +left! + +w! && y > +top! && y < +top! + +h!).at(-1)?.[0];
// "Press again to use it" stood by a jar that was picked up to be read, and a press on the empty trees, to put it away, used it up (2026-12-27).
it("on a phone a press beside what is picked up plays nothing", () => {
  const store = open(holding(["plate"], 3));
  store.send({ kind: "local", msg: { t: "aim", card: 1 } } as never);
  const page = draw(store, "phone");
  expect(page).toContain('data-control="play-here"');
  expect(metAt(page, 425, 40)).not.toMatch(/data-action-key/);
});

// "2×6" became "20" as she moulted, the hand went from two rows to one, and her finger came down on another card (a player, 2026-12-27).
it.each(["phone", "small"] as const)("the numbers on the cards do not change how many rows they stand in: %s", (size) => {
  const enc = encounterOf(observe(game, holding(["cut"], 3)))!, { hand } = layoutOf(boxAt(size), enc, enc.enemies);
  const rows = (n: number, need: number): number => new Set(phoneSpots(n, hand, () => Array.from({ length: n }, () => need)).map((s) => s.y)).size;
  for (let n = 1; n <= 10; n++) expect(rows(n, 110), `${n} cards`).toBe(rows(n, 50));
});
