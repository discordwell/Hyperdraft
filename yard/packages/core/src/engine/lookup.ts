// Content and state lookups shared by every unit. Content is validated when it
// loads (content-noir's lint test), so a missing id here is a programming error
// and throws.

import type { CardDef, CardFace, CaseDef, Content, EnemyDef, LeadDef, RelicDef } from "../content.ts";
import type { Brand, CardId, CardOrigin, CardUid, CaseId, EnemyId, EnemyOrigin, EnemyUid, LeadId, RelicId } from "../ids.ts";
import { cardUid } from "../ids.ts";
import { mechFoeReach } from "../mechanic.ts";
import type { CardInstance, CardLifetime, EncounterState, EnemyState, GameState, RunState } from "../state.ts";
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

/** The face in force for this card, as the defining module has it in this run (`Mechanic.face`), or null for Junk. */
export function faceOf(game: Game, run: RunState, uid: CardUid): CardFace | null {
  const inst = cardOf(run, uid);
  const def = cardDef(game.content, inst.card);
  if (def.type === "junk") return null;
  const face = inst.tier > 0 ? def.upgraded : def.base;
  return game.rules?.mechanics?.defining.face?.(run, inst.card, face, uid) ?? face;
}

export function enemyByUid(es: EncSim, uid: EnemyUid): EnemyState | null {
  for (const e of es.enc.enemies) if (e.uid === uid) return e;
  return null;
}

const beyond = (es: EncSim, e: EnemyState): boolean => enemyDef(es.game.content, e.enemy).untouchable === true || !mechFoeReach(es, e.uid);

/** The enemies a hand of yours can reach: all but those who are not yours to hit (content EnemyDef `untouchable`), now (a module's `reach`). */
export function touchable(es: EncSim): EnemyState[] {
  if (es.still === undefined) return withinReach(es);
  return (es.still.touchable ??= withinReach(es));
}

function withinReach(es: EncSim): EnemyState[] {
  const all = es.enc.enemies;
  for (const e of all) if (beyond(es, e)) return all.filter((x) => !beyond(es, x));
  return all;
}

/** Narrows a Sim to the encounter screen, or throws. */
export function encSim(sim: Sim, stack: EncSim["stack"] = []): EncSim {
  const screen = sim.state.screen;
  if (screen.screen !== "encounter") throw new Error(`not in an encounter (screen ${screen.screen})`);
  return { ...sim, enc: screen.enc, run: sim.state.run, stack, still: undefined };
}

/** Rule 129: where a card is gained (gainPlace), part of its origin. */
export type GainPlace = Brand<string, "GainPlace">;

/** Whether somebody of this origin stood there as the case opened (engine/encounter.ts `startEncounter`): not come in with a wave, nor called in. */
export const openedWith = (origin: EnemyOrigin): boolean => /^(s\d+|joined|sent)$/.test(origin);

/** Rule 129: a moment of the encounter, the turn and whose part of it, for naming what arrives or is gained in it. */
export function momentOf(enc: EncounterState): string {
  return `t${enc.turn}${enc.phase === "player" ? "p" : "e"}`;
}

/**
 * Rule 129: where a card gained now comes from. In an encounter, the
 * encounter and the moment (momentOf); elsewhere the act, day and screen,
 * with `slot`, the reward choice (counted by the choices still after it) or
 * the Fence slot it came from.
 */
export function gainPlace(state: GameState, slot?: number): GainPlace {
  const screen = state.screen;
  const at = screen.screen === "encounter" ? `${screen.enc.key}/${momentOf(screen.enc)}` : `a${state.run.act}d${state.run.day}/${screen.screen}`;
  return (slot === undefined ? at : `${at}/${slot}`) as GainPlace;
}

/**
 * Adds a card to the player's deck and returns its uid. The caller puts it in
 * a zone. Rule 129: its origin names it in every shuffle. A starting card
 * (`at` "start") is named by its place in the starting deck, from 1, since
 * the deck holds only starting cards while it is built; a card gained later
 * by its place, its card id and how many cards of that id were gained there
 * before it. No card leaves the deck between two gains at one place, so that
 * count is exact.
 */
export function createCard(run: RunState, card: CardId, tier: number, lifetime: CardLifetime, at: GainPlace | "start"): CardUid {
  const uid = cardUid(run.nextCardUid);
  run.nextCardUid += 1;
  run.deck[uid] = { uid, card, tier, lifetime, origin: newOrigin(run, card, at) };
  return uid;
}

/**
 * A card lost for the run between fights (LN360): a removal at the Fence, an act-long card as its act ends, a module's
 * act (last-train's The Offer). Gone from the deck now, logged as a removal (`cardRemoved`); nothing for a card the deck
 * does not hold.
 */
export function dropFromRun(sim: Sim, uid: CardUid): void {
  if (sim.state.run.deck[uid] === undefined) return;
  delete sim.state.run.deck[uid];
  sim.log.emit({ e: "cardRemoved", card: uid });
}

function newOrigin(run: RunState, card: CardId, at: GainPlace | "start"): CardOrigin {
  const cards = Object.values(run.deck);
  if (at === "start") return `${cards.length + 1}` as CardOrigin;
  const stem = `${at}/${card}#`;
  return `${stem}${cards.filter((c) => c.origin.startsWith(stem)).length}` as CardOrigin;
}

/** Whether the run gained this card on its way: a starting card's origin is its place in the starting deck alone. */
export const gainedOnTheWay = (c: Pick<CardInstance, "origin">): boolean => c.origin.includes("/");

/** Deck cards in uid order: every card the run holds but a favor's on the rack. */
export function deckCards(run: RunState): CardInstance[] {
  return Object.values(run.deck).filter((c) => c.lifetime !== "favor");
}

/** Whether an enemy has half its health or less. */
export const isHurt = (e: Pick<EnemyState, "hp" | "maxHp">): boolean => e.hp * 2 <= e.maxHp;

/** The card that came into the deck last, of those that are yours: no Junk, nothing lent for a fight and no favor. Making a card better makes it no newer. */
export function newestOf(game: Game, run: RunState): CardInstance | undefined {
  return deckCards(run).findLast((c) => c.lifetime === "run" && cardDef(game.content, c.card).type !== "junk");
}

/** The same as a screen shows them: without the cards an open list has laid out, which are nobody's yet (engine/pick.ts). */
export function deckOnScreen(state: GameState): CardInstance[] {
  const choice = state.screen.screen === "encounter" ? state.screen.enc.pending?.choice : undefined;
  const laid = choice?.choice === "fromList" ? choice.laid : [];
  return laid.length === 0 ? deckCards(state.run) : deckCards(state.run).filter((c) => !laid.includes(c.uid));
}
