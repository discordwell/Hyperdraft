// What mattered in an act: how much of a drama each fight was, and whether somebody or something that came aboard on the way
// turned out to be what decided it. Every measure is said here in words, and is a share or a small sum, so that two can be
// compared; `players/sagas.ts` prints them for many runs.

import type { Observation } from "../../../rules/observe.ts";
import type { Deed, Fought, Log, Turn, Who } from "./log.ts";

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
/**
 * How near a fight came to being the end, 0 to about 5: at once it is over, 3 is a fight one tells of.
 * Edge: 0 while she keeps 45 in 100 of what she can hold, 1 with nothing left; counts most, threefold.
 * Beating: the blood it cost, as a share of all she can hold; twofold.
 * Rope: a turn, with half her blood gone or more, on which what was to come would have killed her, and it did not: 1.
 * Long: from the sixth turn on, a tenth a turn, up to 0.6.
 * Rank: a boss is a third more than any other, a ship with a prisoner a tenth.
 */
export function drama(f: Fought): number {
  const edge = clamp(1 - f.low / (0.45 * f.max)), beating = clamp((f.blood - f.left) / f.max), rope = f.turns.some((t, i) => t.due >= t.blood && t.blood > 0 && t.blood <= 0.5 * t.max && (i < f.turns.length - 1 || f.end === "won")) ? 1 : 0, long = Math.min(0.6, Math.max(0, f.long - 5) / 10);
  return (3 * edge + 2 * beating + rope + long) * (f.rank === "boss" ? 1.3 : f.rank === "hard" ? 1.1 : 1);
}
/** Under this a fight was no trouble; from `THREAD` on it hung by a thread. */
export const CALM = 1.1, THREAD = 2.6;

const sum = (f: Fought, deed: Deed, who?: Who): number => f.did.reduce((n, [w, d, x]) => n + (d === deed && (who === undefined ? w !== "box" && w !== "ship" : w === who) ? x : 0), 0);
/** What one did in a fight, as shares of all that was done in it. */
export type Worth = {
  readonly who: Who;
  /** Hull it took off, and of all that was taken off: what share. */
  readonly hull: number; readonly ofHull: number;
  /** Blood it saved: blows it stopped, and wounds it closed. */
  readonly stopped: number; readonly closed: number; readonly ofSaved: number;
  /** Of their blows so many came to nothing by it; and so many more hands came. */
  readonly blows: number; readonly hands: number;
  /** It dealt the last blow. */
  readonly last: boolean;
  /** All in all: its share of the hull, eight tenths of its share of the blood saved, a quarter for the last blow; and of what has no share, an eighth for a blow that came to nothing and a sixteenth for a hand, up to a half each. */
  readonly all: number;
};
export function worth(f: Fought, who: Who): Worth {
  const hull = sum(f, "hull", who), stopped = sum(f, "stopped", who), closed = sum(f, "closed", who), ofHull = hull / Math.max(1, sum(f, "hull")), ofSaved = (stopped + closed) / Math.max(1, sum(f, "stopped") + sum(f, "closed") + f.blood - f.left), last = f.last?.who === who, blows = sum(f, "blows", who), hands = sum(f, "hands", who);
  return { who, hull, ofHull, stopped, closed, ofSaved, blows, hands, last, all: ofHull + 0.8 * ofSaved + (last ? 0.25 : 0) + Math.min(0.5, blows / 8) + Math.min(0.5, hands / 16) };
}

/** Somebody or something that joined on the way: since which day, and from where. */
export type Joined = { readonly who: Who; readonly id: string; readonly act: number; readonly day: number; readonly from: string; /** The kind of ship it was cut off, where that is known. */ readonly of?: string };
export function joinedIn(obs: Observation, cuts: Log["cuts"]): readonly Joined[] {
  return obs.story.flatMap((x): Joined[] => (x.what === "joined" ? [{ who: `c:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from, ...((of) => (of === undefined ? {} : { of }))(cuts.findLast((c) => c.id === x.id && c.day === x.day)?.of) }] : x.what === "aboard" ? [{ who: `p:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from }] : []));
}
/** One that earned its keep: how it joined, the fight in which it did, and what it did there. */
export type Earned = { readonly joined: Joined; readonly fight: Fought; readonly did: Worth; readonly how: number };
/**
 * The one that mattered most in these fights, if anybody did. Only who joined before that fight, and of a part she has set
 * out with, or has had twice, nobody could say which one it was. A fight counts the more the nearer it was. A part has to have done
 * two fifths of all that was done; a person a fifth, for people do what no hand does, and are never many. And it has to be a deed worth a sentence: "It kept 8 damage off us." was none.
 */
export function earned(fights: readonly Fought[], joined: readonly Joined[], starter: ReadonlySet<string>): Earned | null {
  const all = fights.filter((f) => f.end !== "on").flatMap((fight) => [...new Map(joined.filter((j) => j.day < fight.day && (j.who.startsWith("p:") || (!starter.has(j.id) && joined.filter((x) => x.id === j.id).length === 1))).map((j) => [j.who, j] as const)).values()].map((j): Earned => { const did = worth(fight, j.who); return { joined: j, fight, did, how: did.all * (0.6 + drama(fight) / 2) * (fight.end === "lost" ? 0.5 : 1) }; }));
  const fits = all.filter(({ joined: j, did }) => (j.who.startsWith("p:") ? did.all >= 0.2 && (did.hull >= 15 || did.stopped + did.closed >= 15 || did.blows >= 3 || did.hands >= 3) : did.all >= 0.4 && (did.hull >= 20 || did.stopped + did.closed >= 20)));
  return fits.reduce<Earned | null>((best, x) => (best === null || x.how > best.how ? x : best), null);
}

/** The ship that did this turn's harm, or the largest there. */
export function worstOf(t: Turn): string | null {
  const by = new Map<string, number>(); for (const [kind, , n] of t.hits) by.set(kind, (by.get(kind) ?? 0) + n);
  return [...by].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...t.foes].sort((a, b) => b[3] - a[3])[0]?.[1] ?? null;
}
/** And of a whole fight. */
export function worstIn(f: Fought): string | null {
  const by = new Map<string, number>(); for (const t of f.turns) for (const [kind, , n] of t.hits) by.set(kind, (by.get(kind) ?? 0) + n);
  return [...by].sort((a, b) => b[1] - a[1])[0]?.[0] ?? f.broke.at(-1) ?? null;
}
