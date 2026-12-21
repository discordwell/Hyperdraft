// The button (T4 unit fall-run; the architect's headers, 2026-12-19; 11.2, promise 20): the count and colours of basic
// sources the deck's spells call for, by the research's rule, and its answer in one line, naming a colour it leaves
// short. A change by hand stands; the line then reads what is held against the answer.
//
// The research's rule is docs/yard/pelagic/research/mana.md 7.1, as its tool `research/mana/table.py answer` computes
// it, ported here with exact whole-number sums (no rounding error can move a need across its aim):
// - the count S solves S = (n + S) x share - 0.28 d for the deck's n spells, share = (19.59 + 1.90 m) / 60 at their
//   mean mana value m, d the cheap draws and colour fixing among them (mana value 2 or less), rounded half up; never
//   fewer than four (11.2);
// - each colour's need is the least of the S sources that casts its hardest spell on curve in (89 + M)% of the games
//   that have M sources by turn M (Karsten's aim, mana.md 3.2), one more for a spell of two colours;
// - needs that fit in S are each met and the rest is split by pips, largest remainder first; needs that do not fit
//   split S in proportion to them, largest remainder first;
// - the curve is the spells' mean mana value to one decimal, rounded half up.
//
// The draws are Pelagic's own, where table.py's defaults are a Magic player's (a hand of seven and the London
// mulligan, which table.py refuses for any other hand; mana.md Q-mana-2): the opening is the fight's (`openingSize`),
// a card is drawn as the first turn starts unless F11's `noDraw` arm holds, and the free redeal of a six with no source
// or nothing but sources (promise 19) is the mulligan. The section 9 deck and the starter answer the same both ways
// (test/button.test.ts holds both lines).
//
// Where it stops (11.2): it never adds, removes or counts as basic a source beyond the basic ones, which count as
// sources of their colours; it changes no card that is not a basic source; it says nothing inside a fight.

import type { CardId, Game } from "../../../../packages/core/src/index.ts";
import type { Colour, FallCard, ManaCost } from "../types.ts";
import { COLOURS, COLOUR_WORD } from "../types.ts";
import { cardOf } from "./data.ts";
import { openingSize } from "./hand.ts";
import { costOf } from "./mana.ts";
import { fallTuning } from "./tuning.ts";

/** A deck as the button reads it: each card, at its tier where known (a practised face's cost is read at its tier). */
export type ButtonDeck = readonly { readonly card: CardId; readonly tier?: number }[];

/** What sets a colour's need: its hardest spell, by name, its mana value, and the sources it asks of the colour. */
export type ColourNeed = { readonly card: CardId; readonly name: string; readonly mv: number; readonly need: number };

/** The button's answer for a deck: basics of each colour, and the colour it leaves short, or null. */
export type ButtonAnswer = {
  readonly basics: Readonly<Record<Colour, number>>;
  readonly short: Colour | null;
  /** Sources of each colour the answer leaves the deck, basic or not. */
  readonly sources: Readonly<Record<Colour, number>>;
  /** The answer's sources in all: its basics and the deck's other sources. */
  readonly total: number;
  /** The spells' mean mana value in tenths, rounded half up (15 is "1.5"). */
  readonly curveTenths: number;
  /** Each colour's need, where a spell asks for it. */
  readonly needs: Readonly<Partial<Record<Colour, ColourNeed>>>;
};

// ---- exact sums --------------------------------------------------------------------------------------------------------

const binomials = new Map<string, bigint>();
/** C(n, k) as a whole number, 0 outside 0..n. */
function choose(n: number, k: number): bigint {
  if (k < 0 || k > n || n < 0) return 0n;
  const key = `${n},${k}`;
  const known = binomials.get(key);
  if (known !== undefined) return known;
  let r = 1n;
  const kk = Math.min(k, n - k);
  for (let i = 1; i <= kk; i++) r = (r * BigInt(n - kk + i)) / BigInt(i);
  binomials.set(key, r);
  return r;
}

/** How a fight's draws stand: the opening's size, cards drawn by turn M beside it, whether a bad opening is dealt again, and F15's `sure` by its turn one's sources. */
export type Draws = { readonly hand: number; readonly firstTurnDraw: boolean; readonly redeal: boolean; readonly perTurn?: number; readonly sure?: readonly [number, number] };

/** The fight's draws under the game's tuning (promise 19, F11; F15's `perTurn`, a pick read as one card). */
export function drawsOf(game: Game): Draws {
  const t = fallTuning(game);
  const own = { hand: openingSize(game), firstTurnDraw: t.opening !== "noDraw", perTurn: t.draw.form === "pick" ? 1 : t.draw.perTurn };
  return t.draw.form === "sure" ? { ...own, redeal: false, sure: t.draw.sources } : { ...own, redeal: true };
}

const factorial = (n: number): bigint => (n <= 1 ? 1n : BigInt(n) * factorial(n - 1));

/**
 * Under F15's `sure`, how many sources she has met by turn M, each count with its whole-number weight: turn one's hand
 * holds `sure[0]` to `sure[1]` of the deck's L where the deck allows it, and a later turn that would start with none in
 * hand (she lays one a turn) brings the next (hand.ts `sureDraw`).
 */
export function sureMet(N: number, L: number, M: number, d: Draws & { readonly sure: readonly [number, number] }): ReadonlyMap<number, bigint> {
  const per = d.perTurn ?? 1;
  const h = Math.min(d.hand + (d.firstTurnDraw ? per : 0), N);
  let met = new Map<number, bigint>();
  const add = (to: Map<number, bigint>, j: number, w: bigint): void => {
    if (w > 0n) to.set(j, (to.get(j) ?? 0n) + w);
  };
  for (let c = Math.max(0, h - (N - L)); c <= Math.min(L, h); c++) {
    // The most the deck can make it is all its sources or the whole hand; the fewest, what is left once its spells are in.
    const j = Math.max(Math.min(c, Math.max(d.sure[1], h - (N - L))), Math.min(d.sure[0], L, h));
    add(met, j, choose(L, c) * choose(N - L, h - c));
  }
  for (let turn = 2; turn <= M; turn++) {
    const left = Math.max(0, N - h - per * (turn - 2));
    const k = Math.min(per, left);
    const next = new Map<number, bigint>();
    for (const [j, w] of met)
      for (let a = 0; a <= k; a++) {
        const brought = a === 0 && k > 0 && j <= turn - 1 && j < L ? 1 : a;
        add(next, j + brought, w * choose(L - j, a) * choose(left - (L - j), k - a));
      }
    met = next;
  }
  return met;
}

/**
 * The chance, as a whole-number ratio, that a spell of mana value M with P pips of a colour is cast on curve: among the
 * games with M sources seen by turn M, those with P of the colour. The deck holds N cards, L sources, K of the colour.
 * Null when M sources cannot be seen by turn M.
 */
export function consistency(N: number, L: number, K: number, M: number, P: number, d: Draws): { readonly num: bigint; readonly den: bigint } | null {
  const O = L - K;
  if (d.sure !== undefined) {
    // Which sources she has met is chance alone, so a count j of them holds the colour as any j of the L do.
    let num = 0n;
    let den = 0n;
    for (const [j, w] of sureMet(N, L, M, { ...d, sure: d.sure })) {
      if (j < M) continue;
      const each = w * factorial(j) * factorial(L - j);
      den += each * choose(L, j);
      for (let x = P; x <= Math.min(K, j); x++) num += each * choose(K, x) * choose(O, j - x);
    }
    return den === 0n ? null : { num, den };
  }
  const S = N - L;
  const h = Math.min(d.hand, N);
  const draws = Math.min((M - 1 + (d.firstTurnDraw ? 1 : 0)) * (d.perTurn ?? 1), N - h);
  const H = choose(N, h);
  // The opening's hands, by sources of the colour, other sources and spells, each with its count of ways.
  const hands: { c: number; o: number; s: number; w: bigint }[] = [];
  for (let c = 0; c <= Math.min(K, h); c++)
    for (let o = 0; o <= Math.min(O, h - c); o++) {
      const s = h - c - o;
      if (s > S) continue;
      hands.push({ c, o, s, w: choose(K, c) * choose(O, o) * choose(S, s) });
    }
  const bad = (x: { c: number; o: number }): boolean => d.redeal && h > 0 && (x.c + x.o === 0 || x.c + x.o === h);
  const dealtAgain = hands.filter(bad).reduce((t, x) => t + x.w, 0n);
  let num = 0n;
  let den = 0n;
  for (const x of hands) {
    // A good opening is kept; a bad one is dealt again once from the whole deck and kept, whatever it holds.
    const kept = (bad(x) ? 0n : x.w * H) + dealtAgain * x.w;
    if (kept === 0n) continue;
    const lc = K - x.c;
    const lo = O - x.o;
    const ls = S - x.s;
    for (let a = 0; a <= Math.min(lc, draws); a++)
      for (let b = 0; b <= Math.min(lo, draws - a); b++) {
        const z = draws - a - b;
        if (z > ls) continue;
        const w = kept * choose(lc, a) * choose(lo, b) * choose(ls, z);
        if (x.c + a + x.o + b < M) continue;
        den += w;
        if (x.c + a >= P) num += w;
      }
  }
  return den === 0n ? null : { num, den };
}

/** The least K of L sources whose consistency reaches (89 + M)% (mana.md 3.2), or null when none can. */
export function needed(N: number, L: number, M: number, P: number, d: Draws): number | null {
  for (let K = P; K <= L; K++) {
    const q = consistency(N, L, K, M, P, d);
    if (q === null) return null;
    if (100n * q.num >= BigInt(89 + M) * q.den) return K;
  }
  return null;
}

/** Floor of a / b for whole numbers, b > 0 (exact: b is small, so a / b is never within rounding of a whole number it is not). */
const floorDiv = (a: number, b: number): number => Math.floor(a / b);

/** Whole numbers in proportion to the weights, summing to `total`, largest remainder first; a tie goes to the earlier colour. */
export function splitBy(total: number, weights: Readonly<Record<Colour, number>>): Record<Colour, number> {
  const W = COLOURS.reduce((t, c) => t + weights[c], 0);
  const out: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  if (W <= 0 || total <= 0) return out;
  for (const c of COLOURS) out[c] = floorDiv(total * weights[c], W);
  let left = total - COLOURS.reduce((t, c) => t + out[c], 0);
  const byRemainder = [...COLOURS].sort((a, b) => ((total * weights[b]) % W) - ((total * weights[a]) % W) || COLOURS.indexOf(a) - COLOURS.indexOf(b));
  for (const c of byRemainder) {
    if (left <= 0) break;
    out[c] += 1;
    left -= 1;
  }
  return out;
}

// ---- the answer ------------------------------------------------------------------------------------------------------------

const ZERO: Readonly<Record<Colour, number>> = { glow: 0, drift: 0, heat: 0 };
const mvOf = (cost: ManaCost): number => cost.generic + COLOURS.reduce((t, c) => t + (cost.pips[c] ?? 0), 0);

/** Whether a spell is a cheap draw or colour fixing (mana.md 5.2, R3's d): mana value 2 or less, and it draws or makes mana of any colour. */
function isCheapDraw(card: FallCard, cost: ManaCost): boolean {
  if (mvOf(cost) > 2) return false;
  const face = card.faces[0];
  const clauses = [...(face.does ?? []), ...(face.triggers ?? []).filter((t) => t.when === "joins").flatMap((t) => t.does)];
  return clauses.some((c) => c.do === "draw" || c.do === "mana");
}

/** S, the research's count of sources for n spells of total mana value T with d cheap draws: rounded half up, never fewer than four. */
export function sourceCount(n: number, T: number, d: number): number {
  if (n === 0) return 4;
  // S = (n share - 0.28 d) / (1 - share), share = (1959 n + 190 T) / (6000 n): in hundredths, so every term is whole.
  const a = (1959 * n + 190 * T - 1680 * d) * n;
  const b = 4041 * n - 190 * T;
  return Math.max(4, floorDiv(2 * a + b, 2 * b));
}

export function buttonAnswer(game: Game, deck: ButtonDeck): ButtonAnswer {
  const t = fallTuning(game);
  const draws = drawsOf(game);
  const spells: { card: CardId; data: FallCard; cost: ManaCost }[] = [];
  const have: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  const basicsHeld: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  let others = 0;
  for (const inst of deck) {
    const data = cardOf(game, inst.card);
    if (data === null) continue;
    if (data.kind === "source") {
      const cols = data.source?.colours ?? [];
      if (data.source?.basic === true) for (const c of cols) basicsHeld[c] += 1;
      else {
        others += 1;
        for (const c of cols) have[c] += 1;
      }
      continue;
    }
    spells.push({ card: inst.card, data, cost: costOf(data, inst.tier ?? 0, t) });
  }
  const n = spells.length;
  const T = spells.reduce((sum, x) => sum + mvOf(x.cost), 0);
  const cheap = spells.filter((x) => isCheapDraw(x.data, x.cost)).length;
  const S = Math.min(sourceCount(n, T, cheap), t.draw.most);
  const N = n + S;
  const needs: Partial<Record<Colour, ColourNeed>> = {};
  const pips: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  for (const x of spells) {
    const M = mvOf(x.cost);
    const cols = COLOURS.filter((c) => (x.cost.pips[c] ?? 0) > 0);
    const gold = cols.length > 1 ? 1 : 0;
    for (const c of cols) {
      const P = x.cost.pips[c] ?? 0;
      pips[c] += P;
      const k = Math.min((needed(N, S, M, P, draws) ?? S) + gold, S);
      const was = needs[c];
      if (was === undefined || k > was.need) needs[c] = { card: x.card, name: game.content.cards[x.card]?.name ?? x.card, mv: M, need: k };
    }
  }
  // The basics to place: the count less the deck's other sources, which already count for their colours.
  const B = Math.max(0, S - others);
  const want: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  for (const c of COLOURS) want[c] = Math.max(0, (needs[c]?.need ?? 0) - have[c]);
  const wanted = COLOURS.reduce((sum, c) => sum + want[c], 0);
  let basics: Record<Colour, number>;
  if (wanted <= B) {
    const rest = splitBy(B - wanted, COLOURS.some((c) => pips[c] > 0) ? pips : COLOURS.some((c) => basicsHeld[c] > 0) ? basicsHeld : { ...ZERO, glow: 1 });
    basics = { glow: want.glow + rest.glow, drift: want.drift + rest.drift, heat: want.heat + rest.heat };
  } else basics = splitBy(B, want);
  const sources: Record<Colour, number> = { glow: basics.glow + have.glow, drift: basics.drift + have.drift, heat: basics.heat + have.heat };
  let short: Colour | null = null;
  for (const c of COLOURS) {
    const gap = (needs[c]?.need ?? 0) - sources[c];
    if (gap > 0 && (short === null || gap > (needs[short]?.need ?? 0) - sources[short])) short = c;
  }
  const curveTenths = n === 0 ? 0 : floorDiv(20 * T + n, 2 * n);
  return { basics, short, sources, total: B + others, curveTenths, needs };
}

// ---- the line ------------------------------------------------------------------------------------------------------------------

const tenths = (x: number): string => `${floorDiv(x, 10)}.${x % 10}`;

/** The answer as the research words it, with Pelagic's colours: "7 sources: 4 Glow, 3 Drift, for a curve of 1.5". */
export function answerSentence(a: ButtonAnswer): string {
  const order = [...COLOURS].filter((c) => a.sources[c] > 0).sort((x, y) => a.sources[y] - a.sources[x] || COLOURS.indexOf(x) - COLOURS.indexOf(y));
  const parts = order.map((c) => `${a.sources[c]} ${COLOUR_WORD[c]}`).join(", ");
  return `${a.total} sources${parts === "" ? "" : `: ${parts}`}, for a curve of ${tenths(a.curveTenths)}`;
}

/** The fact a short colour adds: "Drift is 1 short of casting Bosun on turn 2 nine times in ten.", or null. */
export function shortSentence(a: ButtonAnswer): string | null {
  if (a.short === null) return null;
  const need = a.needs[a.short];
  if (need === undefined) return null;
  return `${COLOUR_WORD[a.short]} is ${need.need - a.sources[a.short]} short of casting ${need.name} on turn ${need.mv} nine times in ten.`;
}

/** The deck's basics of each colour now. */
export function basicsIn(game: Game, deck: ButtonDeck): Record<Colour, number> {
  const out: Record<Colour, number> = { glow: 0, drift: 0, heat: 0 };
  for (const inst of deck) {
    const src = cardOf(game, inst.card)?.source;
    if (src?.basic === true) for (const c of src.colours) out[c] += 1;
  }
  return out;
}

/** Whether the deck's basics are the button's answer. */
export function heldAsAnswered(game: Game, deck: ButtonDeck, a: ButtonAnswer = buttonAnswer(game, deck)): boolean {
  const held = basicsIn(game, deck);
  return COLOURS.every((c) => held[c] === a.basics[c]);
}

/** The deck's sources in all, basic or not. */
function sourcesIn(game: Game, deck: ButtonDeck): number {
  return deck.filter((inst) => cardOf(game, inst.card)?.kind === "source").length;
}

/**
 * The answer's one line, or what the deck holds against it once changed by hand: the answer and its short fact while
 * the deck's basics are the answer's; else "You hold 6 sources; the button says 5.", or, at the same count, the colours
 * held against the answer's.
 */
export function buttonLine(game: Game, deck: ButtonDeck): string {
  const a = buttonAnswer(game, deck);
  if (heldAsAnswered(game, deck, a)) {
    const fact = shortSentence(a);
    return fact === null ? `${answerSentence(a)}.` : `${answerSentence(a)}. ${fact}`;
  }
  const held = sourcesIn(game, deck);
  if (held !== a.total) return `You hold ${held} sources; the button says ${a.total}.`;
  const basics = basicsIn(game, deck);
  const say = (r: Readonly<Record<Colour, number>>): string =>
    COLOURS.filter((c) => r[c] > 0)
      .map((c) => `${r[c]} ${COLOUR_WORD[c]}`)
      .join(", ");
  return `You hold ${say(basics)}; the button says ${say(a.basics)}.`;
}
