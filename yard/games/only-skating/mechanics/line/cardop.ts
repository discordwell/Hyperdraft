// A card's word to the line (unit line-turn; HR-A `cardOp`): `trick` joins the line with its number, kind, half turns
// and Hold (the spot's 2 while it is open, promise 26; Shrine Nose, Trench Wheels, Cracked Deck, Hook Bearings,
// Organ-Pipe Trucks, Brass Kicktail, Bell-Metal Bearings on the second spin trick of a turn, `LineTuning.bellMetal`),
// and emits `trick`; `windUp`, `bailOut`, `scout` (L26: the second in a turn takes all three, fork scout-twice) and
// `drawIfRidden` are the card acts. `canPlay`: Bail Out needs a line; a grind cannot be played while Roped. `draw`: fork
// draw-grows. `afterDraw`: fork ride-pays' other arm (an energy on a turn the line came through). Each words its
// operation for `cardOp.text`; a card's whole words are `line/words.ts`'s.
//
// Scout takes "the best" of the three it looks at by a rule a player can say: the rarest, then the dearest at its tier,
// then the one nearest the top (ask T4-pick-shown asks core for a pick of the player's own among cards shown).

import type { Amount, CardFace, CardUid, EncSim, EnemyUid, Rarity } from "../../../../packages/core/src/index.ts";
import { addBlock, defOf, drawCards, emitMech, faceOf, shuffleDiscardIntoDraw, toHandOrDiscard } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { bailiffsOnBoard } from "../state.ts";
import type { LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { cardLineOf } from "./data.ts";
import { giftsYouHold, lineCount, trickWorth } from "./landing.ts";
import { lineTuning } from "./tuning.ts";

/** Scout (section 8): it looks at this many cards on top of the draw pile. */
const SCOUT_LOOKS = 3;
/** The card a fork ride-pays' other arm gives on a turn the line came through: 1 energy (13.3). */
const RIDE_ENERGY = 1;
/** "Take the best": the rarer first. */
const RARITY_RANK: Readonly<Record<Rarity, number>> = { special: -1, starter: 0, common: 1, uncommon: 2, rare: 3 } as Readonly<Record<Rarity, number>>;

const has = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));
const PLAYER = { unit: "player" } as const;

/** A trick joins the line: its number as played (the op's `n` and every bonus that holds now), its kind, half turns and Hold. */
function addTrick(es: EncSim, s: LineState, uid: CardUid, n: number): void {
  const def = defOf(es.game, es.run, uid);
  const data = cardLineOf(es.game, def);
  if (data === null || !data.trick) throw new Error(`${def.name} joins the line but carries no trick data (line.check refuses it)`);
  const t = lineTuning(es.game);
  const first = s.tricksThisTurn === 0;
  let adds = n;
  if (data.kind !== null && data.kind === s.spot.kind && s.spot.open) adds += t.spotBonus;
  // T5 r3 (LN139, LN297; looker-rules finding 8): Shrine Nose lifted the starter's first plain trick every turn and kept
  // no place, so the stash's pick of two was one choice in 40 runs of 40; it lifts a first trick of a kind, which the
  // deck goes out of its way to hold.
  if (first && data.kind !== null && has(es, "shrine_nose")) adds += t.parts.shrineNose;
  if (first && s.ridden > 0 && has(es, "trench_wheels")) adds += t.parts.trenchWheels;
  if (has(es, "cracked_deck")) adds += giftsYouHold(es) * t.parts.crackedDeck;
  if (has(es, "hook_bearings") && bailiffsOnBoard(es) > 0) adds += t.parts.hookBearings;
  let half = data.half ?? 0;
  if (data.kind === "spin") {
    s.spinsThisTurn += 1;
    const turns = t.bellMetal === "second" ? 2 : 1;
    if (s.spinsThisTurn === turns && has(es, "bell_metal_bearings")) half += 1;
  }
  s.tricks.push({ uid, key: data.key, tier: es.run.deck[uid]?.tier ?? 0, kind: data.kind, adds });
  s.tricksThisTurn += 1;
  s.half += half;
  s.hold += data.hold ?? 0;
  if (half > 0 && has(es, "brass_kicktail")) addBlock(es, PLAYER, half * t.parts.kicktailBlock);
  if (data.kind === "grind" && has(es, "organ_pipe_trucks") && (faceOf(es.game, es.run, uid)?.effect.some((o) => o.op === "block") ?? false)) addBlock(es, PLAYER, t.parts.trucksBlock);
  emitMech(es, LINE, LINE_EV.trick, lineCount(es, s), undefined, { card: uid });
}

/**
 * Bail Out: half the line, rounded down, comes out as Block, taken from the newest tricks first. A trick worth more than
 * what is left to take keeps its place and kind and is worth that much less (its number as played may go below 0 on a
 * reader, whose count still adds at the landing); a trick worth no more is taken out whole.
 */
function bailOut(es: EncSim, s: LineState): void {
  const take = Math.floor(lineCount(es, s) / 2);
  if (take <= 0) return;
  let left = take;
  while (left > 0 && s.tricks.length > 0) {
    const i = s.tricks.length - 1;
    const t = s.tricks[i]!;
    const worth = trickWorth(es, s, t);
    if (worth > left) {
      s.tricks[i] = { ...t, adds: t.adds - left };
      left = 0;
    } else {
      s.tricks.splice(i, 1);
      left -= worth;
    }
  }
  addBlock(es, PLAYER, take);
}

/** The cards on top of the draw pile, top first, up to `n`; an empty draw pile takes the discard pile in first (rule 19). */
function topOfDraw(es: EncSim, n: number): CardUid[] {
  const piles = es.enc.piles;
  if (piles.window.length === 0 && piles.unseen.length === 0 && piles.discard.length > 0) shuffleDiscardIntoDraw(es);
  return [...piles.window, ...piles.unseen].slice(0, n);
}

/** The best of the cards shown (see the header): the rarest, then the dearest at its tier, then the nearest the top. */
function bestOf(es: EncSim, shown: readonly CardUid[]): CardUid {
  const rank = (uid: CardUid): readonly [number, number] => {
    const def = defOf(es.game, es.run, uid);
    return [RARITY_RANK[def.rarity] ?? 0, faceOf(es.game, es.run, uid)?.cost ?? 0];
  };
  let best = shown[0]!;
  for (const uid of shown.slice(1)) {
    const [r, c] = rank(uid);
    const [br, bc] = rank(best);
    if (r > br || (r === br && c > bc)) best = uid;
  }
  return best;
}

/** Scout the Spot (L26): look at the top 3, take the best; if she scouted already this turn, take all 3 (fork scout-twice: or the best and one more). */
function scout(es: EncSim, s: LineState): void {
  const again = s.scouted;
  s.scouted = true;
  const shown = topOfDraw(es, SCOUT_LOOKS);
  if (shown.length === 0) return;
  const twice = lineTuning(es.game).scoutTwice;
  if (again && twice === "all") {
    for (const uid of shown) toHandOrDiscard(es, uid);
    return;
  }
  toHandOrDiscard(es, bestOf(es, shown));
  if (again && twice === "drawOne") drawCards(es, 1);
}

export const lineCardOp = {
  apply(es: EncSim, s: LineState, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }): void {
    switch (ev) {
      case "trick":
        return addTrick(es, s, at.card, n);
      case "windUp":
        s.windUps += n;
        return;
      case "bailOut":
        return bailOut(es, s);
      case "scout":
        return scout(es, s);
      case "drawIfRidden":
        if (s.ridden > 0) drawCards(es, n);
        return;
      default:
        throw new Error(`a card says ${ev} to the line, a word it does not know (line.check refuses it)`);
    }
  },
  text(ev: string, n: Amount, said: (noun: (n: number) => string) => string): string {
    switch (ev) {
      case "trick":
        return `+${said(() => "")} to the line`;
      case "windUp":
        return "if the line holds a spin trick when it lands, it turns a half turn more";
      case "bailOut":
        return "take half the line out as Block";
      case "scout":
        return "look at the top 3 of your draw pile and take the best; if you scouted already this turn, take all 3";
      case "drawIfRidden":
        return `if the line has ridden, draw ${said((k) => (k === 1 ? "card" : "cards"))}`;
      default:
        throw new Error(`a card says ${ev} to the line, a word it does not know (line.check refuses it)`);
    }
  },
};

/** Why a card cannot be played now, or null. */
export function lineCanPlay(es: EncSim, s: LineState, card: CardUid, _face: CardFace): string | null {
  const data = cardLineOf(es.game, defOf(es.game, es.run, card));
  if (data === null) return null;
  if (s.roped && data.kind === "grind") return "you are Roped: no grinds this turn";
  if ((data.acts ?? []).includes("bailOut") && s.tricks.length === 0) return "your line is empty: there is nothing to take out of it";
  return null;
}

/** Fork draw-grows' other arm: one card more for each four in the deck past ten. */
const DRAW_FROM = 10;
const DRAW_EACH = 4;

/** The turn's draw (fork draw-grows): the chassis's, or one more for each four cards past ten. */
export function lineDraw(es: EncSim, _s: LineState, chassis: number): number {
  if (lineTuning(es.game).drawGrows === "flat") return chassis;
  const deck = Object.values(es.run.deck).filter((c) => c.lifetime === "run").length;
  return chassis + Math.floor(Math.max(0, deck - DRAW_FROM) / DRAW_EACH);
}

/** After the draw: fork ride-pays' other arm gives an energy on a turn the line came through. Nothing on the built arm. */
export function lineAfterDraw(es: EncSim, s: LineState): void {
  if (lineTuning(es.game).ridePays !== "energy" || !s.cameThrough) return;
  es.enc.player.energy += RIDE_ENERGY;
  es.log.emit({ e: "energy", delta: RIDE_ENERGY, after: es.enc.player.energy });
}
