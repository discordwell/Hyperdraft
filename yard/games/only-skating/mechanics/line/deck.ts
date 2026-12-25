// What a deck is worth, read as a whole: a turn of it, worked out from what every card does beside the others, and the
// health that turn costs her against the foes of the acts to come. The test player prices a card by it (core
// `Mechanic.deckWorth`): the deck with the card less the deck without. So Hot to the Touch is worth what the deck's grinds make it,
// the fourth grind is worth more where Hot to the Touch is held, a spender is worth the Grip there is to spend, and a middling card
// in a tight deck is worth less than nothing, since it is drawn in place of a better one. Nothing here is a rule of play.
//
// The turn is an average: each card is seen as often as the draw reaches it and played as far as the energy goes. The
// registry's words (`effects.ts`) are priced by `fxWorth` at this deck's own prices and counts, so a card made of words
// that are there already needs no line here. What the arithmetic cannot know is measured on fights and kept in
// `deck-fit.ts` (players/worths.ts `--refit` writes it): how far a played turn falls short of the one on paper (`READS`),
// and what each card does beside what this file reads in it (`OWN`; a card no fight was played with has none).

import type { CardDef, CardId, CaseId, DeckCard, EnemyDef, Game } from "../../../../packages/core/src/index.ts";
import { onDifficulty, opsIn } from "../../../../packages/core/src/index.ts";
import type { ActKey, Bar, BarRead, CardLine, Clause, CountKey, Do, Kind, LineTuning, Moment } from "../types.ts";
import { KINDS, barSize, emptyBar } from "../types.ts";
import { spinTimes } from "./bar.ts";
import { cardFxOf, cardLineOf, evenShare, foeLineOf, isPlain, symbolsAt } from "./data.ts";
import type { Prices } from "./effects.ts";
import { OWN, READS } from "./deck-fit.ts";
import { fxWorth } from "./effects.ts";
import { COIN_HP } from "./value.ts";
import { secondPart } from "./habits.ts";
import { partsAfter, receiverOf } from "./park.ts";
import { lineTuning } from "./tuning.ts";

/** How a turn on paper reads as a turn played: each is a share or a size, fitted all at once. */
export type Reads = {
  /** How much of the points times the multiplier a landing makes, for what is played out of order, stopped or held over. */
  readonly tricks: number;
  /** The share of turns she rides, and a fight's turns before a Style in the deck is in play as often as not. */
  readonly rides: number;
  readonly styleLate: number;
  /** What a card drawn past the hand, an energy past the three and a Grip are worth, as shares of a card played. */
  readonly draw: number;
  readonly energy: number;
  readonly grip: number;
  /** How much of a clause's worth, a Style's worth and a plain card's points shows in the fight. */
  readonly says: number;
  readonly style: number;
  readonly plain: number;
  /** How much of her Block meets a hit, what a point of health she pays costs, and how a bigger landing is spent on foes that have less left. */
  readonly block: number;
  readonly pays: number;
  readonly over: number;
  /** Turns a fight takes beside those her damage needs. */
  readonly slow: number;
};

/** A card as this file reads it, once for each definition and tier. */
type Face = { readonly cost: number; readonly trick: number; readonly plain: number; readonly print: BarRead; readonly block: number; readonly draw: number; readonly energy: number; readonly fx: readonly Clause[]; readonly style: boolean; readonly line: CardLine | null; readonly junk: boolean };

const faces = new WeakMap<CardDef, [Face?, Face?]>();

function faceOf(game: Game, def: CardDef, tier: 0 | 1): Face {
  let by = faces.get(def);
  if (by === undefined) faces.set(def, (by = []));
  const known = by[tier];
  if (known !== undefined) return known;
  let f: Face = { cost: 0, trick: 0, plain: 0, print: emptyBar(), block: 0, draw: 0, energy: 0, fx: [], style: false, line: null, junk: true };
  if (def.type !== "junk") {
    const face = tier === 1 ? def.upgraded : def.base;
    const line = cardLineOf(game, def);
    const ops = [...opsIn(face.effect)];
    const sum = (n: (op: (typeof ops)[number]) => number | null): number => ops.reduce((a, op) => a + (n(op) ?? 0), 0);
    const points = line === null ? 0 : line.points[tier];
    const plain = line !== null && isPlain(line, tier);
    f = {
      cost: face.cost, trick: plain ? 0 : points, plain: plain ? points : 0, print: line === null ? emptyBar() : symbolsAt(line, tier),
      block: sum((op) => (op.op === "block" && typeof op.amount === "number" ? op.amount : null)),
      draw: sum((op) => (op.op === "draw" && typeof op.n === "number" ? op.n : op.op === "scry" && typeof op.n === "number" ? 0.3 * op.n : null)),
      energy: sum((op) => (op.op === "gainEnergy" && typeof op.n === "number" ? op.n : null)),
      fx: cardFxOf(def)?.fx[tier] ?? [], style: def.type === "habit", line, junk: false,
    };
  }
  by[tier] = f;
  return f;
}

/** The mean multiplier of a bar that holds these many of each kind on the mean, each a count that comes and goes (Poisson), so the jump at the 720 is worth its chance. */
function meanTimes(t: LineTuning, bar: BarRead): number {
  let spin = 0;
  let p = Math.exp(-bar.spin);
  for (let j = 0, sum = 0; j < 16 && sum < 0.999; j++) {
    spin += p * spinTimes(t, j, false);
    sum += p;
    p *= bar.spin / (j + 1);
  }
  const kinds = KINDS.reduce((n, k) => n + 1 - Math.exp(-bar[k]), 0);
  const lo = Math.floor(kinds);
  const at = (n: number): number => t.adds.kinds[Math.min(4, n)] ?? 0;
  return Math.max(1, spin) + t.adds.perTrick * barSize(bar) + at(lo) + (kinds - lo) * (at(lo + 1) - at(lo));
}

/** A deck's turn on the mean: what it takes off the foes, the Block it stands behind, and the health it pays of its own. */
export type Turn = { readonly hurts: number; readonly block: number; readonly pays: number };

export function turnOf(game: Game, deck: readonly DeckCard[], r: Reads = READS): Turn {
  const t = lineTuning(game);
  const { draw: hand } = game.content.tuning;
  const { energy: budget } = game.content.economy;
  const all = deck.flatMap((c) => {
    const def = game.content.cards[c.card];
    return def === undefined ? [] : [faceOf(game, def, c.upgraded ? 1 : 0)];
  });
  const styles = all.filter((f) => f.style);
  const cards = all.filter((f) => !f.style);
  // A Style is out of the draw once it is played, so it is in the way for a part of the fight.
  const n = Math.max(1, cards.length + 0.4 * styles.length);
  const FIGHT = 4;
  /** The share of a fight's turns a Style is in play. */
  const inPlay = Math.max(0.05, 1 - (r.styleLate + n / (2 * hand)) / (FIGHT + 1));
  // How often a turn plays each card: as many as the hand reaches, as far as the energy goes; draws and energy make more.
  let seen = Math.min(n, hand);
  let energy = budget;
  let often: number[] = [];
  for (let i = 0; i < 3; i++) {
    const share = seen / n;
    const cost = cards.reduce((a, f) => a + share * costOf(f), 0);
    const left = Math.max(0.5, energy - (styles.reduce((a, f) => a + f.cost, 0) * share) / 2);
    const pays = cost <= left ? 1 : left / cost;
    often = cards.map((f) => (f.junk ? 0 : share * (costOf(f) <= 0 ? 1 : pays)));
    seen = Math.min(n, hand + r.draw * cards.reduce((a, f, j) => a + often[j]! * f.draw, 0));
    energy = budget + r.energy * cards.reduce((a, f, j) => a + often[j]! * f.energy, 0);
  }
  const each = (n_: (f: Face) => number): number => cards.reduce((a, f, j) => a + often[j]! * n_(f), 0);
  const lasts = 1 + r.rides;
  const isTrick = (f: Face): number => (barSize(f.print) > 0 ? 1 : 0);
  const tricks = each(isTrick);
  const plays = Math.max(0.5, often.reduce((a, b) => a + b, 0));
  // The bar a landing has: what the line's plays print, and what clauses put on it, a Style's while it is in play.
  const bar: Bar = emptyBar();
  for (const k of KINDS) bar[k] = lasts * each((f) => f.print[k]);
  const puts = (fx: readonly Clause[], m: number): void => {
    for (const c of fx) for (const d of c.do) if (d.act === "put" && d.kind !== undefined && d.per === undefined) bar[d.kind] += m * d.n * (c.on === "turn" ? lasts : 1);
  };
  cards.forEach((f, j) => puts(f.fx, often[j]! * lasts));
  for (const f of styles) puts(f.fx, inPlay);
  const points = r.tricks * lasts * each((f) => f.trick);
  const times = meanTimes(t, bar);
  const block = each((f) => f.block);
  const grip = Math.max(0, bar.hands - r.rides);
  const spends = each((f) => (f.fx.some((c) => c.spend !== undefined) ? 1 : 0));
  // What one more of each thing is worth to this deck, in health off the foes a turn.
  const base = (points * times + r.plain * lasts * each((f) => f.plain)) / lasts;
  const aPlay = Math.max(4, base) / plays;
  const symbol = (k: Kind): number => (points * (meanTimes(t, { ...bar, [k]: bar[k] + 1 }) - times)) / lasts + (k === "hands" ? r.grip * aPlay : 0);
  const worthOf = Object.fromEntries(KINDS.map((k) => [k, symbol(k)])) as Record<Kind, number>;
  const hurting: Prices = {
    point: times, block: 0, grip: r.grip * aPlay, draw: r.draw * aPlay, energy: r.energy * aPlay, health: 0, symbol: (k) => worthOf[k], wipeOut: 0, blockHeld: 0, windUp: worthOf.spin, coin: 0,
  };
  const guarding: Prices = { point: 0, block: 1, grip: 0, draw: 0, energy: 0, health: 0, symbol: () => 0, wipeOut: 4, blockHeld: 0.5 * block, windUp: 0, coin: 0 };
  const paying: Prices = { point: 0, block: 0, grip: 0, draw: 0, energy: 0, health: -1, symbol: () => 0, wipeOut: -t.wipeOut.hp / 2, blockHeld: 0, windUp: 0, coin: -COIN_HP };
  const count = (k: CountKey): number | undefined => {
    switch (k) {
      case "otherSpins": return 0.5 * bar.spin;
      case "otherGrinds": return 0.5 * bar.grind;
      case "otherFlips": case "otherFlipsTurn": return 0.5 * bar.flip;
      case "handsWithGrip": return 0.5 * bar.hands;
      case "kinds": return KINDS.reduce((a, x) => a + 1 - Math.exp(-0.7 * bar[x]), 0);
      case "ridden": return r.rides;
      case "grindBlock": return 0.7 * lasts * each((f) => (f.print.grind > 0 ? f.block : 0));
      case "grinds": return 0.3 + 0.7 * bar.grind;
      case "hands": return 0.3 + 0.7 * bar.hands;
      case "flips": return 0.3 + 0.7 * bar.flip;
      case "spins": return 0.3 + 0.7 * bar.spin;
      case "styles": return styles.length * inPlay + 0.3;
      case "grip": case "spent": return grip;
      case "block": return block;
      case "tricksThisTurn": return 0.5 + 0.5 * tricks;
      case "tricksInLine": return 0.5 + 0.5 * lasts * tricks;
      case "before": return tricks <= 0 ? 0 : each((f) => f.trick) / Math.max(1, tricks);
      case "gained": return block / Math.max(0.5, each((f) => (f.block > 0 ? 1 : 0)));
      case "onBar": return 0.7 * barSize(bar);
      default: return undefined;
    }
  };
  /** How often one play of a trick, or one turn with a Style in play, brings a moment. */
  const comes = (m: Moment, style: boolean): number | undefined => {
    switch (m) {
      case "ride": return r.rides;
      case "land": return style ? 1 / lasts : 1;
      case "hurt": return style ? 0.6 : 0.7;
      case "hit": return style ? 1.4 : 1;
      case "turn": return style ? 1 : r.rides;
      case "gripSpent": return (r.rides * 0.6 + spends) * (style ? 1 : 0.5);
      case "first": return style ? Math.min(1, tricks) : 1;
      case "seven20": return chanceOf720(bar.spin, t.seven20) / (style ? lasts : 1);
      case "fell": return style ? 0.4 : 0.4;
      case "blockGained": return each((f) => (f.block > 0 || f.fx.some((c) => c.do.some((d) => d.act === "block")) ? 1 : 0)) * (style ? 1 : 0.5);
      case "while": return style ? 1 / lasts : 1;
      case "end": return 1;
      // A ride takes one of each kind but what a flip saves; a card that empties the bar takes what is there.
      case "shed": return (r.rides * Math.max(0, KINDS.reduce((a, k) => a + (k === "flip" ? 0 : 1 - Math.exp(-bar[k])), 0) - 0.5 * Math.min(2, bar.flip)) + each((f) => (f.fx.some((c) => c.do.some((d) => d.act === "clear")) ? barSize(bar) : 0))) * (style ? 1 : 0.5);
      case "third": return Math.max(0, tricks - 1.5) / 3;
      default: return undefined;
    }
  };
  /** One more of the deck's usual trick in a landing. */
  const aTrick = (): number => (tricks <= 0 ? 0 : (each((f) => f.trick) / Math.max(1, tricks)) * times + KINDS.reduce((a, k) => a + (each((f) => f.print[k]) / Math.max(1, tricks)) * worthOf[k], 0));
  /** The hit they close in with next, as often as this deck rides. */
  const closes = t.closing.first * t.closing.times ** r.rides;
  /** What a lap brings: what every card of the line does on a ride, all at once. */
  const lap = (p: Prices): number => cards.reduce((a, f, j) => {
    const fx = f.fx.filter((c) => c.on === "ride");
    return fx.length === 0 ? a : a + often[j]! * lasts * fxWorth(fx, false, p, { count, comes: () => 1, act: p === hurting ? so : p === guarding ? keeps : none });
  }, 0);
  /** What is so while its card is there adds to the landing by what this deck has of it. */
  const so = (act: ActKey, x: number, d: Do): number | undefined => {
    switch (act) {
      case "pastTwo": return x * points * past(bar.spin, 2);
      case "gripTimes": return x * points * grip;
      case "flipTimes": return x * points * bar.flip;
      case "allSpin": return points * Math.max(0, meanTimes(t, { ...bar, spin: barSize(bar) }) - meanTimes(t, bar));
      // What stays is on the next bar too: every spin, or one trick of the line's mean, or two.
      case "stays": return d.keeps === "spins" ? points * (meanTimes(t, { ...bar, spin: 2 * bar.spin }) - times) : (d.keeps === "pair" ? 2 : 1) * aTrick();
      case "mult": return x * points;
      case "hang": return x * 4 * r.rides * times;
      case "freeGrind": return Math.min(1, each((f) => (f.print.grind > 0 && f.cost > 0 ? 1 : 0))) * hurting.energy * lasts;
      case "again": case "twice": return aTrick();
      case "double": return points * (meanTimes(t, { spin: 2 * bar.spin, grind: 2 * bar.grind, hands: 2 * bar.hands, flip: 2 * bar.flip }) - times);
      case "turn": return points * (meanTimes(t, { ...bar, flip: 0, spin: bar.spin + bar.flip }) - times);
      case "put": return 0;
      case "cheaper": return 0;
      // A turn's Block is points instead, for as many turns as a line lasts.
      case "blockPoints": return x * block * times * lasts;
      // Her plain cards' damage with the multiplier on it, in place of what it is without; and one on the multiplier for each of them.
      case "plainTimes": return lasts * each((f) => f.plain) * Math.max(0, times - r.plain);
      case "plainAdds": return x * points * lasts * each((f) => (f.plain > 0 ? 1 : 0));
      case "closingTimes": return x * points * closes;
      case "lap": return x * lap(hurting);
      default: return undefined;
    }
  };
  // What `so` prices is all damage, but Hangtime's, which also keeps the closing-in hit off her.
  const none = (act: ActKey): number | undefined => (!SO.has(act) ? undefined : 0);
  const keeps = (act: ActKey, x: number): number | undefined => (act === "hang" ? 4 * r.rides : act === "blockPoints" ? -block * lasts : act === "lap" ? x * lap(guarding) : act === "wipe" ? 0 : none(act));
  const said = (f: Face, p: Prices): number => (f.fx.length === 0 ? 0 : fxWorth(f.fx, f.style, p, { count, comes, act: p === hurting ? so : p === guarding ? keeps : none }));
  const reader = (f: Face, pays: "points" | "block", tier: 0 | 1 = 0): number => (f.line?.reader === undefined || f.line.reader.pays !== pays ? 0 : f.line.reader.per[tier] * (count(f.line.reader.count) ?? 1));
  const by = (p: Prices): number => cards.reduce((a, f, j) => a + often[j]! * r.says * said(f, p), 0) + styles.reduce((a, f) => a + inPlay * r.style * said(f, p), 0);
  const readers = each((f) => reader(f, "points") * (isTrick(f) === 1 ? times : r.plain));
  return { hurts: Math.max(1, base + readers + by(hurting)), block: Math.max(0, block + each((f) => reader(f, "block")) + by(guarding) + 0.25 * grip * 4 * r.rides), pays: Math.max(0, by(paying)) };
}

/** The acts a turn prices by the deck's own landing (`turnOf`), not by the registry's row. */
const SO: ReadonlySet<ActKey> = new Set(["pastTwo", "gripTimes", "flipTimes", "allSpin", "stays", "mult", "hang", "freeGrind", "again", "twice", "double", "turn", "put", "cheaper", "blockPoints", "plainTimes", "plainAdds", "closingTimes", "lap"]);

/** A card's cost as a turn pays it, less what its own words take off by the usual count of landings. */
const costOf = (f: Face): number => Math.max(0, f.cost - f.fx.reduce((a, c) => a + (c.on === "held" ? c.do.reduce((b, d) => b + (d.act === "cheaper" ? d.n * (d.per === undefined ? 1 : 1.2) : 0), 0) : 0), 0));

/** The chance of `n` or more where `mean` come on the mean (Poisson). */
function chanceOf720(mean: number, n: number): number {
  let p = Math.exp(-mean);
  let under = 0;
  for (let j = 0; j < n; j++) {
    under += p;
    p *= mean / (j + 1);
  }
  return Math.max(0, 1 - under);
}

/** How many past `n` come on the mean. */
function past(mean: number, n: number): number {
  let p = Math.exp(-mean);
  let out = 0;
  for (let j = 0; j < 16; j++) {
    out += p * Math.max(0, j - n);
    p *= mean / (j + 1);
  }
  return out;
}

// ---- against the foes to come --------------------------------------------------------------------------------------------

/**
 * A fight as a deck meets it: its foes' health, one wave's after another's and what they get back up with, what they hit for a turn while all of a wave
 * stand, how many open it, and how much harder they hit each turn it lasts.
 */
export type Stands = { readonly id: string; readonly act: number; readonly hp: number; readonly hits: number; readonly foes: number; readonly grows: number };

const stands = new WeakMap<Game["content"], readonly Stands[]>();

/** What a foe hits for a turn on the mean, over its first moves on Hard. */
function hitsOf(game: Game, kase: CaseId, e: EnemyDef): number {
  const first = [...e.pattern.opener, ...(e.pattern.then.kind === "cycle" ? e.pattern.then.order : [])].slice(0, 4);
  const each = first.map((id) => {
    const a = e.pattern.actions.find((x) => x.id === id);
    return a === undefined ? 0 : evenShare(game, kase, e.id, a.id, "hard") * [...opsIn(a.hardEffect ?? a.effect)].reduce((n, op) => n + (op.op !== "attack" ? 0 : (typeof op.amount === "number" ? op.amount : ((op.amount as { readonly base?: number }).base ?? 0) + 1) * (typeof op.times === "number" ? op.times : 1)), 0);
  });
  return each.reduce((a, b) => a + b, 0) / Math.max(1, each.length);
}

/** Every fight of the run as it stands on Hard, read off the content, so a foe that is changed is met as changed. The Last Park's Receiver is its last wave. */
export function standsOf(game: Game): readonly Stands[] {
  const known = stands.get(game.content);
  if (known !== undefined) return known;
  const out = Object.values(game.content.cases).flatMap((c): Stands[] => {
    const act = /^a([1234])_/.exec(c.id as string)?.[1];
    if (act === undefined) return [];
    const last = act === "4" ? receiverOf(game) : null;
    const waves = [c.enemies, ...onDifficulty(c, "hard").waves.map((w) => w.enemies)].map((w) => w.map((s) => s.enemy));
    if (last !== null) waves.push([last]);
    const read = waves.map((w) => w.flatMap((id) => game.content.enemies[id] ?? [])).map((w) => ({ hp: w.reduce((n, e) => n + (e.hardBaseHp ?? e.hp) + secondPart(game, Number(act), e.id, e.hardBaseHp ?? e.hp) + partsAfter(game, e.id, "hard"), 0), hits: w.reduce((n, e) => n + hitsOf(game, c.id, e), 0) }));
    const hp = read.reduce((n, w) => n + w.hp, 0);
    const habit = last === null ? undefined : foeLineOf(game, last)?.habit;
    return [{ id: c.id as string, act: Number(act), hp, hits: read.reduce((n, w) => n + w.hits * w.hp, 0) / Math.max(1, hp), foes: c.enemies.length, grows: habit === undefined ? 0 : (habit.hard ?? habit.n) }];
  });
  stands.set(game.content, out);
  return out;
}

/** The health a fight costs a deck that turns so: the turns its foes last, less the last, at what gets past her Block; a fight lost costs all of hers and as much again as the foes have left. */
export function costsHer(game: Game, turn: Turn, at: Stands, r: Reads = READS): number {
  const most = game.content.economy.maxHp;
  const turns = r.slow + (at.hp / Math.max(1, turn.hurts)) ** r.over;
  // Several foes fall one by one, so a crowd hits for about two thirds of its whole on the way.
  const comes = at.hits * (at.foes > 1 ? 0.7 : 1) + (at.grows * turns) / 2;
  const past_ = comes * Math.max(0.05, 1 - (r.block * turn.block) / Math.max(1, comes)) + 0.15 * comes;
  const cost = turns * (past_ + r.pays * turn.pays);
  return cost <= most ? cost : most * (2 - most / cost);
}

/** How much a fight of each act weighs in a deck's worth: what a run is lost to lies late, and every run that gets there meets the one fight of the last. */
const WEIGHS: Readonly<Record<number, number>> = { 1: 0.5, 2: 1, 3: 1, 4: 6 };

const worths = new WeakMap<Game["content"], Map<string, number>>();
const KEPT = 4096;

/** What a deck is worth, in health a fight (core `Mechanic.deckWorth`): what the acts' fights cost it, on the mean, as less than nothing. */
export function lineDeckWorth(game: Game, deck: readonly DeckCard[]): number {
  let by = worths.get(game.content);
  if (by === undefined) worths.set(game.content, (by = new Map()));
  const key = deck.map((c) => `${c.card as string}${c.upgraded ? "+" : ""}`).sort().join();
  const known = by.get(key);
  if (known !== undefined) return known;
  if (by.size > KEPT) by.clear();
  const turn = turnOf(game, deck);
  let cost = 0;
  let weigh = 0;
  for (const s of standsOf(game)) {
    const w = WEIGHS[s.act] ?? 0;
    cost += w * costsHer(game, turn, s);
    weigh += w;
  }
  const v = (weigh === 0 ? 0 : -cost / weigh) + deck.reduce((n, c) => n + (OWN[c.card as string] ?? 0), 0);
  by.set(key, v);
  return v;
}

/** A card's id as this file takes it from a list of names. */
export const deckOfNames = (names: readonly string[]): DeckCard[] => names.map((c) => ({ card: c.replace("+", "") as CardId, upgraded: c.endsWith("+") }));
