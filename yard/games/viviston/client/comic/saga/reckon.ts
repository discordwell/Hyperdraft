// What mattered in an act: how much of a drama each fight was, and whether somebody or something that came aboard on the way
// turned out to be what decided it. Every measure is said here in words, and is a share or a small sum, so that two can be
// compared; `players/sagas.ts` prints them for many runs.

import type { Observation } from "../../../rules/observe.ts";
import type { Deed, Did, Fought, Log, Turn, Who } from "./log.ts";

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
  /** Ships it broke, and the most of them in one go. */
  readonly broke: number; readonly once: number;
  /** It dealt the last blow. */
  readonly last: boolean;
  /** All in all: its share of the hull, eight tenths of its share of the blood saved, a quarter for the last blow; and of what has no share, an eighth for a blow that came to nothing and a sixteenth for a hand, up to a half each; and half of its share of the ships that were broken, for some break many small ones and take off little; and three ships or more at one stroke, a fifth for each, up to one. */
  readonly all: number;
};
export function worth(f: Fought, who: Who): Worth {
  const hull = sum(f, "hull", who), stopped = sum(f, "stopped", who), closed = sum(f, "closed", who), ofHull = hull / Math.max(1, sum(f, "hull")), ofSaved = (stopped + closed) / Math.max(1, sum(f, "stopped") + sum(f, "closed") + f.blood - f.left), last = f.last?.who === who, blows = sum(f, "blows", who), hands = sum(f, "hands", who), broke = sum(f, "broke", who), once = sum(f, "once", who);
  return { who, hull, ofHull, stopped, closed, ofSaved, blows, hands, broke, once, last, all: ofHull + 0.8 * ofSaved + (last ? 0.25 : 0) + Math.min(0.5, blows / 8) + Math.min(0.5, hands / 16) + (f.broke.length < 3 ? 0 : (0.5 * broke) / f.broke.length) + (once < 3 ? 0 : Math.min(1, 0.2 * once)) };
}

/** Somebody or something that joined on the way: since which day, and from where. */
export type Joined = { readonly who: Who; readonly id: string; readonly act: number; readonly day: number; readonly from: string; /** The kind of ship it was cut off, where that is known. */ readonly of?: string };
export function joinedIn(obs: Observation, cuts: Log["cuts"]): readonly Joined[] {
  return obs.story.flatMap((x): Joined[] => (x.what === "joined" ? [{ who: `c:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from, ...((of) => (of === undefined ? {} : { of }))(cuts.findLast((c) => c.id === x.id && c.day === x.day)?.of) }] : x.what === "aboard" ? [{ who: `p:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from }] : []));
}
/** One that earned its keep: how it joined, the fight in which it did, and what it did there. */
export type Earned = { readonly joined: Joined; readonly fight: Fought; readonly did: Worth; readonly how: number };
/** A deed worth a sentence. "It kept 8 damage off us." was none. */
const counts = (d: Worth, person: boolean): boolean => (person ? d.hull >= 15 || d.stopped + d.closed >= 15 || d.blows >= 3 || d.hands >= 3 || d.once >= 2 : d.hull >= 20 || d.stopped + d.closed >= 20 || d.once >= 3);
/**
 * The one that mattered most in these fights, if anybody did. Only who joined before that fight, and of a part she has set
 * out with, or has had twice, nobody could say which one it was. A fight counts the more the nearer it was, and a boss more
 * than a ship with a prisoner, and that more than any other, so that an easy act has its name too: there it is mostly the
 * boss that somebody made short work of. A part has to have done two fifths of all that was done, a person a fifth, for
 * people do what no hand does and are never many; and of two that did as much it is the person who is told, for a story is
 * about somebody: by three tenths. `easy`: nothing was close, and whoever did most is told all the same.
 */
export function earned(fights: readonly Fought[], joined: readonly Joined[], starter: ReadonlySet<string>, easy = false): Earned | null {
  const all = fights.filter((f) => f.end !== "on").flatMap((fight) => [...new Map(joined.filter((j) => j.day < fight.day && (j.who.startsWith("p:") || (!starter.has(j.id) && joined.filter((x) => x.id === j.id).length === 1))).map((j) => [j.who, j] as const)).values()].map((j): Earned => { const did = worth(fight, j.who); return { joined: j, fight, did, how: did.all * (j.who.startsWith("p:") ? 1.3 : 1) * ({ boss: 1, hard: 0.8, fight: 0.6 }[fight.rank] + drama(fight) / 2) }; }));
  const least = (person: boolean): number => (person ? 0.2 : 0.4) * (easy ? 0.5 : 1), fits = all.filter(({ joined: j, did }) => { const person = j.who.startsWith("p:"); return did.all >= least(person) && counts(did, person); });
  return fits.reduce<Earned | null>((best, x) => (best === null || x.how > best.how ? x : best), null);
}
/** Whichever of her hands did most in a fight: that is the one a picture of it shows. Null: none did anything. */
export function busiest(f: Fought): Who | null {
  const hands = [...new Set(f.did.map(([who]) => who))].filter((who) => who.startsWith("c:")).map((who) => worth(f, who)); return hands.reduce<Worth | null>((a, w) => (a === null || w.all > a.all ? w : a), null)?.who ?? null;
}

/** What a turn cost her, by kind: as the fight counted it, or for a run that an older build wrote down, by the blows that came through. */
const costs = (t: Turn): readonly (readonly [string, number, number])[] => t.cost ?? [...t.hits.reduce((m, [kind, , n]) => m.set(kind, [(m.get(kind)?.[0] ?? 0) + n, (m.get(kind)?.[1] ?? 0) + 1]), new Map<string, [number, number]>())].map(([kind, [n, times]]): readonly [string, number, number] => [kind, Math.min(n, Math.max(0, t.was - t.blood)), times]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
/** The turn of an act that cost her most: in which fight, whose doing it was, how much, and what all of the act's turns cost together. Null: no turn cost anything. */
export type Worst = { readonly fight: Fought; readonly turn: Turn; /** Those who did it, the most first: whoever had a quarter of it or more, two at the most. */ readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly all: number };
export function worstTurn(fights: readonly Fought[]): Worst | null {
  const lost = (t: Turn): number => costs(t).reduce((n, [, x]) => n + x, 0), turns = fights.flatMap((fight) => fight.turns.map((turn) => ({ fight, turn, n: lost(turn) }))), all = turns.reduce((n, t) => n + t.n, 0), most = turns.reduce<(typeof turns)[number] | null>((a, t) => (t.n > (a?.n ?? 0) ? t : a), null);
  return most === null ? null : { fight: most.fight, turn: most.turn, by: costs(most.turn).filter(([, n]) => n >= most.n / 4).slice(0, 2).map(([kind, , times]) => [kind, times] as const), n: most.n, all };
}
/** The turn on which most was to come, and nothing came: what a player tells of as much as of a wound (one did, 2026-12-26: the Flayer had all her hands, and 12 blood stood over the button). */
export type Spared = { readonly fight: Fought; readonly turn: Turn; readonly due: number; /** Whose doing it would have been, by kind, once for each ship. */ readonly foes: readonly string[]; /** So many of them were broken first. */ readonly down: number; /** All her hands had hold of a ship, and none was free. */ readonly full: boolean; /** The rest of that fight cost blood. */ readonly paid: boolean; /** Who or what turned it, the most first. */ readonly by: Who | "let go" | "broke" | null };
/** It has to be a fifth of the blood she had, or an eighth where all her hands were full: less comes every other turn and is no moment. Each hand that was tied makes it count for more, up to twice as much. A fight that cost no blood at all goes first: "It cost us nothing." was said on a day that had cost 21 (found 2026-12-26). */
export function sparedTurn(fights: readonly Fought[]): Spared | null {
  const all = fights.flatMap((fight) => fight.turns.flatMap((turn) => { const [due, tied, hands] = turn.loomed ?? [0, 0, 0]; const full = hands > 1 && tied === hands; const paid = fight.turns.some((t) => costs(t).length > 0 || t.blood < t.was); return due < Math.max(8, turn.was / (full ? 8 : 5)) || turn.blood < turn.was || costs(turn).length > 0 ? [] : [{ fight, turn, due, full, paid, much: (due / turn.was) * (1 + tied / Math.max(1, hands)) }]; })), free = all.filter((x) => !x.paid), most = (free.length > 0 ? free : all).reduce<(typeof all)[number] | null>((a, x) => (x.much > (a?.much ?? 0) ? x : a), null);
  if (most === null) return null;
  // Those that would have struck, as the turn began, and not those with which the fight had begun.
  const foes = most.turn.loomed?.[3] ?? [...new Set(most.turn.foes.map((q) => q[1]))], fell = [...(most.turn.fell ?? [])], down = foes.filter((kind) => { const i = fell.indexOf(kind); if (i >= 0) fell.splice(i, 1); return i >= 0; }).length;
  const did = most.turn.did ?? [], stopped = did.filter(([, deed]) => deed === "stopped"), person = did.find(([who, deed]) => who.startsWith("p:") && (deed === "blows" || deed === "stopped"))?.[0], most_ = (of: (who: Who) => boolean): Did | null => stopped.filter(([who]) => of(who)).reduce<Did | null>((a, x) => (a === null || x[2] > a[2] ? x : a), null), thing = most_((who) => who === "box" || who === "ship"), hand = most_((who) => who.startsWith("c:"));
  const by = person ?? (thing !== null ? thing[0] : down > 0 && (down === foes.length || hand === null) ? "broke" : hand !== null ? hand[0] : most.full && !most.turn.hands.some(([, on]) => most.turn.foes.some(([id]) => id === on)) ? "let go" : null);
  return { fight: most.fight, turn: most.turn, due: most.due, foes, down, full: most.full, paid: most.paid, by };
}
/** The ship that did this turn's harm, or the largest there. */
export const worstOf = (t: Turn): string | null => costs(t)[0]?.[0] ?? [...t.foes].sort((a, b) => b[3] - a[3])[0]?.[1] ?? null;
/** And of a whole fight: whoever cost her most, or of one that cost nothing the largest that was broken. */
export function worstIn(f: Fought): string | null {
  const by = new Map<string, number>(); for (const t of f.turns) for (const [kind, n] of costs(t)) by.set(kind, (by.get(kind) ?? 0) + n);
  return [...by].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...(f.turns[0]?.foes ?? [])].sort((a, b) => b[3] - a[3])[0]?.[1] ?? f.broke.at(-1) ?? null;
}
