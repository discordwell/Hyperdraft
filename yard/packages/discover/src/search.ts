// Build search (audit-players method G): the strongest builds a run could reach, by an evolutionary search in the lab.
// A candidate is the start deck changed within bounds read from whole runs (how many cards a run adds, removes and
// upgrades, how many relics it holds), so the search returns no deck a run could not draft. There are several sets of
// bounds, one for each way of spending a run that was played (the reference's own, and each kind of action between
// fights forced on or off): a build is reachable when it fits inside any one of them.

import type { Lab } from "./arms.ts";
import { buildKey, copies, upgrades } from "./arms.ts";
import { estimate, rng } from "./stats.ts";
import type { Est } from "./stats.ts";
import type { Build, Gauntlet, Slot } from "./types.ts";

export type Bounds = {
  /** Cards added to the start deck. */
  readonly adds: number;
  /** Start cards removed. */
  readonly removals: number;
  readonly upgrades: number;
  readonly relics: number;
  /** Copies of one added card. */
  readonly copies: number;
};

export type SearchConfig = {
  readonly start: Build;
  readonly bounds: readonly Bounds[];
  /** Cards and relics the search may add, each with a prior value (its measured value alone; higher is tried more). */
  readonly cards: Readonly<Record<string, number>>;
  readonly relics: Readonly<Record<string, number>>;
  /** Builds to start from, besides the start deck. */
  readonly seeds: readonly Build[];
  readonly population: number;
  readonly generations: number;
  readonly children: number;
  readonly seed: number;
  /** Fights of the first look at a child, and of a full look (the first shuffles of the gauntlet). */
  readonly quick: Gauntlet;
  readonly full: Gauntlet;
  readonly log?: (line: string) => void;
};

export type Scored = { readonly build: Build; readonly est: Est; readonly values: readonly number[] };

function startCounts(start: Build): Map<string, number> {
  const m = new Map<string, number>();
  for (const [c] of start.deck) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
}

/** How far `b` is from `start`: cards added and start cards removed. */
export function distance(start: Build, b: Build): { adds: number; removals: number } {
  const base = startCounts(start);
  const now = startCounts(b);
  let adds = 0;
  let removals = 0;
  for (const c of new Set([...base.keys(), ...now.keys()])) {
    const d = (now.get(c) ?? 0) - (base.get(c) ?? 0);
    if (d > 0) adds += d;
    else removals -= d;
  }
  return { adds, removals };
}

/** The most each count reaches in any of the bounds: no build is outside it, and not every build inside it is reachable. */
export function envelope(all: readonly Bounds[]): Bounds {
  const most = (f: (b: Bounds) => number): number => Math.max(0, ...all.map(f));
  return { adds: most((b) => b.adds), removals: most((b) => b.removals), upgrades: most((b) => b.upgrades), relics: most((b) => b.relics), copies: most((b) => b.copies) };
}

/** Whether a run could reach `b`: it fits inside one of the bounds. */
export function within(start: Build, b: Build, bounds: Bounds | readonly Bounds[]): boolean {
  if (Array.isArray(bounds)) return (bounds as readonly Bounds[]).some((x) => within(start, b, x));
  return withinOne(start, b, bounds as Bounds);
}

function withinOne(start: Build, b: Build, bounds: Bounds): boolean {
  const d = distance(start, b);
  if (d.adds > bounds.adds || d.removals > bounds.removals) return false;
  if (upgrades(b) > bounds.upgrades || b.relics.length > bounds.relics) return false;
  const base = startCounts(start);
  for (const c of new Set(b.deck.map(([x]) => x))) if (!base.has(c) && copies(b, c) > bounds.copies) return false;
  return true;
}

/** A pick with odds that rise with value: softmax over the values' ranks, so a noisy prior cannot shut a card out. */
function pickByValue(table: Readonly<Record<string, number>>, r: () => number): string | null {
  const items = Object.entries(table).sort((a, b) => b[1] - a[1]);
  if (items.length === 0) return null;
  const weights = items.map((_, i) => Math.exp((-3 * i) / items.length));
  let x = r() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) if ((x -= weights[i]!) < 0) return items[i]![0];
  return items[0]![0];
}

function mutate(cfg: SearchConfig, b: Build, r: () => number): Build {
  const base = startCounts(cfg.start);
  const most = envelope(cfg.bounds);
  for (let tries = 0; tries < 20; tries++) {
    const roll = r();
    const deck: Slot[] = [...b.deck];
    let relics = [...b.relics];
    const added = deck.map((s, i) => ({ s, i })).filter(({ s }) => !base.has(s[0]) || copies(b, s[0]) > (base.get(s[0]) ?? 0));
    if (roll < 0.3) {
      const c = pickByValue(cfg.cards, r);
      if (c !== null) deck.push([c, false]);
    } else if (roll < 0.45 && added.length > 0) {
      deck.splice(added[Math.floor(r() * added.length)]!.i, 1);
    } else if (roll < 0.65 && added.length > 0) {
      const c = pickByValue(cfg.cards, r);
      if (c !== null) deck[added[Math.floor(r() * added.length)]!.i] = [c, false];
    } else if (roll < 0.8) {
      const i = Math.floor(r() * deck.length);
      const ups = deck.filter(([, u]) => u).length;
      const s = deck[i]!;
      if (s[1]) deck[i] = [s[0], false];
      else if (ups < most.upgrades) deck[i] = [s[0], true];
      else {
        const k = deck.findIndex(([, u]) => u);
        if (k >= 0) deck[k] = [deck[k]![0], false];
        deck[i] = [s[0], true];
      }
    } else if (roll < 0.9) {
      const starts = deck.map((s, i) => ({ s, i })).filter(({ s }) => base.has(s[0]));
      if (starts.length > 0) deck.splice(starts[Math.floor(r() * starts.length)]!.i, 1);
    } else {
      const c = pickByValue(cfg.relics, r);
      if (c !== null && !relics.includes(c)) {
        if (relics.length >= most.relics && relics.length > 0) relics.splice(Math.floor(r() * relics.length), 1);
        relics.push(c);
      } else if (relics.length > 0) relics = relics.filter((_, i) => i !== Math.floor(r() * relics.length));
    }
    const out: Build = { deck, relics };
    if (within(cfg.start, out, cfg.bounds) && buildKey(out) !== buildKey(b)) return out;
  }
  return b;
}

/** Every build the search looked at in full, best first. */
export async function searchBuilds(lab: Lab, cfg: SearchConfig): Promise<Scored[]> {
  const r = rng(cfg.seed);
  const full = new Map<string, Scored>();
  const seen = new Set<string>();
  const scoreFull = async (b: Build): Promise<Scored> => {
    const k = buildKey(b);
    let s = full.get(k);
    if (s === undefined) {
      const v = await lab.values(b, { gauntlet: cfg.full });
      full.set(k, (s = { build: b, est: estimate(v), values: v }));
    }
    return s;
  };
  const first = [cfg.start, ...cfg.seeds].filter((b) => within(cfg.start, b, cfg.bounds));
  await Promise.all(first.map(scoreFull));
  for (const b of first) seen.add(buildKey(b));
  for (let gen = 0; gen < cfg.generations; gen++) {
    const ranked = [...full.values()].sort((a, b) => b.est.mean - a.est.mean);
    const parents = ranked.slice(0, cfg.population);
    const kids: Build[] = [];
    for (let i = 0; i < cfg.children * 4 && kids.length < cfg.children; i++) {
      // The better half of the parents breeds twice as often.
      const p = parents[Math.floor(r() * (r() < 0.5 ? Math.ceil(parents.length / 2) : parents.length))]!;
      let child = mutate(cfg, p.build, r);
      if (r() < 0.35) child = mutate(cfg, child, r);
      const k = buildKey(child);
      if (seen.has(k)) continue;
      seen.add(k);
      kids.push(child);
    }
    // A first look on a few fights; the better third get the full look.
    const quick = await Promise.all(kids.map(async (b) => ({ b, mean: estimate(await lab.values(b, { gauntlet: cfg.quick })).mean })));
    quick.sort((a, b) => b.mean - a.mean);
    await Promise.all(quick.slice(0, Math.max(2, Math.ceil(quick.length / 3))).map((q) => scoreFull(q.b)));
    const best = [...full.values()].sort((a, b) => b.est.mean - a.est.mean)[0]!;
    cfg.log?.(`search gen ${gen + 1}/${cfg.generations}: ${full.size} builds in full, best ${best.est.mean.toFixed(1)}`);
  }
  return [...full.values()].sort((a, b) => b.est.mean - a.est.mean);
}
