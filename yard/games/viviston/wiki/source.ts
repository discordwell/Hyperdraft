// Everything the wiki reads of the game comes in here: its book, the fight's records of the foes, and what the story says.

import { FOES, KINDS } from "../content/foes.ts";
import { BERTH } from "../client/words.ts";
import { book, tongue } from "../content/game.ts";
import { kindly } from "../content/about-words.ts";
import { ACT_NAMES, NAMES, SIGNAL_NAMES, STOP_NAMES, TITLE } from "../content/names.ts";
import { PEOPLE as TOLD } from "../story/people.ts";
import { SIGNALS as TALES } from "../story/signals.ts";
import { evened, type FoeKind, fullHull, onHard } from "../fight/types.ts";
import type { Sheet, Tale } from "./shape.ts";
import { fill } from "../rules/fill.ts";
import type { Difficulty } from "../rules/types.ts";
import { gives, hitsIn, hullIn, standsIn } from "../rules/reckon.ts";
import { EXACT_FOES, TELLS } from "./exact.ts";
import { readSheet } from "./sheet.ts";

export { ACT_NAMES, BERTH, STOP_NAMES, TITLE, book, tongue };
/** What the end of an act is called, as the chart says it. */
export const endOf = (act: number): string => (act === ACT_NAMES.length ? BERTH : STOP_NAMES.boss);
export const nameOf = (id: string): string => (NAMES as Readonly<Record<string, string>>)[id] ?? id;

/** What the story says of things by the ids it gives them. */
type TaleTold = { readonly says: readonly string[]; readonly choices: readonly { readonly id: string; readonly label: string }[] };
/** The last ship's own way is a surprise, and so is whoever stands only beside it. */
const lastGroups = Object.values(book.groups).filter((g) => g.rank === "boss" && g.act === book.numbers.acts);
const isLast = (id: string): boolean => KINDS[id]?.act === book.numbers.acts ? lastGroups.some((g) => g.foes[0] === id) : besideLast(id);
export const besideLast = (id: string): boolean => lastGroups.some((g) => g.foes[0] !== id && g.foes.includes(id)) && Object.values(book.groups).every((g) => lastGroups.includes(g) || !standsIn(g, id));

/** The acts a ship is met in: where its groups stand, or where whoever calls it does. A group of no act (0) is on no chart. */
export function actsOf(id: string): number[] {
  const where = (foe: string): number[] => Object.values(book.groups).filter((g) => g.act > 0 && standsIn(g, foe)).map((g) => g.act), own = where(id);
  return [...new Set(own.length > 0 ? own : calledBy(id).flatMap(where))].sort();
}
/** The act its page speaks of: the first it is met in. */
export const homeOf = (id: string): number => actsOf(id)[0] ?? 1;

const sheets = new Map<string, Sheet>();
/** A ship as it is in an act: the later the act, the harder it strikes and the more hull it has. */
export function sheetOf(id: string, act = homeOf(id)): Sheet {
  const had = sheets.get(`${id} ${act}`);
  if (had !== undefined) return had;
  const kind = KINDS[id];
  if (kind === undefined) throw new Error(`no foe "${id}"`);
  const sheet = readIn(id, kind, act, kind.hard === undefined ? "hard" : "regular");
  sheets.set(`${id} ${act}`, sheet);
  return sheet;
}
/** The same ship on Hard, where it is otherwise there and its page says both (`FoeKind.hard`); null: `sheetOf` holds on both. */
export function hardSheetOf(id: string, act = homeOf(id)): Sheet | null {
  const kind = KINDS[id];
  if (kind?.hard === undefined) return null;
  const at = `${id} ${act} hard`, sheet = sheets.get(at) ?? readIn(id, onHard(kind), act, "hard");
  sheets.set(at, sheet);
  return sheet;
}
/** `said`: the difficulty whose numbers stand in its rule. */
function readIn(id: string, kind: FoeKind, act: number, said: Difficulty): Sheet {
  const shares = { hard: hitsIn(book, act, "hard"), regular: hitsIn(book, act, "regular"), even: { hard: gives(book, act, "hard").even, regular: gives(book, act, "regular").even } };
  return { ...readSheet(id, { ...kind, hull: fullHull(kind, hullIn(book, act)) }, shares, said, nameOf), last: isLast(id) };
}
/** What its blows are multiplied by in this act. */
export const blowsIn = (id: string, act: number, on: Difficulty): number => { const { even } = gives(book, act, on); return hitsIn(book, act, on) * (even === undefined ? 1 : evened(KINDS[id]!.hard?.even, even, false, on === "hard")); };
/** The other acts it is met in where its numbers are not those of its page, and by which share its blows and its hull are larger there. */
export const elsewhere = (id: string): { readonly act: number; readonly harder: number; readonly regular: number; readonly hull: number }[] => {
  const home = homeOf(id), fires = sheetOf(id).fires !== null;
  return actsOf(id).map((act) => ({ act, harder: fires ? blowsIn(id, act, "hard") / blowsIn(id, home, "hard") - 1 : 0, regular: fires ? blowsIn(id, act, "regular") / blowsIn(id, home, "regular") - 1 : 0, hull: KINDS[id]?.tally === true ? 0 : hullIn(book, act) / hullIn(book, home) - 1 })).filter((a) => a.harder !== 0 || a.hull !== 0);
};
/** What stands under a ship's line, "Exactly", with its own numbers. */
export const exactOf = (id: string): string[] => [...(EXACT_FOES[id] ?? []), ...(KINDS[id]?.tells === true ? [TELLS] : [])].map((x) => fill(x, { ...KINDS[id]?.n, hits: hitsIn(book, homeOf(id), "hard") }));
/** Foes whose plan calls this one. */
export const calledBy = (id: string): string[] => Object.keys(FOES).filter((f) => f !== id && sheetOf(f, 1).rounds.some((r) => r.moves.some((m) => m.words.hard.includes(` ${nameOf(id)},`))));

export const signalName = (id: string): string => (SIGNAL_NAMES as Readonly<Record<string, string>>)[id] ?? id;
export function taleOf(id: string): Tale {
  const told = (TALES as Readonly<Record<string, TaleTold>>)[id];
  if (told === undefined) return { says: "", choices: Object.fromEntries((book.signals[id]?.choices ?? []).map((c) => [c.id, c.id.charAt(0).toUpperCase() + c.id.slice(1)])) };
  return { says: told.says.map(kindly).join(" "), choices: Object.fromEntries(told.choices.map((c) => [c.id, kindly(c.label)])) };
}
/** What somebody was before; null until the story says. */
export const wasOf = (id: string): string | null => (TOLD as Readonly<Record<string, { readonly was: string }>>)[id]?.was ?? null;
