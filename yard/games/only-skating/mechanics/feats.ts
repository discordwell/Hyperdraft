// The feats, the counter and the seen rule (synthesis 2.6; promises 19 to 22): one function makes both the counter's
// words under the bar and the settlement at the landing (draft-codex), so what the screen says is what the landing lets
// go. Pure: it reads a bar and a list and writes nothing. The line calls it to word the counter (`line/observe.ts`); the
// debt calls it in its `turnEnd` on the bar `landed` carries (`debt/fight.ts`). The T4 architect wrote the shape; unit
// `feats` built the bodies (T4 round 4, 2026-12-20).
//
// The feats by act, built first as the owner gave them (LN611, LN615, 2026-12-19):
//   Act 1: an Ultimate (four of one kind; spin's is the 720), or a Hat Trick (one each of three kinds);
//   Act 2: the 4x4, four of one kind and one each of the other three;
//   Acts 3 and 4: the Emperor's Own Groove, four of each; two in one line at the Last Park is the 8x4.
// One feat lets one debt go, a double two, a triple three; each feat's symbols are counted apart. A debt asks the feat
// of the act she is in when she pays (promise 20). In Act 1 a feat that has let a debt go lets no other go this run, and
// the feats of one landing are judged together (LN569, promise 21). A god takes a feat his own kind leads: an Ultimate of
// it, a Hat Trick with it, a 4x4 led by it; the Groove is every god's.
//
// How it packs (draft-codex 8, "Feat packing"). A debt is one place to fill with one feat it accepts. For n debts the
// packer looks at the debts in the order given (oldest first: `state.ts` `featsInput`) and at each act's feats in one fixed
// order (Ultimates and 4x4s by `KINDS`, then Hat Tricks by their kinds in `KINDS` order). Of every way to fill n places
// with disjoint feats it keeps the one with the fewest symbols missing; a tie goes to the earlier debts, then to the
// earlier feats. The settlement is the most places it fills with nothing missing; the counter's shortage is the fewest
// missing for one place more. No count is kept: the shortage is worked out from the bar each time.

import type { Bar, BarRead, Kind, Near, Seen } from "./types.ts";
import { KINDS, barSize, emptyBar, kindsOn } from "./types.ts";

export type Feat = "ultimate" | "hatTrick" | "fourByFour" | "groove";

/** A feat found on a bar: what it is, the kind that leads it (an Ultimate's or a 4x4's; null for a Hat Trick or a Groove), the kinds its symbols are of, and the symbols it uses. */
export type FeatFound = { readonly feat: Feat; readonly kind: Kind | null; readonly kinds: readonly Kind[]; readonly uses: BarRead };

/** A debt a feat may let go now: its id and its god. */
export type DebtAsk = { readonly id: number; readonly god: Kind };

/**
 * What `settle` reads: the bar as she lands (or as it stands, for the counter), the act, the debts it may let go, the feats
 * seen, and whether the seen rule holds. `first`: what a kind's first trick on the bar brings beside itself (Grip Tape
 * Halo's one), so that what is missing is counted in tricks she has to play.
 */
export type SettleIn = { readonly bar: BarRead; readonly act: number; readonly debts: readonly DebtAsk[]; readonly seen: readonly Seen[]; readonly seenRule: boolean; readonly first?: number };

/**
 * What a landing on that bar lets go, and what one more would take. `letGo`: each debt let go with the feat that let it
 * go, the most disjoint feats allow, in the order of `SettleIn.debts`. `seen`: the feats this landing adds to those seen
 * (Act 1). `missing`: the fewest symbols, by kind, that would let
 * one more debt go (all zero when none is owed or none can); `short` their sum. `kind`: the one kind every way of
 * `short` more symbols that lets one more debt go is made of, while `short` is within the counter's reach; null when
 * two ways differ (a grind or a flip would do) or a way mixes kinds, so the counter names a kind only when no other
 * would do.
 */
export type Settlement = {
  readonly letGo: readonly { readonly debt: number; readonly feat: FeatFound }[];
  readonly seen: readonly Seen[];
  readonly missing: Bar;
  readonly short: number;
  readonly kind: Kind | null;
};

/**
 * The counter names a kind only once the bar is within this many symbols of letting the next debt go (2.6). It shows its
 * number at any distance while a debt is owed: T5 r7 finding 6, where four seats never saw Act 2's or Act 3's counter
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

/** The feat each act asks (LN611): the Groove from Act 3 on. */
export function featsOf(act: number): readonly Feat[] {
  if (act >= 3) return ["groove"];
  return act === 2 ? ["fourByFour"] : ["ultimate", "hatTrick"];
}

/** Every form of the act's feats, in tie order. */
const formsOf = (act: number): readonly FeatFound[] => featsOf(act).flatMap((f) => FORMS[f]);

/** Whether a feat lets a debt of this god go: his own kind leads it, or it is the Groove. */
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

/** The seen entry a feat makes (Act 1): an Ultimate by its kind, or the Hat Trick; null for a feat the rule does not see. */
export function seenOf(f: FeatFound): Seen | null {
  if (f.feat === "ultimate" && f.kind !== null) return `ultimate-${f.kind}`;
  return f.feat === "hatTrick" ? "hatTrick" : null;
}

/**
 * One way to pay a debt to a god in an act, as the offer and the debt's own words say it: the feat, the symbols it names
 * by kind, and how many more it takes from other kinds, one each (a Hat Trick's two).
 */
export type Way = { readonly feat: Feat; readonly needs: BarRead; readonly others: number };

/** The ways a debt to this god is still paid in an act, led by his own kind, from the same forms `settle` packs: one the gods have `seen` pay is not among them. */
export function waysToPay(god: Kind, act: number, seen: readonly Seen[] = []): readonly Way[] {
  return featsOf(act).flatMap((feat) => {
    const his = FORMS[feat].filter((f) => takes(f, god));
    if (his.every((f) => seen.includes(seenOf(f)!))) return [];
    const needs = usesOf((k) => Math.min(...his.map((f) => f.uses[k])));
    return [{ feat, needs, others: barSize(his[0]!.uses) - barSize(needs) }];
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

/** The feats a bar holds for an act, disjoint, the most of them up to `MOST_FEATS` (each feat's symbols counted apart). */
export function featsOn(bar: BarRead, act: number): readonly FeatFound[] {
  const forms = formsOf(act);
  const smallest = Math.min(...forms.map((f) => barSize(f.uses)));
  const any = placeOf(forms);
  return packMost(bar, Array.from({ length: Math.min(MOST_FEATS, Math.floor(barSize(bar) / smallest)) }, () => any))?.feats ?? [];
}

/** The one function (2.6): what a landing on `i.bar` lets go, and the shortage for one more. */
export function settle(i: SettleIn): Settlement {
  const forms = formsOf(i.act);
  const sees = (f: FeatFound): boolean => {
    const s = seenOf(f);
    return i.seenRule && s !== null && i.seen.includes(s);
  };
  const places = i.debts.map((d) => placeOf(forms.filter((f) => takes(f, d.god) && !sees(f))));

  const paid = packMost(i.bar, places);
  const letGo = (paid?.at ?? []).map((at, j) => ({ debt: i.debts[at]!.id, feat: paid!.feats[j]! }));

  const seen: Seen[] = [];
  if (i.seenRule)
    for (const { feat } of letGo) {
      const s = seenOf(feat);
      if (s !== null && !i.seen.includes(s) && !seen.includes(s)) seen.push(s);
    }

  const first = i.first ?? 0;
  const next = letGo.length < places.length ? pack(i.bar, places, letGo.length + 1, false, first) : null;
  const missing = next === null ? emptyBar() : { ...usesOf((k) => yetOf(i.bar[k], next.need[k], first)) };
  const short = next === null ? 0 : next.short;
  const one = kindsOn(missing);
  const kind = short > 0 && short <= COUNTER_REACH && one.length === 1 && onlyKind(i.bar, places, letGo.length + 1, short, one[0]!, first) ? one[0]! : null;
  return { letGo, seen, missing, short, kind };
}

// ---- how near she has come ---------------------------------------------------------------------------------------------

/** The lines the gods ask for from Act 2 on, by the name the run remembers the nearest landing to each under. */
const FAR: readonly (readonly [name: keyof Near, needs: BarRead])[] = [...FORMS.fourByFour.map((f) => [f.kind!, f.uses] as const), ["groove", FORMS.groove[0]!.uses]];

/** What the run remembers once a landing of `bar` is made: for each of those lines the bar with the fewest symbols missing, and the later of two. */
export const nearer = (was: Near | undefined, bar: BarRead): Near =>
  Object.fromEntries(FAR.map(([name, needs]) => {
    const had = was?.[name];
    return [name, had !== undefined && shortOf(had, needs, 0) < shortOf(bar, needs, 0) ? had : { ...bar }];
  }));

/** The landing that came nearest to what a debt to this god asks in an act, or null: before her first one, and in Act 1, whose feats are a landing's own. */
export const nearestTo = (near: Near | undefined, god: Kind, act: number): BarRead | null => (act < 2 ? null : near?.[act === 2 ? god : "groove"] ?? null);

// ---- the counter's words -------------------------------------------------------------------------------------------

/** A trick of each kind, one and more, as a person says it. */
export const KIND_WORD: Readonly<Record<Kind, readonly [one: string, more: string]>> = { spin: ["spin", "spins"], grind: ["grind", "grinds"], hands: ["hand trick", "hand tricks"], flip: ["flip", "flips"] };
const NUMBER_WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] as const;
const numberWord = (n: number): string => NUMBER_WORD[n] ?? String(n);

/**
 * The counter's words under the bar (2.6, promise 22), from the same settlement: null while nothing is owed or the bar
 * already clears every debt it can. "Land 2 more grinds to clear the debt"; with one feat on the bar and a
 * second debt owed, "Land 3 more to clear both debts". The rule itself is never printed. `owed` is how many debts the
 * settlement weighed (`SettleIn.debts.length`). The kind is named only when no other kind would do (`Settlement.kind`):
 * where a grind or a flip clears both, naming the grind would tell her only a grind works (7.1, T4 r4 integrator).
 *
 * 2026-12-19, LN615: the owner's words, "Land X more to clear debt, to clear both debts", as synthesis 2.6 gives them.
 */
export function counterWords(s: Settlement, owed: number): string | null {
  if (s.short <= 0) return null;
  const clears = s.letGo.length + 1;
  if (clears > owed) return null;
  const symbols = s.kind !== null ? `${s.short} more ${KIND_WORD[s.kind][s.short === 1 ? 0 : 1]}` : `${s.short} more`;
  const debts = clears === 1 ? (owed === 1 ? "the debt" : "a debt") : clears < owed ? `${numberWord(clears)} debts` : owed === 2 ? "both debts" : `all ${numberWord(owed)} debts`;
  return `Land ${symbols} to clear ${debts}`;
}

/** One way to pay a debt to this god, as a person says it: "4 flips". */
export const wayWords = (w: Way, god: Kind): string => {
  const [one, more] = KIND_WORD[god];
  if (w.feat === "ultimate") return `${w.needs[god]} ${more}`;
  if (w.feat === "hatTrick") return `a ${one} and ${numberWord(w.others)} other kinds`;
  return w.feat === "fourByFour" ? `${w.needs[god]} ${more} and one of each other kind` : `${w.needs[god]} of every kind`;
};

/** Whether a feat that has paid one debt in this act pays no other: Act 1's (2.6). */
export const paysOnce = (god: Kind, act: number): boolean => featsOf(act).some((feat) => FORMS[feat].some((f) => takes(f, god) && seenOf(f) !== null));

/**
 * What a debt to this god asks in an act, as a person says it: "Land 4 flips in one line, or a flip and two other kinds. Each way pays only one debt in this
 * act." The ways that still pay, and no word of one that has paid. Regression (somebody new, 2026-12-25): that each pays once was said only of one that had.
 */
export function askWords(god: Kind, act: number, seen: readonly Seen[] = []): string {
  const [first, ...rest] = waysToPay(god, act, seen).map((w) => wayWords(w, god));
  // No run comes to it: an act's two debts have two ways each, and share one.
  if (first === undefined) return `Nothing you land in Act ${act} pays it.`;
  return `Land ${first} in one line${rest.map((x) => `, or ${x}`).join("")}.${paysOnce(god, act) ? " Each way pays only one debt in this act." : ""}`;
}

// ---- what each debt asks, as pictures ---------------------------------------------------------------------------------

/** One trick a feat asks for: its kind (null: any kind that is not in it yet), and whether the line has it. */
export type AskTrick = { readonly kind: Kind | null; readonly has: boolean };
/** A feat a debt asks for, trick by trick, his own kind first. `pays`: a landing now pays him with it. `spent`: it has paid another, so it pays him nothing and has none of its tricks. `shuts`: a landing now pays another with it, and him no more after. */
export type AskWay = { readonly feat: Feat; readonly tricks: readonly AskTrick[]; readonly pays: boolean; readonly spent: boolean; readonly shuts: boolean };
/** What one debt asks, over the line as it lies. `shut`: why a way of his own pays him nothing (`shutWords`); null while each may. */
export type Asked = { readonly debt: number; readonly god: Kind; readonly ways: readonly AskWay[]; readonly shut: string | null };

/** The tricks a way asks for, his own kind first, each had while `bar` has one for it. */
function tricksOf(way: Way, god: Kind, bar: BarRead): readonly AskTrick[] {
  const named = [god, ...KINDS.filter((k) => k !== god)].flatMap((k) => Array.from({ length: way.needs[k] }, (_, i): AskTrick => ({ kind: k, has: i < bar[k] })));
  const other = KINDS.filter((k) => k !== god && way.needs[k] === 0 && bar[k] > 0);
  return [...named, ...Array.from({ length: way.others }, (_, i): AskTrick => ({ kind: other[i] ?? null, has: other[i] !== undefined }))];
}

/** Why a way is shut, in one sentence: it has paid a debt. That it pays no other is said with what he asks (`askWords`). */
function shutWords(w: Way, god: Kind): string {
  const it = w.feat === "hatTrick" ? "three kinds" : wayWords(w, god);
  return `${it.charAt(0).toUpperCase()}${it.slice(1)} in one line already paid a debt.`;
}

/**
 * What each debt asks as its Bailiff wears it, from the settlement a landing would make now: the one it pays has all of a
 * feat, and each of the others what is left of the line for him alone, the same way as the first one's among it: one landing
 * pays two debts with three kinds each. A feat an earlier landing spent has none of its tricks lit,
 * whatever lies there, since none of them counts for it; it stays there struck, and `shut` says why.
 * Regression (2026-12-24, somebody's whole evening): it was gone from the next fight on, so a debt taken for "4 grinds, or a
 * grind and two other kinds" asked for 4 grinds alone, and that looked broken.
 * Regression (played by thumb, 2026-12-28): two debts shared a way, the landing that paid one struck it on the other, and
 * nothing had said so before it was made. */
export function asked(i: SettleIn): readonly Asked[] {
  const now = settle(i), paid = new Map(now.letGo.map((x) => [x.debt, x.feat]));
  const left = [...paid.values()].reduce<BarRead>((bar, f) => less(bar, f.uses), i.bar);
  return i.debts.map(({ id, god }) => {
    const by = paid.get(id);
    const openWith = (seen: readonly Seen[]) => waysToPay(god, i.act, i.seenRule ? seen : []).map((w) => w.feat);
    const open = openWith(i.seen), after = openWith([...i.seen, ...now.seen]), gone = (w: Way): boolean => !open.includes(w.feat);
    const shut = by === undefined ? waysToPay(god, i.act).find(gone) : undefined;
    return {
      debt: id,
      god,
      ways: waysToPay(god, i.act).map((w): AskWay => {
        const pays = by?.feat === w.feat, isSpent = !pays && gone(w);
        return { feat: w.feat, tricks: tricksOf(w, god, pays ? by.uses : isSpent ? emptyBar() : left), pays, spent: isSpent, shuts: by === undefined && !isSpent && !after.includes(w.feat) };
      }),
      shut: shut === undefined ? null : shutWords(shut, god),
    };
  });
}
