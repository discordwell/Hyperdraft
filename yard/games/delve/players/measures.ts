// The forks' measures (bible/forks.json: each fork's `measure`), as pure functions of the records record.ts writes.
// Each count is sim.ts's (docs/yard/delve/mechanic/synthesis/sim.ts `playTurn`, `probeOrder`, `summarize`, `actRow`),
// on the real module. A measure reports; it judges nothing: a fork's `direction` is read by the probes stage (T5).
//
// A share with nothing under it is null, never 0: "no dig was made" is not "no dig was made on a winning turn".

import type { Kind } from "../mechanics/course/kinds.ts";
import { KINDS } from "../mechanics/course/kinds.ts";
import type { Place, Road } from "../mechanics/types.ts";
import { ROADS } from "../mechanics/types.ts";
import type { ActRecord, FightRecord, TurnRecord } from "./record.ts";
import type { RunRecord, WorkRecord } from "./runs.ts";

/** forks.json's comparator for order and for the wider beam: "by 5 of Wren's health at the leaf". */
export const GAP_HP = 5;

export type Share = number | null;

const r4 = (x: number): number => Math.round(x * 10_000) / 10_000;
export const share = (n: number, of: number): Share => (of === 0 ? null : r4(n / of));
export const mean = (xs: readonly number[]): number | null => (xs.length === 0 ? null : r4(xs.reduce((a, x) => a + x, 0) / xs.length));
const turnsOf = (fs: readonly FightRecord[]): TurnRecord[] => fs.flatMap((f) => [...f.turns]);
const count = <T>(xs: readonly T[], p: (x: T) => boolean): number => xs.reduce((a, x) => a + (p(x) ? 1 : 0), 0);
const groupBy = <T>(xs: readonly T[], key: (x: T) => string): Map<string, T[]> => {
  const m = new Map<string, T[]>();
  for (const x of xs) {
    const k = key(x);
    let g = m.get(k);
    if (g === undefined) m.set(k, (g = []));
    g.push(x);
  }
  return m;
};

// ---- the counts of one turn -------------------------------------------------------------------------------------------

/**
 * A turn a sequenced budget turn could stand in for (the referee's count, the stricter reading LN23 (1) names): nothing
 * stands on the course at its start, a flat wall not counted as standing; the row builds nothing; no block is under
 * rime; no digging card is laid on the face.
 */
export const budgetTurn = (t: TurnRecord): boolean => !t.standing && !t.builds && !t.rime && !t.faceDig;

/** The chosen order beats an order of the same cards taken at random (the mean over every order) by GAP_HP or more. */
export const orderBeatsRandom = (t: TurnRecord): boolean => t.order !== null && t.order.chosen - t.order.mean >= GAP_HP;

/** What a row took against what the turn offered: the blocks free and the row's, the cards the course could lay and those laid. */
type RowCounts = Pick<TurnRecord, "free" | "widths" | "layable" | "laid">;

/** Every free block filled and cards left in hand: a card held for want of a block. */
export const blocksBind = (t: RowCounts): boolean => t.widths >= t.free && t.layable > t.laid;

/** A free block left empty for want of a card: every card the course can lay was laid. */
export const handShort = (t: RowCounts): boolean => t.widths < t.free && t.layable === t.laid;

/** The chosen row is within GAP_HP of the best row the wider beam finds. */
export const beamWithin = (t: TurnRecord): boolean => t.beam !== null && t.beam.chosen >= t.beam.wide - GAP_HP;

// ---- the counts of one fight and one act ---------------------------------------------------------------------------

/** Wren's health a fight cost: from its start to its end, all of it for a fight lost. */
export const hpLost = (f: FightRecord): number => f.hpStart - f.hpEnd;
export const seamDug = (f: FightRecord): number => f.turns.reduce((a, t) => a + t.dug, 0);
export const toArrivals = (f: FightRecord): number => f.turns.reduce((a, t) => a + t.toArrivals, 0);
export const lightLaid = (f: FightRecord): boolean => f.turns.some((t) => t.lightLaid);
export const wallBuilt = (f: FightRecord): boolean => f.turns.some((t) => t.wallLaid);
export const actToArrivals = (a: ActRecord): number => a.fights.reduce((s, f) => s + toArrivals(f), 0);

// ---- each fork's measure --------------------------------------------------------------------------------------------

/** fell-turn (LN23 (1)): (a) order against a random order, (b) the budget turn, (c) free blocks at a turn's start. */
export function fellTurn(fights: readonly FightRecord[]) {
  const one = (fs: readonly FightRecord[]) => {
    const ts = turnsOf(fs);
    return {
      fights: fs.length,
      turns: ts.length,
      orderBeatsRandom: share(count(ts, orderBeatsRandom), ts.length),
      budgetTurn: share(count(ts, budgetTurn), ts.length),
      freeBlocksMean: mean(ts.map((t) => t.free)),
    };
  };
  return { ...one(fights), byDeck: Object.fromEntries([...groupBy(fights, (f) => f.deck)].map(([d, fs]) => [d, one(fs)])) };
}

/**
 * fell-light (LN23 (2)): health lost a fight with the deck as it is, against its Lampstone never laid (`dead`) and a
 * Brace in its place (`brace`), with the share of fights a light is laid in beside each. `lowerThan*` is the light's
 * fight less the control's: below zero is the light paying.
 */
export function fellLight(fights: readonly FightRecord[]) {
  const by = groupBy(fights, (f) => f.control);
  const row = (fs: readonly FightRecord[]) => ({ fights: fs.length, hpLost: mean(fs.map(hpLost)), lightLaid: share(count(fs, lightLaid), fs.length), won: share(count(fs, (f) => f.won), fs.length) });
  const controls = Object.fromEntries([...by].map(([c, fs]) => [c, row(fs)]));
  const asIs = row(by.get("as-it-is") ?? []).hpLost;
  const less = (c: string): number | null => {
    const other = row(by.get(c) ?? []).hpLost;
    return asIs === null || other === null ? null : r4(asIs - other);
  };
  return { controls, lowerThanDead: less("lamp-never-laid"), lowerThanBrace: less("brace-for-lamp") };
}

/**
 * spike-bill (LN23 (3)): over the Fell's act in order, each spike's health lost to arrivals an act less the same with
 * a Pick in its place (above zero is the bill being real), beside acts cleared with it less with the Pick; for Struck
 * Lode also against its loose ore truly silent.
 */
export function spikeBill(acts: readonly ActRecord[], spikes: readonly string[], pickDeck: string) {
  const of = (deck: string, control = "as-it-is") => acts.filter((a) => a.deck === deck && a.control === control);
  const row = (as: readonly ActRecord[]) => ({ acts: as.length, toArrivalsAnAct: mean(as.map(actToArrivals)), actsCleared: share(count(as, (a) => a.cleared), as.length) });
  const pick = row(of(pickDeck));
  const minus = (x: number | null, y: number | null): number | null => (x === null || y === null ? null : r4(x - y));
  const bySpike = Object.fromEntries(
    spikes.map((s) => {
      const w = row(of(s));
      return [s, { ...w, bill: minus(w.toArrivalsAnAct, pick.toArrivalsAnAct), clearedLessPick: minus(w.actsCleared, pick.actsCleared) }];
    }),
  );
  const lode = spikes.find((s) => s.endsWith("lode"));
  const silent = lode === undefined ? null : row(of(lode, "lode-silent"));
  return {
    pick,
    bySpike,
    lodeSilent: silent === null || lode === undefined ? null : { ...silent, lodeLessSilent: minus(row(of(lode)).toArrivalsAnAct, silent.toArrivalsAnAct) },
  };
}

/** walls (F2): the share of turns a wall stands, the mason deck's fights' length, the share of each deck's fights that build a wall. */
export function walls(fights: readonly FightRecord[]) {
  const ts = turnsOf(fights);
  const mason = fights.filter((f) => f.deck === "mason");
  return {
    turns: ts.length,
    wallStands: share(count(ts, (t) => t.wallStands), ts.length),
    masonTurnsMean: mean(mason.map((f) => f.turns.length)),
    wallFightsByDeck: Object.fromEntries([...groupBy(fights, (f) => f.deck)].map(([d, fs]) => [d, share(count(fs, wallBuilt), fs.length)])),
  };
}

/** won-fight (F3): the share of digs made on the turn that wins the fight; health lost to arrivals for each seam ore dug. */
export function wonFight(fights: readonly FightRecord[]) {
  const ts = turnsOf(fights);
  const digs = ts.filter((t) => t.dug > 0);
  const ore = fights.reduce((a, f) => a + seamDug(f), 0);
  return {
    digTurns: digs.length,
    digsOnTheWinningTurn: share(count(digs, (t) => t.won), digs.length),
    ore,
    toArrivalsPerOre: ore === 0 ? null : r4(fights.reduce((a, f) => a + toArrivals(f), 0) / ore),
  };
}

/** seam-pay (F4): the share of fights whose seam is dug in part, whole, and not at all. */
export function seamPay(fights: readonly FightRecord[]) {
  const whole = (f: FightRecord) => f.seamStart > 0 && seamDug(f) >= f.seamStart;
  const none = (f: FightRecord) => seamDug(f) === 0;
  return {
    fights: fights.length,
    part: share(count(fights, (f) => !whole(f) && !none(f)), fights.length),
    whole: share(count(fights, whole), fights.length),
    none: share(count(fights, none), fights.length),
  };
}

/** course-length (F5), by place: the budget turn; order against a random order; cards drawn a turn; the wider beam's row within GAP_HP. */
export function courseLength(fights: readonly FightRecord[]) {
  return Object.fromEntries(
    [...groupBy(fights, (f) => f.place)].map(([p, fs]) => {
      const ts = turnsOf(fs);
      return [p as Place, {
        turns: ts.length,
        budgetTurn: share(count(ts, budgetTurn), ts.length),
        orderBeatsRandom: share(count(ts, orderBeatsRandom), ts.length),
        cardsDrawnMean: mean(ts.map((t) => t.drawn)),
        beamWithin: share(count(ts, beamWithin), count(ts, (t) => t.beam !== null)),
      }];
    }),
  );
}

/** draw (F6), at every course length the fights reach (the blocks at a turn's start): the blocks bind against the hand runs short. */
export function draw(fights: readonly FightRecord[]) {
  return Object.fromEntries(
    [...groupBy(turnsOf(fights), (t) => String(t.len))].sort(([a], [b]) => Number(a) - Number(b)).map(([len, ts]) => [len, { turns: ts.length, blocksBind: share(count(ts, blocksBind), ts.length), handShort: share(count(ts, handShort), ts.length) }]),
  );
}

/**
 * dig-price (F10), by act: for each policy (ore at a share of the course's own value of it), the share of the act's seam
 * ore it takes (seam ore dug over the seams of the fights it reached), the acts it clears, Wren's health as the act
 * ends (0 for an act lost) and the tiers the forge raised an act. The best policy is the one that clears the most acts,
 * then ends them with the most health; beside its ore share, its acts cleared less the policy that prices ore at
 * nothing (`none`; it still digs where a dig is the best hit left).
 */
export function digPrice(acts: readonly ActRecord[], policies: readonly string[], none = policies[0]!) {
  const endHp = (a: ActRecord): number => (a.cleared ? (a.fights[a.fights.length - 1]?.hpEnd ?? 0) : 0);
  return Object.fromEntries(
    [...groupBy(acts, (a) => a.place)].map(([p, as]) => {
      const rows = policies.map((name) => {
        const of = as.filter((a) => a.control === name);
        const fights = of.flatMap((a) => [...a.fights]);
        return {
          policy: name,
          acts: of.length,
          oreShare: share(fights.reduce((n, f) => n + seamDug(f), 0), fights.reduce((n, f) => n + f.seamStart, 0)),
          actsCleared: share(count(of, (a) => a.cleared), of.length),
          endHpMean: mean(of.map(endHp)),
          tiersForgedMean: mean(of.map((a) => a.fights.reduce((n, f) => n + (f.forge?.tiers ?? 0), 0))),
        };
      });
      const rank = (r: (typeof rows)[number]): readonly [number, number] => [r.actsCleared ?? -1, r.endHpMean ?? -1];
      const best = rows.reduce((b, r) => {
        const [x, y] = rank(r);
        const [bx, by] = rank(b);
        return x > bx || (x === bx && y > by) ? r : b;
      });
      const base = rows.find((r) => r.policy === none);
      const less = best.actsCleared === null || base?.actsCleared == null ? null : r4(best.actsCleared - base.actsCleared);
      return [p as Place, { policies: rows, best: { policy: best.policy, oreShare: best.oreShare, clearedLessNone: less } }];
    }),
  );
}

// ---- the whole-run forks (T4 round 4: mason-blow, temper-step, light-room; synthesis 16.4) ------------------------

/** A whole run as a fork's chunk played it: its record, the plan it was played on (`deck`) and its control. */
export type ForkRun = RunRecord & { readonly deck: string; readonly control: string };

const wonRun = (r: RunRecord): boolean => r.result === "won";

/**
 * The road whose cards a kind is (synthesis 2.4): the cairn road's Drive Home and Cairn, the mason's Raise the Fold,
 * Drystone Wall and Topple, the smith's Temper, Hone and edges. Null for every other card.
 */
export function roadOfKind(key: string): Road | null {
  const k = (KINDS as Readonly<Record<string, Kind | undefined>>)[key];
  if (k === undefined) return null;
  const d = k.course;
  if (d.kind === "edge" || d.arch === "edge") return "edge";
  if (d.arch === "mason" || d.feeds === "wall") return "mason";
  if (d.arch === "cairn" || d.feeds === "cairn") return "cairn";
  return null;
}

/** The health runs took off foes, by kind. */
function dealtBy(runs: readonly RunRecord[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of runs) for (const f of r.fights) for (const [k, n] of Object.entries(f.dealt)) out.set(k, (out.get(k) ?? 0) + n);
  return out;
}

/** Each card's share of the health runs took off foes, the largest first, and each road's ("other": a card of no road, or health no card's fire took). */
export function damageShares(runs: readonly RunRecord[]) {
  const by = dealtBy(runs);
  const total = [...by.values()].reduce((a, n) => a + n, 0);
  const roads = new Map<string, number>();
  for (const [k, n] of by) roads.set(roadOfKind(k) ?? "other", (roads.get(roadOfKind(k) ?? "other") ?? 0) + n);
  const shares = (m: Map<string, number>) => Object.fromEntries([...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, share(n, total)]));
  return { health: total, cards: shares(by), roads: shares(roads) };
}

/** A boss felled on its fight's first Work. */
const firstWork = (f: RunRecord["fights"][number]): boolean => f.boss && f.won && f.works.length === 1;

/** By act, the share of the runs in which that act's boss fell on its fight's first Work (LN84: read and printed for each road, never capped). */
const bossFirstWork = (runs: readonly RunRecord[]): Record<string, Share> => {
  const acts = [...new Set(runs.flatMap((r) => r.fights.filter((f) => f.boss).map((f) => f.act)))].sort((a, b) => a - b);
  return Object.fromEntries(acts.map((act) => [String(act), share(count(runs, (r) => r.fights.some((f) => f.act === act && firstWork(f))), runs.length)]));
};

/**
 * A road's runs: won, acts cleared, stalls, each boss felled on its first Work, and its own cards' share of the health
 * taken off foes beside each card's and each road's.
 */
function roadRow(runs: readonly RunRecord[], road: Road) {
  const d = damageShares(runs);
  return {
    runs: runs.length,
    won: share(count(runs, wonRun), runs.length),
    actsClearedMean: mean(runs.map((r) => r.actsCleared)),
    stalled: count(runs, (r) => r.result === "stalled"),
    bossFirstWork: bossFirstWork(runs),
    ownShare: d.health === 0 ? null : ((d.roads[road] as Share | undefined) ?? 0),
    roads: d.roads,
    cards: d.cards,
  };
}

const roadsOf = (runs: readonly RunRecord[]) => Object.fromEntries(ROADS.map((road) => [road, roadRow(runs.filter((r) => r.road === road), road)])) as Record<Road, ReturnType<typeof roadRow>>;

const worksOf = (runs: readonly RunRecord[]): WorkRecord[] => runs.flatMap((r) => r.fights.flatMap((f) => [...f.works]));

/**
 * mason-blow (forks.json): (a) the mason's runs won; (b) the share of the mason's Works with three or more walls
 * standing as the Work began (the Fold and drystone walls on the course, not flat) in which no card is laid; (c) the
 * mason's lead, its runs won less the larger of the cairn road's and the smith's on the same seeds; each road's row
 * beside, with its own cards' share of the health taken off foes.
 */
export function masonBlow(runs: readonly RunRecord[]) {
  const roads = roadsOf(runs);
  const atHeight = worksOf(runs.filter((r) => r.road === "mason")).filter((w) => w.walls >= 3);
  const others = [roads.cairn.won, roads.edge.won];
  const lead = roads.mason.won === null || others.some((x) => x === null) ? null : r4(roads.mason.won - Math.max(...(others as number[])));
  return { a: roads.mason.won, b: share(count(atHeight, (w) => w.laid === 0), atHeight.length), c: lead, worksAtHeight: atHeight.length, roads };
}

/** Noise an act for these runs: by act, the mean over the runs that fought in it of the noise its fights heard; and over every act played. */
export function noiseAnAct(runs: readonly RunRecord[]) {
  const acts = new Map<number, number[]>();
  for (const r of runs) {
    const by = new Map<number, number>();
    for (const f of r.fights) by.set(f.act, (by.get(f.act) ?? 0) + f.noise);
    for (const [act, n] of by) acts.set(act, [...(acts.get(act) ?? []), n]);
  }
  const sorted = [...acts].sort((a, b) => a[0] - b[0]);
  return { byAct: Object.fromEntries(sorted.map(([act, ns]) => [String(act), mean(ns)])), mean: mean(sorted.flatMap(([, ns]) => ns)) };
}

/**
 * temper-step (forks.json): (a) the smith's runs won; (b) for each boss, by act, the share of the smith's runs in which
 * it falls on its fight's first Work, with the runs that reached it; (c) noise an act for each road.
 */
export function temperStep(runs: readonly RunRecord[]) {
  const roads = roadsOf(runs);
  const smith = runs.filter((r) => r.road === "edge");
  const bosses = new Map<number, { name: string; reached: number; first: number }>();
  for (const r of smith)
    for (const f of r.fights) {
      if (!f.boss) continue;
      const b = bosses.get(f.act) ?? { name: f.name, reached: 0, first: 0 };
      bosses.set(f.act, { ...b, reached: b.reached + 1, first: b.first + (firstWork(f) ? 1 : 0) });
    }
  const b = Object.fromEntries([...bosses].sort((x, y) => x[0] - y[0]).map(([act, x]) => [String(act), { boss: x.name, firstWork: share(x.first, smith.length), reached: x.reached }]));
  const c = Object.fromEntries(ROADS.map((road) => [road, noiseAnAct(runs.filter((r) => r.road === road))])) as Record<Road, ReturnType<typeof noiseAnAct>>;
  return { a: roads.edge.won, b, c, roads };
}

/**
 * light-room (forks.json), by road, each paired by seed with and without the card: (a) runs won with it less without
 * (with the seeds won with it and lost without, and the reverse); (b) the share of the Works the card stood through (on
 * the course or beside it as the Work began, so after the Work it was set) in which a card was held in hand with no free
 * block; (c) its share of the health taken off foes in the runs that hold it. `aSum` is (a) over the roads.
 */
export function lightRoom(runs: readonly ForkRun[], card: string, withIt: string, without: string) {
  const byRoad = ROADS.map((road) => {
    const w = runs.filter((r) => r.road === road && r.control === withIt);
    const wo = runs.filter((r) => r.road === road && r.control === without);
    const wonW = share(count(w, wonRun), w.length);
    const wonWo = share(count(wo, wonRun), wo.length);
    const seeds = (rs: readonly RunRecord[]) => new Set(rs.filter(wonRun).map((r) => r.seed));
    const [sw, swo] = [seeds(w), seeds(wo)];
    const after = worksOf(w).filter((x) => (x.stood[card] ?? 0) + (x.beside[card] ?? 0) > 0);
    const dealt = dealtBy(w);
    const total = [...dealt.values()].reduce((a, n) => a + n, 0);
    return [road, {
      runs: [w.length, wo.length],
      a: wonW === null || wonWo === null ? null : r4(wonW - wonWo),
      won: { with: wonW, without: wonWo, gained: [...sw].filter((s) => !swo.has(s)).length, lost: [...swo].filter((s) => !sw.has(s)).length },
      b: share(count(after, (x) => x.held), after.length),
      worksAfter: after.length,
      c: share(dealt.get(card) ?? 0, total),
    }] as const;
  });
  const as = byRoad.map(([, x]) => x.a);
  const roads = Object.fromEntries(byRoad) as Record<Road, (typeof byRoad)[number][1]>;
  return { roads, aSum: as.some((x) => x === null) ? null : r4((as as number[]).reduce((s, x) => s + x, 0)) };
}
