// What a card or a relic is worth to a deck, for the players that measure the game: what it does in a fight, in health,
// read from its data and from what the rest of the deck sets off and counts. Guesses from the rules, set against runs
// (docs/yard/mothlight/cards.md); nothing a person sees reads it.

import type { Amount, CardDef, CardId, Condition, Count, Effect, EncSim, Game, Passives, Prices, RelicId, StaticMod } from "../../../packages/core/src/index.ts";
import type { CardData, CountOf, Does, Happened, Rule } from "./kinds.ts";
import { WICK } from "./kinds.ts";

/** What a number comes to where a card is played, by the name of its count. */
type Means = Record<string, number>;
/** What one play of a card gives: health, and what it sets off, which the deck may pay for. */
type Tally = { hp: number; draw: number; energy: number } & Partial<Record<Happened | "line" | "burn" | "bleed" | "blockSum" | "flameSum" | "hits", number>>;
type Face = { readonly def: CardDef; readonly up: 0 | 1; readonly cost: number; readonly effect: Effect; readonly once: boolean; readonly stays: boolean; readonly passives: Passives | null; readonly data: CardData | null };
/** What the deck pays and counts, as far as it is known: read twice, the second time with the first's numbers. */
type Deck = {
  readonly means: Means;
  /** One of each thing: a card drawn, an energy, a Flame, a hit's damage, a point of Block. */
  readonly draw: number; readonly energy: number; readonly flame: number;
  readonly turns: number; readonly plays: number; readonly seen: number; readonly size: number; readonly foes: number;
  /** What the deck's Powers and relics give each time something happens, and how often it happens a turn. */
  readonly pays: Partial<Record<Happened | "line", number>>;
  readonly rate: Partial<Record<Happened | "line", number>>;
  /** The worth of an average card of the deck as it is played; of what a burned one does. */
  readonly play: number;
  readonly burnWords: number;
};

const DMG = 0.75;
const BLOCK = 0.75;
/** The turns of the fights that decide a run. */
const TURNS = 4.5;
const EVENTS = ["catch", "burned", "marked", "flame", "block", "cardBlock", "played", "free", "drew", "dusk", "line"] as const;

const nameOf = (c: Count): string => (c.count === "mech" ? c.of : c.count === "statusStacks" ? c.status : c.count);
const mean = (c: Count, d: Deck, own: Means): number => {
  const name = nameOf(c);
  // What a card did itself a moment before is what it says, not what the deck does.
  if (name === "dropped" || name === "burnt" || name === "burntCost" || name === "out") return own[name] ?? 1;
  return (own["=" + name] ?? d.means[name] ?? 1) + (own[name === "allBleeding" ? "bleeding" : name] ?? 0);
};
const amount = (a: Amount, d: Deck, own: Means): number => (typeof a === "number" ? a : a.base + a.per * mean(a.of, d, own));
const step = (z: number): number => 1 / (1 + Math.exp(-z));

/** How often a condition holds where its card is played. */
function share(c: Condition | null, d: Deck, own: Means): number {
  if (c === null) return 1;
  if (c.cond === "targetDefeated") return 0.35;
  if (c.cond !== "compare") return 0.5;
  const name = nameOf(c.of);
  const m = mean(c.of, d, own);
  if (name === "spark" || name === "near" || name === "pileEmpty" || name === "cocoon") return Math.min(1, m);
  if ("exactly" in c) return name === "lights" ? (c.exactly === 0 ? Math.exp(-m) : 1 - Math.exp(-m)) : name === "energy" ? 0.4 : name === "playedThisTurn" && c.exactly > 1 ? step(d.plays - c.exactly + 0.5) : 0.4;
  return "atLeast" in c ? step((m - c.atLeast + 0.5) * (6 / (c.atLeast + 3))) : step((c.atMost - m + 0.5) * 1.5);
}

/** What n Bleeding still does before its foe falls: two turns of it, and half of a third. */
const bleeding = (n: number): number => Math.max(0, n) + Math.max(0, n - 1) + Math.max(0, n - 2) / 2;

function fires(t: Tally, ev: Happened | "line", n: number, d: Deck): void {
  if (n <= 0) return;
  t[ev] = (t[ev] ?? 0) + n;
  t.hp += n * (d.pays[ev] ?? 0);
}

/** Burns n cards of the deck: each is a card the hand could spare, or one that is better burned. */
function burns(t: Tally, n: number, d: Deck, own: Means, chosen: boolean): void {
  own["burnt"] = n;
  own["burntCost"] = n * 1.1;
  own["exhausted"] = (own["exhausted"] ?? 0) + n;
  t.burn = (t.burn ?? 0) + n;
  fires(t, "burned", n, d);
  t.hp += n * d.burnWords * (chosen ? 1.8 : 1) - (chosen ? 0.25 * d.draw * n : 0);
}

function mech(ev: Does, n: number, t: Tally, d: Deck, own: Means, by: "card" | "power", mult: number): void {
  const m = d.means;
  switch (ev) {
    case "catch": own["caught"] = (own["caught"] ?? 0) + n; return fires(t, "catch", n * mult, d);
    // It leaves 1 energy, where the wick lights as the turn ends.
    case "spend": t.energy -= m["spent"]! * mult; t.hp += d.flame * 2 * 0.4 * mult; return fires(t, "catch", mult, d);
    case "burn": return burns(t, n * mult, d, own, true);
    case "burnUpTo": return burns(t, Math.min(n, n > 10 ? 3 : n * 0.8) * mult, d, own, true);
    case "burnHand": return burns(t, 3 * mult, d, own, true);
    case "burnTop": return burns(t, Math.max(1, n) * mult, d, own, false);
    case "firefly": {
      const count = n * mult;
      t.hp += count * (3 + (m["brighter"] ?? 0) + (m["grit"] ?? 0)) * DMG * 0.95;
      t.hits = (t.hits ?? 0) + count;
      for (const e of ["played", "free", "burned"] as const) fires(t, e, count, d);
      return;
    }
    case "brighter": t.hp += n * 1.2 * DMG * d.turns * 0.5 * Math.max(1, m["fireflies"] ?? 0) * mult; return;
    case "shadow": t.draw -= n * 0.7 * mult; return;
    case "cover": t.hp += (n === 2 ? 4 : 2.5) * mult; return;
    case "putOut": own["out"] = Math.min(n, m["lights"] ?? 1); t.hp -= (n > 1 ? 2.5 : 1.5) * mult; return;
    case "putOutOrHurt": t.hp -= 3 * mult; return;
    case "drop": own["dropped"] = (own["=block"] ?? m["block"]!) * 0.8; t.hp -= own["dropped"] * BLOCK * 0.8 * mult; return;
    case "lose": t.hp -= n * d.flame * 0.6 * mult; return;
    case "raft": t.hp += Math.min(14, m["block"]! + (own["block"] ?? 0)) * BLOCK * 0.45 * n * mult; return;
    case "wave": t.hp += Math.min(12, m["block"]! + (own["block"] ?? 0)) * DMG * 0.8 * n * mult; return;
    case "calm": t.hp += (m["block"]! * 0.4 + d.draw) * mult; return;
    case "bleed": t.hp += (m["bleeding"]! + (own["bleeding"] ?? 0)) * DMG * mult; return;
    case "bleedAll": t.hp += (m["bleeding"]! + (own["bleeding"] ?? 0)) * DMG * d.foes * mult; return;
    case "give": t.hp += 1.5 * mult; return fires(t, "marked", 0.3 * mult, d);
    case "giveAll": t.hp += 2.5 * mult; return fires(t, "marked", 0.5 * mult, d);
    case "spread": t.hp += (d.foes - 1) * (3 + bleeding(m["bleeding"]! + (own["bleeding"] ?? 0)) * DMG) * mult; return fires(t, "marked", (d.foes - 1) * 2 * mult, d);
    case "sting": t.hp += bleeding((own["dealt"] ?? 6) * 0.85) * DMG * mult; t.bleed = (t.bleed ?? 0) + (own["dealt"] ?? 6); return fires(t, "marked", mult, d);
    case "twice": t.hp += (n === 1 ? 1.25 : 2.1) * d.play * mult; return;
    case "spring": t.hp += m["lines"]! * 8 * mult; return;
    case "back": t.hp += 0.35 * d.draw * mult; return;
    case "watch": case "react": case "burned": case "again": case "copy": return;
  }
}

/** Adds what an effect gives, `mult` times. `own` holds what the card itself has already made for its later words. */
function read(effect: Effect, mult: number, t: Tally, d: Deck, own: Means, by: "card" | "power"): void {
  for (const op of effect) {
    switch (op.op) {
      case "damage": {
        const times = amount(op.times, d, own);
        const one = amount(op.amount, d, own) + (by === "card" ? (d.means["grit"] ?? 0) + (own["grit"] ?? 0) + (d.means["red"] ?? 0) * (d.means["bleeding"] ?? 0) : 0);
        const foes = op.target.sel === "allEnemies" ? d.foes : 1;
        own["dealt"] = one * times;
        t.hp += one * times * foes * DMG * mult;
        if (by === "card") t.hits = (t.hits ?? 0) + times * mult;
        break;
      }
      case "block": {
        const n = amount(op.amount, d, own);
        t.hp += n * BLOCK * mult;
        t.blockSum = (t.blockSum ?? 0) + n * mult;
        own["block"] = (own["block"] ?? 0) + n;
        fires(t, "block", mult, d);
        if (by === "card") fires(t, "cardBlock", mult, d);
        break;
      }
      case "draw": {
        const n = Math.min(6, amount(op.n, d, own)) * mult;
        t.draw += n;
        fires(t, "drew", n, d);
        break;
      }
      case "gainEnergy": t.energy += amount(op.n, d, own) * mult; break;
      case "gainGrit": {
        const n = amount(op.n, d, own);
        t.hp += n * d.flame * mult;
        t.flameSum = (t.flameSum ?? 0) + n * mult;
        own["grit"] = (own["grit"] ?? 0) + n;
        fires(t, "flame", mult, d);
        break;
      }
      case "applyStatus": {
        const n = amount(op.stacks, d, own);
        const foes = op.target.sel === "allEnemies" ? d.foes : 1;
        if (op.status === "bleeding") {
          // What it adds to the Bleeding that is there: it lasts longer, and every turn takes more.
          t.hp += (bleeding(n + 1) - 0.5) * DMG * 0.9 * foes * mult;
          t.bleed = (t.bleed ?? 0) + n * mult;
          own["bleeding"] = (own["bleeding"] ?? 0) + n;
        } else t.hp += (op.status === "exposed" ? 2.6 : 3) * Math.min(n, 2) * foes * mult;
        own["differentStatusesOn"] = Math.min(3, (own["differentStatusesOn"] ?? 0) + 0.7);
        if (by === "card") fires(t, "marked", foes * mult, d);
        break;
      }
      case "changeIntent": t.hp += 13 * (op.target.sel === "allEnemies" ? d.foes : 1) * mult; break;
      case "topdeck": t.draw += 0.4 * (typeof op.n === "number" ? op.n : 1) * mult; break;
      case "if": {
        const p = share(op.cond, d, own);
        read(op.then, mult * p, t, d, { ...own }, by);
        read(op.else, mult * (1 - p), t, d, { ...own }, by);
        break;
      }
      case "repeat": read(op.effect, mult * amount(op.times, d, own), t, d, own, by); break;
      case "delay": {
        const turns = Math.min(op.turns ?? 1, 2);
        // It comes only if the fight goes on, and a turn late.
        const times = (turns === 2 ? 1.5 : 0.85) * (d.means["waves"] ?? 1);
        read(op.effect, mult * times, t, d, { ...own, ...(op.fixed === "turnEnd" ? { "=playedThisTurn": Math.max(1.5, d.plays - 0.7) } : {}) }, "power");
        fires(t, "line", mult * turns, d);
        own["lines"] = (own["lines"] ?? 0) + 1;
        break;
      }
      case "mech": mech(op.ev as Does, amount(op.n, d, own), t, d, own, by, mult); break;
      default: t.hp += mult;
    }
  }
}

const none = (): Tally => ({ hp: 0, draw: 0, energy: 0 });
const sum = (t: Tally, d: Deck): number => t.hp + t.draw * d.draw + t.energy * d.energy;

function faceOf(def: CardDef, upgraded: boolean): Face | null {
  if (def.type === "junk") return null;
  const face = upgraded ? def.upgraded : def.base;
  return {
    def, up: upgraded ? 1 : 0, cost: face.cost, effect: face.effect, once: def.type === "habit" || face.keywords.includes("exhaust"), stays: face.keywords.includes("pocket"),
    passives: def.type === "habit" ? (face as typeof face & { readonly passives: Passives }).passives : null, data: (def.mech?.[WICK] as unknown as CardData | undefined) ?? null,
  };
}

/** What a card costs where it is played, after what brings it down. */
function costOf(f: Face, d: Deck): number {
  if ((d.means["boats"] ?? 0) > 0.6) return 0;
  const less = f.data?.sides[f.up].less;
  const mine = less === undefined ? 0 : "by" in less ? amount(less.by, d, {}) : share(less.free, d, {}) * f.cost;
  return Math.max(0, f.cost - mine);
}

/** One play of it, what it sets off by being played included. */
function played(f: Face, d: Deck): Tally {
  const t = none();
  const cost = costOf(f, d);
  // What the turn had left to spend on Block before it; one that stays waits for a turn with more.
  const own: Means = { "=block": 1 + d.means["block"]! * Math.max(0.25, 1 - cost / Math.max(cost + 0.5, d.means["income"]!)) * (f.stays ? 1.35 : 1) };
  read(f.effect, 1, t, d, own, "card");
  fires(t, "played", 1, d);
  if (cost < 0.5) fires(t, "free", 1, d);
  if (f.once && f.passives === null) fires(t, "burned", 1, d);
  if (f.stays) t.hp += 1.5;
  return t;
}

/** The health a turn gives with this much energy and this many cards: as many plays as both allow, the best of what it sees. */
function turn(energy: number, cards: number, d: Deck): number {
  const live = cards * d.means["live"]!;
  const cost = d.means["cost"]!;
  const can = energy / cost;
  const plays = Math.min(live, can) - 0.35 * Math.exp(-Math.abs(live - can));
  return d.play * plays * (1 + 0.35 * Math.max(0, 1 - plays / Math.max(1, live))) + 0.6 * Math.max(0, energy - plays * cost);
}

/** What rules and triggers in play give a turn. */
function standing(p: Passives, d: Deck): number {
  let more = 0;
  let cards = 0;
  for (const s of p.statics) {
    if (s.mod === "energyPerTurn") more += s.delta * share(s.when ?? null, d, {});
    if (s.mod === "drawPerTurn") cards += s.delta * share(s.when ?? null, d, {});
  }
  const income = d.means["income"]!;
  let hp = more === 0 && cards === 0 ? 0 : turn(income + more, d.seen * (1 + cards / 5), d) - turn(income, d.seen, d);
  for (const g of p.triggers) {
    const ev = g.on === "mech" ? (g.ev as Happened) : g.on === "turnEnd" || g.on === "turnStart" ? "dusk" : null;
    if (ev === null) continue;
    const t = none();
    read(g.effect, 1, t, d, ev === "burned" ? {} : ev === "flame" ? { came: 1 } : {}, "power");
    hp += sum(t, d) * share(g.when, d, {}) * (ev === "dusk" ? 1 : (d.rate[ev] ?? 0));
  }
  for (const s of p.statics) hp += held(s, d);
  return hp;
}
function held(s: StaticMod, d: Deck): number {
  switch (s.mod) {
    case "energyPerTurn": case "drawPerTurn": return 0;
    case "energyCarry": return 0.7 * d.energy;
    case "endOfTurnKeep": return (s.which === "all" ? 1.6 : 0.35) * d.draw;
    case "statusesStay": return (d.rate.marked ?? 0) * 5;
    case "mech": return s.id === WICK ? RULES[s.of as Rule](s.n, d) : 0;
    default: return 0;
  }
}

const pay = (d: Deck, ev: Happened | "line"): number => d.pays[ev] ?? 0;
/** What each standing rule gives a turn. A relic that acts once a fight, or between fights, gives its part of that. */
const RULES: { readonly [K in Rule]: (n: number, d: Deck) => number } = {
  asOne: (_n, d) => 0.7 * (pay(d, "catch") + d.means["sparks"]! * 2) + 0.4 * 2 * d.flame,
  boats: (_n, d) => Math.max(0, d.seen - d.plays) * d.play * 0.7 + (d.plays + 1) * pay(d, "burned") + d.seen * pay(d, "free"),
  third: (n, d) => (d.play * (d.plays + (n === 1 ? 1 : 0))) / 3,
  red: (n, d) => n * d.means["bleeding"]! * d.means["hits"]! * DMG,
  waves: (n, d) => (n - 1) * ((d.rate.line ?? 0) * 8),
  lens: (_n, d) => d.means["beams"]! * (d.foes - 1) * 6 * DMG,
  neverLit: (_n, d) => -1.2 - 1.5 * d.means["lightCards"]!,
  fee: () => 0.9,
  stone: () => 0.6,
  limpet: (_n, d) => Math.min(2, d.means["block"]! * 0.12),
  ashpan: (_n, d) => 0.5 + 0.5 * pay(d, "burned") + 1.2 * d.means["junk"]! * d.draw,
  gaff: (_n, d) => (d.rate.marked ?? 0) * 0.8,
  porch: (n, d) => n * d.energy * 0.5,
  blue: () => 0.9,
  whale: (n, d) => n * d.flame * Math.min(0.6, d.means["block"]! / 18),
  reading: () => 1.3,
  dial: (_n, d) => Math.min(1, (d.rate.line ?? 0) * 2.5) * 6,
  star: () => -0.8,
  // A Soot after every win: a draw in ten or so at first, one in three by the end.
  chart: (_n, d) => -0.3 * d.seen * d.draw * (d.means["ashpan"]! > 0 ? 0.2 : 1),
  candle: (n, d) => 0.55 * d.play - 0.5 * n,
};

function readDeck(game: Game, faces: readonly Face[], junk: number, relics: readonly RelicId[], act: number): Deck {
  const size = Math.max(5, faces.length + junk);
  const passives = [...relics.map((r) => ({ p: game.content.relics[r]!.passives, share: 1 })), ...faces.flatMap((f) => (f.passives === null ? [] : [{ p: f.passives, share: Math.min(0.6, (3 * 5) / size) }]))];
  const ruleOf = (of: Rule): number => Math.min(1, passives.reduce((n, { p, share: s }) => n + (p.statics.some((x) => x.mod === "mech" && x.of === of) ? s : 0), 0));
  const names = (id: string): number => faces.filter((f) => f.def.id === `moth_${id}`).length;
  let d: Deck = {
    means: { income: 3, live: 1, cost: 1, block: 6, energy: 1.2, playedThisTurn: 1.3, grit: 1.2, exhausted: 1, bleeding: 1, spark: 0.45, near: 0.7, caught: 0.8, spent: 2, lights: act === 1 ? 0.9 : 1.1, lines: 0.2, differentStatusesOn: 0.4, sparks: 0, hits: 1.5, beams: 0, junk: 0, lightCards: 0, ashpan: 0 },
    draw: 3.5, energy: 5, flame: 3, turns: TURNS, plays: 3, seen: 5, size, foes: 1.45, pays: {}, rate: {}, play: 8, burnWords: 0,
  };
  // Each reading starts from what the last one found: what is paid, what is counted, what a card and an energy are worth.
  for (let pass = 0; pass < 3; pass++) {
    const pays: Deck["pays"] = {};
    for (const { p, share: s } of passives) for (const g of p.triggers) if (g.on === "mech") {
      const t = none();
      const bare: Deck = { ...d, pays: {} };
      read(g.effect, 1, t, bare, { came: 1 }, "power");
      const ev = g.ev as Happened;
      pays[ev] = (pays[ev] ?? 0) + sum(t, d) * share(g.when, d, {}) * s;
    }
    const counted = (name: string): number => {
      // What one more of a count gives the deck's cards that read it, each as often as it is played in a turn.
      const more: Deck = { ...d, means: { ...d.means, [name]: (d.means[name] ?? 0) + 1 } };
      const gain = faces.reduce((n, f) => n + Math.max(0, sum(played(f, more), more) - costOf(f, more) * more.energy - (sum(played(f, d), d) - costOf(f, d) * d.energy)), 0);
      return (gain * d.plays) / size;
    };
    pays.line = Math.min(8, counted("lines") * 0.6);
    pays.burned = (pays.burned ?? 0) + Math.min(6, counted("exhausted") * 0.5 * d.turns * 0.5);
    pays.catch = (pays.catch ?? 0) + Math.min(5, counted("caught") * 0.5);
    pays.played = (pays.played ?? 0) + Math.min(6, counted("playedThisTurn") * 0.5);
    d = { ...d, pays };
    const tallies = faces.map((f) => ({ f, t: played(f, d), cost: costOf(f, d) }));
    const each = (pick: (t: Tally) => number): number => tallies.reduce((n, { t }) => n + pick(t), 0) / size;
    const perTurn = passives.reduce((n, { p, share: s }) => {
      for (const x of p.statics) {
        if (x.mod === "energyPerTurn") n.energy += x.delta * share(x.when ?? null, d, {}) * s;
        if (x.mod === "drawPerTurn") n.draw += x.delta * share(x.when ?? null, d, {}) * s;
        if (x.mod === "energyCarry") n.energy += 0.5;
      }
      return n;
    }, { energy: 0, draw: 0 });
    const hand = game.content.tuning.draw + perTurn.draw;
    const seen = Math.min(10, hand * (1 + Math.min(0.8, each((t) => Math.max(0, t.draw)))));
    const energy = game.content.economy.energy + perTurn.energy + seen * each((t) => Math.max(0, t.energy));
    const cost = tallies.reduce((n, x) => n + x.cost, 0) / Math.max(1, faces.length);
    const live = (seen * faces.length) / size;
    const plays = Math.min(live, energy / Math.max(0.3, cost));
    const often = plays / size;
    const rate: Deck["rate"] = {};
    // A card that burns is played once in a fight.
    const each1 = (f: Face): number => (f.once ? Math.min(often, 0.9 / d.turns) : often);
    for (const ev of EVENTS) rate[ev] = tallies.reduce((n, { f, t }) => n + (t[ev] ?? 0) * each1(f), 0);
    rate.catch = (rate.catch ?? 0) + 0.8;
    rate.flame = (rate.flame ?? 0) + 0.45;
    rate.dusk = 1;
    const flameIn = tallies.reduce((n, { t }) => n + (t.flameSum ?? 0), 0) * often + 0.9;
    const hits = Math.max(0.8, each((t) => t.hits ?? 0) * plays);
    const bleedIn = tallies.reduce((n, { t }) => n + (t.bleed ?? 0), 0) * often;
    const play = 0.5 * d.play + 0.5 * (tallies.reduce((n, { t }) => n + Math.max(0, Math.min(22, sum(t, d))), 0) / Math.max(1, faces.length));
    // Whether energy or cards run out first: the first is worth a play, the other a better choice of one.
    const spare = step(1.2 * (live - energy / Math.max(0.3, cost)));
    d = {
      ...d,
      rate, plays, seen, play,
      draw: Math.max(1.5, Math.min(7, 1.2 + 0.12 * play + 0.75 * play * (1 - spare))),
      energy: Math.max(3, Math.min(8, (0.8 * play * spare) / Math.max(0.7, cost) + counted("energy") * 0.35)),
      flame: Math.min(5, hits * DMG * d.turns * 0.45),
      burnWords: faces.reduce((n, f) => { const w = f.data?.sides[f.up].whenBurns; if (w === undefined) return n; const t = none(); read(w, 1, t, d, {}, "card"); return n + sum(t, d); }, 0) / size,
      means: {
        ...d.means,
        income: energy, live: faces.length / size, cost: Math.max(0.3, cost),
        block: Math.min(30, each((t) => t.blockSum ?? 0) * plays * 0.9),
        energy: Math.max(0.6, Math.min(3, (energy - cost) * 0.45)),
        playedThisTurn: Math.max(0.8, (plays - 1) * 0.65),
        grit: Math.min(8, flameIn * d.turns * 0.35),
        exhausted: Math.min(size * 0.7, (rate.burned ?? 0) * d.turns * 0.55),
        bleeding: Math.min(12, bleedIn * 1.1),
        differentStatusesOn: Math.min(2.2, (rate.marked ?? 0) * 0.45),
        hits, red: ruleOf("red") * 0.7, waves: 1 + ruleOf("waves"), boats: ruleOf("boats"), ashpan: ruleOf("ashpan"),
        spark: Math.min(0.9, 0.5 + 0.25 * ruleOf("asOne")), near: 0.8,
        caught: (rate.catch ?? 0) * 0.65, spent: Math.max(1, energy - 1.6), lines: (rate.line ?? 0) * 0.8,
        sparks: counted("spark"), out: 1, came: 2, keeper: 3 + flameIn * d.turns * 0.35, watched: 1, stayed: 0.9, doubled: 1.8, health: 40, brighter: 0.4 * Math.min(1, names("swarm")), fireflies: names("openjar") + names("swarm") + names("ashmoths") + names("dance"),
        hand: Math.max(1.5, seen - plays * 0.5 - 0.5), pile: Math.max(0, (size - hand) * 0.42), pileEmpty: Math.max(0.1, Math.min(0.8, 1.15 - size / 15)), drawn: seen, deck: size + 3, lacks: 2.4,
        allBleeding: bleedIn * 1.1 * d.foes, twelves: Math.max(0.1, (each((t) => t.blockSum ?? 0) * plays) / 16), burnt: 1, free: 0.8, lastPlays: plays, cocoon: (names("fold") * often) / Math.max(0.2, rate.played ?? 1), burnedBy3: (rate.burned ?? 0) * d.turns * 0.15,
        beams: names("beam") * often, junk: junk / size, lightCards: names("keeper") + names("ends") + names("cover"),
      },
    };
  }
  return d;
}

/** The health in a fight one more of this card gives: its plays less what they cost and the draws it takes. */
function cardWorth(f: Face, d: Deck): number {
  const drawn = Math.max(0.7, (d.turns * d.seen) / (d.size + 1));
  const t = played(f, d);
  const one = sum(t, d) - costOf(f, d) * d.energy;
  if (f.passives !== null) return Math.min(1, drawn) * (one + standing(f.passives, d) * d.turns * 0.5 - d.draw);
  const side = f.data?.sides[f.up];
  // Never played: it waits in the hand for something that burns it.
  if (side?.whenBurns !== undefined) {
    const w = none();
    read(side.whenBurns, 1, w, d, {}, "card");
    const often = Math.min(0.75, (d.rate.burned ?? 0) * 0.3);
    const best = f.def.type !== "junk" && f.def.base.keywords.includes("unplayable") ? 0 : Math.max(0, one);
    return Math.min(1.5, drawn) * (often * sum(w, d) + (1 - often) * best - d.draw);
  }
  // A card that burns is there once, and leaves the draws after it to the rest.
  if (f.once) return Math.min(1, drawn) * (Math.max(one, 0) - d.draw * 0.85);
  return drawn * (Math.max(one, 0) - d.draw);
}

/** A health of a foe's, as the searching player counts it (sim eval.ts `enemyHp`), and what it already counts for a stack of Bleeding. */
const FOE = 0.6;
const COUNTED = 1;

/**
 * What a turn that has ended leaves standing, in health, beside what every game's search counts: what is set for next
 * turn, Bleeding that has turns to run, Block that stays, and burned cards that cards of the deck count.
 */
export function leftStanding(es: EncSim, keeps: boolean): number {
  const { enemies, delayed, player, piles } = es.enc;
  let hp = 0;
  for (const line of delayed) {
    const turns = Math.min(3, line.turns ?? 1);
    hp += (turns === 1 ? 1 : turns === 2 ? 1.6 : 2.2) * ahead(line.effect, enemies.length, Math.max(0, ...enemies.map((e) => e.hp)), player.statuses.grit);
  }
  // Its foe is taken to fall in as many turns as its health is thirties.
  for (const e of enemies) {
    const n = e.statuses.bleeding;
    const life = Math.min(n, Math.max(1, Math.ceil(e.hp / 30)));
    if (n > 0) hp += Math.max(0, FOE * Math.min(e.hp, (life * (2 * n - life + 1)) / 2) - COUNTED * life);
  }
  if (keeps) hp += 0.45 * Math.min(player.block, 24);
  let readers = 0;
  for (const uid of [...piles.unseen, ...piles.window, ...piles.discard]) if (BURNED.has(es.run.deck[uid]!.card)) readers++;
  return hp + Math.min(4, readers) * 0.9 * Math.min(piles.exhausted.length, 12);
}
const BURNED: ReadonlySet<string> = new Set(["ember", "moult", "cinders", "sunrise", "sootfall"].map((k) => `moth_${k}`));

/** What the effect of a line that waits is worth now: its numbers were fixed as it was set. */
function ahead(effect: Effect, foes: number, most: number, flame: number): number {
  let hp = 0;
  const n = (a: Amount): number => (typeof a === "number" ? a : a.base + a.per * 2);
  for (const op of effect) {
    if (op.op === "damage") hp += FOE * 0.9 * Math.min(most, (n(op.amount) + flame) * n(op.times)) * (op.target.sel === "allEnemies" ? foes : 1);
    else if (op.op === "block") hp += 0.6 * n(op.amount);
    else if (op.op === "draw") hp += 2.2 * n(op.n);
    else if (op.op === "gainEnergy") hp += 4 * n(op.n);
    else if (op.op === "gainGrit") hp += 2 * n(op.n);
    else if (op.op === "repeat") hp += n(op.times) * ahead(op.effect, foes, most, flame);
  }
  return hp;
}

/** The price of a gold piece, in health. */
const GOLD = 0.06;

export function pricesOf(game: Game, deck: readonly { readonly card: CardId; readonly upgraded: boolean }[], relics: readonly RelicId[], act: number): Prices {
  const faces = deck.flatMap((c) => faceOf(game.content.cards[c.card]!, c.upgraded) ?? []);
  const d = readDeck(game, faces, deck.length - faces.length, relics, act);
  return {
    gold: GOLD,
    card(id, upgraded) {
      const f = faceOf(game.content.cards[id]!, upgraded);
      return f === null ? -(d.turns * d.seen * d.draw) / (d.size + 1) : cardWorth(f, d);
    },
    relic: (id) => standing(game.content.relics[id]!.passives, d) * d.turns,
  };
}
