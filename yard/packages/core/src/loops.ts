// Loops a deck can play within one turn, counted from card and relic data
// (the maintainer's ruling of 2026-12-03 on loops; part 1 §5 lint 12).
//
// A loop is a set of plays that can repeat: each play costs its energy and
// the card itself, and gives back the energy and cards its text gives, plus
// what relics and Habits add when it is played (a Drink card's drinkPlayed,
// each scry's scried, each draw's cardDrawn, and the scry a relic's
// drinkScries adds to a Drink card's play, form F6). A play's yield is read at its
// best: every `if` takes its better branch and every count its largest
// value, so the lint can only find too much, never miss a loop. Exhaust
// cards never repeat; a Habit or a relic is a passive, never a play. Drinks
// repeat only while some play sets Drunk back down (rule 81).
//
// `loopsIn` finds every set of at most `maxDistinct` cards and relics whose
// plays, repeated in some proportion, give back more energy and more cards
// than they use: the loops that play a whole deck. Loops that only break
// even still repeat, and rule 160 bounds them where a game sets it.

import type { CardFace, Content } from "./content.ts";
import type { CardId, RelicId } from "./ids.ts";
import type { Amount, Count, Effect, StaticMod, Trigger } from "./ops.ts";

/** What one play of a face gives back, at best. */
type PlayYield = {
  /** Energy gained minus the cost. */
  readonly energy: number;
  /** Cards drawn minus the card itself and any put back on the draw pile. */
  readonly cards: number;
  /** Drunk added (rule 80). */
  readonly drink: number;
  /** Drunk this play sets, or null (Black Coffee's 0). */
  readonly setsDrunk: number | null;
  /** Scries the play makes (T5 of the doubled pool): each sets off "whenever you scry" once. */
  readonly scries: number;
  readonly statuses: number;
};

/** A card's face that can be played again and again in one turn, or a passive (relic or Habit). */
type LoopPiece =
  | { readonly piece: "card"; readonly card: CardId; readonly upgraded: boolean; readonly face: CardFace }
  | { readonly piece: "passive"; readonly source: CardId | RelicId; readonly triggers: readonly Trigger[]; readonly drinkScries: boolean };

/** F6: whether these statics make a Drink card's play scry. */
const scriesOnDrink = (statics: readonly StaticMod[]): boolean => statics.some((s) => s.mod === "drinkScries" && s.n > 0);

/** The largest value a count can take inside one turn, for a best-case yield. */
function countBound(content: Content, c: Count): number {
  switch (c.count) {
    case "drunk":
      return content.tuning.drunkCap;
    case "windowSize":
    case "pairedInHand":
      return content.economy.handCap;
    case "differentSymbols":
      return 5;
    case "differentStatusesOn":
      return 4;
    case "playedThisTurn":
      return content.economy.playsPerTurn.limit;
    case "filledSteps":
      return 5;
    case "block":
      // Your Block has no cap (rule 72): read as more than any loop could use, so the lint never misses one on it.
      return 99;
    case "goaded":
      // Whoever swings at you now does so till the turn ends, so the next time round nobody is left to provoke.
      return 0;
    default:
      return 10;
  }
}

function amountBound(content: Content, a: Amount): number {
  if (typeof a === "number") return a;
  return a.base + Math.max(0, a.per) * countBound(content, a.of);
}

type Sum = { energy: number; cards: number; drink: number; setsDrunk: number | null; scries: number; statuses: number };

/** An effect's best yield, `if` taking whichever branch gives more of each. */
function effectYield(content: Content, effect: Effect): Sum {
  const s: Sum = { energy: 0, cards: 0, drink: 0, setsDrunk: null, scries: 0, statuses: 0 };
  for (const op of effect) {
    switch (op.op) {
      case "gainEnergy":
        s.energy += amountBound(content, op.n);
        break;
      case "draw":
        s.cards += amountBound(content, op.n);
        break;
      case "topdeck":
        s.cards -= op.n;
        break;
      case "drink":
        s.drink += op.n;
        break;
      case "setDrunk":
        s.setsDrunk = op.n;
        break;
      case "scry":
        if (amountBound(content, op.n) > 0) s.scries += 1;
        break;
      case "applyStatus":
        s.statuses += 1;
        break;
      case "if": {
        const a = effectYield(content, op.then);
        const b = effectYield(content, op.else);
        s.energy += Math.max(a.energy, b.energy);
        s.cards += Math.max(a.cards, b.cards);
        s.drink += Math.min(a.drink, b.drink);
        s.setsDrunk = a.setsDrunk ?? b.setsDrunk ?? s.setsDrunk;
        s.scries += Math.max(a.scries, b.scries);
        s.statuses += Math.max(a.statuses, b.statuses);
        break;
      }
      default:
        break;
    }
  }
  return s;
}

/** One play of a face with these passives in force; `drinkScries`: a relic's static makes a Drink card's play scry (F6). */
function playYield(content: Content, face: CardFace, passives: readonly Trigger[], drinkScries = false): PlayYield {
  const base = effectYield(content, face.effect);
  const own = drinkScries && base.drink > 0 ? { ...base, scries: base.scries + 1 } : base;
  let energy = own.energy - face.cost;
  let cards = own.cards - 1;
  const add = (effect: Effect, times: number): void => {
    const t = effectYield(content, effect);
    energy += t.energy * times;
    cards += t.cards * times;
  };
  for (const t of passives) {
    if (t.on === "drinkPlayed" && own.drink > 0) add(t.effect, 1);
    else if (t.on === "scried") add(t.effect, own.scries);
    else if ((t.on === "cardDrawn" || t.on === "cardDrawnPaired") && own.cards > 0) add(t.effect, own.cards);
    else if (t.on === "statusApplied" && t.to === "enemy" && t.by === undefined) add(t.effect, own.statuses);
  }
  return { energy, cards, drink: own.drink, setsDrunk: own.setsDrunk, scries: own.scries, statuses: own.statuses };
}

/** Every piece a loop can hold: each face of each card that can be played again in its turn, Habits as passives, and every relic with a trigger. */
function loopPieces(content: Content): LoopPiece[] {
  const out: LoopPiece[] = [];
  for (const card of Object.values(content.cards)) {
    if (card.type === "junk") continue;
    if (card.type === "habit") {
      // A Habit's two faces usually hold the same triggers; each counts once.
      const triggers = [...new Map([...card.base.passives.triggers, ...card.upgraded.passives.triggers].map((t) => [JSON.stringify(t), t])).values()];
      const drinkScries = scriesOnDrink([...card.base.passives.statics, ...card.upgraded.passives.statics]);
      if (triggers.length > 0 || drinkScries) out.push({ piece: "passive", source: card.id, triggers, drinkScries });
      continue;
    }
    for (const upgraded of [false, true]) {
      const face = upgraded ? card.upgraded : card.base;
      if (!face.keywords.some((k) => k === "exhaust" || k === "onceATurn")) out.push({ piece: "card", card: card.id, upgraded, face });
    }
  }
  for (const r of Object.values(content.relics)) {
    const drinkScries = scriesOnDrink(r.passives.statics);
    if (r.passives.triggers.length > 0 || drinkScries) out.push({ piece: "passive", source: r.id, triggers: r.passives.triggers, drinkScries });
  }
  return out;
}

export type LoopYield = {
  /** The cards and relics, by id. */
  readonly pieces: readonly string[];
  /** Plays of each face in one cycle: "under_the_table x1". */
  readonly cycle: readonly string[];
  /** What one cycle gives back. */
  readonly energy: number;
  readonly cards: number;
};

const MAX_COPIES = 4;

/**
 * The shortest cycle of these faces with these passives: plays of each face (0 to
 * MAX_COPIES, at least 2 plays in all, since a card cannot draw itself back
 * while it resolves) that give back more energy and more cards than they use,
 * or with `breakEven`, at least as much of each. Drinks need a play that sets
 * Drunk back: the cycle's Drunk must fit under the cap after each reset.
 */
function bestCycle(content: Content, faces: readonly { readonly key: string; readonly y: PlayYield }[], breakEven: boolean): { cycle: string[]; energy: number; cards: number } | null {
  const n = faces.length;
  const x = new Array<number>(n).fill(0);
  let best: { cycle: string[]; energy: number; cards: number; plays: number } | null = null;
  const cap = content.tuning.drunkCap;
  const visit = (i: number): void => {
    if (i < n) {
      for (let k = 0; k <= MAX_COPIES; k++) {
        x[i] = k;
        visit(i + 1);
      }
      return;
    }
    let plays = 0;
    let energy = 0;
    let cards = 0;
    let drink = 0;
    let room = 0;
    for (let j = 0; j < n; j++) {
      const k = x[j]!;
      if (k === 0) continue;
      const y = faces[j]!.y;
      plays += k;
      energy += k * y.energy;
      cards += k * y.cards;
      drink += k * y.drink;
      if (y.setsDrunk !== null) room += k * (cap - y.setsDrunk);
    }
    if (plays < 2 || drink > room) return;
    const ok = breakEven ? energy >= 0 && cards >= 0 : energy > 0 && cards > 0;
    if (!ok) return;
    // The shortest cycle, then the one that gives back most.
    if (best === null || plays < best.plays || (plays === best.plays && energy + cards > best.energy + best.cards)) {
      best = { cycle: faces.flatMap((f, j) => (x[j]! > 0 ? [`${f.key} x${x[j]}`] : [])), energy, cards, plays };
    }
  };
  visit(0);
  if (best === null) return null;
  const { cycle, energy, cards } = best;
  return { cycle, energy, cards };
}

type Element = { readonly id: string; readonly faces: readonly Extract<LoopPiece, { piece: "card" }>[]; readonly triggers: readonly Trigger[]; readonly drinkScries: boolean };

/** The shortest cycle these elements make together, or null. */
function cycleOf(content: Content, chosen: readonly Element[], breakEven: boolean): LoopYield | null {
  const triggers = chosen.flatMap((e) => e.triggers);
  const drinkScries = chosen.some((e) => e.drinkScries);
  const faces = chosen.flatMap((e) => e.faces.map((f) => ({ key: `${f.card}${f.upgraded ? "+" : ""}`, y: playYield(content, f.face, triggers, drinkScries) })));
  // Some play must give back energy and some play cards, or no cycle can.
  const some = (f: (y: PlayYield) => number) => faces.some((x) => (breakEven ? f(x.y) >= 0 : f(x.y) > 0));
  if (faces.length === 0 || !some((y) => y.energy) || !some((y) => y.cards)) return null;
  const c = bestCycle(content, faces, breakEven);
  return c === null ? null : { pieces: chosen.map((e) => e.id), ...c };
}

function elementsOf(content: Content): Element[] {
  const out = new Map<string, { faces: Extract<LoopPiece, { piece: "card" }>[]; triggers: Trigger[]; drinkScries: boolean }>();
  for (const p of loopPieces(content)) {
    const id = p.piece === "card" ? p.card : p.source;
    const e = out.get(id) ?? { faces: [], triggers: [], drinkScries: false };
    if (p.piece === "card") e.faces.push(p);
    else {
      e.triggers.push(...p.triggers);
      e.drinkScries ||= p.drinkScries;
    }
    out.set(id, e);
  }
  return [...out.entries()].map(([id, e]) => ({ id, ...e }));
}

/**
 * The loop these cards and relics make together (copies of a card count
 * once), or null: its shortest cycle and what that gives back. With
 * `breakEven` false, the cycle must give back more energy and more cards than
 * it uses; with it true, at least as much.
 */
export function loopOf(content: Content, ids: readonly string[], breakEven = false): LoopYield | null {
  const all = elementsOf(content);
  const chosen = [...new Set(ids)].map((id) => all.find((e) => e.id === id) ?? { id, faces: [], triggers: [], drinkScries: false });
  return cycleOf(content, chosen, breakEven);
}

/**
 * Every set of at most `maxDistinct` cards and relics (copies of a card
 * count once) that loops, as `loopOf` reads a loop. Minimal sets only: a set
 * is left out when a smaller one inside it loops.
 */
export function loopsIn(content: Content, maxDistinct = 3, breakEven = false): LoopYield[] {
  const all = elementsOf(content);
  const allTriggers = all.flatMap((e) => e.triggers);
  const anyDrinkScries = all.some((e) => e.drinkScries);
  // A card can be in a loop only if, with every passive at once, some face gives back energy or cards, or sets Drunk.
  const useful = (e: Element) =>
    e.faces.some((f) => {
      const y = playYield(content, f.face, allTriggers, anyDrinkScries);
      return y.energy > 0 || y.cards > 0 || y.setsDrunk !== null || (breakEven && y.energy >= 0 && y.cards >= 0);
    });
  // A passive matters only if a trigger a play can fire gives energy or cards.
  const perPlay = new Set<Trigger["on"]>(["drinkPlayed", "scried", "cardDrawn", "cardDrawnPaired", "statusApplied"]);
  const gives = (t: Trigger) => {
    const y = effectYield(content, t.effect);
    return perPlay.has(t.on) && (y.energy > 0 || y.cards > 0);
  };
  // A static that makes a Drink card's play scry (F6) matters beside a scry trigger that gives, as such a trigger does.
  const elements = all.filter((e) => useful(e) || e.triggers.some(gives) || e.drinkScries);
  const found: LoopYield[] = [];
  const contains = (small: readonly string[], big: readonly string[]) => small.every((s) => big.includes(s));
  // By size, so a minimal set is found before any set that holds it.
  for (let size = 1; size <= maxDistinct; size++) {
    const pick = (from: number, chosen: Element[]): void => {
      if (chosen.length === size) {
        if (found.some((f) => contains(f.pieces, chosen.map((e) => e.id)))) return;
        const c = cycleOf(content, chosen, breakEven);
        if (c !== null) found.push(c);
        return;
      }
      for (let i = from; i < elements.length; i++) pick(i + 1, [...chosen, elements[i]!]);
    };
    pick(0, []);
  }
  return found;
}
