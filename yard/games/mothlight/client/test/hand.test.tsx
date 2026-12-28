// The hand on the page of a fight: how a card is played, where it goes, what stands on it, and what lies about it.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { ART_STEPS, PICTURE_LEAST, stepSaid, windowGap, windowWhole } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { layHand } from "../../../../packages/shell/src/ui/hand/lay.ts";
import { game } from "../../content/index.ts";
import { enc, fight, FILL, legal, page, play, withEnergy } from "../../test/table.ts";
import { SINKS } from "../afloat.tsx";
import client from "../index.tsx";
import { marksOf } from "../phone/marks.ts";
import { playAt, playsOf } from "../phone/plays.tsx";
import { DEPTHS, FLOATS } from "../skin/swell.ts";
import { HERO, handLay, layoutOf } from "../table.tsx";
import { meantBy } from "../turning.ts";
import { FORMS, WINDOWS, onPage, placeOf, sheets, tagsWith, valueOf } from "./on-page.tsx";

const CARDS = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [c.id as string] : [c.id as string, `${c.id}+`])).map((id) => id.replace("moth_", ""));
const CAP = game.content.economy.handCap;
/** A fight with two foes and all of these cards in hand. */
function handOf(cards: readonly string[], energy: number): GameState {
  const state = withEnergy(fight(cards, { room: "1_pool" }), energy), { piles } = enc(state);
  Object.assign(piles, { hand: cards.map((_, i) => ({ uid: i + 1, paired: false })), window: [], unseen: [], discard: [] });
  return state;
}
/** Hands that have every card of the game between them. */
const HANDS = Array.from({ length: Math.ceil(CARDS.length / CAP) }, (_, i) => CARDS.slice(CAP * i, CAP * (i + 1)));
/** The plays a press on the page makes. A press on the card itself, `aim`, picks it up: the key it carries is the keyboard's. */
const playsOn = (html: string): readonly string[] => [...new Set(tagsWith(html, "data-action-key").filter((tag) => !tag.includes('data-control="aim"')).map((tag) => valueOf(tag, "data-action-key")).filter((key) => key.startsWith("play:")))].sort();

// KEEP 9 (2026-12-12), 19 (2026-12-24): a click never spends a card; what is picked up marks every place that takes it, and no other.
it.each(FORMS)("on a %s, no press on a card plays it: picked up, it can go to the places it is for and to no other, and they are marked", (on) => {
  const wrong: string[] = [];
  for (const cards of HANDS) {
    const state = handOf(cards, 30), p = onPage(state), keys = legal(state).filter((k) => k.startsWith("play:")), { hand } = page(state);
    expect(playsOn(p.html(on)), "at rest").toEqual([]);
    for (const { uid, name } of hand) {
      const ways = keys.filter((k) => k.split(":")[1] === String(uid)), places = ways.map((k) => k.split(":")[2] ?? "stage").sort(), wants = { ways, places };
      p.pick(uid);
      const html = p.html(on), lit = on === "desk" ? tagsWith(html, "data-spot").map((tag) => valueOf(tag, "data-spot")) : [...tagsWith(html, 'data-control="play-here"').map(() => "stage"), ...tagsWith(html, "data-column-of").filter((tag) => !tag.includes("background:transparent")).map((tag) => valueOf(tag, "data-column-of"))];
      const does = { ways: playsOn(html), places: lit.sort() };
      if (JSON.stringify(does) !== JSON.stringify({ ways: ways.sort(), places })) wrong.push(`${name}: ${JSON.stringify(does)}, and it goes to ${JSON.stringify(wants)}`);
      p.pick(uid);
    }
  }
  expect(wrong).toEqual([]);
});

// KEEP 9, 19 (2026-12-24): let go anywhere but on its foe such a card lies as before, and an arrow goes from it to the finger.
it("dragged on a phone, a card for a foe goes to that foe alone and by an arrow, any other to the open sea", () => {
  for (const cards of HANDS) {
    const state = handOf(cards, 30), p = onPage(state), ways = client.engine.legal(client.engine.observe(state as never));
    for (const { uid, name } of page(state).hand) {
      const plays = playsOf(ways, uid), takes = ["stage", HERO, "e1", "e2", null].filter((place) => playAt(plays, place) !== null);
      if (plays.length === 0) { expect(takes, name).toEqual([]); continue; }
      const foes = plays.flatMap(({ target }) => (target === null ? [] : [`e${target}`]));
      expect(takes, name).toEqual(foes.length > 0 ? foes : ["stage", HERO, "e1", "e2"]);
      expect(tagsWith(p.held(uid, null, "phone"), "data-arrow"), name).toHaveLength(foes.length > 0 ? 1 : 0);
    }
  }
});

// KEEP 55 (2026-12-22)
it("says of every card that can't be played why not", () => {
  const silent: string[] = [];
  let refused = 0;
  for (const cards of HANDS) for (const energy of [0, 1]) {
    const state = handOf(cards, energy), can = new Set(legal(state).map((k) => k.split(":")[1])), html = onPage(state).html("desk"), says = tagsWith(html, 'data-fan="hand"').map((tag) => valueOf(tag, "data-tip-line"));
    for (const [i, { uid, name }] of page(state).hand.entries()) {
      if (can.has(String(uid))) continue;
      refused++;
      if (!/ .+\.$/.test(says[i]!)) silent.push(`${name} with ${energy} energy: "${says[i]}"`);
    }
  }
  expect(silent).toEqual([]);
  expect(refused).toBeGreaterThan(CARDS.length);
});

// KEEP 44 (2026-12-22): with seven cards and more the hand was only names; and (2026-12-25) with nine, for the place of one lost to the dark.
it("shows every card of a hand up to ten with its words, the longest too", () => {
  const long = [...CARDS].sort((a, b) => page(handOf([b], 3)).hand[0]!.text.length - page(handOf([a], 3)).hand[0]!.text.length).slice(0, CAP);
  for (const dreads of [false, true]) for (let n = 1; n <= CAP; n++) {
    const hand = handOf(long.slice(0, n), 3);
    Object.assign(enc(hand).mech!["wick" as never] as object, { dreads });
    expect(onPage(hand).html("desk").match(/data-words="rules"/g), `${n} cards${dreads ? " in the dark" : ""}`).toHaveLength(n);
  }
});

// KEEP 44 (2026-12-24): a card in the dark sinks, its words float up, and those of a full hand lay on its name and its cost.
it("has room over the words of a card in the dark for as far as they float up", () => {
  const { hand, window } = layoutOf(WINDOWS.desk, []);
  for (let n = 1; n <= CAP; n++) {
    const card = layHand(n, hand.w, handLay(window.h, n))[0]!, picture = windowWhole(card.w, card.h);
    for (const [step, part] of ART_STEPS.entries()) {
      const strip = Math.round(picture * part), room = strip < PICTURE_LEAST ? 0 : strip;
      expect(SINKS.desk * DEPTHS[stepSaid(step, room)]! * FLOATS, `${n} cards, ${part} of the picture`).toBeLessThanOrEqual(room + windowGap(room) + 1);
    }
  }
});

// KEEP 47 (2026-12-22)
it("keeps Undo off End turn on the smallest phone", () => {
  const p = onPage(handOf(["fold", "fold"], 3));
  p.press("play:1");
  const html = p.html("small phone"), [undo, end] = ["undo", "end-turn"].map((name) => placeOf(tagsWith(html, `data-control="${name}"`)[0]!)) as [ReturnType<typeof placeOf>, ReturnType<typeof placeOf>];
  expect(undo.w * undo.h * end.w * end.h).toBeGreaterThan(0);
  expect(undo.bottom <= end.y || end.bottom <= undo.y || undo.right <= end.x || end.right <= undo.x).toBe(true);
});

// KEEP 48 (2026-12-23)
it.each(["phone", "small phone"] as const)("keeps the place of a lone relic clear of the lantern on a %s", (on) => {
  const html = onPage(fight(["fold"], { relics: ["flint"] })).html(on), relic = placeOf(tagsWith(html, 'class="string-relics"')[0]!), lantern = placeOf(tagsWith(html, 'class="string-pip"')[0]!);
  expect(relic.w * lantern.w).toBeGreaterThan(0);
  expect(relic.right <= lantern.x || lantern.right <= relic.x).toBe(true);
});

// KEEP 48 (2026-12-23)
it("leaves the rope and the boat their own press while a card is up", () => {
  const p = onPage(handOf(["fold"], 3)), over = (css: string): number => Number(/z-index: ?calc\(var\(--z-live\) \+ (\d+)\)/.exec(css)![1]);
  p.pick(1);
  const html = p.html("desk"), ground = tagsWith(html, "data-at-once").find((tag) => tag.includes("z-index"))!, css = sheets().join("\n");
  for (const thing of ["string", "boat"]) {
    expect(html).toMatch(new RegExp(`class="${thing}[ "]`));
    expect(over(new RegExp(`^\\.${thing} \\{[^}]*\\}`, "m").exec(css)![0]), thing).toBeGreaterThan(over(ground));
  }
});

// KEEP 49 (2026-12-22)
it("shows the cards of each pile at a press on it, and never the order they are drawn in", () => {
  const state = play(withEnergy(fight([...CARDS.slice(0, 5), ...CARDS.slice(20, 40)], { room: "1_pool" }), 30), "endTurn:"), turned = structuredClone(state), { unseen, window, discard } = enc(state).piles;
  enc(turned).piles.unseen.reverse();
  const opened = (of: GameState, pile: string, on: "desk" | "phone"): string => {
    const p = onPage(of), control = on === "phone" ? "piles" : `pile-${pile}`;
    expect(tagsWith(p.html(on), `data-control="${control}"`)).toHaveLength(1);
    p.store.openDrawer(pile);
    return p.html(on);
  };
  const count = (html: string): number => tagsWith(html, "data-copies").reduce((n, tag) => n + Number(valueOf(tag, "data-copies")), 0);
  expect(Math.min(unseen.length, discard.length)).toBeGreaterThan(3);
  expect(count(opened(state, "draw", "desk"))).toBe(unseen.length + window.length);
  expect(count(opened(state, "discard", "desk"))).toBe(discard.length);
  expect(count(opened(state, "piles", "phone"))).toBe(unseen.length + window.length + discard.length);
  expect(opened(turned, "draw", "desk")).toBe(opened(state, "draw", "desk"));
  expect(opened(turned, "piles", "phone")).toBe(opened(state, "piles", "phone"));
  // Fireflies were counted among "every card you own" (2026-12-22).
  const jar = play(withEnergy(fight(["openjar", ...FILL]), 9), "play:1");
  expect(page(jar).hand.map((c) => c.name)).toContain("Firefly");
  const p = onPage(jar);
  p.store.openDrawer("deck");
  expect(count(p.html("desk"))).toBe(1 + FILL.length);
});

// KEEP 49 (2026-12-23): the edge is one of the cards under it, and a press there sent none.
it("takes a press on the edge of a pile for that pile's card", () => {
  const card = {}, edge = { closest: (of: string) => (of === ".deck-pile" ? { querySelector: () => card } : null) } as unknown as Element, alone = { closest: () => null } as unknown as Element;
  expect([meantBy(edge) === card, meantBy(alone) === alone]).toEqual([true, true]);
});

// KEEP 44 (2026-12-22): the small card promised an energy that a dark lantern does not give, and tomorrow's three cards.
it("promises on a phone's small card only what the play does now", () => {
  for (const { name, text } of HANDS.flatMap((cards) => page(handOf(cards, 30)).hand)) {
    const now = text.split(/(?:^|(?<=\. ))(?:When(?:ever)?|Next turn|Each of your next|If|With|While|Win) /)[0]!;
    if (now !== text && now !== "") expect(marksOf(text), `${name}: ${text}`).toEqual(marksOf(now));
  }
  // With 1 energy left Feed the Wick showed 4 and gave 6 (a new player, 2026-12-27).
  const { text } = HANDS.flatMap((cards) => page(handOf(cards, 30)).hand).find((h) => h.name === "Feed the Wick")!, [, less, more] = /(\d+) Flame, or (\d+) with/.exec(text)!;
  expect([false, true].map((one) => marksOf(text, one).find((m) => m.glyph === "grit")!.n)).toEqual([less, more]);
});
