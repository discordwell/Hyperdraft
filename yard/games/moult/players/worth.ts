// What a fight looks like from where a turn has ended, in her health: how long it still takes at the pace her deck has,
// what the foes do to her in that time, and what she already wears against it. Might is worth the turns it saves, Shell
// what it stops or the Might it can still become, a card that lasts what it adds each turn. The players read it; nothing
// a person sees does.

import type { Amount, CardDef, CardInstance, Count, Effect, EncSim, EnemyDef, EnemyState, Game, StaticMod, Trigger } from "../../../packages/core/src/index.ts";
import { enemyDef, opsIn, touchable, waveSlots } from "../../../packages/core/src/index.ts";
import type { BeastData } from "../mechanics/beasts.ts";
import { drawsBack, stillToCome, madeOf } from "../mechanics/beasts.ts";
import { DRESSED } from "../mechanics/beasts/loy.ts";
import { MOULT } from "../mechanics/kinds.ts";
import type { Fight } from "../mechanics/moult.ts";
import { TUNING, holdsNow, holdsRule, hurlsOf, limbsOf, mightOf, moultCost, oldNext, rules } from "../mechanics/moult.ts";
import { dearIn, kindOf } from "../mechanics/shells.ts";

/** Each turn: damage with no Might, how often Might counts in it, Shell, and energy's worth of anything else. */
export type Rates = { d: number; h: number; b: number; e: number };

/** What a count is in the middle of an ordinary fight, where a card's number hangs on one. */
const USUAL: Readonly<Record<string, number>> = {
  holds: 35, room: 14, shedNow: 8, shedLast: 15, shedMost: 22, shedFight: 45, dropped: 13, droppedFives: 2.4, droppedHalfAgain: 20, stretch: 1.3, stretchFar: 2.2, knocked: 9, knockedAll: 13, halfWorn: 7,
  moultsNow: 0.5, moults: 2.5, moulted: 0.4, limbsLost: 1, limbsLeft: 3, limbsFight: 5, already: 0.5, cast: 14, castTens: 1.2, castHalf: 7, standing: 11, anyCast: 0.8, soft: 0.35, shelled: 0.65,
  slips: 0.3, grips: 0.7, coming: 13, hitsComing: 2, aimCracked: 0.4, aimNext: 6, numb: 0.5, came: 10, mightBack: 4, fits: 1, winded: 0, block: 14, blow: 11, blows: 13, playedThisTurn: 2, energy: 1.2, inHand: 3, exhausted: 2, turn: 3, enemies: 1.6,
};
/** Of a turn, how often a lasting card's answer comes. */
const OFTEN: Readonly<Record<string, number>> = {
  moulted: 0.6, limb: 0.35, regrown: 0.35, missed: 0.4, hurt: 0.8, broken: 0.5, shrugged: 1.2, gone: 0.8, castBroken: 0.2, toppled: 0.2, ate: 0.2, shell: 1.4, over: 0.4, comes: 0.35, dusk: 0.9, turnStart: 1, turnEnd: 1, enemyDefeated: 0.25,
};
/** What a rule of hers that holds is worth a turn, in energy; -: it costs her. */
const RULES: Readonly<Record<string, number>> = {
  moults: 0.7, freeMoult: 0.6, strained: -0.2, rate: 1.2, keeps: 0.6, holds: 0.1, noShell: 0, riveted: 0, dear: 0, barely: 0, unhealed: -0.1, worse: 0.1, often: 0.3, firstFree: 0.5, per: 0.5, softCheap: 0.8, softHurt: -0.6, softFree: 0.4, nest: 0.5, nestKnocked: 0.4, milk: 0.3, oil: 0.5, spare: 0.3, wedge: 0.1, stout: 0.3, unsmelt: 0.5, sets: 0.25, handless: 0.45, unwinds: 0.25, holed: 0.7,
};

type N = { readonly n: number; readonly m: number };
const ofCount = (c: Count): string => ("of" in c && typeof c.of === "string" ? c.of : c.count);
/** An amount as a flat number and how many times Might counts in it. */
const num = (a: Amount): N => (typeof a === "number" ? { n: a, m: 0 } : ofCount(a.of) === "might" ? { n: a.base, m: a.per } : { n: a.base + a.per * (USUAL[ofCount(a.of)] ?? 1), m: 0 });

function add(r: Rates, effect: Effect, times: number): void {
  for (const op of effect) {
    switch (op.op) {
      case "damage": {
        if (op.target.sel === "player") break;
        const a = num(op.amount), k = num(op.times).n * times * (op.target.sel === "allEnemies" ? 1.35 : 1);
        r.d += a.n * k;
        r.h += (1 + a.m) * k;
        break;
      }
      case "block": { const a = num(op.amount); r.b += a.n * times + a.m * 3 * times; break; }
      case "draw": r.e += 0.45 * Math.min(5, num(op.n).n) * times; break;
      case "gainEnergy": r.e += num(op.n).n * times; break;
      case "gainGrit": r.e += 0.9 * Math.min(6, num(op.n).n + 3 * num(op.n).m) * times; break;
      case "heal": r.b += num(op.amount).n * times; break;
      case "applyStatus": {
        const mine = op.target.sel === "player", k = num(op.stacks).n * times * (op.target.sel === "allEnemies" ? 1.35 : 1);
        if (op.status === "bleeding") { if (mine) r.b -= k * 2; else r.d += k * 1.7; } else r.e += (mine ? -0.5 : 0.5) * k;
        break;
      }
      case "delay": add(r, op.effect, 0.8 * times * Math.min(3, op.turns ?? 1)); break;
      case "repeat": add(r, op.effect, times * num(op.times).n); break;
      case "if": add(r, op.then, 0.55 * times); add(r, op.else, 0.45 * times); break;
      case "changeIntent": r.b += 11 * times; break;
      case "mech": {
        if (op.id !== MOULT) break;
        const a = num(op.n), n = a.n;
        switch (op.ev) {
          case "pierce": r.d += n * times; r.h += (1 + a.m) * times; break;
          case "pierceAll": r.d += 1.35 * n * times; r.h += 1.35 * (1 + a.m) * times; break;
          case "eyes": case "eyesHalf": r.b += 0.75 * n * times; break;
          case "moultAt": r.e += 1.5 * times; break;
          case "moultAgain": break;
          case "shedHalf": r.e += (n === 3 ? 1.2 : 0.6) * times; break;
          case "decoy": r.b += (n === 2 ? 18 : 13) * times; break;
          case "straps": r.e += 0.5 * times; break;
          case "holdsAtMost": r.b -= 4 * times; break;
          case "buckram": r.b += (n + 2) * times; break;
          case "elbow": case "elbowEach": r.e += 0.35 * n * times; break;
          case "hold": r.d += n * 1.8 * times; r.h += 1.8 * times; break;
          case "holdMore": r.d += n * 3 * times; r.h += 1.8 * times; break;
          case "wearKeep": r.b += 1.1 * (USUAL["cast"] ?? 0) * times; break;
          case "chip": r.b -= 1 * times; break;
          case "bait": case "feed": r.b += 11 * times; break;
          case "baitHurt": r.b += 11 * times; r.d += 6 * times; break;
          case "feedAll": r.b += 15 * times; break;
          case "hitBack": case "jab": r.d += n * times; r.h += times; break;
          case "jabAll": r.d += 1.35 * n * times; r.h += 1.35 * times; break;
          case "again": r.d += 9 * n * times; r.h += n * times; break;
          case "twice": r.d += 6 * n * times; r.h += n * times; break;
          case "rope": r.d += 12 * times; r.h += 2 * times; break;
          case "mightGone": r.e -= 1.6 * times; break;
          case "mightHalf": r.e -= 0.8 * times; break;
          case "smell": r.b -= 3 * times; break;
          case "endTurn": r.e += 0.5 * times; break;
          case "dropCast": r.b += 2 * times; break;
          case "gripMight": r.d += 3 * n * times; r.h += 2.5 * times; break;
          case "moult": r.e += times; break;
          case "putOff": r.b += 10 * times; break;
          case "slip": r.b += 7 * n * times; break;
          case "stand": r.b += 0.7 * (USUAL["cast"] ?? 0) * n * times; break;
          case "topple": r.d += (USUAL["cast"] ?? 0) * n * 1.35 * times; break;
          case "wear": r.b += 0.8 * (USUAL["cast"] ?? 0) * times; break;
          case "grip": r.d += 3 * n * times; break;
          case "strip": r.b -= 0.6 * n * times; break;
          case "stripAll": r.b -= 6 * times; break;
          case "limb": r.e -= 0.35 * n * times; break;
          case "regrow": r.e += 0.35 * n * times; break;
          case "prop": r.b += 0.7 * n * times; break;
          case "gets": r.e += 1.4 * n * times; break;
          case "props": r.b += 0.7 * n * times; break;
          case "mightBack": r.b += 14 * times; break;
          case "bothMoves": break;
          case "bothMovesAll": r.e += 0.2 * times; break;
          case "missedMe": r.e += (n === 3 ? 2.2 : 1.4) * times; break;
          // The dearest attack of the hand, for nothing, and out of her hands.
          case "putsIn": r.d += (n > 1 ? 17 : 12) * times; break;
          case "wind": r.e += (n === 10 ? 2 : 1.1) * times; break;
          case "react": case "most": break;
          default: r.e += 0.35 * times;
        }
        break;
      }
      default: r.e += 0.3 * times;
    }
  }
}
const none = (): Rates => ({ d: 0, h: 0, b: 0, e: 0 });

const kept = new WeakMap<CardDef, (Rates & { readonly cost: number })[]>();
/** What one play of a card gives, or, of a card that lasts, what it gives each turn it is in play. */
export function cardRates(def: CardDef, up: boolean): Rates & { readonly cost: number } {
  let both = kept.get(def);
  if (both === undefined) {
    both = [false, true].map((u) => {
      const r = none();
      if (def.type === "junk") return { ...r, cost: 0 };
      const face = u ? def.upgraded : def.base;
      if (def.type === "habit") {
        const { passives } = u ? def.upgraded : def.base;
        parts(r, passives.triggers, passives.statics);
      } else add(r, face.effect, 1);
      return { ...r, cost: Math.max(0, face.cost) };
    });
    kept.set(def, both);
  }
  return both[up ? 1 : 0]!;
}
function parts(r: Rates, triggers: readonly Trigger[], statics: readonly StaticMod[]): void {
  for (const t of triggers) {
    const on = (t.on === "mech" ? (t as unknown as { ev: string }).ev : t.on) as string;
    add(r, t.effect, (OFTEN[on] ?? 0.4) * (t.when === null ? 1 : 0.5));
  }
  for (const s of statics) {
    if (s.mod === "mech") r.e += RULES[s.of] === undefined ? 0.4 : s.of === "holds" ? 0.04 * s.n : RULES[s.of]!;
    else if (s.mod === "energyPerTurn") r.e += s.delta;
    else if (s.mod === "drawPerTurn") r.e += 0.45 * s.delta;
  }
}

let last: { readonly game: Game; readonly deck: readonly CardInstance[]; readonly relics: number; readonly r: Rates } | null = null;
/** A turn of the whole deck: five cards of it on three energy, what is in play added elsewhere. */
export function deckRates(es: EncSim): Rates {
  const deck = Object.values(es.run.deck);
  if (last !== null && last.game === es.game && last.relics === es.run.relics.length && last.deck.length === deck.length && deck.every((c, i) => c === last!.deck[i])) return last.r;
  const all = none();
  let cost = 0, cards = 0;
  for (const c of deck) {
    const def = es.game.content.cards[c.card]!;
    if (def.type !== "junk" && "favor" in def && def.favor === true) continue;
    cards++;
    if (def.type === "habit") continue;
    const x = cardRates(def, c.tier > 0);
    all.d += x.d; all.h += x.h; all.b += x.b; all.e += x.e; cost += x.cost;
  }
  for (const id of es.run.relics) { const p = es.game.content.relics[id]?.passives; if (p !== undefined) parts(all, [], p.statics.filter((s) => s.mod !== "energyPerTurn")); }
  const hand = 5 / Math.max(5, cards);
  // What there is no energy for is not played; the best of a hand is.
  const share = Math.min(1, (3 + 0.6 * all.e * hand) / Math.max(0.1, cost * hand)) * 1.12;
  const more = 1 + Math.max(-0.2, Math.min(1, (all.e * hand) / 5));
  const r: Rates = { d: Math.max(4, all.d * hand * share * more), h: Math.max(0.8, all.h * hand * share * more), b: Math.max(0, all.b * hand * share * more), e: 0 };
  last = { game: es.game, deck, relics: es.run.relics.length, r };
  return r;
}

type Own = { made: Record<string, number>; n: number; in: boolean; done: boolean; more: number };
type Kept = Fight & { beasts?: { foes: Record<string, Own>; glued: readonly unknown[] } };

type Known = { readonly r: Record<string, number>; readonly mine: Own | undefined; readonly turn: number; /** A move that stands outside its round, as it would land now. */ readonly of: (move: string) => number };
/** What a rule does to her a turn that the foe's round of moves does not say. */
const BEYOND: Readonly<Record<string, (k: Known) => number>> = {
  pit: ({ mine }) => 6 + (mine?.n ?? 0) * 3 + (mine?.more ?? 0),
  throws: () => 4,
  buries: () => 1,
  lid: ({ mine }) => (mine?.done === true ? 0 : 1),
  // The Hasp: the Men cut whoever is Soft, and from their turn on anybody; the Earwig has to be hit to be won against, and then it turns.
  waits: ({ r, turn, of }) => (turn >= r["until"]! ? 1 : 0.5) * of("opens"),
  broods: ({ of }) => (of("pincers") + of("nips")) / 2,
  // The King: what is loaded is fired in the end; a louse not hit is stronger each turn; what has fastened stays.
  loads: ({ r }) => r["n"]!,
  barbers: ({ of }) => 0.4 * of("razor"),
  sews: () => 4,
  drinks: ({ r }) => 1.2 * r["might"]!,
  begs: ({ r, mine }) => (mine?.in === true ? r["n"]! + r["more"]! * ((mine.made["sucks"] ?? 0) + 1.5) : 0),
  roots: ({ r, mine }) => (mine?.in === true ? r["n"]! + r["more"]! * ((mine.made["feeds"] ?? 0) + 1.5) : 0),
};
/** What stands there and need not be felled: it goes when the others have. */
const PROPS: ReadonlySet<string> = new Set(["suit", "empty", "scratches"]);

type Order = { readonly id: string; readonly hits: readonly { readonly n: number; readonly times: number }[] }[];
const orders = { regular: new WeakMap<object, Order>(), hard: new WeakMap<object, Order>() };
/** The round of its moves, each by the hits in it. */
function orderOf(es: EncSim, def: EnemyDef): Order {
  let order = orders[es.run.difficulty].get(def);
  if (order === undefined) {
    const { then } = def.pattern;
    const ids = then.kind === "cycle" ? then.order : def.pattern.actions.map((a) => a.id);
    order = ids.map((id) => {
      const a = def.pattern.actions.find((x) => x.id === id)!;
      return { id: id as string, hits: opsIn(madeOf(es, a)).flatMap((op) => (op.op === "attack" ? [{ n: num(op.amount).n, times: num(op.times).n }] : [])) };
    });
    orders[es.run.difficulty].set(def, order);
  }
  return order;
}
/** What it does to her in a turn, over the round of its moves, as it has grown so far. */
export function threat(es: EncSim, e: EnemyState, s: Kept): number {
  const def = enemyDef(es.game.content, e.enemy), order = orderOf(es, def);
  const data = def.mech?.[MOULT] as unknown as BeastData | undefined;
  const mine = s.beasts?.foes[e.uid];
  const grit = (e.statuses as { grit: number }).grit;
  let sum = 0;
  for (const m of order) for (const h of m.hits) sum += (h.n + grit + (data?.grows[m.id] ?? 0) * ((mine?.made[m.id] ?? 0) + 0.7)) * h.times;
  let mean = sum / order.length;
  const of = (move: string): number => lands(es, def, e, s, move);
  for (const r of data?.rules ?? []) {
    mean += BEYOND[r.is]?.({ r: r as unknown as Record<string, number>, mine, turn: es.enc.turn, of }) ?? 0;
    if (r.is === "dresses" && mine?.in === true) mean = Math.max(mean, 15);
  }
  return mean;
}
/** What a move does to her as it would land now: its number, its Might, what it has grown by. */
function lands(es: EncSim, def: EnemyDef, e: EnemyState, s: Kept, move: string): number {
  const a = def.pattern.actions.find((x) => x.id === move), { grit } = e.statuses as { grit: number };
  const data = def.mech?.[MOULT] as unknown as BeastData | undefined, made = s.beasts?.foes[e.uid]?.made[move] ?? 0;
  return a === undefined ? 0 : opsIn(madeOf(es, a)).reduce((n, op) => (op.op === "attack" ? n + (num(op.amount).n + grit + (data?.grows[move] ?? 0) * made) * num(op.times).n : n), 0);
}
/** The blow it has drawn back and shows for the turn to come; 0 where it has drawn none. */
function blowDrawn(es: EncSim, e: EnemyState, s: Kept): number {
  const def = enemyDef(es.game.content, e.enemy), { then, opener } = def.pattern, i = e.cursor.taken - 2;
  if (i < 0 || then.kind !== "cycle" || e.intent === null) return 0;
  const before = opener[i] ?? then.order[(((i - opener.length) % then.order.length) + then.order.length) % then.order.length];
  const was = def.pattern.actions.find((x) => x.id === before);
  return was !== undefined && drawsBack(was) ? lands(es, def, e, s, e.intent.action) : 0;
}
/** The blow a foe has told for a turn some way off, and the Shell it has on by then (`offers`): in how many turns, and how hard. */
function dueBlow(es: EncSim, e: EnemyState, s: Kept): { readonly after: number; readonly n: number; readonly shell: number } | null {
  const r = (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as BeastData | undefined)?.rules.find((x) => x.is === "offers");
  if (r?.is !== "offers") return null;
  const has = s.beasts?.foes[e.uid]?.n ?? 0;
  return { after: r.on - es.enc.turn, n: lands(es, enemyDef(es.game.content, DRESSED as never), e, s, "all") + has, shell: has };
}
/** Health of its own and what stands before it: bodies on its back, a lid still to come. */
function toFell(es: EncSim, e: EnemyState, s: Kept, hit: number): number {
  const data = enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as BeastData | undefined;
  const mine = s.beasts?.foes[e.uid];
  let hp = e.hp + e.block;
  for (const r of data?.rules ?? []) {
    // A body takes a whole hit, however hard.
    if (r.is === "bodies") hp = Math.max(hp, hit) + hit * (mine?.n ?? r.n);
    if (r.is === "lid" && mine?.done !== true) hp += r.shell;
    if (r.is === "halves") hp += r.wears;
  }
  const leak = (e.statuses as { bleeding: number }).bleeding;
  return Math.max(1, hp - 0.8 * Math.min(e.hp, (leak * (leak + 1)) / 2));
}

/** What a turn of her deck comes to on so many cards drawn: on four she still plays her three best, on two whatever they are. */
const PACE = [0.25, 0.35, 0.6, 0.8, 0.94, 1] as const;

/** How a fight still to go adds up: the turns it takes, the health it costs. */
export type Ahead = { readonly turns: number; readonly loss: number };

export function lookAhead(es: EncSim, stays = false): Ahead {
  const s = es.enc.mech![MOULT] as unknown as Kept;
  const p = es.enc.player;
  const st = { ...(p.statuses as unknown as { grit: number; exposed: number; shaken: number; bleeding: number }) };
  // What Ground Beetle lent her goes as her turn ends.
  st.grit -= (s as unknown as { things?: { lent?: number } }).things?.lent ?? 0;
  const r = { ...deckRates(es) };
  for (const uid of es.enc.piles.habits) {
    const c = es.run.deck[uid]!;
    const x = cardRates(es.game.content.cards[c.card]!, c.tier > 0);
    r.d += x.d + (x.e * r.d) / 4; r.h += x.h + (x.e * r.h) / 4; r.b += x.b + (x.e * r.b) / 4;
  }
  for (const g of s.grips) r.d += g.n + (g.might === true ? st.grit : 0);
  for (const g of s.held ?? []) { r.d += 0.7 * (g.n + g.more); r.h += 0.7; }
  // The cards that change a rule: no more Shell; every gain of it shed at once; riveted, no moult and Might for what she wears.
  const shut = holdsRule(es, "riveted"), slips = es.enc.piles.habits.some((uid) => es.run.deck[uid]!.card === ("cant" as never));
  // Riveted, she is paid as each of her turns ends, before the foes knock anything off: for what stands and most of what a turn puts on.
  const rivet = es.enc.piles.habits.map((uid) => es.run.deck[uid]!).find((c) => c.card === ("rivet" as never));
  const grown = slips ? r.b / TUNING.per : shut ? Math.min(holdsNow(s), p.block + 0.7 * r.b) / ((rivet?.tier ?? 0) > 0 ? 3 : 5) : 0;
  if (slips || holdsRule(es, "noShell")) r.b = 0;
  // Barely Felt It: her Might stops so much of the hits that find her Soft, once: over about three turns, of whoever stands.
  const stops = Math.max(0, ...rules(es, "barely")) * st.grit / (3 * Math.max(1, es.enc.enemies.length));
  // No hit over so much: a foe's turn is about 2.3 of them, and it is a turn or two more by the time most of them land.
  const small = s.most == null ? Infinity : 2.3 * (s.most.n + 1.5);
  const hit = r.d / Math.max(1, r.h);
  const mine = s.beasts;
  const boss = es.enc.tier === "boss";
  const casts = castWorth(es);
  const kind = kindOf(es.game), near = touchable(es)[0]?.uid;
  // Where a hit takes 1 whatever its size, all that is counted here as damage is so many hits, and she has so much less to lose.
  const blows = kind.most === null ? 0 : es.enc.enemies.reduce((n, e) => { const o = orderOf(es, enemyDef(es.game.content, e.enemy)); return n + o.reduce((m, { hits }) => m + hits.reduce((k, h) => k + h.times, 0), 0) / Math.max(1, o.length); }, 0);
  const bite = kind.most === null ? 1 : (dearIn(es.game) * kind.most) / Math.max(3, es.enc.enemies.reduce((n, e) => n + threat(es, e, s), 0) / Math.max(0.5, blows));
  const felt = (t: number): number => { const n = Math.min(t, small); return Math.max(0.3 * n, n - stops); };
  const foes = es.enc.enemies.filter((e) => (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as BeastData | undefined)?.rules.some((r) => PROPS.has(r.is)) !== true).map((e) => {
    const x = e.statuses as unknown as { exposed: number; shaken: number };
    return { t: felt(threat(es, e, s)), hp: toFell(es, e, s, hit + st.grit), x, blow: felt(blowDrawn(es, e, s)), due: dueBlow(es, e, s), at: placeIn(es, e), ...(e.uid === near ? { near: true as const } : {}) };
  });
  // What they are still to be once broken: without it a shell broken looks like a new foe called up, and nobody breaks one.
  for (const c of boss || es.enc.tier === "elite" ? stillToCome(es) : []) {
    const as = { ...es.enc.enemies[0]!, uid: -1, enemy: c.enemy, hp: c.hp, block: 0, statuses: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 } } as unknown as EnemyState;
    foes.push({ t: felt(threat(es, as, s)), hp: Math.max(1, c.hp), x: { exposed: 0, shaken: 0 }, blow: 0, due: null, at: null });
  }
  // The first of them to die is buried and three grubs come up: they are on the way while everybody stands, so that a kill does not look like what brings them.
  const digs = (e: EnemyState): boolean => (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as BeastData | undefined)?.rules.some((r) => r.is === "buries") === true;
  const adults = es.enc.enemies.filter((e) => e.enemy !== ("grub" as never));
  if (mine !== undefined && es.enc.enemies.some((e) => digs(e) && (mine.foes[e.uid]?.in === true || (mine.foes[e.uid]?.done !== true && adults.length > 1)))) for (let k = 0; k < 3; k++) foes.push({ t: 4, hp: 11, x: { exposed: 0, shaken: 0 }, blow: 0, due: null, at: null });
  // Those on their way in are counted as standing there, as the sign at the picture's edge says they will be: a room is not won while it is empty.
  const next = es.enc.waves.findIndex((w) => w.came === 0);
  if (next >= 0) for (const { enemy } of waveSlots(es, next)) {
    const def = enemyDef(es.game.content, enemy), as = { uid: -1, enemy, block: 0, statuses: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 } } as unknown as EnemyState;
    foes.push({ t: felt(threat(es, as, s)), hp: es.run.difficulty === "hard" ? (def.hardBaseHp ?? def.hp) : def.hp, x: { exposed: 0, shaken: 0 }, blow: 0, due: null, at: null });
  }
  // Of men in a queue the last goes first: whoever is felled before one behind him heals that one and hands him a better weapon (by hand, 2026-12-24).
  foes.sort((a, b) => (a.at !== null && b.at !== null ? b.at - a.at : b.t / b.hp - a.t / a.hp));

  // A limb lost and a card glued are each a card not drawn, until she climbs out: soon with Shell on, later without.
  const drawn = Math.max(0, 5 - (holdsRule(es, "handless") ? 0 : Math.max(0, s.lost - s.spared)) - (mine?.glued.length ?? 0)), thins = PACE[drawn]!, lasts = p.block >= TUNING.per ? 1.5 : 3;
  /** The fight from here with this much Might and Shell, `late` turns spent on it first, her hand as thin as it is or whole again. */
  const from = (might: number, shell: number, late: number, pace: number, { thrown = 0, piled = 0 }: { readonly thrown?: number; readonly piled?: number } = {}): Ahead => {
    let deals = Math.max(3, r.d + might * r.h);
    // What she puts on she throws sooner or later; and with other limbs than three, so many cards more or fewer are played.
    if (kind.throws > 0) deals += 0.5 * kind.throws * r.b;
    if (kind.runs) deals *= Math.min(2, limbsOf(s) / 3) ** 0.8;
    if (grown > 0) deals += 0.5 * grown * r.h * Math.min(8, foes.reduce((n, f) => n + f.hp, 0) / deals);
    const left = (f: (typeof foes)[number]): number => (thrown > 0 && f.near === true ? Math.max(0, f.hp - thrown) : f.hp);
    const all0 = foes.reduce((n, f) => n + left(f), 0) / deals;
    let turns = late + Math.min(all0 * (1 / pace - 1), lasts * (1 - pace)), loss = 0;
    for (const f of foes) {
      const hp = left(f);
      turns += Math.max(0, hp - 0.33 * deals * Math.min(f.x.exposed, hp / deals)) / deals;
      loss += f.t * Math.max(0, turns - 0.35) - 0.33 * f.t * Math.min(f.x.shaken, turns);
      // A blow drawn back lands next turn, unless it is felled first.
      if (f.due !== null && turns > f.due.after - 0.65) { turns += f.due.shell / deals; loss += Math.max(0, f.due.n - f.t) * Math.min(1, turns - f.due.after + 0.65); }
      if (f.blow > f.t) loss += (f.blow - f.t) * Math.max(0, Math.min(1, turns - 0.35));
    }
    const all = foes.reduce((n, f) => n + f.t, 0);
    // Past turn 5 every foe grows by 2 a turn and more, a boss past turn 12 (beasts.ts).
    { const calm = boss ? 13 : 6, over = Math.max(0, es.enc.turn + turns - calm), had = Math.max(0, es.enc.turn - calm); loss += 1.3 * (boss ? 1 : foes.length) * Math.max(0, (over * over - had * had) / 2); }
    if (st.shaken > 0) turns += 0.33 * Math.min(st.shaken, turns);
    if (st.exposed > 0) loss += 0.5 * all * Math.min(Math.max(0, st.exposed - 1), turns);
    loss += (st.bleeding * (st.bleeding + 1)) / 2;
    const stood = kind.piles ? Math.min((s.stand?.hp ?? 0) + piled, Math.max(0, loss - 0.85 * shell)) : (s.stand?.hp ?? 0);
    const stops = 0.85 * Math.min(shell, loss) + 0.75 * stood + (turns > 0.6 ? (p.block >= TUNING.per ? 0.5 : 0.2) * Math.min(24, s.eyes) + 7 * (s.eyesHalf ?? []).length + 9 * (s.decoys ?? []).length : 0) + (s.stand !== null ? 4 * (s.roped ?? 0) : 0) + Math.min(s.slip, turns * foes.length) * 0.7 * Math.min(12, all / Math.max(1, foes.length)) + 0.85 * r.b * Math.max(0, turns - 0.3 - (1 - pace) * Math.min(turns, lasts)) + casts * Math.min(1, turns / 2);
    return { turns, loss: (loss - stops) * bite };
  };
  const now = from(st.grit, p.block, 0, thins);
  if (p.block < TUNING.per || shut || stays) return now;
  // What stands on her then is still on from last turn, all of it, unless a Vinegaroon has sprayed her.
  const out = from(st.grit + mightOf(es, s as never, p.block, TUNING.per, oldNext(s as never, p.block)), 0, 0.33 * moultCost(es), 1, { thrown: hurlsOf(es, s as never, p.block, TUNING.per, oldNext(s as never, p.block)), ...(kind.piles ? { piled: p.block } : {}) });
  return out.loss < now.loss ? out : now;
}

export type Temper = { readonly death: number; readonly boss: boolean; /** It sees this turn's numbers and nothing behind them. */ readonly plain?: boolean; /** It never climbs out: what stands on her is no Might to come. */ readonly stays?: boolean };
/** A state after a turn has ended, in health. A turn more is dearer the longer the fight has gone on: whoever stands safe behind Shell and Slips would otherwise stand there for ever. */
export function worthOf(es: EncSim, t: Temper): number {
  const hp = es.run.hp * dearIn(es.game);
  if (t.plain === true) return atSight(es);
  // No turn's end may be worth more than having won: a player who gains by the fight going on never ends it.
  if (es.enc.outcome === "victory") return 6 + (t.boss ? 0.55 : 1) * hp;
  if (es.enc.outcome !== null || hp <= 0) return -t.death;
  const { turns, loss } = lookAhead(es, t.stays);
  const goes = loss > 8 ? loss : 8 * Math.exp((loss - 8) / 14);
  const left = hp - goes;
  const dies = 1 / (1 + Math.exp(left / (4 + 0.18 * goes)));
  const worth = (t.boss ? 0.45 : 1) * Math.max(left, -10) - (0.8 + 0.25 * Math.max(0, es.enc.turn - 6)) * turns - t.death * dies + (t.boss ? 0.1 * hp : 0);
  // No living end of a turn may be worth less than being dead, not even with a jar spent on it: she ended turns with three Plates in her hand and died of a blow they stop (2026-12-23).
  const least = t.death - LAST, low = least - 5;
  return worth >= -low ? worth : -low - 5 * (1 - Math.exp((worth + low) / 12));
}
/** How much more any life is worth than none: more than the dearest jar. */
const LAST = 10;

/** What a first run makes of the same: the health she has, the health they have, who fell, the numbers on her. */
function atSight(es: EncSim): number {
  if (es.enc.outcome === "victory") return 500 + es.run.hp;
  if (es.enc.outcome !== null || es.run.hp <= 0) return -500;
  const { grit } = es.enc.player.statuses as unknown as { grit: number };
  const s = es.enc.mech![MOULT] as unknown as Kept;
  let left = 0;
  for (const e of es.enc.enemies) left += e.hp + 0.7 * e.block + 5 + 5 * (e.enemy === ("corpse_carrier" as never) ? (s.beasts?.foes[e.uid]?.n ?? 0) : 0);
  return es.run.hp * dearIn(es.game) - 0.62 * left + 0.3 * (es.enc.player.block + (kindOf(es.game).piles ? Math.min(40, s.stand?.hp ?? 0) : 0)) + 1.6 * grit + 5 * es.enc.piles.habits.length + 0.25 * s.eyes - 1.5 * s.lost;
}

/** Where a man stands in a queue, the first at 0; null for whoever is in none. */
const placeIn = (es: EncSim, e: EnemyState): number | null =>
  (enemyDef(es.game.content, e.enemy).mech?.[MOULT] as unknown as BeastData | undefined)?.rules.reduce<number | null>((n, r) => (r.is === "queues" ? r.at : n), null) ?? null;

/** Cards of the deck that use a cast, against what lies there. */
function castWorth(es: EncSim): number {
  const { cast } = es.enc.mech![MOULT] as unknown as Fight;
  if (cast <= 0) return 0;
  let users = 0;
  for (const c of Object.values(es.run.deck)) if (CASTS.has(c.card)) users++;
  return 0.02 * cast + 0.09 * Math.min(3, users) * Math.min(cast, 30);
}
const CASTS: ReadonlySet<string> = new Set(["claw", "worry", "eat", "stand", "climb", "rope", "topple", "loaded"]);
