// A card played into the line (synthesis 2.1, 9.1 `cardOp`): a trick's points and symbols, a reader's count as it is
// played (promise 18), a card act; what can be played (the rope); the turn's draw and energy after a ride. Unit `line-bar`.
//
// A card joins the line as it is played and deals nothing (promise 1). Its points are trick points when it prints a
// symbol and plain points when it prints none (2.3); a reader's points are trick points whatever the card prints. A
// reader reads the bar as the card is played, before the card's own print goes on, so it counts what other cards put on
// the bar and never its own (promise 18); no count it may name counts a card, so a plain card adds to none.
//
// The parts and blessings read here (the T4 architect's table): Shrine Nose and Cracked Deck as a trick joins; Night
// Wheels' card after a ride; a wipe-out's energy and Afterglow's after a ride. "After a ride" is read as the closing-in
// count above 0 at the turn's draw: only a landing sets it back, and a fight opens at 0 (promise 7).

import type { Amount, CardFace, CardOpTextAt, CardUid, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { addBlock, defOf, emitMech, faceOf, opsIn } from "../../../../packages/core/src/index.ts";
import { blessingsCounted, blessingWorks, debtsLetGo } from "../state.ts";
import type { CardLine, LineState, Reader, ReaderCount } from "../types.ts";
import { LINE, LINE_EV, barSize, kindsOn } from "../types.ts";
import { blessingSize, holds, printOf, putOnBar } from "./bar.ts";
import { cardLineOf, symbolsAt } from "./data.ts";
import { lockPlayed } from "./state.ts";
import { lineTuning } from "./tuning.ts";
import { trickOpWords } from "./words.ts";

const PLAYER = { unit: "player" } as const;

/** A reader's count as the bar and her state stand now (types.ts `ReaderCount`). */
export function readerCount(es: EncSim, s: LineState, count: ReaderCount): number {
  switch (count) {
    case "otherSpins":
      return s.bar.spin;
    case "otherGrinds":
      return s.bar.grind;
    case "otherFlips":
      return s.bar.flip;
    case "handsWithGrip":
      return Math.min(s.bar.hands, s.grip);
    case "kinds":
      return kindsOn(s.bar).length;
    case "paidRides":
      return s.paidRides;
    case "grindBlock":
      return grindBlockOf(es, s);
    case "blessings":
      return blessingsCounted(es);
    case "debtsLetGo":
      return debtsLetGo(es);
  }
}

/**
 * The Block printed on the grind tricks in the line (Lean On It): for each card in it that put a grind, the Block its face
 * gives at its tier. A card no longer in the run's deck gives none. The starter puts no grind, so none of it counts
 * (promise 18, LN297).
 */
export function grindBlockOf(es: EncSim, s: LineState): number {
  let n = 0;
  for (const c of s.cards) {
    if (c.put.grind <= 0 || es.run.deck[c.uid as CardUid] === undefined) continue;
    const face = faceOf(es.game, es.run, c.uid as CardUid);
    for (const op of face === null ? [] : opsIn(face.effect)) if (op.op === "block" && typeof op.amount === "number") n += op.amount;
  }
  return n;
}

/** What a reader pays now at a tier: its step times its count, rounded down (Lean On It: half the Block of the grind tricks in the line). */
export const readerPays = (es: EncSim, s: LineState, r: Reader, tier: number): number => Math.floor(r.per[tier > 0 ? 1 : 0] * readerCount(es, s, r.count) + 1e-9);

/** A card's line data and tier by its uid, or null for a card that carries none. */
function dataOf(es: EncSim, uid: CardUid): { readonly d: CardLine; readonly tier: number } | null {
  if (es.run.deck[uid] === undefined) return null;
  const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
  return d === null ? null : { d, tier: es.run.deck[uid]!.tier };
}

/**
 * A card joins the line with `n` points: its reader reads first (the bar without its own print), then its print goes on
 * the bar. A trick (a card that prints) adds Shrine Nose's points if it is the turn's first and Cracked Deck's for each
 * blessing counted. The codex arm locks a played trick out of the deck until she lands.
 */
function join(es: EncSim, s: LineState, uid: CardUid, n: number): void {
  const at = dataOf(es, uid);
  if (at === null) throw new Error(`card ${uid} joins the line but carries no line data (line.check refuses it)`);
  const { d, tier } = at;
  const t = lineTuning(es.game);
  const add = printOf(es, s, d, tier);
  const trick = barSize(add) > 0;
  let points = Math.max(0, n);
  if (trick && s.tricksThisTurn === 0 && holds(es, "shrine_nose")) points += t.parts.shrineNose;
  if (trick && holds(es, "cracked_deck")) points += t.parts.crackedDeck * blessingsCounted(es);
  let read = 0;
  if (d.reader !== undefined) {
    const pays = readerPays(es, s, d.reader, tier);
    if (d.reader.pays === "block") addBlock(es, PLAYER, pays);
    else read = pays;
  }
  if (trick) s.trickPoints += points + read;
  else {
    s.plainPoints += points;
    s.trickPoints += read;
  }
  s.cards.push({ uid: uid as number, key: d.key, tier, points: points + read, plain: !trick, put: { ...add } });
  if (add.spin > 0) s.windUps = 0;
  putOnBar(es, s, add);
  if (trick && t.bargain === "codex" && !s.locked.includes(uid as number)) s.locked.push(uid as number);
  emitMech(es, LINE, LINE_EV.trick, points + read, undefined, { card: uid });
}

/**
 * The line's card operations. `apply`: `trick` adds the card's points (trick or plain) and puts its print on the bar
 * (`bar.ts` `printOf`, `putOnBar`), with a reader's count read now, never its own print; the codex arm locks a played
 * trick out of the deck until she lands (`LineState.locked`); `windUp`, `scabOver`, `deathGrip` set the line's state.
 * `text`: the operation's words, from `words.ts`.
 */
export const lineCardOp: {
  readonly apply: (es: EncSim, s: LineState, ev: string, n: number, at: { readonly card: CardUid; readonly target: EnemyUid | null }) => void;
  readonly text: (ev: string, n: Amount, said: (noun: (n: number) => string) => string, at?: CardOpTextAt) => string;
} = {
  apply: (es, s, ev, n, at) => {
    switch (ev) {
      case "trick":
        return join(es, s, at.card, n);
      case "windUp":
        s.windUps += n;
        return;
      case "scabOver":
        s.keepBlock = true;
        return;
      case "deathGrip":
        if (!s.deathGrip.spent) s.deathGrip.armed = true;
        return;
      default:
        throw new Error(`a card says ${ev} to the line, a word it does not know (line.check refuses it)`);
    }
  },
  text: (ev, n, said, at) => trickOpWords(ev, n, said, at),
};

/** Why a card cannot be played now: a grind trick on a roped turn. */
export function lineCanPlay(es: EncSim, s: LineState, card: CardUid, _face: CardFace): string | null {
  const at = dataOf(es, card);
  if (at === null) return null;
  if (s.roped && symbolsAt(at.d, at.tier).grind > 0) return "Roped: no grinds this turn.";
  return null;
}

/**
 * The turn's draw: Night Wheels' card and Wings' cards after a ride. The codex arm's locked tricks are held out first, so
 * no draw or shuffle brings one back. "After a ride" is `rode` (the turn just ended rode), never the closing-in count:
 * the same turns, but the count's job is the hit (T5 r7, content.counts-explained found it changing the hand).
 */
export function lineDraw(es: EncSim, s: LineState, chassis: number): number {
  lockPlayed(es, s);
  const night = s.rode && holds(es, "night_wheels") ? lineTuning(es.game).parts.nightWheels : 0;
  const wings = s.rode && blessingWorks(es, "wings") ? blessingSize(es, "wings", "cards", 0) : 0;
  return chassis + night + wings;
}

/** After the turn's draw: a wipe-out's energy less (promise 8), Afterglow's energy after a ride, the codex arm's Dark God's Wheels on a fight's first turn. */
export function lineAfterDraw(es: EncSim, s: LineState): void {
  let delta = 0;
  const t = lineTuning(es.game);
  if (t.bargain === "codex" && es.enc.turn === 1 && holds(es, "gods_wheels")) delta += t.parts.codexWheels;
  if (s.wipedOut) {
    delta -= Math.min(es.enc.player.energy, lineTuning(es.game).wipeOut.energy);
    s.wipedOut = false;
  }
  if (s.rode && blessingWorks(es, "afterglow")) delta += blessingSize(es, "afterglow", "energy", 1);
  if (delta === 0) return;
  es.enc.player.energy = Math.max(0, es.enc.player.energy + delta);
  es.log.emit({ e: "energy", delta, after: es.enc.player.energy });
}

/** What a reader in hand would add now ("(15 now)"; core `amountNow`), or null for a card that reads nothing. */
export function readerNow(es: EncSim, s: LineState, card: CardUid): number | null {
  const at = dataOf(es, card);
  if (at?.d.reader === undefined) return null;
  return readerPays(es, s, at.d.reader, at.tier);
}
