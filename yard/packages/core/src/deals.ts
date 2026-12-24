// Deals (2026-12-22): a gift with a catch that a player takes at a run's start, and both last the whole run. A game's
// deals are files in its `deals/` folder, one a deal, each a named tuning of the game (tunings.ts) called
// `deal-<file's name>`: the run's state, its save, its log and its replay name it where they name any tuning, and every
// reader of a run plays it by `gameForRun`. What a deal changes past numbers and lists is a rule in the game's own
// mechanics that asks `playsDeal`.
//
// `profileAfterRun` keeps what a player has done with them (`DealBook`), and `dealsOffered` picks the three laid out.

import type { CardDef, Carves, Content, DealRules } from "./content.ts";
import type { Profile } from "./run/new-run.ts";
import type { DealAsks, NamedTuning, TuningName, Tunings, TuningValue } from "./tunings.ts";
import { isTuningValue, isVariantName } from "./variant-reads.ts";

/** A deal as its file holds it. Its id is the file's name (`deals/one-room-hotel.ts` is "one-room-hotel"). */
export type DealFile = {
  /** As a player reads it, in the game's voice. */
  readonly name: string;
  /** The gift and the catch, in the game's own sentences: at most `DEAL_WORDS` words. Every page that says the deal says this. */
  readonly face: string;
  /** Dotted content paths and the value each takes, as a variant's (tunings.ts). Empty for a deal that is a rule alone. */
  readonly sets: Readonly<Record<string, TuningValue>>;
  /** The cards and relics a run under it is never offered, by id: what the deal makes worth nothing, or what would undo its catch. */
  readonly leaves?: readonly string[];
  /** The cards only a run under it holds, beside the pack's own: what a rule of the deal makes, never offered. */
  readonly adds?: readonly CardDef[];
  /** The run starts with so many different cards of the pool in place of the first deck, and each card reward shows so many of its own, one of them kept and the rest gone. */
  readonly carves?: Carves;
  /** What it changes that no number of the pack holds (content.ts `DealRules`). */
  readonly rules?: DealRules;
};

/** A deal's id: its file's name. */
export type DealId = string;
/** A deal as the game lays it out for a player. (What a run was dealt of a game's cases is another thing, state.ts `Deal`.) */
export type DealOffer = { readonly id: DealId; readonly tuning: TuningName; readonly name: string; readonly face: string };

/** The most words a deal's face may hold, gift and catch together. */
export const DEAL_WORDS = 35;
/** How many deals are laid out at once. */
export const DEALS_OFFERED = 3;

const PREFIX = "deal-";

/** Why `data` is not a deal's file named `id`, one line each; empty when it is one. */
export function dealFileFaults(id: DealId, data: unknown): string[] {
  const out: string[] = [];
  if (!isVariantName(id)) out.push(`the name "${id}" is not lower-case words joined by hyphens`);
  if (typeof data !== "object" || data === null || Array.isArray(data)) return [...out, "a deal's file holds an object"];
  const d = data as Record<string, unknown>;
  if (typeof d["name"] !== "string" || d["name"].trim() === "") out.push("its name is missing");
  const face = d["face"];
  const words = typeof face === "string" ? face.split(" ").filter((w) => w !== "").length : 0;
  if (words === 0) out.push("its face is missing");
  else if (words > DEAL_WORDS) out.push(`its face holds ${words} words, more than ${DEAL_WORDS}`);
  const sets = d["sets"];
  if (typeof sets !== "object" || sets === null || Array.isArray(sets)) out.push("its sets are not an object of path: value");
  else for (const [path, v] of Object.entries(sets)) if (!isTuningValue(v)) out.push(`${path}: ${JSON.stringify(v)} is not a number, a word, a yes-or-no or a list of numbers or words`);
  const leaves = d["leaves"];
  if (leaves !== undefined && !(Array.isArray(leaves) && leaves.every((x) => typeof x === "string"))) out.push("what it leaves out is not a list of ids");
  const adds = d["adds"];
  if (adds !== undefined && !(Array.isArray(adds) && adds.every((x) => typeof (x as Partial<CardDef> | null)?.id === "string"))) out.push("what it adds is not a list of cards");
  const carves = d["carves"] as Partial<Carves> | null | undefined;
  if (carves !== undefined && !(isCount(carves?.starts) && isCount(carves.shows) && carves.shows > 1)) out.push("what it carves is not a number of cards it starts with and a number, two or more, that a reward shows");
  const rules = d["rules"];
  if (rules !== undefined && (typeof rules !== "object" || rules === null || Array.isArray(rules))) out.push("its rules are not an object");
  for (const k of Object.keys(d)) if (!["name", "face", "sets", "leaves", "adds", "carves", "rules"].includes(k)) out.push(`it has a field "${k}" a deal's file does not take`);
  return out;
}

/** A game's tunings with its deals after them, in the game's own order: the order they are offered in; `asks`, what the game asks of them. Fails on any of dealFileFaults. */
export function withDeals(tunings: Tunings, deals: Readonly<Record<DealId, DealFile>>, asks?: DealAsks): Tunings {
  const read = Object.entries(deals).map(([id, d]): NamedTuning => {
    const faults = dealFileFaults(id, d);
    if (faults.length > 0) throw new Error(`deal ${id}: ${faults.join("; ")}`);
    return { name: `${PREFIX}${id}`, title: d.name, about: d.face, sets: d.sets, deal: id, ...(d.leaves === undefined ? {} : { leaves: d.leaves }), ...(d.adds === undefined ? {} : { adds: d.adds }), ...(d.carves === undefined ? {} : { carves: d.carves }), ...(d.rules === undefined ? {} : { rules: d.rules }) };
  });
  return { base: tunings.base, list: [...tunings.list, ...read], ...(asks === undefined ? {} : { asks }) };
}

const dealOf = (t: NamedTuning): DealOffer | null => (t.deal === undefined ? null : { id: t.deal, tuning: t.name, name: t.title, face: t.about });

/** The game's deals in its own order; none for a game that has none. */
export function dealsOf(game: { readonly tunings?: Tunings }): readonly DealOffer[] {
  return (game.tunings?.list ?? []).flatMap((t) => dealOf(t) ?? []);
}

/** The deal a run's tuning is, or null for a variant or none. */
export function dealNamed(game: { readonly tunings?: Tunings }, tuning: TuningName | null | undefined): DealOffer | null {
  return dealsOf(game).find((d) => d.tuning === tuning) ?? null;
}

/** Whether the game is played under this deal: what a deal's own rule asks, in the mechanic that keeps it. */
export function playsDeal(game: { readonly content: Pick<Content, "deal"> }, id: DealId): boolean {
  return game.content.deal === id;
}

// ---------------------------------------------------------------------------
// What a player has done with them

/** A player's deals, kept in the profile (run/new-run.ts): by deal id, how many runs with it have ended and how many were won. */
export type DealBook = {
  /** The player has won a run on Hard: three deals are offered from then on. */
  readonly open: boolean;
  /** How many are offered before that win: one for each run lost as far in as the game asks (tunings.ts `DealAsks`), up to three. Absent for none. */
  readonly early?: number;
  /** The deal that the last run to end laid out so, until another ends. */
  readonly fresh?: DealId;
  /** Runs with a deal that have ended with three offered: each moves them on by one. */
  readonly ended: number;
  readonly runs: Readonly<Record<DealId, { readonly ended: number; readonly won: number }>>;
  /** Every deal that has been laid out, in the order first seen: one never laid out has its name hidden. */
  readonly seen: readonly DealId[];
};

/** The book of a player who has never won on Hard. */
export const NO_DEALS: DealBook = { open: false, ended: 0, runs: {}, seen: [] };

const isCount = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;

/** A stored book, each part checked; what cannot be read is as in `NO_DEALS`. */
export function parseDealBook(raw: unknown): DealBook {
  if (typeof raw !== "object" || raw === null) return NO_DEALS;
  const r = raw as Partial<Record<keyof DealBook, unknown>>;
  const runs = Object.entries(typeof r.runs === "object" && r.runs !== null ? r.runs : {}).flatMap(([id, v]) => {
    const x = v as { readonly ended?: unknown; readonly won?: unknown } | null;
    return isCount(x?.ended) && isCount(x.won) ? [[id, { ended: x.ended, won: x.won }] as const] : [];
  });
  return { open: r.open === true, ...(isCount(r.early) ? { early: Math.min(DEALS_OFFERED, r.early) } : {}), ...(typeof r.fresh === "string" ? { fresh: r.fresh } : {}), ended: isCount(r.ended) ? r.ended : 0, runs: Object.fromEntries(runs), seen: Array.isArray(r.seen) ? r.seen.filter((x): x is string => typeof x === "string") : [] };
}

/** How many runs the player has won with a deal. */
export const winsWith = (book: DealBook, id: DealId): number => book.runs[id]?.won ?? 0;

/** How many deals lie out for this player: three once he has won on Hard, and before that as many as his losses laid out. */
const laidOut = (book: DealBook): number => (book.open ? DEALS_OFFERED : (book.early ?? 0));

/**
 * The deals laid out now, `laidOut` of them: the first in the game's order that the player has not won with, moved on by
 * one by each run with a deal that ends, so a player who never wins with one still meets them all; once every deal is
 * won, any three by the same turning. Fewer where fewer are left.
 */
export function dealsOffered(deals: readonly DealOffer[], book: DealBook): readonly DealOffer[] {
  const unwon = deals.filter((d) => winsWith(book, d.id) === 0);
  const from = unwon.length > 0 ? unwon : deals;
  // A deal's first win moves them on by leaving the list, so that run is not counted again here.
  const turn = Math.max(0, book.ended - (deals.length - unwon.length));
  return Array.from({ length: Math.min(laidOut(book), from.length) }, (_, i) => from[(turn + i) % from.length]!);
}

/** The book with the deals on the table noted as seen. */
function noted(deals: readonly DealOffer[], book: DealBook): DealBook {
  const fresh = dealsOffered(deals, book).filter((d) => !book.seen.includes(d.id));
  return fresh.length === 0 ? book : { ...book, seen: [...book.seen, ...fresh.map((d) => d.id)] };
}

/** The book of a player known to have won on Hard before their profile kept one: the offer stands at once. */
export function openedBook(deals: readonly DealOffer[], book: DealBook): DealBook {
  return book.open || deals.length === 0 ? book : noted(deals, { ...book, open: true });
}

/** A run that has ended: under `deal` (null for none), won or lost, on Hard or not; `far`, lost as far in as the game asks (tunings.ts `DealAsks`). */
export type EndedRun = { readonly deal: DealId | null; readonly won: boolean; readonly hard: boolean; readonly far?: boolean };

/** The book once a run has ended. */
export function bookAfterRun(deals: readonly DealOffer[], book: DealBook, run: EndedRun): DealBook {
  // The deals it was taken from are noted too: one the game gained since the last run was laid out among them.
  const { fresh: _, ...was } = noted(deals, book);
  const { deal } = run;
  let now: DealBook = was;
  if (deal !== null) {
    const of = was.runs[deal] ?? { ended: 0, won: 0 };
    // With fewer than three out, one lost with stays: what a run laid out is not taken back by the next.
    const moves = run.won || laidOut(was) === DEALS_OFFERED;
    now = { ...was, ended: was.ended + (moves ? 1 : 0), runs: { ...was.runs, [deal]: { ended: of.ended + 1, won: of.won + (run.won ? 1 : 0) } } };
  }
  if (run.won && run.hard) return noted(deals, { ...now, open: true });
  if (run.far !== true || laidOut(now) === DEALS_OFFERED) return noted(deals, now);
  const lay = dealsOffered(deals, now);
  const next = noted(deals, { ...now, early: laidOut(now) + 1 });
  const fresh = dealsOffered(deals, next).find((d) => !lay.includes(d));
  return fresh === undefined ? next : { ...next, fresh: fresh.id };
}

/** A deal as the wall of them shows it: won with (how many times), tried, or never yet laid out (`seen` false: its name stays hidden). */
export type DealMark = { readonly deal: DealOffer; readonly won: number; readonly tried: boolean; readonly seen: boolean };

/** The game's deals over a player's profile, as a page draws them (packages/shell/src/engine.ts `DealTable`). */
export type DealTable = {
  readonly list: readonly DealOffer[];
  /** The deals laid out now; none before the player has won on Hard, or lost there as far in as the game asks. */
  offered(profile: Profile): readonly DealOffer[];
  /** The one among them that the run just lost laid out, or null. */
  fresh(profile: Profile): DealOffer | null;
  wall(profile: Profile): readonly DealMark[];
  /** The profile of a player the page knows to have won on Hard before profiles kept it. */
  opened(profile: Profile): Profile;
};

/** The game's deals, or undefined for a game with none. */
export function dealTable(game: { readonly tunings?: Tunings }): DealTable | undefined {
  const list = dealsOf(game);
  if (list.length === 0) return undefined;
  const bookOf = (p: Profile): DealBook => p.deals ?? NO_DEALS;
  return {
    list,
    offered: (p) => dealsOffered(list, bookOf(p)),
    fresh: (p) => list.find((d) => d.id === bookOf(p).fresh) ?? null,
    wall: (p) => {
      const book = noted(list, bookOf(p));
      return list.map((deal) => ({ deal, won: winsWith(book, deal.id), tried: (book.runs[deal.id]?.ended ?? 0) > 0, seen: book.seen.includes(deal.id) || book.runs[deal.id] !== undefined }));
    },
    opened: (p) => {
      const book = openedBook(list, bookOf(p));
      return book === p.deals ? p : { ...p, deals: book };
    },
  };
}
