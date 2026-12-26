// LOOKING AHEAD IN A FIGHT (BRIEF 5.172, 2026-12-25; docs/yard/players/SEARCH.md): what a line of play comes to, for a
// program and for a language model alike. "If I take 5 bleed to grab this one instead of throwing, how does my next turn
// look?" Every line asked for is played on the same deals (fight-door.ts `might`), so they have the same luck, and nothing
// here knows more than the page.
//
// After its own keys a line is played on by the game's quick player, on what that deal then shows: the rest of this turn,
// the next ones, and the fight to its end. That player is the same for all lines and no genius, so a number says how
// lines compare, not how well the best human would end.

import type { Body, FightDoor, Key, Over } from "./fight-door.ts";

/** What is done this turn, from here on. Without the turn's end the quick player finishes the turn. */
export type Line = readonly Key[];

/** A number over the deals: the tenth from below, the middle, the tenth from above, and the mean. */
export type Range = { readonly low: number; readonly mid: number; readonly high: number; readonly mean: number };
/** One foe as a turn has ended: on how many of the deals still being fought it stands, and its health there. `came`: it was not there as the look began. */
export type Standing = { readonly id: string; readonly name: string; readonly came: boolean; readonly on: number; readonly health: Range };
/** How it stands as a turn has ended. `you`: over all deals, those whose fight was over by then as they ended. `foes`: over the `open` ones still being fought. */
export type Stand = { readonly you: Range; readonly won: number; readonly lost: number; readonly open: number; readonly foes: readonly Standing[] };
export type Outlook = {
  readonly line: Line;
  readonly deals: number;
  /** As this turn ends, as the next one does, .. */
  readonly turns: readonly Stand[];
  /** The fight played to its end: on how many deals it is won and lost, and of those won your health then, what of it the last key gave back, and in how many turns. */
  readonly end: { readonly won: number; readonly lost: number; readonly you: Range; readonly healed: Range; readonly turns: Range };
  /** What the wins leave besides, in the page's words, the commonest first, and on how many deals. */
  readonly leaves: readonly { readonly says: string; readonly on: number }[];
  /** What it is worth in health, a death priced (`priced`), against the best line, deal by deal, and one standard error of that. */
  readonly gain: { readonly mean: number; readonly sure: number };
  /** Deals on which a key of the line could not be played as it was meant: something came between. */
  readonly broken: number;
};

export type Asked = {
  /** Deals each line is played on, and how many once somebody may die: one was lost, or health fell below a fifth. */
  readonly deals: number;
  readonly more: number;
  /** And no more of those than make so many turns of fighting in all, where a turn takes long to think of. */
  readonly most: number;
  /** As many where the first is ahead of the second by no more than the luck of so few deals. */
  readonly close: boolean;
  /** Turns told one by one, this one the first. */
  readonly turns: number;
  /** Turns after which a fight is given up as undecided. */
  readonly long: number;
  readonly seed: number;
};
export const ASKED: Asked = { deals: 16, more: 64, most: Infinity, close: false, turns: 3, long: 30, seed: 1 };

const KEYS = 60;

/** The rest of a turn by the quick player, and its end. `tell`: each key as it is played, and where. */
export function finish<S>(door: FightDoor<S>, from: S, n: number, tell?: (at: S, key: Key) => void): S {
  let s = from;
  for (let i = 0; i < KEYS && door.over(s) === null; ) {
    for (const [k, key] of door.quick!(s, n + i).entries()) {
      // It may have reckoned with other luck than this deal's: then it looks again.
      if (k > 0 && !door.ends(key) && !door.legal(s).includes(key)) break;
      i++;
      tell?.(s, key);
      s = door.play(s, key);
      if (door.ends(key)) return s;
      if (door.over(s) !== null) break;
    }
  }
  return s;
}

type Foe = Pick<Body, "id" | "name" | "health"> & { readonly came: boolean };
type Track = {
  readonly turns: readonly { readonly you: number; readonly foes: readonly Foe[]; readonly over: Over }[];
  readonly you: number;
  readonly over: Over;
  /** What it comes to in health where the look ends (`priced`). */
  readonly worth: number;
  /** Somebody may die on this way. */
  readonly near: boolean;
  readonly healed: number;
  readonly leaves: string;
  readonly broken: boolean;
};

/** A line's own keys on one deal. `broken`: some key of it could not be played there. `ended`: the turn is over, or the fight. */
function own<S>(door: FightDoor<S>, deal: S, line: Line, tell?: (at: S, key: Key) => void): { readonly s: S; readonly broken: boolean; readonly ended: boolean } {
  let s = deal, broken = false;
  for (const key of line) {
    const ends = door.ends(key);
    // An end of the turn may be longer than those `legal` lists; what it lays down lies there only where nothing came between.
    if (ends ? broken : !door.legal(s).includes(key)) {
      broken = true;
      continue;
    }
    tell?.(s, key);
    s = door.play(s, key);
    if (ends || door.over(s) !== null) return { s, broken, ended: true };
  }
  return { s, broken, ended: false };
}
/** The same and the rest of its turn by the quick player. */
function begin<S>(door: FightDoor<S>, deal: S, line: Line, n: number, tell?: (at: S, key: Key) => void): { readonly s: S; readonly broken: boolean } {
  const { s, broken, ended } = own(door, deal, line, tell);
  return { s: ended ? s : finish(door, s, n, tell), broken };
}

/** The deal by which the tool says a line, and another beside it. */
const SAID = 999;
/**
 * The line with the rest of its turn as the quick player would have it, so that whoever reads it can play it: to the turn's
 * end, or up to the first key that shows something new. Where the line itself has shown that already, it stays as it is.
 */
export function whole<S>(door: FightDoor<S>, s: S, line: Line, seed = ASKED.seed): Line {
  const [a, b] = [0, 1].map((i) => own(door, door.might(s, seed * 1000 + SAID + i), line)) as [ReturnType<typeof own<S>>, ReturnType<typeof own<S>>];
  if (a.ended || b.ended || door.legal(a.s).join() !== door.legal(b.s).join()) return line;
  const rest: Key[] = [];
  let at = a.s;
  for (const key of door.quick!(at, seed * 1000 + SAID)) {
    if (rest.length > 0 && !door.ends(key) && !door.legal(at).includes(key)) break;
    rest.push(key);
    at = door.play(at, key);
    if (door.ends(key) || door.over(at) !== null) break;
  }
  return [...line, ...rest];
}

/**
 * A fight as it stands at the end of a look, in points of health. A death costs two full bars, and of a third as much as the foes
 * still have of theirs: so a line that dies one time in ten for ten more health is behind, and of two that both die the one that
 * comes nearer is ahead. A fight that does not end costs one bar, so a stall is no better than a win. Where the fight wins
 * the run, only winning counts. Two bars are a beginning: in real runs of such a game a full bar went with 10 to 30 more wins
 * of 100, and a death costs the 28 to 45 one still had (SEARCH.md 2.1, 2026-12-25).
 */
export function priced(over: Over, you: number, bar: number, foesLeft: number, last: boolean): number {
  if (over === "won") return last ? bar : you;
  return over === "lost" ? -bar * (2 + Math.min(1, foesLeft)) : you - bar;
}

const nth = (n: number): string => `${n}${n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
/**
 * Who stands there. Of whoever has come in since the look began only the kind means the same on every deal, and how many of it there are: told by
 * number, one foe was a Flight on one deal and a Gunship on the next, and had the name of the one with the health of both (Ponderous, 2026-12-25).
 */
function standing<S>(door: FightDoor<S>, at: S, here: ReadonlySet<string>): Foe[] {
  const of = new Map<string, number>();
  return door.foes(at).map(({ id, name, kind, health }) => {
    if (here.has(id)) return { id, name, health, came: false };
    if (kind === undefined) return { id, name, health, came: true };
    const n = (of.get(kind) ?? 0) + 1;
    of.set(kind, n);
    return { id: `new ${n} ${kind}`, name: `${n === 1 ? "" : `${nth(n)} `}new ${kind}`, health, came: true };
  });
}

/** How far a look goes on a deal, and by what it judges there. */
type Goes = Asked & { readonly by?: Search["by"] };
/** One line on one deal, as far as the look goes. */
function track<S>(door: FightDoor<S>, s: S, line: Line, n: number, o: Goes): Track {
  let before = s;
  const tell = (at: S): void => void (before = at);
  const { s: first, broken } = begin(door, door.might(s, n), line, n, tell), { youMax: bar, foesMax } = door.health(s), here = new Set(door.foes(s).map((f) => f.id));
  const turns: Track["turns"][number][] = [];
  let at = first, left = door.health(s).foes, least = Infinity;
  for (let long = 1; ; long++) {
    const over = door.over(at), { you: has, foes } = door.health(at), you = over === "lost" ? 0 : has;
    turns.push({ you, foes: standing(door, at, here), over });
    least = Math.min(least, you);
    // A fight that is over tells no foes: what they had left is what the turn before says.
    if (over === null) left = foes;
    if (over !== null || long >= o.long) {
      const worth = o.by === "worth" && over !== "lost" ? door.worth!(at) : priced(over, you, bar, left / Math.max(1, foesMax), door.last?.(s) ?? false);
      return { turns, you, over, worth, near: least < bar / 5, healed: over === "won" ? Math.max(0, you - door.health(before).you) : 0, leaves: over === "won" ? (door.leaves?.(at) ?? "") : "", broken };
    }
    at = finish(door, at, n + 7919 * long, tell);
  }
}

const mean = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0) / Math.max(1, of.length);
function spread(of: readonly number[]): Range {
  const up = [...of].sort((a, b) => a - b), at = (share: number): number => up[Math.min(up.length - 1, Math.floor(share * up.length))] ?? 0;
  return { low: at(0.1), mid: at(0.5), high: at(0.9), mean: mean(of) };
}

function standOf(its: readonly Track[], turn: number): Stand {
  const at = its.map((t) => t.turns[Math.min(turn, t.turns.length - 1)]!), open = at.filter((x) => x.over === null), named = new Map(open.flatMap((x) => x.foes.map((f) => [f.id, f] as const)));
  return {
    you: spread(at.map((x) => x.you)), won: at.filter((x) => x.over === "won").length, lost: at.filter((x) => x.over === "lost").length, open: open.length,
    foes: [...named].map(([id, { name, came }]) => ((healths) => ({ id, name, came, on: healths.length, health: spread(healths) }))(open.flatMap((x) => x.foes.flatMap((f) => (f.id === id ? [f.health] : []))))),
  };
}

function outlook(line: Line, its: readonly Track[], best: readonly Track[], turns: number): Outlook {
  const by = its.map((t, i) => t.worth - best[i]!.worth), m = mean(by), won = its.filter((t) => t.over === "won");
  const left = new Map<string, number>();
  for (const { leaves } of won) if (leaves !== "") left.set(leaves, (left.get(leaves) ?? 0) + 1);
  return {
    line, deals: its.length,
    turns: Array.from({ length: turns }, (_, i) => standOf(its, i)),
    end: { won: won.length, lost: its.filter((t) => t.over === "lost").length, you: spread(won.map((t) => t.you)), healed: spread(won.map((t) => t.healed)), turns: spread(won.map((t) => t.turns.length)) },
    leaves: [...left].map(([says, on]) => ({ says, on })).sort((a, b) => b.on - a.on),
    gain: { mean: m, sure: its.length < 2 ? Infinity : Math.sqrt(by.reduce((n, x) => n + (x - m) ** 2, 0) / (its.length - 1) / its.length) },
    broken: its.filter((t) => t.broken).length,
  };
}

// ---------------------------------------------------------------------------
// A look in pieces, for a game whose quick player is slow: other threads can do them (`findLinesBy`), and what comes of it is the same.

/**
 * `on`: a line played to the end on that deal; "turn": only this turn of it, whole, on the deal by which lines are said; "glance": what it promises
 * where somebody `swift` plays it on. Plain data, as is what comes of it.
 */
export type LookPiece = { readonly line: Line; readonly on: number | "turn" | "glance" };
/** How a line begins. `keys`: all that was done in its turn, the quick player's too. */
type Begun = { readonly line: Line; readonly keys: Line; readonly id: string; readonly v: number };
export type LookDid = Track | Begun | number;

/** Deals on which a way to begin is played on by `swift`, and the first of them. */
const GLANCE = 5, GLANCED = 500;

export function lookPiece<S>(door: FightDoor<S>, s: S, { line, on }: LookPiece, o: Goes): LookDid {
  if (on === "glance") return mean(Array.from({ length: GLANCE }, (_, i) => track({ ...door, ...door.swift!(s)! }, s, line, o.seed * 1000 + GLANCED + i, { ...o, by: "price" }).worth));
  if (on !== "turn") return track(door, s, line, on, o);
  // Where somebody `swift` puts them in order afterwards, his deal will do: on that one the foes do not think long about a turn that is not looked at.
  const all = whole(door, s, line, o.seed), keys: Key[] = [], { s: then } = begin(door, (door.swift?.(s) ?? door).might(s, o.seed * 1000 + SAID), all, 1, (_, key) => keys.push(key));
  return { line: all, keys, id: door.alike(then), v: door.worth!(then) };
}

/**
 * What pieces are asked for: ways to begin, glances at them, the rounds between the best of these; and more deals because the first two are `close`,
 * or because somebody may die or there have been too few (`danger`). `least`: so many of the first have to be done, or there is no answer.
 */
export type LookFor = { readonly what: "begin" | "glance" | "round" | "close" | "danger"; readonly least: number };
/** Asks for pieces and is given what came of them, in the same order; undefined for those there was no time for. */
type Looking<T> = Generator<{ readonly pieces: readonly LookPiece[] } & LookFor, T, readonly (LookDid | undefined)[]>;
/** Does so many pieces at once as it likes, each by `lookPiece`. */
export type Hands = (pieces: readonly LookPiece[], o: Goes, its: LookFor) => Promise<readonly (LookDid | undefined)[]>;
function here<S, T>(door: FightDoor<S>, s: S, its: Looking<T>, o: Goes): T {
  for (let next = its.next(); ; ) {
    if (next.done === true) return next.value;
    next = its.next(next.value.pieces.map((p) => lookPiece(door, s, p, o)));
  }
}
async function byHands<T>(its: Looking<T>, hands: Hands, o: Goes): Promise<T> {
  for (let next = its.next(); ; ) {
    if (next.done === true) return next.value;
    next = its.next(await hands(next.value.pieces, o, next.value));
  }
}

type Tried = { readonly line: Line; readonly its: Track[] };
const worthOf = ({ its }: Tried): number => mean(its.map((t) => t.worth));
/**
 * Each of these lines on so many deals in all, or on as many as there was time for: the best first. Deal by deal, so that all have been on the same ones.
 * `keep`: with the time out only so many of them, the first, have to be left, where those have been on more deals than all.
 */
function* played(tried: Tried[], deals: number, o: Goes, what: LookFor["what"] = "round", keep = tried.length): Looking<Tried[]> {
  const had = tried[0]?.its.length ?? 0, more = Array.from({ length: Math.max(0, deals - had) }, (_, i) => had + i);
  const got = (yield { what, least: had === 0 ? Math.min(keep, tried.length) : 0, pieces: more.flatMap((n) => tried.map(({ line }): LookPiece => ({ line, on: o.seed * 1000 + n }))) }) as readonly (Track | undefined)[];
  const done = (lines: number): number => { const k = more.findIndex((_, k) => got.slice(k * tried.length, k * tried.length + lines).includes(undefined)); return k < 0 ? more.length : k; };
  const lines = done(keep) > done(tried.length) ? keep : tried.length, on = done(lines);
  for (let k = 0; k < on; k++) for (let i = 0; i < lines; i++) tried[i]!.its.push(got[k * tried.length + i] as Track);
  return tried.slice(0, lines).sort((a, b) => worthOf(b) - worthOf(a));
}
/** The lines that are told, on more deals where somebody may die: a death of one in ten stays unseen in 19 looks of 100 with 16 deals. */
function* told(tried: Tried[], o: Goes): Looking<Outlook[]> {
  const all = tried.flatMap((x) => x.its), long = mean(all.map((t) => t.turns.length)), more = Math.max(o.deals, Math.min(o.more, Math.floor(o.most / (tried.length * long))));
  const tell = (its: readonly Tried[]): Outlook[] => its.map((x) => outlook(x.line, x.its, its[0]!.its, o.turns));
  const near = all.some((t) => t.near);
  if (near || (tried[0]?.its.length ?? 0) < o.deals) return tell(yield* played(tried, near ? more : o.deals, o, "danger"));
  const [, second] = tell(tried);
  return o.close && second !== undefined && second.gain.mean < 0 && -second.gain.mean <= 2 * second.gain.sure ? tell(yield* played(tried, more, o, "close")) : tell(tried);
}

function* ahead<S>(door: FightDoor<S>, s: S, lines: readonly Line[], o: Asked): Looking<Outlook[]> {
  return yield* told(yield* played(lines.map((line) => ({ line: whole(door, s, line, o.seed), its: [] })), o.deals, o), o);
}
/** What each of these lines comes to, all on the same deals, each with the rest of its turn (`whole`): the best first. */
export function lookAhead<S>(door: FightDoor<S>, s: S, lines: readonly Line[], ask: Partial<Asked> = {}): Outlook[] {
  const o = { ...ASKED, ...ask };
  return here(door, s, ahead(door, s, lines, o), o);
}
export function lookAheadBy<S>(door: FightDoor<S>, s: S, lines: readonly Line[], hands: Hands, ask: Partial<Asked> = {}): Promise<Outlook[]> {
  const o = { ...ASKED, ...ask };
  return byHands(ahead(door, s, lines, o), hands, o);
}

export type Search = Asked & {
  /** Ways to begin that are played on at all, on so many deals at first; each round half of them go on, on twice as many. */
  readonly few: number;
  readonly first: number;
  /** What the best is told by where the look ends before the fight does: the price of a fight that did not end, or the quick player's own reckoning of the position. */
  readonly by: "price" | "worth";
  /** Lines that are played on at first in any case, `few` or not: one that draws cards comes to one thing on the deal by which the others are put in order, and to another on the next. */
  readonly sure?: readonly Line[];
};
export const SEARCH: Search = { ...ASKED, few: 8, first: 4, by: "price" };
/** The look a program takes at every turn. */
export const PROGRAM: Partial<Search> = { few: 6, deals: 8, more: 32 };
/** The same for HOLD FAST, three turns on: there it keeps as much health as one to the fight's end, at a third of its time (2026-12-25). Elsewhere that is not so. */
export const SHORT: Partial<Search> = { ...PROGRAM, long: 3, by: "worth" };

/**
 * The first `n` of these, those that only do another's deeds in another order after all that do something else: three told lines were one hand
 * played in three orders (Mothlight, 2026-12-25). So too those that went as another did on every deal, turn for turn: with a mine laid here or
 * there that nobody comes over, three told lines were one swing of the wheel (Ponderous, 2026-12-25).
 */
function varied<T extends { readonly line: Line; readonly its?: readonly Track[] }>(all: readonly T[], n: number): T[] {
  const known = new Set<string>(), again: T[] = [], other = all.filter(({ line, its = [] }, i) => {
    const same = [[...line].sort().join("|"), ...(its.length === 0 ? [] : [JSON.stringify(its)])], had = same.some((x) => known.has(x));
    for (const x of same) known.add(x);
    if (had) again.push(all[i]!);
    return !had;
  });
  return [...other, ...again].slice(0, n);
}

/** So many lines are told. */
const TOLD = 3;
function* finding<S>(door: FightDoor<S>, s: S, o: Search): Looking<Outlook[]> {
  const deal = door.might(s, o.seed * 1000 + SAID), known = new Set<string>(), left: { readonly line: Line; v: number; readonly keys: number; readonly did: () => string }[] = [];
  const sure = new Set((o.sure ?? []).map((line) => line.join())), isSure = (x: { readonly line: Line }): number => Number(sure.has(x.line.join()));
  const starts: readonly Line[] = [...(o.sure ?? []), ...(door.turns?.(s, o.seed, o.few) ?? []), [], ...(door.likely ?? door.legal)(deal).map((key) => [key])];
  for (const begun of (yield { what: "begin", least: o.few, pieces: starts.map((line) => ({ line, on: "turn" })) }) as readonly (Begun | undefined)[]) {
    if (begun === undefined) continue;
    const { line, keys, id, v } = begun;
    let words: string | undefined;
    const did = (): string => {
      let at = deal;
      return (words ??= keys.map((key) => { const said = door.says(at, key); at = door.play(at, key); return said; }).join("; "));
    };
    // Two of them may come to the same as the turn ends, and one is enough. So may two that do the same with one or the other of
    // two equal cards, whose numbers `alike` tells apart (a language model at Mothlight was shown one line three times, 2026-12-25).
    if (known.has(id) || left.some((x) => x.v === v && x.keys === keys.length && x.did() === did())) continue;
    known.add(id);
    left.push({ line, v, keys: keys.length, did });
  }
  // How it stands as the turn ends says little where ships are laid out for the blow of the next one: by that the best of thirty ways stood in the
  // twentieth place and further down (three recorded turns of Ponderous, 2026-12-25). So a door may have somebody `swift`.
  if ((door.swift?.(s) ?? null) !== null) {
    left.sort((a, b) => b.v - a.v);
    const seen = (yield { what: "glance", least: 0, pieces: left.map(({ line }) => ({ line, on: "glance" })) }) as readonly (number | undefined)[];
    left.forEach((x, i) => (x.v = seen[i] ?? -Infinity));
  }
  let few: Tried[] = varied(left.sort((a, b) => isSure(b) - isSure(a) || b.v - a.v || 0), o.few).map(({ line }) => ({ line, its: [] }));
  for (let deals = Math.min(o.first, o.deals); ; deals = Math.min(o.deals, 2 * deals)) {
    few = yield* played(few, deals, o, "round", TOLD);
    if (deals >= o.deals) return yield* told(varied(few, TOLD), o);
    few = varied(few, Math.max(TOLD, Math.ceil(few.length / 2)));
  }
}
/**
 * The best few ways to play this turn that the tool finds by itself, best first: the whole turns the game's own search thinks best, the quick
 * player's own (no key), and every key there is with the quick player going on from it. The best by its reckoning as the turn ends, or as somebody
 * `swift` plays them on, are looked at
 * as in `lookAhead`, and of these the better half on twice as many deals, until three are left.
 */
export function findLines<S>(door: FightDoor<S>, s: S, ask: Partial<Search> = {}): Outlook[] {
  const o = { ...SEARCH, ...ask };
  return here(door, s, finding(door, s, o), o);
}
export function findLinesBy<S>(door: FightDoor<S>, s: S, hands: Hands, ask: Partial<Search> = {}): Promise<Outlook[]> {
  const o = { ...SEARCH, ...ask };
  return byHands(finding(door, s, o), hands, o);
}

/** A line in the page's words, or in those `says` has for a key, as far as one deal lets it be said. */
export function sayLine<S>(door: FightDoor<S>, s: S, line: Line, says = door.says): string {
  let at = door.might(s, 0);
  const said: string[] = [];
  for (const key of line) {
    if (door.over(at) !== null || (!door.ends(key) && !door.legal(at).includes(key))) break;
    said.push(says(at, key));
    at = door.play(at, key);
  }
  return [...said, ...(line.some(door.ends) || door.over(at) !== null ? [] : ["then by what that shows"])].join("; ");
}

const round = (n: number): string => String(Math.round(n));
const say = ({ low, mid, high }: Range): string => (round(low) === round(high) ? round(mid) : `${round(mid)} (${round(low)} to ${round(high)})`);
const span = ({ low, high }: Range): string => (low === high ? `${low} ${low === 1 ? "turn" : "turns"}` : `${low} to ${high} turns`);
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** How the first of these stands against another, and by what: health and the risk apart, for a price hides which of them it was. */
function against(a: Outlook, b: Outlook, name: string): string {
  const { deals } = a, by = -b.gain.mean, sure = by > 2 * b.gain.sure, more = a.end.you.mean - b.end.you.mean;
  const lead = sure ? `A is better than ${name}` : by === 0 && b.gain.sure === 0 ? `A and ${name} come to the same` : `A is ahead of ${name}, but too close to be sure`;
  const undone = (x: Outlook): number => deals - x.end.won - x.end.lost;
  const why = [
    ...(a.end.lost === b.end.lost ? [] : [`A is lost on ${a.end.lost} of ${deals} deals, ${name} on ${b.end.lost}`]),
    ...(undone(a) === undone(b) ? [] : [`A does not come to an end on ${undone(a)}, ${name} on ${undone(b)}`]),
    ...(a.end.won === 0 || b.end.won === 0 ? (a.end.lost === b.end.lost && by !== 0 ? ["the foes have less left where it is lost"] : []) : Math.abs(more) < 0.5 ? [] : [`where won, A keeps about ${round(Math.abs(more))} health ${more > 0 ? "more" : "less"}`]),
  ];
  return `${lead}${why.length === 0 ? "" : `: ${why.join("; ")}`}.`;
}

/** The foes as a turn has ended: who is down since `before`, who stands and with how much, who has come. */
function tellFoes(t: Stand, before: readonly { readonly id: string; readonly name: string }[]): string[] {
  const down = before.filter((f) => !t.foes.some((x) => x.id === f.id));
  return [
    // Where a newcomer does not stand it may be down, or not have come yet.
    ...t.foes.map((f) => `${f.name} ${before.some((x) => x.id === f.id) ? "" : "comes in with "}${say(f.health)}${f.on === t.open ? "" : f.came ? `, on ${f.on} of ${t.open}` : `, down on ${t.open - f.on} of ${t.open}`}`),
    ...(down.length === 0 || t.open === 0 ? [] : [`${down.map((f) => f.name).join(" and ")} down`]),
  ];
}

/** What was looked at, in words for a language model or a person: first how the lines compare, then a block a line, then the risk nobody has seen. */
export function tellLook<S>(door: FightDoor<S>, s: S, looks: readonly Outlook[], says = door.says): string[] {
  const deals = looks[0]!.deals, on = (n: number): string => (n === deals ? "on all deals" : `on ${n} of ${deals}`);
  const blocks = looks.flatMap(({ line, turns, end, leaves, broken }, i) => {
    const said = turns.flatMap((t, k) => {
      const before = k === 0 ? door.foes(s) : turns[k - 1]!.foes;
      // What was over the turn before has been told.
      if (k > 0 && turns[k - 1]!.open === 0) return [];
      return [`   ${k === 0 ? "as this turn ends" : k === 1 ? "a turn later" : `${k} turns later`}: ${[`you ${say(t.you)}`, ...(t.won > 0 ? [`won ${on(t.won)}`] : []), ...(t.lost > 0 ? [`lost ${on(t.lost)}`] : []), ...tellFoes(t, before)].join("; ")}`];
    });
    const undone = deals - end.won - end.lost;
    return [
      `${LETTERS[i] ?? i + 1}  ${sayLine(door, s, line, says)}`,
      ...said,
      `   to the end: ${[...(end.won > 0 ? [`won ${on(end.won)} in ${span(end.turns)}, with ${say(end.you)} health${end.healed.mid > 0 ? `, ${say(end.healed)} of it given back by the win` : ""}`] : []), ...(end.lost > 0 ? [`lost ${on(end.lost)}`] : []), ...(undone > 0 ? [`not over after so many turns ${on(undone)}`] : [])].join("; ")}`,
      ...(leaves.length === 0 ? [] : [`   a win leaves you: ${leaves.slice(0, 2).map((x) => `${x.says} (${x.on} of ${end.won})`).join(", or ")}`]),
      ...(broken > 0 ? [`   on ${broken} of ${deals} deals it could not be played as said`] : []),
    ];
  });
  // What so many deals without a death still allow, nineteen times of twenty.
  const safe = looks.filter((x) => x.end.lost === 0).length, still = round(100 * (1 - 0.05 ** (1 / deals)));
  return [
    ...looks.slice(1).map((x, i) => against(looks[0]!, x, LETTERS[i + 1] ?? `${i + 2}`)),
    ...blocks,
    ...(safe === 0 ? [] : [`${safe === looks.length ? (looks.length === 1 ? "It was not lost" : "None was lost") : "Where nothing was lost, that is"} on ${deals} deals${safe === looks.length ? ":" : ", and"} a death ${still} times in 100 is still possible.`]),
  ];
}
