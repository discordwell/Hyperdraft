// The language of the cards. A tester read "Another hand on the same thing counts three times" in three ways: 7 grip, 5 or 2.
// Asked for so by the lead, 2026-12-22: a card says which it means (ship, wound, container, wreck, slug, hand), and what is
// added as a number. Whoever fires at her is a "ship" on every card, and nothing else.

import { expect, test } from "vitest";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { book, tongue } from "../content/index.ts";
import { textOf } from "../fight/words.ts";
import { ENTRIES, FIGHT_RULES, PART_IDS } from "../wiki/pages.ts";
import { sheetOf } from "../wiki/source.ts";
import * as WORDS from "../client/words.ts";
import { NAMES, SIGNAL_NAMES } from "../content/names.ts";
import { PEOPLE } from "../story/people.ts";
import * as SAID from "../story/said.ts";
import * as SEAMS from "../story/seams.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { SIGNALS } from "../story/signals.ts";

/** Words no card may use, with what to say in their place. */
const VAGUE: readonly (readonly [RegExp, string])[] = [
  [/\b(every)?things?\b/i, "which: ship, wound, container, wreck, slug or hand"],
  [/\bcount(s|ed|ing)?\b/i, "what is added, as a number, or twice what"],
  [/\b(foe|enem(y|ies))s?\b/i, "ship"],
  [/\bdouble(s|d)? the\b/i, "twice what"],
];
const vague = (where: string, text: string): string[] => VAGUE.flatMap(([word, say]) => { const hit = word.exec(text); return hit === null ? [] : [`${where}: "${hit[0]}" in "${text}". Say ${say}.`]; });

test("no part, person, arm or ship says thing, counts or foe", () => {
  const said: [string, string][] = [
    ...Object.entries(PARTS).flatMap(([id, p]) => ([null, "own", "metal", "both"] as const).flatMap((way): [string, string][] => (way !== null && !("own" in p) ? [] : [[`${id} ${way}`, textOf(p, way)]]))),
    ...[...Object.keys(book.people), ...Object.keys(book.arms)].map((id): [string, string] => [id, tongue.personWords(id)]),
    ...Object.keys(KINDS).flatMap((id): [string, string][] => { const s = sheetOf(id); return [s.rule, ...s.always, ...s.rounds.flatMap((r) => r.moves.map((m) => m.words.hard))].map((line) => [id, line]); }),
  ];
  expect(said.length).toBeGreaterThan(400);
  expect(said.flatMap(([where, text]) => vague(where, text))).toEqual([]);
});
test("nor does the wiki, on the page of any of them or of a word of the fight", () => {
  const own = new Set(FIGHT_RULES.map((r) => `t:${r.id}`)), pages = ENTRIES.filter((e) => /^[crae]:/.test(e.id) || own.has(e.id));
  expect(pages.length).toBeGreaterThan(PART_IDS.length + 60);
  expect(pages.flatMap((e) => vague(e.id, `${e.title}. ${e.text}`))).toEqual([]);
});
test("each other hand on what the Shared Tendon holds is worth three, and each hand elsewhere one", () => {
  expect(textOf(PARTS["everybodyPull"]!, "own")).toBe("+3 grip for each other hand on what this one holds, +1 for each hand on anything else.");
  expect(textOf(PARTS["tinOpener"]!, "metal")).toContain("The next throw at that ship hurts it twice as much.");
});

/** Every sentence somewhere in this, whatever it hangs on. */
const sentences = (x: unknown): string[] => (typeof x === "string" ? [x] : typeof x === "object" && x !== null ? Object.values(x).flatMap(sentences) : []);
test("whoever holds the siege is one of three peoples, and nobody a player reads of is of the four before them", () => {
  // The ships of the four were taken out, and every name and word of theirs with them (asked for so by the lead, 2026-12-22).
  const said = [WORDS, NAMES, SIGNAL_NAMES, PEOPLE, SAID, SEAMS, SHIPS, HARD, BOSSES, SIGNALS, Object.values(PARTS).map((p) => [p.name, textOf(p, null)]), ENTRIES.map((e) => [e.title, e.text])].flatMap(sentences);
  expect(said.length).toBeGreaterThan(1000);
  expect(said.filter((x) => /[a-z,] (Drawn|Poured|Still|Hollow)\b|\bOrders\b|Holtzmann/.test(x))).toEqual([]);
  for (const people of ["Melk", "Bitaxi", "Court"]) expect(said.some((x) => new RegExp(`\\b${people}\\b`).test(x)), people).toBe(true);
});
