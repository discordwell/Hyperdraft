// The play a person sees at once with a count in hand (ask beast T5-noise-order; LN90): a card that reads a count is
// played after the cards in hand that raise it, when the energy covers both. The greedy player (G1) plays one card at a
// time by its leaf, so a reader alone that outscores a maker alone is played first, at a count of 0: on the third game
// it played Air Horn at a big noise of 0 in 66 of 67 plays, 19 of them with Hello, Everybody! in the same hand, and the
// reading of counts (counts-read.ts) took the noise for a count that seldom does anything.
//
// Which card makes and which reads a count is the engine's own finding (share.ts: a card "makes" a count it raises
// where it stands, and "pays" one whose absence changes what its play does), never a label. Every other decision, and
// the order of everything else, stays the inner player's.

import type { CardUid, Game, LegalAction, Observation } from "@yard/core";
import { cloneState, legalAction } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, simIn } from "./model.ts";
import { turnMoves } from "./moves.ts";
import type { CardRole, ShareReading } from "./share.ts";

/** For each card id, the counts (by key) it makes and the counts it reads. */
export type CountRoles = {
  readonly makes: ReadonlyMap<string, ReadonlySet<string>>;
  readonly reads: ReadonlyMap<string, ReadonlySet<string>>;
};

const MAKES: readonly CardRole[] = ["makes", "multiplies"];
const READS: readonly CardRole[] = ["pays", "converts", "cashes"];

/** The roles a share reading found, as the makers-first player reads them. */
export function countRoles(share: Pick<ShareReading, "cards">): CountRoles {
  const makes = new Map<string, Set<string>>();
  const reads = new Map<string, Set<string>>();
  for (const [card, roles] of Object.entries(share.cards)) {
    for (const [count, rs] of Object.entries(roles)) {
      if (rs.some((r) => MAKES.includes(r))) makes.set(card, (makes.get(card) ?? new Set()).add(count));
      if (rs.some((r) => READS.includes(r))) reads.set(card, (reads.get(card) ?? new Set()).add(count));
    }
  }
  return { makes, reads };
}

/** G1 (or any player), with a count's makers in hand played before the reader it chose. */
export class MakersFirst implements Bot {
  readonly name: string;
  /** Plays it put before the inner player's reader, for the reading's stamp. */
  moved = 0;
  private readonly game: Game;
  private readonly inner: Bot;
  private readonly roles: CountRoles;
  constructor(game: Game, inner: Bot, roles: CountRoles) {
    this.game = game;
    this.inner = inner;
    this.roles = roles;
    this.name = `${inner.name}, makers first`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    if (obs.screen.view !== "encounter" || obs.screen.pending !== null) return d;
    const chosen = legalAction(this.game, model.sample(0), d.key);
    if (chosen === null || chosen.action.t !== "play") return d;
    const maker = makerFirst(this.game, model, obs.legal, chosen.action.card, this.roles);
    if (maker === null) return d;
    this.moved++;
    return { key: maker.key, steps: d.steps, search: d.search };
  }
}

/**
 * A card in hand that makes a count `reader` reads, whose play leaves `reader` playable (the energy covers both), in
 * the hand's order at its first target, or null.
 */
export function makerFirst(game: Game, model: PublicModel, legal: readonly LegalAction[], reader: CardUid, roles: CountRoles): LegalAction | null {
  const sample = model.sample(0);
  const idOf = (uid: CardUid): string | undefined => sample.run.deck[uid]?.card;
  const read = roles.reads.get(idOf(reader) ?? "");
  if (read === undefined) return null;
  const tried = new Set<CardUid>();
  for (const l of legal) {
    if (l.action.t !== "play" || l.action.card === reader || tried.has(l.action.card)) continue;
    tried.add(l.action.card);
    // A maker that reads the same count waits as the reader does: only a card that makes it and does not read it goes first.
    const id = idOf(l.action.card) ?? "";
    const made = roles.makes.get(id);
    if (made === undefined || ![...made].some((c) => read.has(c) && roles.reads.get(id)?.has(c) !== true)) continue;
    const after = cloneState(sample);
    const es = simIn(game, after);
    applyInPlace(es, l.action);
    if (es.enc.outcome !== null || es.enc.pending !== null) continue;
    if (turnMoves(es).some((a) => a.t === "play" && a.card === reader)) return l;
  }
  return null;
}
