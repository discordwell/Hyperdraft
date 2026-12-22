// The slow player (synthesis 9 and 16.4; sim.py `turnSlow`; LN179, LN180): the safest slow line, as the owner played
// v0.5. Every quiet card first (bars, Block, Hype); a loud or aimed card only while the bars would hold every thing in
// the room at once; never a card that leaves the cage short; and the turn's end is always the door pressed, never held.
// Fork `left` reads what such a line pays a turn in an ordinary room, by the turns it has taken.
//
// It reads what the screen shows: each card's Loud and aim, the bars, and each thing's push. It tries a card on a copy
// of the public sample (sim `simOf`, `applyInPlace`) and reads the cage there through the cage's own readers, as sim.py
// tries one on a clone. Each decision scans the hand again, quiet cards first in the hand's order, so a loud card it
// passed over is played once quiet cards have raised the bars; sim.py passes the hand once and leaves such a card.

import type { CardUid, Game, LegalAction, Observation } from "../../../packages/core/src/index.ts";
import { faceOf } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { applyInPlace, simOf } from "../../../packages/sim/src/index.ts";
import type { EncSim, GameState } from "../../../packages/core/src/index.ts";
import { ruleCtx } from "../mechanics/cage/data.ts";
import { cageOf } from "../mechanics/cage/index.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import { short } from "../mechanics/cage/rules.ts";
import { CAGE } from "../mechanics/types.ts";
import { endWith, nearestPlay, playsOf, putBack } from "./decks.ts";

/** The bars a loud or aimed card waits for beyond the room's push (sim.py `turnSlow`'s 2): a player's habit, not a target. */
export const SLOW_MARGIN = 2;

/** A card's Loud number at its tier: the `n` of its face's cage `loud`, which every card of the pack ends with (0 for none). */
export function loudOf(game: Game, state: GameState, card: CardUid): number {
  const face = faceOf(game, state.run, card);
  const loud = face?.effect.findLast((o) => o.op === "mech" && (o as { readonly id?: string }).id === CAGE && (o as { readonly ev?: string }).ev === "loud") as { readonly n?: unknown } | undefined;
  return typeof loud?.n === "number" ? loud.n : 0;
}

/** Whether a card is quiet: Loud 0 and aimed at nothing (sim.py `quiet`). */
export function isQuiet(game: Game, state: GameState, card: CardUid, plays: readonly LegalAction[]): boolean {
  return loudOf(game, state, card) === 0 && plays.every((l) => l.action.t !== "play" || l.action.target === null);
}

/** The room's push, every thing loose or in the cage at its own push before panic (sim.py `t.weight`). */
export function roomPush(es: EncSim): number {
  return cagePort(es, null)
    .things()
    .reduce((n, t) => n + t.push, 0);
}

/** The bars standing in the cage. */
export const barsIn = (es: EncSim): number => cageOf(es.enc.mech![CAGE]!).bars;

/** Whether the cage is short of its push in this fight (false once the fight is over). */
export function cageShort(es: EncSim): boolean {
  if (es.enc.outcome !== null) return false;
  return short(cageOf(es.enc.mech![CAGE]!), cagePort(es, null), ruleCtx(es)) > 0;
}

export class Slow implements Bot {
  readonly name = "slow";
  private readonly game: Game;
  constructor(game: Game) {
    this.game = game;
  }

  reset(): void {}

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") throw new Error("the slow player plays fights only");
    if (obs.screen.pending !== null) return decision(putBack(obs));
    const sample = model.sample(0);
    const now = simOf(this.game, sample);
    const need = roomPush(now) + SLOW_MARGIN;
    const hand = obs.screen.hand
      .map((h, i) => {
        const plays = playsOf(obs, h.uid);
        return { plays, quiet: plays.length > 0 && isQuiet(this.game, sample, h.uid, plays), i };
      })
      .filter((c) => c.plays.length > 0)
      .sort((a, b) => Number(b.quiet) - Number(a.quiet) || a.i - b.i);
    for (const c of hand) {
      if (!c.quiet && barsIn(now) < need) continue;
      const play = nearestPlay(obs, c.plays);
      const after = simOf(this.game, sample);
      applyInPlace(after, play.action);
      if (!cageShort(after)) return decision(play);
    }
    return decision(endWith(obs, "press") ?? obs.legal.find((l) => l.action.t === "endTurn") ?? obs.legal[0]!);
  }
}

const decision = (l: LegalAction): Decision => ({ key: l.key, steps: 0, search: null });
