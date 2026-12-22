// A foe's sheet, read off its record: its plan is asked for one turn after another, as if nobody had laid a hand on it,
// and what it answers is written down until it comes round again.

import type { Act, C, FoeKind, SeenFoe } from "../fight/types.ts";
import { fill } from "../rules/fill.ts";
import type { Difficulty } from "../rules/types.ts";
import type { Move, Round, Sheet } from "./shape.ts";
import { NEVER } from "./shape.ts";
import { FOE_SAYS, words } from "./words.ts";

/** Turns looked at, the longest round looked for, and the dice thrown to see whether a plan leaves anything to them. */
const TURNS = 24, ROUND = 6, THROWS = 24;
const RIBS = 5, ROW = 4;

const standsAt = (kind: string, k: FoeKind, slot: number, hull: number, recalls: () => void): SeenFoe => ({
  id: "f1", kind, hull, max: k.hull, pull: k.pull, slot, rib: null, tame: false, acts: [], bleeds: 0, still: 0, kept: 0, turns: 0, lost: 0, has: [], weak: 0, most: 0, next: null, memo: new Proxy({}, { get: () => recalls() }),
} satisfies Partial<SeenFoe> as unknown as SeenFoe);
/** What a plan may look at when nothing has happened yet: no hand holds anything, and every other question is answered with nothing. */
const nobody = (f: SeenFoe, turn: number): C => {
  const s = { turn, foes: [f], arms: [], things: [], did: [], didLast: [], deck: [], gone: [], people: [], wounds: Array.from({ length: RIBS }, () => ({ n: 0, was: 0, by: null })), lights: 0, city: 0 };
  const quiet: Record<string, unknown> = { s, holders: () => [], held: () => [], adrift: () => [], back: () => [], emptyHands: () => [], openWounds: () => [], caught: () => false, power: () => 0, gripOn: () => 0, taken: () => 0, bleeding: () => 0, pullOf: () => f.pull, roll: () => 0 };
  return new Proxy(quiet, { get: (at, key) => at[key as string] ?? (() => undefined) }) as unknown as C;
};

const lower = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);
/** An act of its own in its own words. On the board the line points at a hand; here there is none to point at, and its rule says which. */
const ownSay = (text: string, n: Readonly<Record<string, number>>): string => fill(text, n).replace(/\bthis hand\b/, "a hand");
/** Lines that differ in one number are one line with all of them: "over 6, 5, 4 or 3". Of a line in two sentences, the first. */
function together(lines: readonly string[]): string[] {
  const alike = new Map<string, string[]>();
  for (const x of lines.map((l) => l.split(". ")[0] as string)) { const n = /\d+/.exec(x)?.[0] ?? "", key = x.replace(/\d+/, "#"); alike.set(key, [...new Set([...(alike.get(key) ?? []), n])]); }
  return [...alike].map(([key, ns]) => lower(key.replace("#", words.list(ns, "or"))));
}

/** An act as the sheet has it: `plus` is what it has grown by the time it goes off. */
type Shown = Act & { readonly plus?: number };
/** What goes off after some turns, as large as it is by then: the ship's own nights are let pass over it. */
function goesOff(k: FoeKind, f: SeenFoe, c: C, a: Act): Shown {
  if (a.t !== "blast") return a;
  let at = a;
  const night = new Proxy(c, { get: (o, key) => (key === "setActs" ? (_f: SeenFoe, acts: readonly Act[]) => { at = acts[0] ?? at; } : o[key as keyof C]) });
  for (let i = 0; i < (a.in ?? 0); i++) k.on?.night?.(night, { ...f, acts: [at] }, k.n);
  return { ...a, plus: (at.n ?? 0) - (a.n ?? 0) };
}

/** What it does in one turn, in words. Shots that are alike are said once. */
function sayActs(k: FoeKind, acts: readonly Shown[], share: number, name: (id: string) => string): string {
  const n = (a: Shown): number => (a.rib === undefined || a.n === undefined ? (a.n ?? 0) : Math.round(a.n * share) + (a.plus ?? 0));
  const one = (a: Shown): string => {
    const own = k.does?.[a.t];
    if (own !== undefined) return ownSay(own.text, { ...k.n, n: n(a) }).replace(/\.$/, "");
    switch (a.t) {
      case "shot": return FOE_SAYS.acts.shot(n(a), a.rib === null, a.in);
      case "lob": return FOE_SAYS.acts.lob(n(a));
      case "blast": return FOE_SAYS.acts.blast(n(a), (a.in ?? 0) + 1);
      case "load": return FOE_SAYS.acts.load(Math.round((a.n ?? 0) * share), a.in ?? 1);
      case "call": return FOE_SAYS.acts.call(name(a.of ?? ""), a.most ?? 1);
      case "cut": return FOE_SAYS.acts.cut(n(a));
      case "mend": return FOE_SAYS.acts.mend(n(a));
      case "seize": case "stick": case "lift": case "light": case "leave": return FOE_SAYS.acts[a.t];
      default: return FOE_SAYS.acts.none;
    }
  };
  const said = new Map<string, number>();
  for (const a of acts) said.set(one(a), (said.get(one(a)) ?? 0) + 1);
  const lines = [...said].map(([x, times]) => (times > 1 ? FOE_SAYS.acts.times(times, x) : x));
  // What takes two sentences stands by itself; the rest is one sentence.
  const rest = lines.filter((x) => !x.includes(". ")).map((x, i) => (i === 0 ? x : lower(x))).join(", ");
  return [...lines.filter((x) => x.includes(". ")), rest].filter((x) => x !== "").join(". ") || FOE_SAYS.acts.none;
}

type Asked = { readonly words: Readonly<Record<Difficulty, string>>; readonly key: string; readonly aims: boolean; readonly once: boolean; /** Every shot of the turn with its number, for each way the dice can choose. */ readonly fired: readonly (readonly number[])[]; /** Turns until its shot goes off: until then it plans nothing new. */ readonly waits: number; /** Its plan goes by what has happened to it. */ readonly minds: boolean; /** What being caught does not stop, but for a scrape, which has a word of its own. */ readonly still: readonly string[] };
/** A shot that is on its way for some turns. */
const onItsWay = (a: Act): boolean => (a.t === "shot" || a.t === "lob") && (a.in ?? 0) > 0;
/** What it does on a turn, and how often each if the dice choose. `gone`: so many turns after the one it was planned on. */
function asked(kind: string, k: FoeKind, slot: number, hull: number, turn: number, gone: number, shares: Readonly<Record<Difficulty, number>>, name: (id: string) => string): Asked {
  let minds = false;
  const f = standsAt(kind, k, slot, hull, () => { minds = true; }), c = nobody(f, turn);
  const still = new Set<string>();
  const fired: number[][] = [];
  let waits = 0;
  const seen = new Map<string, { n: number; words: Record<Difficulty, string>; once: boolean; aims: boolean }>();
  for (let i = 0; i < THROWS; i++) {
    let x = i;
    const planned = k.plan(f, turn, (below) => { const r = x % below; x = Math.floor(x / below); return r; }, k.n, c).map((a) => goesOff(k, f, c, a));
    waits = Math.max(waits, ...planned.filter(onItsWay).map((a) => a.in ?? 0));
    const acts = gone === 0 ? planned : planned.filter((a) => onItsWay(a) && (a.in ?? 0) >= gone).map((a) => ({ ...a, in: (a.in ?? 0) - gone }));
    const words = { hard: sayActs(k, acts, shares.hard, name), regular: sayActs(k, acts, shares.regular, name) };
    for (const a of acts) if (a.always === true && a.t !== "graze") still.add(sayActs(k, [a], shares.hard, name));
    fired.push(acts.filter((a) => a.rib !== undefined && a.n !== undefined && !onItsWay(a)).map((a) => Math.round((a.n ?? 0) * shares.hard) + (a.plus ?? 0)));
    const had = seen.get(words.hard);
    if (had) had.n++;
    else seen.set(words.hard, { n: 1, words, once: acts.some((a) => a.t === "blast"), aims: acts.some((a) => typeof a.rib === "number") });
  }
  const all = [...seen.values()];
  const say = (d: Difficulty): string => (all.length === 1 ? (all[0]?.words[d] ?? "") : FOE_SAYS.either(all.map((a) => a.words[d])));
  return { words: { hard: say("hard"), regular: say("regular") }, key: [...seen.keys()].sort().join("|"), aims: all.some((a) => a.aims), once: all.some((a) => a.once), fired, waits, minds, still: [...still] };
}

function roundOf(turns: readonly Asked[], hangs: string | null): Round {
  const first = turns[0] as Asked;
  const aims = turns.some((t) => t.aims) ? ` ${FOE_SAYS.aims}` : "";
  // What goes off on its own is planned once and runs down.
  if (first.once) return { if: hangs, moves: [{ when: FOE_SAYS.arrives, words: first.words }], picks: `${FOE_SAYS.once}${aims}` };
  const comesRound = (from: number, every: number): boolean => turns.every((t, i) => i < from + every || t.key === turns[i - every]?.key);
  for (let from = 0; from <= ROUND; from++) for (let every = 1; every <= ROUND; every++) {
    if (!comesRound(from, every)) continue;
    const moves: Move[] = turns.slice(0, from + every).map((t, i) => ({ words: t.words, when: i < from ? FOE_SAYS.turn(i + 1) : every === 1 ? (from === 0 ? (t.minds ? FOE_SAYS.arrives : FOE_SAYS.each) : FOE_SAYS.after(from)) : FOE_SAYS.turns(i + 1, every) }));
    return { if: hangs, moves, picks: `${turns.some((t) => t.minds) ? FOE_SAYS.minds : FOE_SAYS.picks(from, every)}${aims}` };
  }
  return { if: hangs, moves: turns.slice(0, ROUND).map((t, i) => ({ words: t.words, when: FOE_SAYS.turn(i + 1) })), picks: `${FOE_SAYS.noRound}${aims}` };
}

export function readSheet(kind: string, k: FoeKind, shares: Readonly<Record<Difficulty, number>>, name: (id: string) => string): Omit<Sheet, "looks" | "last"> {
  const turnsOf = (slot: number, hull: number): Asked[] => {
    const out: Asked[] = [];
    let planned = 1, left = 0;
    for (let turn = 1; turn <= TURNS; turn++) {
      if (left === 0) planned = turn;
      const now = asked(kind, k, slot, hull, planned, turn - planned, shares, name);
      left = turn === planned ? now.waits : left - 1;
      out.push(now);
    }
    return out;
  };
  const keyOf = (t: readonly Asked[]): string => t.map((x) => x.key).join("/");
  const rounds = new Map<string, { turns: Asked[]; slots: number[] }>();
  for (let slot = 0; slot < ROW; slot++) {
    const turns = turnsOf(slot, k.hull), had = rounds.get(keyOf(turns));
    if (had) had.slots.push(slot + 1);
    else rounds.set(keyOf(turns), { turns, slots: [slot + 1] });
  }
  const low = turnsOf(0, 1);
  const every = [...low, ...[...rounds.values()].flatMap((r) => r.turns)];
  const still = new Set(every.flatMap((t) => t.still));
  const fired = every.flatMap((t) => t.fired), sizes = fired.flat();
  const fires = sizes.length === 0 ? null : { how: every.some((t) => t.once) ? "blast" as const : "shot" as const, least: Math.min(...sizes), most: Math.max(...sizes), atOnce: Math.max(...fired.map((x) => x.length)) };
  const out = [...rounds.values()].map(({ turns, slots }) => roundOf(turns, rounds.size === 1 ? null : FOE_SAYS.standing(slots)));
  if (!rounds.has(keyOf(low))) out.push(roundOf(low, FOE_SAYS.low));
  const inRounds = out.flatMap((r) => r.moves.map((m) => m.words.hard)).join(" ").toLowerCase();
  // Acts of its own that it only does as an answer to her; one whose number comes with the act has none to say here.
  const own = Object.values(k.does ?? {}).filter((d) => !/\{n\b/.test(d.text)).map((d) => ownSay(d.text, k.n)).filter((line) => !inRounds.includes(line.replace(/\.$/, "").toLowerCase()));
  return { hull: k.hull, pull: k.pull, wreck: k.wreck, rule: fill(k.text, k.n), rounds: out, fires, minds: every.some((t) => t.minds), always: [...(k.light === true ? [FOE_SAYS.light] : []), ...(k.meek === true ? [FOE_SAYS.meek] : []), ...own, ...(still.size === 0 || k.pull >= NEVER ? [] : [FOE_SAYS.still(together([...still]))])] };
}
