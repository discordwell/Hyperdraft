// LOOKING AHEAD IN A FIGHT (BRIEF 5.172, 2026-12-25): what a line of play comes to, for a program and for a language model
// alike. "If I take 5 bleed to grab this one instead of throwing, how does my next turn look?" Every line asked for is
// played on the same deals (fight-door.ts `might`), so they have the same luck, and nothing here knows more than the page.
//
// After its own keys a line is played on by the game's quick player, on what that deal then shows: the rest of this turn,
// the next ones, and the fight to its end. That player is the same for all lines and no genius, so a number says how
// lines compare, not how well the best human would end.

import type { FightDoor, Key, Over } from "./fight-door.ts";

/** What is done this turn, from here on. Without the turn's end the quick player finishes the turn. */
export type Line = readonly Key[];

/** A number over the deals: the tenth from below, the middle, the tenth from above, and the mean. */
export type Range = { readonly low: number; readonly mid: number; readonly high: number; readonly mean: number };
/** How it stands as a turn has ended: over the deals, those whose fight was over by then as they ended. */
export type Stand = { readonly you: Range; readonly foes: Range; readonly won: number; readonly lost: number };
export type Outlook = {
  readonly line: Line;
  readonly deals: number;
  /** As this turn ends, as the next one does, .. */
  readonly turns: readonly Stand[];
  /** The fight played to its end: how many of the deals are won, your health then (0 where lost), and in how many turns more. */
  readonly end: { readonly won: number; readonly you: Range; readonly turns: number };
  /** Your health at the end against the first line's, deal by deal, and how sure that is (one standard error). */
  readonly gain: { readonly mean: number; readonly sure: number };
  /** Deals on which a key of the line could not be played as it was meant: something came between. */
  readonly broken: number;
};

export type Asked = {
  /** Deals each line is played on. */
  readonly deals: number;
  /** Turns told one by one, this one the first. */
  readonly turns: number;
  /** Turns after which a fight is given up as undecided. */
  readonly long: number;
  readonly seed: number;
};
export const ASKED: Asked = { deals: 24, turns: 3, long: 30, seed: 1 };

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

type Track = { readonly turns: readonly { readonly you: number; readonly foes: number; readonly over: Over }[]; readonly you: number; /** What it is worth where the look ends. */ readonly worth: number; readonly over: Over; readonly long: number; readonly broken: boolean };

/** A line on one deal and the rest of its turn by the quick player. `broken`: some key of it could not be played there. */
function begin<S>(door: FightDoor<S>, deal: S, line: Line, n: number, tell?: (at: S, key: Key) => void): { readonly s: S; readonly broken: boolean } {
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
    if (ends || door.over(s) !== null) return { s, broken };
  }
  return { s: finish(door, s, n, tell), broken };
}

/** One line on one deal, as far as the look goes. */
function track<S>(door: FightDoor<S>, s: S, line: Line, n: number, o: Asked): Track {
  const { s: first, broken } = begin(door, door.might(s, n), line, n);
  let at = first;
  const turns: { you: number; foes: number; over: Over }[] = [];
  let long = 1;
  for (; ; long++) {
    const over = door.over(at), { you, foes } = door.health(at);
    turns.push({ you: over === "lost" ? 0 : you, foes, over });
    if (over !== null || long >= o.long) return { turns, you: over === "lost" ? 0 : you, worth: door.worth === undefined ? you : door.worth(at), over, long, broken };
    at = finish(door, at, n + 7919 * long);
  }
}

const mean = (of: readonly number[]): number => of.reduce((n, x) => n + x, 0) / Math.max(1, of.length);
function spread(of: readonly number[]): Range {
  const up = [...of].sort((a, b) => a - b), at = (share: number): number => up[Math.min(up.length - 1, Math.floor(share * up.length))] ?? 0;
  return { low: at(0.1), mid: at(0.5), high: at(0.9), mean: mean(of) };
}

function outlook(line: Line, its: readonly Track[], first: readonly Track[], turns: number): Outlook {
  const by = its.map((t, i) => t.you - first[i]!.you), m = mean(by);
  return {
    line, deals: its.length,
    turns: Array.from({ length: turns }, (_, i) => {
      const at = its.map((t) => t.turns[Math.min(i, t.turns.length - 1)]!);
      return { you: spread(at.map((x) => x.you)), foes: spread(at.map((x) => x.foes)), won: at.filter((x) => x.over === "won").length / at.length, lost: at.filter((x) => x.over === "lost").length / at.length };
    }),
    end: { won: its.filter((t) => t.over === "won").length / its.length, you: spread(its.map((t) => t.you)), turns: mean(its.map((t) => t.long)) },
    gain: { mean: m, sure: its.length < 2 ? Infinity : Math.sqrt(by.reduce((n, x) => n + (x - m) ** 2, 0) / (its.length - 1) / its.length) },
    broken: its.filter((t) => t.broken).length,
  };
}

/** What each of these lines comes to, all on the same deals. The first is what the others are held against. */
export function lookAhead<S>(door: FightDoor<S>, s: S, lines: readonly Line[], ask: Partial<Asked> = {}): Outlook[] {
  const o = { ...ASKED, ...ask }, all = lines.map((line) => Array.from({ length: o.deals }, (_, i) => track(door, s, line, o.seed * 1000 + i, o)));
  return all.map((its, i) => outlook(lines[i]!, its, all[0]!, o.turns));
}

export type Search = Asked & {
  /** Ways to begin that are played on at all, on so many deals at first; each round half of them go on, on twice as many. */
  readonly few: number;
  readonly first: number;
  /** What the best is told by: your health where the look ends (for a look to the fight's end), or what it is worth there. */
  readonly by: "you" | "worth";
};
export const SEARCH: Search = { ...ASKED, few: 8, first: 4, by: "you" };
/** The look a player takes at every turn: three turns on, by worth. It keeps as much health as one to the fight's end, at a third of its time (Hold Fast, 2026-12-25). */
export const SHORT: Partial<Search> = { few: 6, first: 3, deals: 6, long: 3, by: "worth" };

/**
 * The best few ways to play this turn that the tool finds by itself, best first: the whole turns the game's own search thinks best, the quick
 * player's own (no key), and every key there is with the quick player going on from it. The best by its reckoning a turn later are looked at
 * as in `lookAhead`, and of these the better half on twice as many deals, until three are left.
 */
export function findLines<S>(door: FightDoor<S>, s: S, ask: Partial<Search> = {}): Outlook[] {
  const o = { ...SEARCH, ...ask }, deal = door.might(s, o.seed * 1000 + 999), known = new Set<string>();
  const left: { readonly line: Line; readonly v: number; readonly did: () => string }[] = [];
  for (const line of [...(door.turns?.(s, o.seed, o.few) ?? []), [], ...(door.likely ?? door.legal)(deal).map((key) => [key])]) {
    const keys: [S, Key][] = [], { s: then } = begin(door, deal, line, 1, (at, key) => keys.push([at, key])), id = door.alike(then), v = door.worth!(then);
    let words: string | undefined;
    const did = (): string => (words ??= keys.map(([at, key]) => door.says(at, key)).join("; "));
    // Two of them may come to the same as the turn ends, and one is enough. So may two that do the same with one or the other of
    // two equal cards, whose numbers `alike` tells apart (a language model at Mothlight was shown one line three times, 2026-12-25).
    if (known.has(id) || left.some((x) => x.v === v && x.did() === did())) continue;
    known.add(id);
    left.push({ line, v, did });
  }
  let few = left.sort((a, b) => b.v - a.v).slice(0, o.few).map((x) => ({ line: x.line, its: [] as Track[] }));
  for (let deals = o.first; ; deals *= 2) {
    for (const x of few) for (let i = x.its.length; i < deals; i++) x.its.push(track(door, s, x.line, o.seed * 1000 + i, o));
    few.sort((a, b) => mean(b.its.map((t) => t[o.by])) - mean(a.its.map((t) => t[o.by])));
    if (few.length <= 3 || deals >= o.deals) return few.map((x) => outlook(x.line, x.its, few[0]!.its, o.turns));
    few = few.slice(0, Math.max(3, Math.ceil(few.length / 2)));
  }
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
  return [...said, ...(line.some(door.ends) || door.over(at) !== null ? [] : ["the rest of the turn by the quick player"])].join("; ");
}

const whole = (n: number): string => String(Math.round(n));
const told = ({ low, mid, high }: Range): string => (low === high ? whole(mid) : `${whole(mid)} (${whole(low)} to ${whole(high)})`);

/** What was looked at, in words for a language model or a person: a block a line, each held against the first. */
export function tellLook<S>(door: FightDoor<S>, s: S, looks: readonly Outlook[], says = door.says): string[] {
  return looks.flatMap(({ line, deals, turns, end, gain, broken }, i) => {
    const when = (t: number): string => (t === 0 ? "as this turn ends" : t === 1 ? "a turn later" : `${t} turns later`);
    const by = Math.abs(gain.mean) <= 2 * gain.sure ? "no clear difference to 1" : `${whole(Math.abs(gain.mean))} health ${gain.mean > 0 ? "more" : "less"} than 1 in the end`;
    return [
      `${i + 1}. ${sayLine(door, s, line, says)}`,
      ...turns.map((t, k) => `   ${when(k)}: you ${told(t.you)}, foes ${told(t.foes)}${t.won > 0 ? `, won by then ${whole(t.won * deals)} of ${deals}` : ""}${t.lost > 0 ? `, lost by then ${whole(t.lost * deals)} of ${deals}` : ""}`),
      `   to the end: won ${whole(end.won * deals)} of ${deals}, you ${told(end.you)}, ${end.turns.toFixed(1)} turns${i === 0 ? "" : `; ${by}`}`,
      ...(broken > 0 ? [`   on ${broken} of ${deals} deals it could not be played as you said it`] : []),
    ];
  });
}
