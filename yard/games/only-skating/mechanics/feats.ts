// The feats and the counter (synthesis 2.6; promises 19 to 22): one function makes both the counter's
// words under the bar and what a landing sends home (draft-codex), so what the screen says is what the landing
// does. Pure: it reads a bar and a list and writes nothing. The line calls it to word the counter (`line/observe.ts`); the
// debt calls it in its `turnEnd` on the bar `landed` carries (`debt/fight.ts`).
//
// The feats by who stands there, built first as the owner gave them (LN611, LN615, 2026-12-19; on the road they fall on the
// acts as the owner laid them):
//   a small daemon: an Ultimate (four of one kind; spin's is the 720), or a Hat Trick (one each of three kinds);
//   the middle one: the 4x4, four of one kind and one each of the other three;
//   the great one, and the gods themselves in the last fight: the Emperor's Own Groove, four of each; two in one line is the 8x4.
// One feat sends one of them home, a double two, a triple three; each feat's symbols are counted apart. A god's daemon
// takes a feat his own kind leads: an Ultimate of it, a Hat Trick with it, a 4x4 led by it; the Groove is every god's.
//
// How it packs (draft-codex 8, "Feat packing"). One of them is one place to fill with one feat he accepts. For n of them the
// packer looks at them in the order given (`state.ts` `featsInput`) and at their feats in one fixed
// order (Ultimates and 4x4s by `KINDS`, then Hat Tricks by their kinds in `KINDS` order). Of every way to fill n places
// with disjoint feats it keeps the one with the fewest symbols missing; a tie goes to the earlier of them, then to the
// earlier feats. What a landing does is the most places it fills with nothing missing; the counter's shortage is the fewest
// missing for one place more. No count is kept: the shortage is worked out from the bar each time.

import type { Bar, BarRead, Kind, Near, Size } from "./types.ts";
import { KINDS, barSize, emptyBar, kindsOn } from "./types.ts";

export type Feat = "ultimate" | "hatTrick" | "fourByFour" | "groove";

/** A feat found on a bar: what it is, the kind that leads it (an Ultimate's or a 4x4's; null for a Hat Trick or a Groove), the kinds its symbols are of, and the symbols it uses. */
export type FeatFound = { readonly feat: Feat; readonly kind: Kind | null; readonly kinds: readonly Kind[]; readonly uses: BarRead };

/** One a feat may send home: whose he is and his rank. `id`: his uid, or in the last fight the debt's; one who is several bodies is there once for each. `later`: he gets a turn first, and no trick counts yet (`DebtTuning.looks`). */
export type Ask = { readonly id: number; readonly god: Kind; readonly size: Size; readonly later?: true };

/**
 * What `settle` reads: the bar as she lands (or as it stands, for the counter), and those it may send home. `first`: what a kind's first trick on the bar
 * brings beside itself (Grip Tape Halo's one), so that what is missing is counted in tricks she has to play.
 */
export type SettleIn = { readonly bar: BarRead; readonly asks: readonly Ask[]; readonly first?: number };

/**
 * What a landing on that bar sends home, and what one more would take. `sends`: each who goes with the feat that did
 * it, the most disjoint feats allow, in the order of `SettleIn.asks`. `missing`: the fewest symbols, by kind, that would send
 * one more (all zero when nobody is there or none can); `short` their sum. `kind`: the one kind every way of
 * `short` more symbols that sends one more is made of, while `short` is within the counter's reach; null when
 * two ways differ (a grind or a flip would do) or a way mixes kinds, so the counter names a kind only when no other
 * would do.
 */
export type Settlement = {
  readonly sends: readonly { readonly id: number; readonly feat: FeatFound }[];
  readonly missing: Bar;
  readonly short: number;
  readonly kind: Kind | null;
};

/**
 * The counter names a kind only once the bar is within this many symbols of sending the next one home (2.6). It shows its
 * number at any distance while one is there: T5 r7 finding 6, where four seats never saw Act 2's or Act 3's counter
 * (the 4x4 is seven symbols from an empty bar, the Groove sixteen).
 */
export const COUNTER_REACH = 3;

// 2026-12-19, LN509, LN611: four of a kind is an Ultimate, the 4x4 is four of one kind and one of each other, and the
// Groove is four of each. Built as the owner gave them.
const FOUR = 4;

const usesOf = (n: (k: Kind) => number): BarRead => ({ spin: n("spin"), grind: n("grind"), hands: n("hands"), flip: n("flip") });

/** Each feat in every form it takes, in the order a tie is broken. */
const FORMS: Readonly<Record<Feat, readonly FeatFound[]>> = {
  ultimate: KINDS.map((k) => ({ feat: "ultimate", kind: k, kinds: [k], uses: usesOf((j) => (j === k ? FOUR : 0)) })),
  hatTrick: KINDS.flatMap((a, i) =>
    KINDS.slice(i + 1).flatMap((b, j) =>
      KINDS.slice(i + j + 2).map((c): FeatFound => ({ feat: "hatTrick", kind: null, kinds: [a, b, c], uses: usesOf((k) => (k === a || k === b || k === c ? 1 : 0)) })),
    ),
  ),
  fourByFour: KINDS.map((k) => ({ feat: "fourByFour", kind: k, kinds: KINDS, uses: usesOf((j) => (j === k ? FOUR : 1)) })),
  groove: [{ feat: "groove", kind: null, kinds: KINDS, uses: usesOf(() => FOUR) }],
};

/** The feats one of each rank takes (LN611): the great one's is the gods' own in the last fight too. */
const FEATS: Readonly<Record<Size, readonly Feat[]>> = { small: ["ultimate", "hatTrick"], middle: ["fourByFour"], great: ["groove"] };
export const featsOf = (size: Size): readonly Feat[] => FEATS[size];

/** Every form of a rank's feats, in tie order. */
const formsOf = (size: Size): readonly FeatFound[] => featsOf(size).flatMap((f) => FORMS[f]);

/** Whether a feat sends one of this god's home: his own kind leads it, or it is the Groove. */
function takes(f: FeatFound, god: Kind): boolean {
  if (f.feat === "groove") return true;
  return f.feat === "hatTrick" ? f.kinds.includes(god) : f.kind === god;
}

/** A feat's name as the screen says it after it pays (T5 r7 finding 14): "the 720", "an Ultimate", "a Hat Trick", "the 4x4", "the Emperor's Own Groove". */
export function featName(f: FeatFound): string {
  if (f.feat === "ultimate") return f.kind === "spin" ? "the 720" : "an Ultimate";
  if (f.feat === "hatTrick") return "a Hat Trick";
  return f.feat === "fourByFour" ? "the 4x4" : "the Emperor's Own Groove";
}

/**
 * One way to send one of a god's home, as the offer and his own words say it: the feat, the symbols it names
 * by kind, and how many more it takes from other kinds, one each (a Hat Trick's two).
 */
export type Way = { readonly feat: Feat; readonly needs: BarRead; readonly others: number };

/** The ways one of this god's goes home, by his rank, led by his own kind, from the same forms `settle` packs. */
export function waysHome(god: Kind, size: Size): readonly Way[] {
  return featsOf(size).map((feat) => {
    const his = FORMS[feat].filter((f) => takes(f, god)), needs = usesOf((k) => Math.min(...his.map((f) => f.uses[k])));
    return { feat, needs, others: barSize(his[0]!.uses) - barSize(needs) };
  });
}

// ---- the packer ------------------------------------------------------------------------------------------------------

/** One place to fill: the feats it takes, and a key equal for two places that take the same feats. */
type Place = { readonly forms: readonly FeatFound[]; readonly key: string };

/** A way to fill places: which (by index), with which feats, the symbols they need together, and how many are missing. */
type Packing = { readonly at: readonly number[]; readonly feats: readonly FeatFound[]; readonly need: Bar; readonly short: number };

const formKey = (f: FeatFound): string => `${f.feat}:${f.kind ?? f.kinds.join("+")}`;
const placeOf = (forms: readonly FeatFound[]): Place => ({ forms, key: forms.map(formKey).join(",") });

/** How many tricks of a kind she has yet to play to have `need` of it, with `has` on the bar. */
const yetOf = (has: number, need: number, first: number): number => (need <= has ? 0 : has > 0 ? need - has : Math.max(1, need - first));

const shortOf = (bar: BarRead, need: BarRead, first: number): number => KINDS.reduce((n, k) => n + yetOf(bar[k], need[k], first), 0);

/**
 * The way to fill `t` of the places with disjoint feats that leaves the fewest symbols missing from `bar` (a tie: the
 * earlier places, then the earlier feats), or null when fewer than `t` places take any feat. With `fit`, only a way with
 * nothing missing counts, and the first found is kept.
 *
 * Two places with one key are alike: choosing the later while the earlier is passed over, or giving the later an
 * earlier feat, only repeats a way already tried, so neither is tried.
 */
function pack(bar: BarRead, places: readonly Place[], t: number, fit: boolean, first = 0): Packing | null {
  const live = places.flatMap((p, i) => (p.forms.length > 0 ? [i] : []));
  if (live.length < t) return null;
  let best: Packing | null = null;
  let bound = fit ? 1 : Number.POSITIVE_INFINITY;

  const fill = (at: readonly number[], j: number, from: number, need: Bar, feats: FeatFound[]): boolean => {
    const short = shortOf(bar, need, first);
    if (short >= bound) return false;
    if (j === at.length) {
      best = { at: [...at], feats: [...feats], need: { ...need }, short };
      bound = short;
      return fit;
    }
    const place = places[at[j]!]!;
    const alike = j > 0 && places[at[j - 1]!]!.key === place.key;
    for (let f = alike ? from : 0; f < place.forms.length; f++) {
      const form = place.forms[f]!;
      for (const k of KINDS) need[k] += form.uses[k];
      feats.push(form);
      const done = fill(at, j + 1, f, need, feats);
      feats.pop();
      for (const k of KINDS) need[k] -= form.uses[k];
      if (done) return true;
    }
    return false;
  };

  const choose = (at: number[], start: number): boolean => {
    if (at.length === t) return fill(at, 0, 0, emptyBar(), []);
    for (let p = start; p <= live.length - (t - at.length); p++) {
      if (p > start && places[live[p]!]!.key === places[live[p - 1]!]!.key) continue;
      at.push(live[p]!);
      const done = choose(at, p + 1);
      at.pop();
      if (done) return true;
    }
    return false;
  };

  choose([], 0);
  return best;
}

/** The most places filled with nothing missing, or null when none can be. */
function packMost(bar: BarRead, places: readonly Place[]): Packing | null {
  let most: Packing | null = null;
  for (let t = 1; t <= places.length; t++) {
    const p = pack(bar, places, t, true);
    if (p === null) break;
    most = p;
  }
  return most;
}

const less = (bar: BarRead, used: BarRead): Bar => {
  const out = emptyBar();
  for (const k of KINDS) out[k] = Math.max(0, bar[k] - used[k]);
  return out;
};

/** Every way to put `n` more symbols on a bar. */
function additions(n: number): Bar[] {
  const out: Bar[] = [];
  for (let s = 0; s <= n; s++) for (let g = 0; g <= n - s; g++) for (let h = 0; h <= n - s - g; h++) out.push({ spin: s, grind: g, hands: h, flip: n - s - g - h });
  return out;
}

/** Whether `n` of kind `k` is the only way `n` more symbols fill `t` of the places. */
function onlyKind(bar: BarRead, places: readonly Place[], t: number, n: number, k: Kind, first: number): boolean {
  const and = (add: Bar): BarRead => usesOf((j) => bar[j] + add[j] + (bar[j] === 0 && add[j] > 0 ? first : 0));
  return additions(n).every((add) => add[k] === n || pack(and(add), places, t, true) === null);
}

// ---- the one function ------------------------------------------------------------------------------------------------

/** The most feats looked for on one bar: more than any rule or page asks after, and a bar doubled over and over holds thousands. */
const MOST_FEATS = 16;

/** The feats of a rank a bar holds, disjoint, the most of them up to `MOST_FEATS` (each feat's symbols counted apart). */
export function featsOn(bar: BarRead, size: Size): readonly FeatFound[] {
  const forms = formsOf(size);
  const smallest = Math.min(...forms.map((f) => barSize(f.uses)));
  const any = placeOf(forms);
  return packMost(bar, Array.from({ length: Math.min(MOST_FEATS, Math.floor(barSize(bar) / smallest)) }, () => any))?.feats ?? [];
}

/** The one function (2.6): what a landing on `i.bar` sends home, and the shortage for one more. */
export function settle(i: SettleIn): Settlement {
  const asks = i.asks.filter((d) => d.later !== true), places = asks.map((d) => placeOf(formsOf(d.size).filter((f) => takes(f, d.god))));
  const paid = packMost(i.bar, places);
  const sends = (paid?.at ?? []).map((at, j) => ({ id: asks[at]!.id, feat: paid!.feats[j]! }));

  const first = i.first ?? 0;
  const next = sends.length < places.length ? pack(i.bar, places, sends.length + 1, false, first) : null;
  const missing = next === null ? emptyBar() : { ...usesOf((k) => yetOf(i.bar[k], next.need[k], first)) };
  const short = next === null ? 0 : next.short;
  const one = kindsOn(missing);
  const kind = short > 0 && short <= COUNTER_REACH && one.length === 1 && onlyKind(i.bar, places, sends.length + 1, short, one[0]!, first) ? one[0]! : null;
  return { sends, missing, short, kind };
}

// ---- how near she has come ---------------------------------------------------------------------------------------------

/** The lines the middle and the great ones ask for, by the name the run remembers the nearest landing to each under. */
const FAR: readonly (readonly [name: keyof Near, needs: BarRead])[] = [...FORMS.fourByFour.map((f) => [f.kind!, f.uses] as const), ["groove", FORMS.groove[0]!.uses]];

/** What the run remembers once a landing of `bar` is made: for each of those lines the bar with the fewest symbols missing, and the later of two. */
export const nearer = (was: Near | undefined, bar: BarRead): Near =>
  Object.fromEntries(FAR.map(([name, needs]) => {
    const had = was?.[name];
    return [name, had !== undefined && shortOf(had, needs, 0) < shortOf(bar, needs, 0) ? had : { ...bar }];
  }));

/** The landing that came nearest to what one of this god's asks, or null: before her first one, and of a small one, whose feats are a landing's own. */
export const nearestTo = (near: Near | undefined, god: Kind, size: Size): BarRead | null => (size === "small" ? null : near?.[size === "middle" ? god : "groove"] ?? null);

// ---- the counter's words -------------------------------------------------------------------------------------------

/** A trick of each kind, one and more, as a person says it. */
export const KIND_WORD: Readonly<Record<Kind, readonly [one: string, more: string]>> = { spin: ["spin", "spins"], grind: ["grind", "grinds"], hands: ["hand trick", "hand tricks"], flip: ["flip", "flips"] };
const NUMBER_WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
const numberWord = (n: number): string => NUMBER_WORD[n] ?? String(n);

/**
 * The counter's words under the bar (2.6, promise 22), from the same settlement: null while nobody asks for anything or the bar
 * already does for all it can. "Land 2 more grinds to send him home"; of several "to send one home", and "to send two home" with one
 * feat on the bar already. In the last fight it is the debts themselves: "Land 3 more to clear both debts". The rule itself is never printed. `asks` is how many the
 * settlement weighed. The kind is named only when no other kind would do (`Settlement.kind`):
 * where a grind or a flip does, naming the grind would tell her only a grind works (7.1, T4 r4 integrator).
 *
 * 2026-12-19, LN615: the owner's words, "Land X more to clear debt, to clear both debts", as synthesis 2.6 gives them.
 */
export function counterWords(s: Settlement, asks: number, debts: boolean): string | null {
  if (s.short <= 0) return null;
  const clears = s.sends.length + 1;
  if (clears > asks) return null;
  const symbols = s.kind !== null ? `${s.short} more ${KIND_WORD[s.kind][s.short === 1 ? 0 : 1]}` : `${s.short} more`;
  if (!debts) return `Land ${symbols} to send ${asks === 1 ? "him" : numberWord(clears)} home`;
  return `Land ${symbols} to clear ${clears === 1 ? (asks === 1 ? "the debt" : "a debt") : clears < asks ? `${numberWord(clears)} debts` : asks === 2 ? "both debts" : `all ${numberWord(asks)} debts`}`;
}

/** One way to send one of this god's home, as a person says it: "4 flips". */
export const wayWords = (w: Way, god: Kind): string => {
  const [one, more] = KIND_WORD[god];
  if (w.feat === "ultimate") return `${w.needs[god]} ${more}`;
  if (w.feat === "hatTrick") return `a ${one} and ${numberWord(w.others)} other kinds`;
  return w.feat === "fourByFour" ? `${w.needs[god]} ${more} and one of each other kind` : `${w.needs[god]} of every kind`;
};

/** What one of this god's asks for, as a person says it: "Land 4 flips in one line, or a flip and two other kinds." */
export function askWords(god: Kind, size: Size): string {
  const [first, ...rest] = waysHome(god, size).map((w) => wayWords(w, god));
  return `Land ${first!} in one line${rest.map((x) => `, or ${x}`).join("")}.`;
}

// ---- what each of them asks, as pictures ---------------------------------------------------------------------------------

/** One trick a feat asks for: its kind (null: any kind that is not in it yet), and whether the line has it. */
export type AskTrick = { readonly kind: Kind | null; readonly has: boolean };
/** A feat one of them asks for, trick by trick, his own kind first. `pays`: a landing now sends him home with it. */
export type AskWay = { readonly feat: Feat; readonly tricks: readonly AskTrick[]; readonly pays: boolean };
/** What one of them asks, over the line as it lies. */
export type Asked = { readonly id: number; readonly god: Kind; readonly ways: readonly AskWay[] };

/** The tricks a way asks for, his own kind first, each had while `bar` has one for it. */
function tricksOf(way: Way, god: Kind, bar: BarRead): readonly AskTrick[] {
  const named = [god, ...KINDS.filter((k) => k !== god)].flatMap((k) => Array.from({ length: way.needs[k] }, (_, i): AskTrick => ({ kind: k, has: i < bar[k] })));
  const other = KINDS.filter((k) => k !== god && way.needs[k] === 0 && bar[k] > 0);
  return [...named, ...Array.from({ length: way.others }, (_, i): AskTrick => ({ kind: other[i] ?? null, has: other[i] !== undefined }))];
}

/**
 * What each of them asks as he wears it, from the settlement a landing would make now: the one it sends home has all of a
 * feat, and each of the others what is left of the line for him alone. One who is several bodies is told once, by the first of them that goes.
 */
export function asked(i: SettleIn): readonly Asked[] {
  const now = settle(i), by = new Map([...now.sends].reverse().map((x) => [x.id, x.feat]));
  const left = now.sends.reduce<BarRead>((bar, f) => less(bar, f.feat.uses), i.bar);
  return i.asks.filter((a, k) => i.asks.findIndex((x) => x.id === a.id) === k).map(({ id, god, size }) => {
    const feat = by.get(id);
    return { id, god, ways: waysHome(god, size).map((w): AskWay => ({ feat: w.feat, tricks: tricksOf(w, god, feat?.feat === w.feat ? feat.uses : left), pays: feat?.feat === w.feat })) };
  });
}
