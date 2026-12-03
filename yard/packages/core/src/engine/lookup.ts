// Content and state lookups shared by every unit. Content is validated when it
// loads (content-noir's lint test), so a missing id here is a programming error
// and throws.

import type { CardDef, CardFace, CaseDef, Content, EnemyDef, LeadDef, RelicDef } from "../content.ts";
import type { CardId, CardUid, CaseId, EnemyId, EnemyUid, LeadId, RelicId } from "../ids.ts";
import { cardUid } from "../ids.ts";
import type { CardInstance, CardLifetime, EnemyState, RunState } from "../state.ts";
import type { EncSim, Game, Sim } from "../rules.ts";

function must<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`unknown ${what}`);
  return value;
}

export const cardDef = (c: Content, id: CardId): CardDef => must(c.cards[id], `card ${id}`);
export const relicDef = (c: Content, id: RelicId): RelicDef => must(c.relics[id], `relic ${id}`);
export const enemyDef = (c: Content, id: EnemyId): EnemyDef => must(c.enemies[id], `enemy ${id}`);
export const caseDef = (c: Content, id: CaseId): CaseDef => must(c.cases[id], `case ${id}`);
export const leadDef = (c: Content, id: LeadId): LeadDef => must(c.leads[id], `lead ${id}`);

export const cardOf = (run: RunState, uid: CardUid): CardInstance => must(run.deck[uid], `card uid ${uid}`);

/** The definition of the card with this uid. */
export const defOf = (game: Game, run: RunState, uid: CardUid): CardDef => cardDef(game.content, cardOf(run, uid).card);

/** The face in force for this card, or null for Junk. */
export function faceOf(game: Game, run: RunState, uid: CardUid): CardFace | null {
  const inst = cardOf(run, uid);
  const def = cardDef(game.content, inst.card);
  if (def.type === "junk") return null;
  return inst.upgraded ? def.upgraded : def.base;
}

export function enemyByUid(es: EncSim, uid: EnemyUid): EnemyState | null {
  return es.enc.enemies.find((e) => e.uid === uid) ?? null;
}

/** Narrows a Sim to the encounter screen, or throws. */
export function encSim(sim: Sim, stack: EncSim["stack"] = []): EncSim {
  const screen = sim.state.screen;
  if (screen.screen !== "encounter") throw new Error(`not in an encounter (screen ${screen.screen})`);
  return { ...sim, enc: screen.enc, run: sim.state.run, stack };
}

/** Adds a card to the player's deck and returns its uid. The caller puts it in a zone. */
export function createCard(run: RunState, card: CardId, upgraded: boolean, lifetime: CardLifetime): CardUid {
  const uid = cardUid(run.nextCardUid);
  run.nextCardUid += 1;
  run.deck[uid] = { uid, card, upgraded, lifetime };
  return uid;
}

/** Deck cards in uid order. */
export function deckCards(run: RunState): CardInstance[] {
  return Object.values(run.deck);
}
