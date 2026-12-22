// Everything the wiki reads of the game comes in here: its book, the fight's records of the foes, and what the story says.

import { FOES, KINDS } from "../content/foes.ts";
import { BERTH } from "../client/words.ts";
import { book, tongue } from "../content/game.ts";
import { ACT_NAMES, NAMES, SIGNAL_NAMES, STOP_NAMES, TITLE } from "../content/names.ts";
import { ENDINGS, INSIDE, LAST_MEETING, PROVOST, SEAMS } from "../story/seams.ts";
import type { Say as Said, Scene } from "../story/seams.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { PEOPLE as TOLD } from "../story/people.ts";
import { SIGNALS as TALES } from "../story/signals.ts";
import type { Sheet, Tale } from "./shape.ts";
import { fill } from "../rules/fill.ts";
import { EXACT_FOES } from "./exact.ts";
import { readSheet } from "./sheet.ts";
import type { STORY_SAY } from "./words.ts";

export { ACT_NAMES, BERTH, STOP_NAMES, TITLE, book, tongue };
/** What the end of an act is called, as the chart says it. */
export const endOf = (act: number): string => (act === ACT_NAMES.length ? BERTH : STOP_NAMES.boss);
export const nameOf = (id: string): string => (NAMES as Readonly<Record<string, string>>)[id] ?? id;

/** What the story says of things by the ids it gives them. */
type ShipTold = { readonly looks: string };
const shipTold = (id: string): ShipTold | undefined => ({ ...SHIPS, ...HARD, ...BOSSES } as Readonly<Record<string, ShipTold>>)[id];
const personTold = (id: string): { readonly was: string; readonly habit: string; readonly onHer: string } | undefined => (TOLD as Readonly<Record<string, { readonly was: string; readonly habit: string; readonly onHer: string }>>)[id];
type TaleTold = { readonly picture: string; readonly says: readonly string[]; readonly choices: readonly { readonly id: string; readonly label: string; readonly then?: string; readonly without?: string }[] };
/** The last ship's own way is a surprise, and so is whoever stands only beside it. */
const lastGroup = Object.values(book.groups).find((g) => g.rank === "boss" && g.act === book.numbers.acts);
const isLast = (id: string): boolean => KINDS[id]?.act === book.numbers.acts ? lastGroup?.foes[0] === id : besideLast(id);
export const besideLast = (id: string): boolean => lastGroup !== undefined && lastGroup.foes[0] !== id && lastGroup.foes.includes(id) && Object.values(book.groups).every((g) => g === lastGroup || !g.foes.includes(id));

const sheets = new Map<string, Sheet>();
export function sheetOf(id: string): Sheet {
  const had = sheets.get(id);
  if (had !== undefined) return had;
  const kind = KINDS[id], told = shipTold(id);
  if (kind === undefined) throw new Error(`no foe "${id}"`);
  const sheet: Sheet = { ...readSheet(id, kind, book.numbers.foeHits, nameOf), looks: told?.looks ?? null, last: isLast(id) };
  sheets.set(id, sheet);
  return sheet;
}
/** What stands under a ship's line, "Exactly", with its own numbers. */
export const exactOf = (id: string): string[] => (EXACT_FOES[id] ?? []).map((x) => fill(x, { ...KINDS[id]?.n, hits: book.numbers.foeHits.hard }));
/** Foes whose plan calls this one. */
export const calledBy = (id: string): string[] => Object.keys(FOES).filter((f) => f !== id && sheetOf(f).rounds.some((r) => r.moves.some((m) => m.words.hard.includes(` ${nameOf(id)},`))));

export const signalName = (id: string): string => (SIGNAL_NAMES as Readonly<Record<string, string>>)[id] ?? id;
export function taleOf(id: string): Tale {
  const told = (TALES as Readonly<Record<string, TaleTold>>)[id];
  if (told === undefined) return { picture: "", says: "", later: {}, without: {}, choices: Object.fromEntries((book.signals[id]?.choices ?? []).map((c) => [c.id, c.id.charAt(0).toUpperCase() + c.id.slice(1)])) };
  const each = (of: (c: TaleTold["choices"][number]) => string | undefined): Record<string, string> => Object.fromEntries(told.choices.flatMap((c) => { const line = of(c); return line === undefined ? [] : [[c.id, line]]; }));
  return { picture: told.picture, says: told.says.join(" "), choices: each((c) => c.label), without: each((c) => c.without), later: each((c) => c.then) };
}
/** What somebody was before, what they do all day, and where they are on her; null until the story says. */
export const wasOf = (id: string): string | null => personTold(id)?.was ?? null;
export const habitsOf = (id: string): readonly string[] => { const p = personTold(id); return p === undefined ? [] : [p.habit, p.onHer]; };

/** What the story says between the acts, inside the last ship and at the end: each part of it shut until it is asked for. */
const linesIn = (says: readonly Said[]): readonly string[] => says.map((x) => (typeof x === "string" ? x : x.says));
export const TOLD_IN: Readonly<Record<keyof typeof STORY_SAY, readonly Scene[]>> = { between: Object.values(SEAMS), inside: [LAST_MEETING, INSIDE, PROVOST], ends: Object.values(ENDINGS) };
export const sceneLines = (s: Scene): readonly string[] => linesIn(s.says);
