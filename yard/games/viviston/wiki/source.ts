// Everything the wiki reads of the game comes in here. What the content does not hold yet is made up of what it does
// hold: a foe's sheet is read off the fight that stands behind the door now.

import { FOES } from "../content/foes.ts";
import { book, tongue } from "../content/game.ts";
import { ACT_NAMES, NAMES, STOP_NAMES, TITLE } from "../content/names.ts";
import { ENDINGS, INSIDE, LAST_MEETING, PROVOST, SEAMS } from "../story/seams.ts";
import type { Say as Said, Scene } from "../story/seams.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { PEOPLE as TOLD } from "../story/people.ts";
import { SIGNALS as TALES } from "../story/signals.ts";
import type { Sheet, Tale, Term } from "./shape.ts";
import { FOE_SAYS, STORY_SAY } from "./words.ts";

export { ACT_NAMES, STOP_NAMES, TITLE, book, tongue };
export const nameOf = (id: string): string => (NAMES as Readonly<Record<string, string>>)[id] ?? id;

/** The words of the fight itself, by id. The fight brings them: until it does there are none. */
export const FIGHT_TERMS: Readonly<Record<string, Term>> = {};

/** What the story says of things by the ids it gives them; nothing for a stand-in. */
type ShipTold = { readonly looks: string; readonly does: string; readonly half?: string };
const shipTold = (id: string): ShipTold | undefined => ({ ...SHIPS, ...HARD, ...BOSSES } as Readonly<Record<string, ShipTold>>)[id];
const personTold = (id: string): { readonly was: string; readonly habit: string; readonly onHer: string } | undefined => (TOLD as Readonly<Record<string, { readonly was: string; readonly habit: string; readonly onHer: string }>>)[id];
type TaleTold = { readonly says: readonly string[]; readonly choices: readonly { readonly id: string; readonly label: string; readonly then?: string }[] };
/** The last ship's own way is a surprise. */
const isLast = (id: string): boolean => Object.values(book.groups).some((g) => g.rank === "boss" && g.act === book.numbers.acts && g.foes.includes(id));

/** The stand-in fight's foes strike each turn, for a quarter more or less than their number (rules/stand-in.ts). */
export function sheetOf(id: string): Sheet {
  const foe = (FOES as Readonly<Record<string, { readonly blood: number; readonly hit: number }>>)[id] ?? { blood: 0, hit: 0 };
  const hits = (share: number): readonly [number, number] => [Math.round(foe.hit * 0.75 * share), Math.round(foe.hit * 1.25 * share)];
  const [hard, regular] = [hits(book.numbers.foeHits.hard), hits(book.numbers.foeHits.regular)];
  const told = shipTold(id), ways = told === undefined ? [] : [told.does, ...(told.half === undefined ? [] : [told.half])];
  return {
    looks: told?.looks ?? null, health: { hard: foe.blood, regular: foe.blood }, picks: FOE_SAYS.picks, always: isLast(id) ? [] : ways, shut: isLast(id) ? ways : [],
    moves: [{ name: FOE_SAYS.strike, when: FOE_SAYS.each, hits: { hard, regular }, words: { hard: FOE_SAYS.hits(...hard), regular: FOE_SAYS.hits(...regular) } }],
  };
}

export function taleOf(id: string): Tale {
  const told = (TALES as Readonly<Record<string, TaleTold>>)[id];
  if (told === undefined) return { says: "", later: {}, choices: Object.fromEntries((book.signals[id]?.choices ?? []).map((c) => [c.id, c.id.charAt(0).toUpperCase() + c.id.slice(1)])) };
  return { says: told.says.join(" "), choices: Object.fromEntries(told.choices.map((c) => [c.id, c.label])), later: Object.fromEntries(told.choices.flatMap((c) => (c.then === undefined ? [] : [[c.id, c.then]]))) };
}
/** What somebody was before, what they do all day, and where they are on her; null until the story says. */
export const wasOf = (id: string): string | null => personTold(id)?.was ?? null;
export const habitsOf = (id: string): readonly string[] => { const p = personTold(id); return p === undefined ? [] : [p.habit, p.onHer]; };

/** What the story says between the acts, inside the last ship and at the end: each part of it shut until it is asked for. */
const linesIn = (says: readonly Said[]): readonly string[] => says.map((x) => (typeof x === "string" ? x : x.says));
export const TOLD_IN: Readonly<Record<keyof typeof STORY_SAY, readonly Scene[]>> = { between: Object.values(SEAMS), inside: [LAST_MEETING, INSIDE, PROVOST], ends: Object.values(ENDINGS) };
export const sceneLines = (s: Scene): readonly string[] => linesIn(s.says);
