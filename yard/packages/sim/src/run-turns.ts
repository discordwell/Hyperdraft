// A person's run, turn by turn: what they did shows what they cannot say. Five things (the lead of all games, 2026-12-24, after
// a stranger praised a game the owner found frustrating, and had met the same troubles): moves taken back; the time a turn
// took; cards left that could still have been played; turns in which nothing they could do changed anything for a foe;
// the same thing tried again and again.
//
// It asks the game's own rules what could have been done, so it reads a game on the chassis and one with an engine of its
// own alike. What it needs of a state it finds by shape: a fight is the object that has a number `turn` and a list of
// `foes` or `enemies`. Laid in a build's copy with run-facts.ts, it leans on nothing but the log's types.

import type { RunLogAction } from "@yard/protocol";

/** One turn of a fight. */
export type TurnFacts = {
  readonly act: number | null;
  /** The fight as the screen names it, and which of the run's fights it is, from 1; 0 where a log alone does not tell its fights, and `turn` counts the run's. */
  readonly fight: string | null;
  readonly nth: number;
  readonly turn: number;
  /** The player's own time in it, a pause over two minutes counted as two; null for a log with no times. */
  readonly ms: number | null;
  /** Moves taken back. */
  readonly back: number;
  /** Cards in hand as they ended the turn that could still have been played; null where the turn ended otherwise, or the game shows no hand. */
  readonly left: number | null;
  /** Whether anything they could do changed something for a foe, or for how the fight is won; null where the run was not played again, or there was no time to look. */
  readonly moved: boolean | null;
};

/** The same move taken back, or the same thing looked at, more than three times in one turn. */
export type Again = { readonly what: string; readonly times: number; readonly how: "taken back" | "looked at"; readonly at: Pick<TurnFacts, "act" | "fight" | "nth" | "turn"> };

export type TurnsRead = { readonly turns: readonly TurnFacts[]; readonly again: readonly Again[] };

/** A game's rules as this reader asks them. */
export type Rules<S> = {
  /** The keys that can be pressed in a state. */
  readonly legal: (s: S) => readonly string[];
  /** Where a key leads; null where it is refused. */
  readonly step: (s: S, key: string) => S | null;
  readonly where: (s: S) => { readonly act: number | null; readonly fight: string | null };
  /** A key in the screen's words. */
  readonly say: (s: S, key: string) => string;
};

/** More than this many times in one turn is again and again. */
export const AGAIN = 3;
/** A pause longer than this counts as this: nobody thinks for ten minutes. */
export const AWAY_MS = 120_000;
/** The key that ends a turn, whatever stands before or after it: "endTurn:4,9", "f:end", "end". */
const ENDS = /(^|:)end(Turn)?(:|$)/;
const verbOf = (key: string): string => key.split(":")[0]!;
/** Which keys end the turn that `ended` ended: a game may call it by a word of its own ("work"). */
const endsLike = (ended: string): ((key: string) => boolean) => (ENDS.test(ended) ? (k) => ENDS.test(k) : (k) => verbOf(k) === verbOf(ended));
/** What is asked of a turn at most: of so many of its states, of so many keys in each; and of the whole run, in ms. */
const ASKED = { states: 12, keys: 60, ends: 12, ms: 240_000 } as const;

type Fight = { readonly turn: number; readonly foes: readonly unknown[]; readonly raw: Readonly<Record<string, unknown>> };
type Dict = Readonly<Record<string, unknown>>;
const isDict = (x: unknown): x is Dict => typeof x === "object" && x !== null && !Array.isArray(x);

/** The fight in a state: the nearest object that has a number `turn` and a list of `foes` or `enemies`; null between fights. */
export function fightIn(state: unknown): Fight | null {
  let level: readonly unknown[] = [state];
  for (let depth = 0; depth < 6 && level.length > 0; depth++) {
    for (const x of level) {
      if (!isDict(x)) continue;
      const foes = Array.isArray(x["foes"]) ? x["foes"] : Array.isArray(x["enemies"]) ? x["enemies"] : null;
      if (foes !== null && typeof x["turn"] === "number") return { turn: x["turn"], foes, raw: x };
    }
    level = level.flatMap((x) => (isDict(x) ? Object.values(x).filter(isDict) : []));
  }
  return null;
}

/** The cards in a fight's hand; null for a game that keeps none by that name. */
export function handIn({ raw }: Fight): readonly unknown[] | null {
  const piles = raw["piles"];
  const hand = raw["hand"] ?? (isDict(piles) ? piles["hand"] : undefined);
  return Array.isArray(hand) ? hand : null;
}

/** What a foe means to do is rolled anew as a turn ends, and is not something done to them. */
const HIS_OWN = new Set(["intent", "cursor", "next", "plan", "acts", "act", "turn", "turns", "memo", "did", "justIn"]);
const foesAre = (f: Fight | null, all: boolean): string =>
  f === null ? "over" : JSON.stringify([f.foes, f.raw["progress"] ?? null], (k, v: unknown) => (!all && HIS_OWN.has(k) ? undefined : v));

/** Whether anything that could be done in one of a turn's states changes something for a foe, at once or as the turn ends. `ended`: the key that ended it. */
export function couldMove<S>({ legal, step }: Rules<S>, states: readonly S[], ended: string): boolean {
  const ends = endsLike(ended);
  const after = (s: S, keys: readonly string[]): string | null => {
    const end = keys.filter(ends).sort((a, b) => a.length - b.length)[0];
    const next = end === undefined ? null : step(s, end);
    return next === null ? null : foesAre(fightIn(next), false);
  };
  // Every turn's own states first, each for what a press does at once: nearly every turn is answered there, by one step.
  const some = states.slice(0, ASKED.states).map((s) => ({ s, keys: legal(s).slice(0, ASKED.keys) }));
  const tried: { readonly from: string | null; readonly to: S }[] = [];
  for (const { s, keys } of some) {
    const fight = fightIn(s);
    const now = foesAre(fight, true);
    const from = after(s, keys);
    for (const k of keys.filter((x) => !ends(x))) {
      const to = step(s, k);
      if (to === null) continue;
      const then = fightIn(to);
      // A play that ends the turn is set beside the turn's plain end: the foes have moved on by themselves in both.
      if (then !== null && then.turn !== fight?.turn ? from !== null && foesAre(then, false) !== from : foesAre(then, true) !== now) return true;
      tried.push({ from, to });
    }
    // Where the end of the turn is itself a choice (what is spent with it), each way against the plainest.
    for (const k of keys.filter(ends).slice(0, ASKED.ends)) {
      const to = step(s, k);
      if (to !== null && foesAre(fightIn(to), false) !== from) return true;
    }
  }
  return tried.some(({ from, to }) => {
    const then = after(to, legal(to));
    return from !== null && then !== null && then !== from;
  });
}

/** How many cards of the hand could still be played, each by itself: a press after which the hand is one shorter. */
export function couldPlay<S>({ legal, step }: Rules<S>, s: S, ended: string): number | null {
  const fight = fightIn(s);
  const hand = fight === null ? null : handIn(fight);
  if (hand === null) return null;
  const said = hand.map((c) => JSON.stringify(c));
  const with_ = new Set(ended.match(/\d+/g) ?? []);
  const gone = new Set<number>();
  const ends = endsLike(ended);
  for (const k of legal(s)) {
    if (ends(k)) continue;
    const next = step(s, k);
    const f = next === null ? null : fightIn(next);
    const held = f === null ? null : handIn(f)?.map((c) => JSON.stringify(c));
    // A play that ends the fight leaves no hand to look at: the card its key names.
    if (held === undefined || held === null) {
      const i = hand.findIndex((c) => named(c, k));
      if (i >= 0) gone.add(i);
      continue;
    }
    const i = said.findIndex((c, at) => !held.includes(c) && named(hand[at], k));
    if (i >= 0) gone.add(i);
  }
  // A card spent with the turn's end was not left.
  return [...gone].filter((i) => !with_.has(String(idOf(hand[i])))).length;
}

const idOf = (card: unknown): unknown => (isDict(card) ? (card["uid"] ?? card["id"]) : card);
/** Whether a key names this card of the hand ("play:12:e1" and card 12). */
const named = (card: unknown, key: string): boolean => {
  const id = idOf(card);
  return (typeof id === "number" || typeof id === "string") && key.split(/[:,@=]/).includes(String(id));
};

/** The player's own time before an action; null for a log with no times. */
export const ownMs = (a: RunLogAction): number | null => (a.ms === undefined ? null : Math.max(0, a.ms - (a.wait ?? 0)));

type Open<S> = {
  act: number | null;
  fight: string | null;
  nth: number;
  turn: number;
  ms: number | null;
  back: number;
  states: S[];
  /** Whether what they did changed something for a foe before the turn ended. */
  own: boolean;
  /** The key that ended the turn, and the state it was pressed in: a choice may follow it before the next turn begins. */
  end: { readonly key: string; readonly at: S } | null;
  counts: Map<string, Again>;
};

/** Reads the turns of a run from its steps in order. */
export class TurnReader<S> {
  private readonly turns: TurnFacts[] = [];
  private readonly again: Again[] = [];
  private open: Open<S> | null = null;
  private nth = 0;
  private spent = 0;
  private readonly rules: Rules<S>;
  private readonly now: () => number;

  constructor(rules: Rules<S>, now: () => number = () => performance.now()) {
    this.rules = rules;
    this.now = now;
  }

  step({ entry, before, after }: { readonly entry: RunLogAction; readonly before: S; readonly after: S }): void {
    const was = fightIn(before);
    if (was === null) return;
    if (this.open === null) {
      if (this.turns.length === 0 || this.between || was.turn <= this.turns.at(-1)!.turn) this.nth++;
      this.open = { ...this.rules.where(before), nth: this.nth, turn: was.turn, ms: null, back: 0, states: [], own: false, end: null, counts: new Map() };
    }
    const o = this.open;
    const ms = ownMs(entry);
    if (ms !== null) o.ms = (o.ms ?? 0) + Math.min(ms, AWAY_MS);
    o.back += entry.undo?.length ?? 0;
    for (const k of entry.undo ?? []) count(o, "taken back", k, () => this.rules.say(before, k));
    for (const l of looksIn(entry)) count(o, "looked at", l, () => looked(l));
    const at = structuredClone(before);
    if (o.end === null) o.states.push(at);
    if (ENDS.test(entry.key)) o.end ??= { key: entry.key, at };
    const is = fightIn(after);
    if (is !== null && is.turn === was.turn) {
      o.own ||= o.end === null && foesAre(is, true) !== foesAre(was, true);
      return;
    }
    this.between = is === null;
    // A game with no key of that name ends its turns by a word of its own.
    if (o.end === null && is !== null && !this.rules.legal(at).some((k) => ENDS.test(k))) o.end = { key: entry.key, at };
    this.close(o);
  }
  /** Whether the last fight is over, so the next turn read is another fight's. */
  private between = false;

  private close({ act, fight, nth, turn, ms, back, states, own, end, counts }: Open<S>): void {
    this.open = null;
    const from = this.now();
    const asks = this.spent < ASKED.ms;
    // A turn that a play ended, by ending the fight or by its own words, was not ended with cards left.
    const left = end !== null && asks ? couldPlay(this.rules, end.at, end.key) : null;
    const moved = own || end === null ? true : asks ? couldMove(this.rules, states, end.key) : null;
    this.spent += this.now() - from;
    this.turns.push({ act, fight, nth, turn, ms, back, left, moved });
    for (const a of counts.values()) if (a.times > AGAIN) this.again.push(a);
  }

  /** What was read. A turn the run was left in was not ended, and is not among them. */
  done(): TurnsRead {
    return { turns: this.turns, again: this.again };
  }
}

/** Anyone can send a log, and what was looked at is its own words: as a page may hold them. */
const plain = (said: string): string => said.replace(/[^\p{L}\p{N} .,:'’+-]+/gu, " ").replace(/ +/g, " ").trim().slice(0, 60);

function count(o: Pick<Open<unknown>, "act" | "fight" | "nth" | "turn" | "counts">, how: Again["how"], id: string, say: () => string): void {
  const had = o.counts.get(`${how} ${id}`);
  o.counts.set(`${how} ${id}`, had === undefined ? { what: plain(say()), times: 1, how, at: { act: o.act, fight: o.fight, nth: o.nth, turn: o.turn } } : { ...had, times: had.times + 1 });
}

/** What was looked at before an action, without the buttons a hand rests on. */
const looksIn = (a: RunLogAction): readonly string[] => (a.look ?? []).filter((l) => !/^tip:(undo|end (the |your )?turn)\b/i.test(l));

/** What was looked at, as a page may say it: a tooltip by its first words, anything else by its kind. */
const looked = (look: string): string => {
  const [kind, ...rest] = look.split(":");
  const what = rest.join(":").trim();
  return kind === "tip" ? what.split(/[.:]/)[0]!.trim() || "a word on the page" : what === "" ? kind! : `${kind} ${what}`;
};

/**
 * What a log says of its turns by itself, for a run that cannot be played again: the time and what was taken back, each turn
 * told by the key that ends one, with the choices between fights in the turn after them. Null where no key ends a turn.
 */
export function turnsOfLog(actions: readonly RunLogAction[]): TurnsRead | null {
  if (!actions.some((a) => ENDS.test(a.key))) return null;
  const turns: TurnFacts[] = [];
  const again: Again[] = [];
  let at = { act: null, fight: null, nth: 0, turn: 1 };
  let o = { ...at, ms: null as number | null, back: 0, counts: new Map<string, Again>() };
  for (const a of actions) {
    const ms = ownMs(a);
    if (ms !== null) o.ms = (o.ms ?? 0) + Math.min(ms, AWAY_MS);
    o.back += a.undo?.length ?? 0;
    for (const k of a.undo ?? []) count(o, "taken back", k, () => k);
    for (const l of looksIn(a)) count(o, "looked at", l, () => looked(l));
    if (!ENDS.test(a.key)) continue;
    turns.push({ ...at, ms: o.ms, back: o.back, left: null, moved: null });
    for (const x of o.counts.values()) if (x.times > AGAIN) again.push(x);
    at = { ...at, turn: at.turn + 1 };
    o = { ...at, ms: null, back: 0, counts: new Map() };
  }
  return { turns, again };
}

/** The usual time of a turn in this run, half of them longer; null for a run with no times. */
export function usualMs(turns: readonly Pick<TurnFacts, "ms">[]): number | null {
  const all = turns.flatMap((t) => t.ms ?? []).sort((a, b) => a - b);
  return all.length === 0 ? null : all[Math.floor((all.length - 1) / 2)]!;
}

/** Turns that took three times the usual or more, longest first. */
export const longTurns = <T extends Pick<TurnFacts, "ms">>(turns: readonly T[]): T[] => {
  const usual = usualMs(turns);
  return usual === null || usual === 0 ? [] : turns.filter((t) => t.ms !== null && t.ms >= 3 * usual).sort((a, b) => b.ms! - a.ms!);
};
