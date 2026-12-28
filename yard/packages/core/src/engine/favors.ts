// Somebody owes you one (docs/yard/four-dollars/fights.md section 8; content `FavorDef`). The run keeps up to RACK favors
// (`RunState.favors`). A fight sets each on the rack (`enc.rack`) as a card of its act's strength: thrown from there as a
// hand card is played, on your turn, for nothing, once; or spent on the case as a hand card is, in one of your spend
// slots, for the three symbols it shows. It is no card of the deck: never drawn, kept or counted as a card played, and
// thrown or spent it leaves the run.

import { rngKeys } from "../rng-keys.ts";
import { drawFrom } from "../rng.ts";
import type { ActNo, CardDef, Content, FavorDef } from "../content.ts";
import { dealRule } from "../content.ts";
import type { CardId, CardUid, EnemyUid, FavorId } from "../ids.ts";
import type { Op } from "../ops.ts";
import type { EncSim, Sim } from "../rules.ts";
import type { EnemyState, RunState } from "../state.ts";
import { createCard, enemyDef, gainPlace } from "./lookup.ts";
import { evalAmount } from "./interpreter.ts";
import { lying } from "./down.ts";

/** How many you carry; one more pushes one out, and you pick which. */
export const RACK = 3;

/** How many you carry in this game: a deal may hold more. */
export const rackOf = (game: { readonly content: Pick<Content, "dealRules"> }): number => dealRule(game, "favorsForRelics")?.rack ?? RACK;

/** Whoever comes next where a deal pays favors for relics: one of those who have not come since everybody last had, and who owes you nothing now. */
export function nextInLine(game: { readonly content: Pick<Content, "favors"> }, run: RunState): FavorId | undefined {
  const all = Object.keys(game.content.favors ?? {}) as FavorId[];
  const come = run.favorsCome ?? [];
  const round = come.slice(come.length - (come.length % Math.max(1, all.length)));
  const held = favorsOf(run);
  const fresh = all.filter((f) => !round.includes(f) && !held.includes(f));
  return drawFrom(run.seed, rngKeys.dealGives("favor", come.length), 0, fresh.length > 0 ? fresh : all.filter((f) => !held.includes(f)), (f) => f);
}

/** Whoever is next in line, written down as having come. */
export function nextToOwe(sim: Sim): FavorId | undefined {
  const run = sim.state.run;
  const next = nextInLine(sim.game, run);
  if (next !== undefined) run.favorsCome = [...(run.favorsCome ?? []), next];
  return next;
}

export function favorDef(c: Content, id: FavorId): FavorDef {
  const def = c.favors?.[id];
  if (def === undefined) throw new Error(`unknown favor ${id}`);
  return def;
}

/** The card a favor is thrown as in this act: the one it lists for it, or its last. */
export function favorCard(c: Content, id: FavorId, act: ActNo): CardId {
  const cards = favorDef(c, id).cards;
  return cards[Math.min(act, cards.length) - 1] ?? cards[0]!;
}

/** What asking a favor does, and what it is worth on a case: at the door, in the office, in a fight and for whoever reads it as text. One that shows no symbol says what it does. */
export const favorLine = (text: string, symbols: readonly string[]): string => (symbols.length === 0 ? text : `${text} Once, any time on your turn, for nothing. Or in a spend slot: ${symbols.length} ${symbols[0]}.`);

/** What he does for you, where he is told of before he owes you anything: one use, and it is for a fight. */
export const favorOnce = (text: string): string => `Once, in a fight: ${text}`;

/** The favors the run holds, the oldest first. */
export const favorsOf = (run: Pick<RunState, "favors">): readonly FavorId[] => run.favors ?? [];

/** Sets the run's favors out as a fight starts. */
export function setRack(es: EncSim): void {
  const held = favorsOf(es.run);
  if (held.length === 0) return;
  es.enc.rack = held.map((favor) => ({ favor, card: createCard(es.run, favorCard(es.game.content, favor, es.run.act), 0, "favor", gainPlace(es.state)) }));
}

/** The favor this card is, or null for a card of the deck. */
export const favorOf = (es: EncSim, uid: CardUid): FavorId | null => es.enc.rack?.find((r) => r.card === uid)?.favor ?? null;

/** Whether a card is a favor's and no card of the deck. */
export const isFavor = (run: RunState, uid: CardUid): boolean => run.deck[uid]?.lifetime === "favor";

/** Takes a favor off the rack and out of the run, as he is asked. */
export function useFavor(es: EncSim, uid: CardUid): void {
  const at = es.enc.rack?.findIndex((r) => r.card === uid) ?? -1;
  if (at === -1) throw new Error(`card ${uid} is not on the rack`);
  const [used] = es.enc.rack!.splice(at, 1);
  dropFavor(es, used!.favor, "used");
}

/** A favor spent on the case with the turn's cards: off the rack and out of the run. */
export function spendFavor(es: EncSim, uid: CardUid): void {
  es.log.emit({ e: "cardMoved", card: uid, from: "rack", to: "gone", index: 0 });
  useFavor(es, uid);
}

/** One favor leaves the run: thrown, or let go for a fourth. */
export function dropFavor(sim: Sim, favor: FavorId, how: "used" | "letGo"): void {
  const run = sim.state.run;
  const at = favorsOf(run).indexOf(favor);
  if (at === -1) throw new Error(`nobody called ${favor} owes you one`);
  run.favors = run.favors!.filter((_, i) => i !== at);
  sim.log.emit({ e: "favor", favor, how });
}

/** Somebody owes you one from now on. The caller has seen to the rack's room (run/rewards.ts). */
export function gainFavor(sim: Sim, favor: FavorId): void {
  const run = sim.state.run;
  run.favors = [...favorsOf(run), favor];
  sim.log.emit({ e: "favor", favor, how: "owed" });
}

/** Whom an operation that takes a person away may take: nobody who is an elite or a boss, and nobody above its health. */
export function mayTakeAway(es: EncSim, op: Extract<Op, { op: "takeAway" }>, e: Pick<EnemyState, "enemy" | "hp">): boolean {
  const role = enemyDef(es.game.content, e.enemy).role;
  if (role === "elite" || role === "boss") return false;
  return op.atMost === null || e.hp <= evalAmount(es, op.atMost, { source: { src: "case" }, target: null, subject: null, paired: false });
}

/** The people a card that takes somebody away may be thrown at, those lying down among them; null for any other card. */
export function takeAwayTargets(es: EncSim, effect: readonly Op[]): EnemyUid[] | null {
  const op = effect.find((o) => o.op === "takeAway");
  if (op === undefined || op.op !== "takeAway") return null;
  return [...es.enc.enemies, ...lying(es).map((d) => d.enemy)].filter((e) => mayTakeAway(es, op, e)).map((e) => e.uid);
}

/** A favor's card is never offered, sold or dealt. */
export const isFavorCard = (def: CardDef): boolean => def.type !== "junk" && def.favor === true;
