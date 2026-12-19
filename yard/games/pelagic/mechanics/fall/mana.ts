// Mana (T4 unit fall-play; the architect's headers, 2026-12-19; 3.1, 11, promises 1 and 2). Each unrested source gives
// one of its colour as the turn starts (a seam: one of either, spent as the cost needs); unspent mana is gone at the
// turn's end. A cost's pips are paid only by their colour, or by `any`; its generic part by whatever is left.
//
// A seam's mana is not in the pool: an unrested seam is mana of either of its colours until a cost spends it, and
// spending it rests the seam (as a land is tapped). So `pay` chooses each seam's colour for the whole cost at once and
// never spends a seam on a colour another pip of the same cost needed more. The turn's start unrests every source and
// fills the pool again (`refillMana`).

import type { Colour, FallCard, FallState, FallTuning, ManaCost, ManaPool, Source } from "../types.ts";
import { COLOURS, COLOUR_WORD } from "../types.ts";
import { faceOfTier } from "./data.ts";

const emptyPool = (): ManaPool => ({ glow: 0, drift: 0, heat: 0, any: 0 });

/** The pool the floor's sources give this turn. A seam's mana is counted where `pay` chooses it, so the pool keeps seams apart. */
export function manaFromSources(s: FallState): ManaPool {
  const pool = emptyPool();
  for (const src of s.sources) if (!src.rested && src.colours.length === 1) pool[src.colours[0]!] += 1;
  return pool;
}

/** The turn's start: every source stands ready again, and the pool is what they give (promise 1). */
export function refillMana(s: FallState): void {
  for (const src of s.sources) src.rested = false;
  s.mana = manaFromSources(s);
}

/** A card's cost at a tier under the tuning (F8's `scalerPips` sets a scaler's own pips). */
export function costOf(card: FallCard, tier: number, t: FallTuning): ManaCost {
  const cost = faceOfTier(card, tier, t).cost;
  if (t.scalerPips === 2) return cost;
  // F8's other arm: a scaler's two pips of its own colour are one, and the mana value stays (the generic part takes the other).
  let generic = cost.generic;
  const pips: Partial<Record<Colour, number>> = {};
  for (const c of COLOURS) {
    const n = cost.pips[c] ?? 0;
    if (n === 0) continue;
    pips[c] = n >= 2 ? 1 : n;
    generic += n >= 2 ? n - 1 : 0;
  }
  return { generic, pips };
}

/** How a cost is met: each seam's colour (null: spent on the generic part, or not spent), and what each colour is short. */
type Plan = { readonly seamColour: readonly (Colour | null)[]; readonly short: Readonly<Record<Colour, number>>; readonly genericShort: number; readonly anyOnPips: number; readonly seamsOnPips: number };

/** The unrested seams, in the order they were laid. */
const openSeams = (s: FallState): Source[] => s.sources.filter((x) => !x.rested && x.colours.length > 1);

/** Every way the seams may go, each read for what it leaves short; the one that pays, or leaves least short, with least `any` and fewest seams spent on pips. */
function planOf(s: FallState, cost: ManaCost): Plan {
  const seams = openSeams(s);
  let best: Plan | null = null;
  const score = (p: Plan): number[] => [COLOURS.reduce((n, c) => n + p.short[c], 0), p.genericShort, p.anyOnPips, p.seamsOnPips];
  const better = (a: Plan, b: Plan): boolean => {
    const x = score(a);
    const y = score(b);
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
    return false;
  };
  const picks: (Colour | null)[] = [];
  const walk = (i: number): void => {
    if (i === seams.length) {
      const p = read(s, cost, picks);
      if (best === null || better(p, best)) best = p;
      return;
    }
    for (const c of [...seams[i]!.colours, null]) {
      picks.push(c);
      walk(i + 1);
      picks.pop();
    }
  };
  walk(0);
  return best!;
}

/** What a choice of seam colours leaves short of the cost. */
function read(s: FallState, cost: ManaCost, seamColour: readonly (Colour | null)[]): Plan {
  let any = s.mana.any;
  let anyOnPips = 0;
  let seamsOnPips = 0;
  let spare = 0;
  const short = { glow: 0, drift: 0, heat: 0 };
  for (const c of COLOURS) {
    let need = cost.pips[c] ?? 0;
    const fromPool = Math.min(s.mana[c], need);
    need -= fromPool;
    spare += s.mana[c] - fromPool;
    const seamsOf = seamColour.filter((x) => x === c).length;
    const fromSeams = Math.min(seamsOf, need);
    need -= fromSeams;
    seamsOnPips += fromSeams;
    spare += seamsOf - fromSeams;
    const fromAny = Math.min(any, need);
    any -= fromAny;
    anyOnPips += fromAny;
    short[c] = need - fromAny;
  }
  spare += seamColour.filter((x) => x === null).length + any;
  return { seamColour: [...seamColour], short, genericShort: Math.max(0, cost.generic - spare), anyOnPips, seamsOnPips };
}

/** Why the mana now cannot pay the cost, naming the colour short ("1 Heat short"), or null. */
export function payProblem(s: FallState, cost: ManaCost): string | null {
  const p = planOf(s, cost);
  const colours = COLOURS.filter((c) => p.short[c] > 0).map((c) => `${p.short[c]} ${COLOUR_WORD[c]}`);
  if (colours.length > 0) return `${colours.join(" and ")} short`;
  if (p.genericShort > 0) return `${p.genericShort} mana short`;
  return null;
}

/** Pays the cost from the mana; the caller has asked `payProblem` first. */
export function pay(s: FallState, cost: ManaCost): void {
  const p = planOf(s, cost);
  if (COLOURS.some((c) => p.short[c] > 0) || p.genericShort > 0) throw new Error(`the fall cannot pay this cost: ${payProblem(s, cost)}`);
  const seams = openSeams(s);
  // Pips: the colour's own mana, then the seams chosen for it, then mana of any colour.
  const used = new Set<Source>();
  for (const c of COLOURS) {
    let need = cost.pips[c] ?? 0;
    const fromPool = Math.min(s.mana[c], need);
    s.mana[c] -= fromPool;
    need -= fromPool;
    seams.forEach((seam, i) => {
      if (need > 0 && p.seamColour[i] === c) {
        used.add(seam);
        need -= 1;
      }
    });
    const fromAny = Math.min(s.mana.any, need);
    s.mana.any -= fromAny;
  }
  // The generic part: the colour with most left first, then a seam, then mana of any colour, which stays for a pip longest.
  let generic = cost.generic;
  while (generic > 0) {
    const colour = [...COLOURS].sort((a, b) => s.mana[b] - s.mana[a])[0]!;
    if (s.mana[colour] > 0) s.mana[colour] -= 1;
    else {
      const seam = seams.find((x) => !used.has(x));
      if (seam !== undefined) used.add(seam);
      else s.mana.any -= 1;
    }
    generic -= 1;
  }
  for (const seam of used) seam.rested = true;
}
