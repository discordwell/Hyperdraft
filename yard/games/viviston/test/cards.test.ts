// The language of the cards. A tester read "Another hand on the same thing counts three times" in three ways: 7 grip, 5 or 2.
// Asked for so by the lead, 2026-12-22: a card says which it means (ship, wound, container, wreck, missile, hand), and what is
// added as a number. Whoever fires at her is a "ship" on every card, and nothing else.

import { expect, test } from "vitest";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { book, tongue } from "../content/index.ts";
import type { ThingKind } from "../fight/types.ts";
import { textOf } from "../fight/words.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { entries, FIGHT_RULES, lookUp, PART_IDS } from "../wiki/pages.ts";
import { sheetOf } from "../wiki/source.ts";
import { yours } from "../client/face.ts";
import { rules } from "../client/fight/rules.ts";
import type { Thing } from "../client/fight/seam.ts";
import * as WORDS from "../client/words.ts";
import { NAMES, SIGNAL_NAMES } from "../content/names.ts";
import { PEOPLE } from "../story/people.ts";
import { LOOKS } from "../story/people-looks.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { BOSSES_TOLD, HARD_TOLD, SHIPS_TOLD } from "../story/ships-told.ts";
import { SIGNALS } from "../story/signals.ts";

/** Words no card may use, with what to say in their place. */
const VAGUE: readonly (readonly [RegExp, string])[] = [
  [/\b(every)?things?\b/i, "which: ship, wound, container, wreck, missile or hand"],
  [/\bcount(s|ed|ing)?\b/i, "what is added, as a number, or twice what"],
  [/\b(foe|enem(y|ies))s?\b/i, "ship"],
  [/\bdouble(s|d)? the\b/i, "twice what"],
  // Ten people who had never seen the game read these three in two ways each (asked for so by the lead, 2026-12-23).
  [/\bweakest\b/i, "with the least hull"],
  [/\bbare\b/i, "unguarded"],
  [/\bnext ship\b(?! (to the right|it (takes|grabs)|is caught))/i, "the next ship to the right"],
];
/** And these, which are right in the wiki, on no card. */
const NOT_ON_CARDS: typeof VAGUE = [[/\bparts?\b/i, "hand"], [/\bracks?\b/i, "the room of a container"]];
const vague = (where: string, text: string, more: typeof VAGUE = []): string[] => [...VAGUE, ...more].flatMap(([word, say]) => { const hit = word.exec(text); return hit === null ? [] : [`${where}: "${hit[0]}" in "${text}". Say ${say}.`]; });

test("no part, person, arm or ship says thing, counts or foe", () => {
  const said: [string, string][] = [
    ...Object.entries(PARTS).flatMap(([id, p]) => ([null, "own", "metal", "both"] as const).flatMap((way): [string, string][] => (way !== null && !("own" in p) ? [] : [[`${id} ${way}`, textOf(p, way)]]))),
    ...[...Object.keys(book.people), ...Object.keys(book.arms)].map((id): [string, string] => [id, tongue.personWords(id)]),
    ...Object.keys(KINDS).flatMap((id): [string, string][] => { const s = sheetOf(id); return [s.rule, ...s.always, ...s.rounds.flatMap((r) => r.moves.map((m) => m.words.hard))].map((line) => [id, line]); }),
  ];
  expect(said.length).toBeGreaterThan(400);
  expect(said.flatMap(([where, text]) => vague(where, text, NOT_ON_CARDS))).toEqual([]);
});
/** What somebody may type into the search stands in a page's text too and is never shown: a player's own words, "count" and "enemy" among them, find it there. */
const SEARCHED = Object.values(QUESTIONS).flat().flatMap((q) => q.also ?? []).sort((a, b) => b.length - a.length);
const shown = (text: string): string => SEARCHED.reduce((left, words) => left.replace(words, ""), text);

test("nobody aboard is taken for the ship: no card of a person says she or her", () => {
  expect(Object.keys(book.people).filter((id) => /\b(she|hers?)\b/i.test(tongue.personWords(id)))).toEqual([]);
});
test("nor does the wiki, on the page of any of them or of a word of the fight", () => {
  const own = new Set(FIGHT_RULES.map((r) => `t:${r.id}`)), pages = entries().filter((e) => /^[crae]:/.test(e.id) || own.has(e.id));
  expect(pages.length).toBeGreaterThan(PART_IDS.length + 60);
  expect(pages.flatMap((e) => vague(e.id, `${e.title}. ${shown(e.text)}`))).toEqual([]);
});
// A way that begins with "Instead, while ..." had stood under the words it was to replace, and the card said two rules for one.
test("a way that says something instead stands in the place of the part's own words, not under them", () => {
  for (const id of PART_IDS) for (const way of ["own", "metal"] as const) expect(tongue.card(id, way).text, `${id} ${way}`).not.toMatch(/[.] Instead\b(?! of)/);
});
test("each other hand on what the Shared Tendon holds is worth two, besides the four for each that takes no place", () => {
  expect(textOf(PARTS["everybodyPull"]!, "own")).toBe("+4 grip for each other hand that holds without taking a place, like a Slender Hand. It still slips when its own grip runs out. +2 grip for each other hand on what this one holds, too.");
  expect(textOf(PARTS["tinOpener"]!, "metal")).toContain("The next throw at that ship hurts it twice as much.");
});

// "Takes no place" was read as said of the part itself, and it was bought for hands that could never make it good (reported 2026-12-24).
test("a part that is about some hands only says at an offer which of hers they are, or that it gives nothing with hers", () => {
  const with_ = (...ids: string[]): string => yours("everybodyPull", null, ids.map((id) => ({ id })));
  expect(with_("palm", "hug", "palm")).toBe(" +0 with your hands."); expect(with_("palm", "pinkie", "inTow", "pinkie")).toBe(" Yours: Slender Hand \u00d72, In Tow.");
  expect(yours("everybodyPull", null, null)).toBe(""); expect(yours("everybodyPull", "metal", [])).toBe(""); expect(yours("palm", null, [])).toBe("");
  // They are all whose own words say that a hand which holds takes no place, but the Finger, that no deck has.
  const says = Object.values(PARTS).filter((p) => p.id !== "finger" && p.id !== "everybodyPull" && /\btakes? no place|\bNo hand\b.*\btakes a place/i.test(textOf(p, null))).map((p) => p.id);
  expect([...(PARTS["everybodyPull"]?.about ?? [])].sort()).toEqual(says.sort());
});

/** Every sentence somewhere in this, whatever it hangs on. */
const sentences = (x: unknown): string[] => (typeof x === "string" ? [x] : typeof x === "object" && x !== null ? Object.values(x).flatMap(sentences) : []);
/** All of it that a player reads: ids are left out, and so is `pic`, which is for whoever paints. */
const said = [
  WORDS, NAMES, SIGNAL_NAMES, PEOPLE, Object.values(LOOKS).map(({ look }) => look), SHIPS, HARD, BOSSES, SHIPS_TOLD, HARD_TOLD, BOSSES_TOLD, SIGNALS,
  Object.values(PARTS).map((p) => [p.name, "own" in p ? [p.own?.name, p.metal?.name] : [], ([null, "own", "metal"] as const).filter((way) => way === null || "own" in p).map((way) => textOf(p, way))]),
  entries().map((e) => [e.title, shown(e.text)]),
].flatMap(sentences).filter((x) => /^[^a-z]| /.test(x));
test("whoever holds the siege is one of three peoples, and nobody a player reads of is of the four before them", () => {
  // The ships of the four were taken out, and every name and word of theirs with them (asked for so by the lead, 2026-12-22).
  expect(said.length).toBeGreaterThan(1000);
  expect(said.filter((x) => /[a-z,] (Drawn|Poured|Still|Hollow)\b|\bOrders\b|Holtzmann/.test(x))).toEqual([]);
  for (const people of ["Melk", "Bitaxi", "Court"]) expect(said.some((x) => new RegExp(`\\b${people}\\b`).test(x)), people).toBe(true);
});
test("no kettle and no teapot, in no word that is read or looked up", () => {
  // Asked for so, 2026-12-24, for every game: "it doesn't need to be a thing". What stands somewhere is something that this very place would have.
  const pot = /\b(kettles?|tea ?pots?|tea ?urns?|coffee ?pots?|samovars?)\b/i;
  expect(said.filter((x) => pot.test(x))).toEqual([]);
  expect(["kettle", "teapot"].flatMap((word) => lookUp(word, true).map((e) => e.title))).toEqual([]);
});
test("nobody shoots, nothing of an enemy grabs like a hand, and the Court has no staves", () => {
  // Shields stop whatever is fast, so ships strike at arm's length and let slow missiles go. Hands are ours (asked for so by the lead, 2026-12-23).
  const old = /\b(shots?|shoot(s|ing)?|fires?|fired|firing|slugs?|guns?|cannons?|lobs?|staves?|talons?|claws?|pincers?|grapnels?)\b/i;
  expect(said.filter((x) => old.test(x))).toEqual([]);
  // Nor does a line on the page of what a hand holds: two tables of it had said "slug" (2026-12-24).
  const held = (["crate", "wreck", "shell", "plate", "gun", "scrap", "fruit"] as const satisfies readonly ThingKind[]).map((kind) => rules.noun({ kind, memo: {} } as unknown as Thing));
  expect(held).toEqual(["container", "wreck", "missile", "plate", "weapon", "scrap", "fruit"]);
  expect(held.filter((x) => old.test(x))).toEqual([]);
  // A hit is what a hand of ours does; what a ship does is a blow.
  const ships = Object.keys(KINDS).flatMap((id) => { const s = sheetOf(id); return [...s.always, ...s.rounds.flatMap((r) => r.moves.map((m) => m.words.hard))]; });
  expect(ships.filter((x) => /\bhits?\b/i.test(x))).toEqual([]);
});
