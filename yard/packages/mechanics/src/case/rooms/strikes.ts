// What a room on Hard does to you for a card you have played, once it is done: a chair out of the hall (act2/the-floor.ts),
// one of Benny's people (act2/bought.ts), a bill at the undertaker's (act3/boxed.ts). It is an act of the room's own, told,
// seen and heard as one, and Block stops it. The cards in your hand it would do it for now carry what gets past your Block.

import type { CardUid, EncSim, EnemyState, EventBlock } from "@yard/core";
import { SCREEN_SEED, canPlayCard, cloneState, computeHit, createLog, dealHit, drive, encSim, faceNow, hitFactors, isFavor, needsTarget, playNow, redrawPiles, statusTableOf, targetsOf } from "@yard/core";

/** What a card brings down on you: what it hits you for, and what of that your Block does not take. */
export type Strike = { readonly hits: number; readonly lost: number };
/** The cards of your hand the room strikes you for as things stand (the client's Holds.tsx hangs it on them). */
export type Strikes = readonly (Strike & { readonly card: CardUid })[];

/** What a blow of the room's own comes to on you, or on `him`, before Block: as every swing is told, and as `hitFromRoom` lands it. */
export const roomBlow = (es: EncSim, hits: number, him: EnemyState | undefined = undefined): number =>
  computeHit(hits, null, (him ?? es.enc.player).statuses, true, hitFactors(es.game.content.tuning), statusTableOf(es.game));

/** Somebody or something in the room hits you: `who`, as the page and the end of a run name it. */
export function hitFromRoom(es: EncSim, who: string, hits: number): void {
  es.log.open("sceneAct", who);
  dealHit(es, { src: "case" }, null, { unit: "player" }, hits, true);
  es.log.close();
}

/** What the room did for a play, by what the play logged. Block that a card drawn on the way may give is not counted on: nobody has seen the card. */
function strikeIn(play: EventBlock, before: number): Strike | null {
  let block = before, chance = 0, drawn = false;
  for (const x of play.children) {
    if ("block" in x) {
      if (x.block !== "sceneAct") continue;
      let hits = 0, absorbed = 0, health = 0;
      for (const y of x.children) {
        if ("block" in y) continue;
        if (y.e === "hit") [hits, absorbed] = [y.amount, y.absorbed];
        // What the blow itself gives you before it lands stops it too.
        else if (y.e === "block" && y.unit.unit === "player" && hits === 0) block = y.after;
        else if (y.e === "hp" && y.unit.unit === "player" && y.cause === "damage") health -= y.delta;
      }
      return hits === 0 ? null : { hits, lost: health + Math.max(0, absorbed - Math.max(0, block - chance)) };
    }
    if (x.e === "triggered") drawn = x.on === "cardDrawn" || x.on === "cardDrawnPaired";
    else if (x.e === "cardMoved") drawn = false;
    else if (x.e === "block" && x.unit.unit === "player") {
      block = x.after;
      if (drawn && x.delta > 0) chance += x.delta;
    }
  }
  return null;
}

/** A play carried to its end on a copy of the fight, with what the screen does not show drawn again, and what the room then did. A choice on the way there is passed over: the rest of the card still happens. */
function onCopy(es: EncSim, play: (copy: EncSim) => void): Strike | null {
  const state = cloneState(es.state, es.game);
  redrawPiles(state, SCREEN_SEED);
  const log = createLog(true);
  const copy = encSim({ game: es.game, state, log });
  log.open("play", "");
  play(copy);
  while (copy.enc.pending !== null && copy.enc.outcome === null) {
    copy.stack.push(...copy.enc.pending.stack);
    copy.enc.pending = null;
    drive(copy);
  }
  log.close();
  return strikeIn(log.take()[0]!, es.enc.player.block);
}

/** Every card in your hand that would be struck for, were it played now. */
export function strikesNow(es: EncSim): Strikes {
  if (es.enc.pending !== null || es.enc.phase !== "player") return [];
  return es.enc.piles.hand.flatMap(({ uid }) => {
    const face = faceNow(es, uid);
    if (face === null || !canPlayCard(es, uid)) return [];
    const strike = onCopy(es, (copy) => playNow(copy, uid, needsTarget(face) ? (targetsOf(copy, uid, face)[0] ?? null) : null));
    return strike === null ? [] : [{ card: uid, ...strike }];
  });
}

/** What the card you have on the table comes to as it is done, while it still asks you something. Undefined: there is none, or it is a favor. */
export function strikesOpen(es: EncSim): Strike | null | undefined {
  const { pending, piles } = es.enc;
  if (pending === null || piles.resolving === null || isFavor(es.run, piles.resolving)) return undefined;
  return onCopy(es, () => {});
}

/** The rule's sign while the card on the table is one of those. */
export const openStrike = ({ hits }: Strike): { readonly short: string; readonly sign: { readonly n: string } } => ({ short: `This card hits you for ${hits}`, sign: { n: `\u2212${hits}` } });
