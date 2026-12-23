// Everything the wiki reads of the game comes in here: its book, the fight's records of the foes, and what the story says.

import { FOES, KINDS } from "../content/foes.ts";
import { BERTH } from "../client/words.ts";
import { book, tongue } from "../content/game.ts";
import { ACT_NAMES, NAMES, SIGNAL_NAMES, STOP_NAMES, TITLE } from "../content/names.ts";
import { PEOPLE as TOLD } from "../story/people.ts";
import { SIGNALS as TALES } from "../story/signals.ts";
import type { Sheet, Tale } from "./shape.ts";
import { fill } from "../rules/fill.ts";
import { hullsIn, strikesIn } from "../rules/reckon.ts";
import { EXACT_FOES } from "./exact.ts";
import { readSheet } from "./sheet.ts";

export { ACT_NAMES, BERTH, STOP_NAMES, TITLE, book, tongue };
/** What the end of an act is called, as the chart says it. */
export const endOf = (act: number): string => (act === ACT_NAMES.length ? BERTH : STOP_NAMES.boss);
export const nameOf = (id: string): string => (NAMES as Readonly<Record<string, string>>)[id] ?? id;

/** What the story says of things by the ids it gives them. */
type TaleTold = { readonly says: readonly string[]; readonly choices: readonly { readonly id: string; readonly label: string }[] };
/** The last ship's own way is a surprise, and so is whoever stands only beside it. */
const lastGroup = Object.values(book.groups).find((g) => g.rank === "boss" && g.act === book.numbers.acts);
const isLast = (id: string): boolean => KINDS[id]?.act === book.numbers.acts ? lastGroup?.foes[0] === id : besideLast(id);
export const besideLast = (id: string): boolean => lastGroup !== undefined && lastGroup.foes[0] !== id && lastGroup.foes.includes(id) && Object.values(book.groups).every((g) => g === lastGroup || !g.foes.includes(id));

/** The acts a ship is met in: where its groups stand, or where whoever calls it does. */
export function actsOf(id: string): number[] {
  const where = (foe: string): number[] => Object.values(book.groups).filter((g) => g.foes.includes(foe)).map((g) => g.act), own = where(id);
  return [...new Set(own.length > 0 ? own : calledBy(id).flatMap(where))].sort();
}
/** The act its page speaks of: the first it is met in. */
export const homeOf = (id: string): number => actsOf(id)[0] ?? 1;
/** What its blows and its hull are multiplied by in an act. No ship is met both at a way out and elsewhere. */
export function larger(id: string, act: number): { readonly blows: number; readonly hull: number } {
  const stands = (foe: string): boolean => Object.values(book.groups).some((g) => g.rank === "boss" && g.foes.includes(foe)), rank = stands(id) || calledBy(id).some(stands) ? "boss" : "fight";
  return { blows: strikesIn(book, act, rank), hull: hullsIn(book, act, rank) };
}

const sheets = new Map<string, Sheet>();
/** A ship as it is in an act: the later the act, the harder it strikes and the more hull it has. */
export function sheetOf(id: string, act = homeOf(id)): Sheet {
  const had = sheets.get(`${id} ${act}`);
  if (had !== undefined) return had;
  const kind = KINDS[id];
  if (kind === undefined) throw new Error(`no foe "${id}"`);
  const { blows, hull } = larger(id, act), { hard, regular } = book.numbers.foeHits;
  const sheet: Sheet = { ...readSheet(id, { ...kind, hull: Math.round(kind.hull * hull) }, { hard: hard * blows, regular: regular * blows }, nameOf), last: isLast(id) };
  sheets.set(`${id} ${act}`, sheet);
  return sheet;
}
/** The other acts it is met in where its numbers are not those of its page, and by which share its blows and its hull are larger there. */
export const elsewhere = (id: string): { readonly act: number; readonly harder: number; readonly hull: number }[] => {
  const here = larger(id, homeOf(id)), fires = sheetOf(id).fires !== null;
  return actsOf(id).map((act) => { const there = larger(id, act); return { act, harder: fires ? there.blows / here.blows - 1 : 0, hull: there.hull / here.hull - 1 }; }).filter((a) => a.harder !== 0 || a.hull !== 0);
};
/** What stands under a ship's line, "Exactly", with its own numbers. */
export const exactOf = (id: string): string[] => (EXACT_FOES[id] ?? []).map((x) => fill(x, { ...KINDS[id]?.n, hits: book.numbers.foeHits.hard * larger(id, homeOf(id)).blows }));
const rounds = new Map<string, Sheet["rounds"]>();
/** What it does turn by turn, as its record has it, whatever act it is in. */
const roundsOf = (id: string): Sheet["rounds"] => rounds.get(id) ?? rounds.set(id, readSheet(id, KINDS[id]!, book.numbers.foeHits, nameOf).rounds).get(id)!;
/** Foes whose plan calls this one. */
export const calledBy = (id: string): string[] => Object.keys(FOES).filter((f) => f !== id && roundsOf(f).some((r) => r.moves.some((m) => m.words.hard.includes(` ${nameOf(id)},`))));

export const signalName = (id: string): string => (SIGNAL_NAMES as Readonly<Record<string, string>>)[id] ?? id;
export function taleOf(id: string): Tale {
  const told = (TALES as Readonly<Record<string, TaleTold>>)[id];
  if (told === undefined) return { says: "", choices: Object.fromEntries((book.signals[id]?.choices ?? []).map((c) => [c.id, c.id.charAt(0).toUpperCase() + c.id.slice(1)])) };
  return { says: told.says.join(" "), choices: Object.fromEntries(told.choices.map((c) => [c.id, c.label])) };
}
/** What somebody was before; null until the story says. */
export const wasOf = (id: string): string | null => (TOLD as Readonly<Record<string, { readonly was: string }>>)[id]?.was ?? null;
