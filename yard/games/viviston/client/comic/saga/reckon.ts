// What mattered in an act: how much of a drama each fight was, and whether somebody or something that came aboard on the way
// turned out to be what decided it. Every measure is said here in words, and is a share or a small sum, so that two can be
// compared; `players/sagas.ts` prints them for many runs.

import type { Observation } from "../../../rules/observe.ts";
import type { Deed, Did, Fought, Log, Turn, Who } from "./log.ts";

const clamp = (v: number): number => Math.min(1, Math.max(0, v));
/**
 * How much of a fall a fight was, 0 to about 5: at once it is over, 3 is a fight one tells of. The owner, 2026-12-27: "Sometimes
 * you can be near death and playing it risky and it feels fine, but when you take a lot of damage that's usually a fairly rough point".
 * Fall: the blood it took, as a share of all she can hold; counts most, threefold.
 * Edge: 0 while she keeps 45 in 100, 1 with nothing left; twofold, and only as far as she fell to there in this fight: all of it from three tenths on.
 * Rope: what was to come on a turn would have killed her, and it did not: as if half of it had landed, up to 1.
 * Long: from the sixth turn on, a tenth a turn, up to 0.6.
 * Rank: a boss is a third more than any other, a ship with a prisoner a tenth.
 */
export function drama(f: Fought): number {
  const fall = clamp((f.blood - Math.min(f.low, f.left)) / f.max), edge = clamp(1 - f.low / (0.45 * f.max)) * clamp(fall / 0.3), rope = Math.max(0, ...f.turns.map((t, i) => (t.due >= t.blood && t.blood > 0 && t.blood <= 0.5 * t.max && (i < f.turns.length - 1 || f.end === "won") ? Math.min(1, (1.5 * t.blood) / t.max) : 0))), long = Math.min(0.6, Math.max(0, f.long - 5) / 10);
  return (3 * fall + 2 * edge + rope + long) * (f.rank === "boss" ? 1.3 : f.rank === "hard" ? 1.1 : 1);
}
/** Under this a fight was no trouble; from `THREAD` on it hung by a thread. */
export const CALM = 1.1, THREAD = 2.6;

const sum = (f: Fought, deed: Deed, who?: Who): number => f.did.reduce((n, [w, d, x]) => n + (d === deed && (who === undefined ? w !== "box" && w !== "ship" && w !== "storm" : w === who) ? x : 0), 0);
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
/** `better`: only what the one did that she has made better, where she has others of its kind. */
export function worth(f: Fought, who: Who, better = false): Worth {
  const mine = better ? { ...f, did: f.better ?? [] } : f, hull = sum(mine, "hull", who), stopped = sum(mine, "stopped", who), closed = sum(mine, "closed", who), ofHull = hull / Math.max(1, sum(f, "hull")), ofSaved = (stopped + closed) / Math.max(1, sum(f, "stopped") + sum(f, "closed") + f.blood - f.left), last = f.last?.who === who, blows = sum(mine, "blows", who), hands = sum(mine, "hands", who), broke = sum(mine, "broke", who), once = sum(mine, "once", who);
  return { who, hull, ofHull, stopped, closed, ofSaved, blows, hands, broke, once, last, all: ofHull + 0.8 * ofSaved + (last ? 0.25 : 0) + Math.min(0.5, blows / 8) + Math.min(0.5, hands / 16) + (f.broke.length < 3 ? 0 : (0.5 * broke) / f.broke.length) + (once < 3 ? 0 : Math.min(1, 0.2 * once)) };
}

/** Somebody or something that joined on the way: since which day, and from where. */
export type Joined = { readonly who: Who; readonly id: string; readonly act: number; readonly day: number; readonly from: string; /** The kind of ship it was cut off, where that is known. */ readonly of?: string; /** She set out with it, and has made this one better: only what that one did is its own. */ readonly better?: true };
export function joinedIn(obs: Observation, cuts: Log["cuts"]): readonly Joined[] {
  return obs.story.flatMap((x): Joined[] => (x.what === "joined" ? [{ who: `c:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from, ...((of) => (of === undefined ? {} : { of }))(cuts.findLast((c) => c.id === x.id && c.day === x.day)?.of) }] : x.what === "aboard" ? [{ who: `p:${x.id}`, id: x.id, act: x.act, day: x.day, from: x.from }] : []));
}
/**
 * What she set out with and somebody can point at: the only one of its kind, or one that she has made better. It did not come
 * aboard, and it may have mattered most all the same (two of three players said so of the Great Arm, and no page named it; 2026-12-27).
 */
export function ownIn(obs: Observation, starter: ReadonlySet<string>): readonly Joined[] {
  return [...starter].flatMap((id): Joined[] => { const all = obs.deck.filter((c) => c.id === id), own = all.filter((c) => c.from === "start"); if (own.length === 0) return []; const it = { who: `c:${id}`, id, act: 0, day: 0, from: "start" }; return all.length === 1 ? [it] : own.some((c) => c.way !== null) ? [{ ...it, better: true }] : []; });
}
/** How much somebody aboard did, for comparing them: blood and hull as they are, a blow, a hand or a ship as five, and that their rule was called at all as up to three. */
export const doneBy = (did: readonly Did[], who: Who): number => did.reduce((n, [w, deed, x]) => (w !== who || deed === "once" ? n : n + (deed === "hull" || deed === "stopped" || deed === "closed" ? x : deed === "rule" ? Math.min(3, x) : 5 * x)), 0);
/** One that earned its keep: how it joined, the fight in which it did, and what it did there. */
export type Earned = { readonly joined: Joined; readonly fight: Fought; readonly did: Worth; readonly how: number };
/** A deed worth a sentence. "It kept 8 damage off us." was none. */
const counts = (d: Worth, person: boolean): boolean => (person ? d.hull >= 15 || d.stopped + d.closed >= 15 || d.blows >= 3 || d.hands >= 3 || d.once >= 2 : d.hull >= 20 || d.stopped + d.closed >= 20 || d.once >= 3);
/**
 * The one that mattered most in these fights, if anybody did. Only who joined before that fight, and of a part she has had
 * twice nobody could say which one it was; what she set out with is `own`. A fight counts the more the nearer it was, and a boss more
 * than a ship with a prisoner, and that more than any other, so that an easy act has its name too: there it is mostly the
 * boss that somebody made short work of. A part has to have done two fifths of all that was done, a person a fifth, for
 * people do what no hand does and are never many; and of two that did as much it is the person who is told, for a story is
 * about somebody: by three tenths. `easy`: nothing was close, and whoever did most is told all the same.
 */
export function earned(fights: readonly Fought[], joined: readonly Joined[], starter: ReadonlySet<string>, { easy = false, own = [], told = new Set() }: { readonly easy?: boolean; /** What she set out with (`ownIn`). */ readonly own?: readonly Joined[]; /** Whoever was told of so in an act before this one: then it is somebody else's turn, unless they did far more. */ readonly told?: ReadonlySet<Who> } = {}): Earned | null {
  // Somebody who did their part on one day after another mattered more than any one of those says (the first blows of six days went onto an enemy by Lucian's name; one player, 2026-12-27).
  const often = (who: Who): number => Math.max(1, fights.filter((f) => f.did.some(([w, deed]) => w === who && deed !== "rule")).length);
  const came = joined.filter((j) => j.who.startsWith("p:") || (!starter.has(j.id) && joined.filter((x) => x.id === j.id).length === 1)), all = fights.filter((f) => f.end !== "on").flatMap((fight) => [...new Map([...own, ...came].filter((j) => j.day < fight.day).map((j) => [j.who, j] as const)).values()].map((j): Earned => { const did = worth(fight, j.who, j.better); return { joined: j, fight, did, how: did.all * (j.who.startsWith("p:") ? 1.3 * (did.once >= 3 ? 1.5 : 1) * (1 + 0.15 * (often(j.who) - 1)) : j.from === "start" ? 0.85 : 1) * (told.has(j.who) ? 0.6 : 1) * ({ boss: 1, hard: 0.8, fight: 0.6 }[fight.rank] + drama(fight) / 2) }; }));
  const least = (person: boolean): number => (person ? 0.2 : 0.4) * (easy ? 0.5 : 1), fits = all.filter(({ joined: j, did }) => { const person = j.who.startsWith("p:"); return did.all >= least(person) && counts(did, person); });
  return fits.reduce<Earned | null>((best, x) => (best === null || x.how > best.how ? x : best), null);
}
/** Whoever did most in one fight, a person or a hand, and whoever did it with what she set out with; of a part she has several of only as much as makes it one of them. In the last battle it is this one that is told, and nobody is passed over because they were told of before. */
export function mostIn(f: Fought, deck: readonly { readonly id: string }[], not: readonly (Who | undefined)[] = []): { readonly who: Who; readonly how: number } | null {
  const all = [...new Set(f.did.map(([who]) => who))].filter((who) => (who.startsWith("p:") || who.startsWith("c:")) && !not.includes(who)).map((who) => ({ who, did: worth(f, who), many: Math.max(1, deck.filter((c) => `c:${c.id}` === who).length) })).filter(({ who, did }) => counts(did, who.startsWith("p:"))).map((x) => ({ ...x, how: (x.did.all * (x.who.startsWith("p:") ? 1.3 : 1)) / Math.sqrt(x.many) }));
  return all.reduce<(typeof all)[number] | null>((a, x) => (a === null || x.how > a.how ? x : a), null);
}
/** Whichever of her hands did most in a fight: that is the one a picture of it shows. Null: none did anything. */
export function busiest(f: Fought): Who | null {
  const hands = [...new Set(f.did.map(([who]) => who))].filter((who) => who.startsWith("c:")).map((who) => worth(f, who)); return hands.reduce<Worth | null>((a, w) => (a === null || w.all > a.all ? w : a), null)?.who ?? null;
}

/** What a turn cost her, by kind: as the fight counted it, or for a run that an older build wrote down, by the blows that came through. */
const costs = (t: Turn): readonly (readonly [string, number, number])[] => t.cost ?? [...t.hits.reduce((m, [kind, , n]) => m.set(kind, [(m.get(kind)?.[0] ?? 0) + n, (m.get(kind)?.[1] ?? 0) + 1]), new Map<string, [number, number]>())].map(([kind, [n, times]]): readonly [string, number, number] => [kind, Math.min(n, Math.max(0, t.was - t.blood)), times]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
const add = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0);
/**
 * How rough a turn was: (blood / most she can have) x (blood / what she had before it), so that a great loss counts more than
 * many small ones, and more the less she had (the owner's rule as main put it, 2026-12-27; it finds what ten of eleven players
 * called their worst moment, or tells it beside that). Counted as blood: all that it cost; half of a cut that it opened, as far as that
 * did not bleed yet; half of what a container or a ship took that was held in the way; and of what was announced and never came a
 * quarter, or half where it would have killed her. `landed`: what came through, and a quarter of what was in its way.
 */
export function roughOf(t: Turn): { readonly all: number; readonly landed: number } {
  const came = add(costs(t).map(([, n]) => n)), cuts = add(t.hits.map(([, , n, blunt]) => (blunt === 0 ? n : 0))), hit = add(t.hits.map(([, , n]) => n)), held = add((t.did ?? []).map(([who, deed, n]) => (deed === "stopped" && (who === "box" || who === "ship") ? n : 0)));
  const loom = t.loomed?.[0] ?? 0, rest = Math.max(0, Math.min(t.was, loom) - Math.max(came, hit) - held), later = 0.5 * Math.max(0, cuts - came), blood = came + later + (hit > 0 || came > 0 ? 0.25 * held : 0), much = (x: number): number => (x / Math.max(1, t.max)) * (x / Math.max(1, t.was));
  return { landed: much(blood), all: much(came + later + 0.5 * held + (loom >= t.was ? 0.5 : 0.25) * rest) };
}
/** Whether something came of it: it cost blood, or a wound was open after it that is worth a word. What was shut before it bled is no blow ("the comic told a wound that I never had"; the fight had cost 0, and it was a cut of 2. One player, 2026-12-27), nor is what was struck in the turn with which it was won. */
const told = (t: Turn, n: number): boolean => n >= t.max / 14 || (/* a scratch in a turn after which she had more blood than before it is none either */ n > 0 && t.blood < t.was) || t.cut.reduce((a, x, rib) => a + Math.max(0, x - (t.open[rib] ?? 0)), 0) >= t.max / 14;
/** The turn of an act that was the hardest blow: in which fight, whose doing it was, how much, and what all of the act's turns cost together. Null: nothing came through at all. */
export type Worst = { readonly fight: Fought; readonly turn: Turn; /** Those who did it, the most first: whoever had a quarter of it or more, two at the most. */ readonly by: readonly (readonly [kind: string, times: number])[]; readonly n: number; readonly all: number; /** How rough it was (`roughOf`); half of that where it was nearly all that the act cost, and she had been whole: "you lost 24 hp from full and only took 8 or so elsewhere". */ readonly rough: number; /** That is so. */ readonly most: boolean; /** A container stood in the way and took part of it. */ readonly box: boolean };
export function worstTurn(fights: readonly Fought[]): Worst | null {
  const turns = fights.flatMap((fight) => fight.turns.map((turn) => ({ fight, turn, n: add(costs(turn).map(([, x]) => x)), rough: roughOf(turn) }))).filter((t) => told(t.turn, t.n)), all = add(turns.map((t) => t.n)), it = turns.reduce<(typeof turns)[number] | null>((a, t) => (t.rough.landed > (a?.rough.landed ?? 0) ? t : a), null);
  if (it === null) return null; const { turn } = it, struck = [...turn.hits.reduce((m, [kind, , n]) => m.set(kind, [(m.get(kind)?.[0] ?? 0) + n, (m.get(kind)?.[1] ?? 0) + 1]), new Map<string, [number, number]>())].map(([kind, [n, times]]) => [kind, n, times] as const).sort((a, b) => b[1] - a[1]);
  // Where it opened a wound that has cost nothing yet, whoever opened it did it.
  const by = it.n > 0 && it.n >= add(struck.map(([, n]) => n)) / 2 ? costs(turn) : struck, sum = add(by.map(([, n]) => n)), most = it.n > 0 && it.n >= 0.7 * all && turn.was >= 0.9 * turn.max;
  return { fight: it.fight, turn, by: by.filter(([, n]) => n >= sum / 4).slice(0, 2).map(([kind, , times]) => [kind, times] as const), n: it.n > 0 ? it.n : sum, all, rough: it.rough.all * (most ? 0.5 : 1), most, box: (turn.did ?? []).some(([who, deed]) => who === "box" && deed === "stopped") };
}
/** The turn on which most was to come, and no blow landed: what a player tells of as much as of a wound (one did, 2026-12-26: the Flayer had all her hands, and 12 blood stood over the button). */
export type Spared = { readonly fight: Fought; readonly turn: Turn; readonly due: number; /** Whose doing it would have been, by kind, once for each ship. */ readonly foes: readonly string[]; /** So many of them were broken first. */ readonly down: number; /** All her hands had hold of a ship, and none was free. */ readonly full: boolean; /** Who or what turned it, the most first. */ readonly by: Who | "let go" | "broke" | null; /** As a blow that landed (`roughOf`). */ readonly rough: number };
/** It has to be a seventh of the blood she had, or an eighth where all her hands were full: less comes every other turn and is no moment. An old wound may have bled on it. Of two that were as rough the one that had more of her hands tied. */
export function sparedTurn(fights: readonly Fought[]): Spared | null {
  const all = fights.flatMap((fight) => fight.turns.flatMap((turn): (Spared & { readonly much: number })[] => {
    const [due, tied, hands] = turn.loomed ?? [0, 0, 0], full = hands > 1 && tied === hands; if (due < Math.max(8, turn.was / (full ? 8 : 7)) || turn.hits.length > 0) return [];
    const it = turnedBy(turn, full), rough = roughOf(turn).all; return [{ fight, turn, due, full, ...it, rough, /* where nobody can say why it never came, there is little to tell */ much: rough * (1 + tied / Math.max(1, hands) / 4) * (it.by === null ? 0.4 : /* one of their own held in its way: a good trick, and it was every third of them */ it.by === "ship" ? 0.5 : 1) }];
  }));
  return all.reduce<(typeof all)[number] | null>((a, x) => (a === null || x.much > a.much ? x : a), null);
}
/** Those that would have struck, as the turn began, and not those with which the fight had begun; and what kept it off her. */
function turnedBy(turn: Turn, full: boolean): Pick<Spared, "foes" | "down" | "by"> {
  const foes = turn.loomed?.[3] ?? [...new Set(turn.foes.map((q) => q[1]))], fell = [...(turn.fell ?? [])], down = foes.filter((kind) => { const i = fell.indexOf(kind); if (i >= 0) fell.splice(i, 1); return i >= 0; }).length;
  const did = turn.did ?? [], stopped = did.filter(([, deed]) => deed === "stopped"), person = did.find(([who, deed]) => who.startsWith("p:") && (deed === "blows" || deed === "stopped"))?.[0], most_ = (of: (who: Who) => boolean): Did | null => stopped.filter(([who]) => of(who)).reduce<Did | null>((a, x) => (a === null || x[2] > a[2] ? x : a), null), thing = most_((who) => who === "box" || who === "ship"), hand = most_((who) => who.startsWith("c:"));
  return { foes, down, by: person ?? (thing !== null ? thing[0] : down > 0 && (down === foes.length || hand === null) ? "broke" : hand !== null ? hand[0] : full && !turn.hands.some(([, on]) => turn.foes.some(([id]) => id === on)) ? "let go" : null) };
}
/** The ship that did this turn's harm, or the largest there. */
export const worstOf = (t: Turn): string | null => costs(t)[0]?.[0] ?? [...t.foes].sort((a, b) => b[3] - a[3])[0]?.[1] ?? null;
/** And of a whole fight: whoever cost her most, or of one that cost nothing the largest that was broken. */
export function worstIn(f: Fought): string | null {
  const by = new Map<string, number>(); for (const t of f.turns) for (const [kind, n] of costs(t)) by.set(kind, (by.get(kind) ?? 0) + n);
  return [...by].sort((a, b) => b[1] - a[1])[0]?.[0] ?? [...(f.turns[0]?.foes ?? [])].sort((a, b) => b[3] - a[3])[0]?.[1] ?? f.broke.at(-1) ?? null;
}
