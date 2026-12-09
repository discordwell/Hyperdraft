// The forks' measures (bible/forks.json: each fork's `measure`), as pure functions of the records record.ts writes.
// Each count is sim.ts's (docs/yard/delve/mechanic/synthesis/sim.ts `playTurn`, `probeOrder`, `summarize`, `actRow`),
// on the real module. A measure reports; it judges nothing: a fork's `direction` is read by the probes stage (T5).
//
// A share with nothing under it is null, never 0: "no dig was made" is not "no dig was made on a winning turn".

import type { Place } from "../mechanics/types.ts";
import type { ActRecord, FightRecord, TurnRecord } from "./record.ts";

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

/** Every free block filled and cards left in hand. */
export const blocksBind = (t: TurnRecord): boolean => t.widths >= t.free && t.layable > t.laid;

/** A free block left empty for want of a card: every card the course can lay was laid. */
export const handShort = (t: TurnRecord): boolean => t.widths < t.free && t.layable === t.laid;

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
