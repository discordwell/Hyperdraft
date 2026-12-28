// Off the air (2026-12-28): what a great turn earns at a boss. His name hangs in lit letters over the door (client/quiet.ts
// `nameOver`), and what frightens him within one turn puts them out one after the other from the left: `needs` puts out all
// of it, a share of what he can take in all. With the whole name dark he is off the air, and loses the move he shows (port.ts
// `offAir`). As the next turn begins every letter is lit again, and nothing of the turn before is kept.
//
// - All Fright counts, a card's or not, extra push too, up to the moment the things move: what lands on him at the turn's end
//   before that can still put the last letter out, and what lands in his own move (the Doorman's door) cannot.
// - A boss who only winds up this turn has not wound up, as whoever loses such a turn (port.ts `loseMove`): he does it again next
//   turn, and the blow comes a turn later. Were that turn alone lost, half the great turns at the last door would earn nothing.
// - A boss who is several at once (SCP-3199) has one name: what frightens any of them counts, and all of them lose their move.
// - A boss who comes in during a turn is lit from the next one on: he has no move this turn to lose.

import type { EncSim, EnemyDef, Game } from "../../../../packages/core/src/index.ts";
import type { CagePort, CageState } from "../types.ts";
import { thingDataOf } from "./data.ts";
import { cageTuning } from "./tuning.ts";
import type { CageView } from "./words.ts";

const BPS = 10000;

/** What share of all it can take puts a thing's name out, in basis points: its own where it says one, else the rule's; 0 for whatever has no name over the door, and for everybody while the rule is off. */
export function nameShare(game: Game, enemy: string): number {
  const def = game.content.enemies[enemy as never] as EnemyDef | undefined, rule = cageTuning(game).offAir;
  return def?.role !== "boss" || rule === 0 ? 0 : (thingDataOf(game, enemy)?.offAir ?? rule);
}

/** The Fright that puts the name out of one who can take so much in all. */
export const putsOut = (nerve: number, share: number): number => Math.ceil((nerve * share) / BPS);

/**
 * A turn begins: every letter of the boss who is here is lit. What puts them out is the same from his first turn to his last.
 * Regression (counted over whole runs, 2026-12-28): SCP-3199's sank with each of it that was shut in, from 120 to 60, and one deck
 * put the name out on seven turns in a row.
 */
export function lights(es: EncSim, s: CageState): void {
  const was = s.air;
  delete s.air;
  const boss = es.enc.enemies.find((e) => nameShare(es.game, e.enemy) > 0);
  if (boss === undefined) return;
  const all = es.enc.enemies.filter((e) => e.enemy === boss.enemy);
  const needs = was?.of === boss.enemy ? was.needs : putsOut(all.reduce((n, e) => n + e.maxHp, 0), nameShare(es.game, boss.enemy));
  s.air = { of: boss.enemy, who: all.map((e) => e.uid as number), needs, given: 0 };
}

/** So much Fright has landed on a thing. */
export function dims(s: CageState, port: CagePort, uid: number, n: number): void {
  const { air } = s;
  if (air === undefined || air.off === true || air.over === true || n <= 0 || !air.who.includes(uid)) return;
  air.given = Math.min(air.needs, air.given + n);
  if (air.given < air.needs) return;
  air.off = true;
  port.offAir(air.who, uid, air.needs);
}

/** The things' turn begins: the letters stay as they are until it is over. */
export function thingsMove(s: CageState): void {
  if (s.air !== undefined) s.air.over = true;
}

/** Whether a thing has gone off the air this turn. */
export const isOffAir = (s: CageState, uid: number): boolean => s.air?.off === true && s.air.who.includes(uid);

/** The name over the door as a screen reads it. */
export const nameShown = ({ air }: CageState): Partial<Pick<CageView, "air">> => (air === undefined ? {} : { air: { who: air.who, needs: air.needs, given: air.given, ...(air.off === true ? { off: true as const } : {}) } });

/** How many of a name's letters are out, from the left: the last goes with the last of the Fright it needs. A space is none. */
export const lettersOut = (name: string, { needs, given }: Pick<NonNullable<CageView["air"]>, "needs" | "given">): number => Math.floor(([...name].filter((c) => c.trim() !== "").length * given) / needs);

/** What the name over the door says where one points at it, of an "it" (who.ts); of several who have one name, of them. */
export function nameSays({ who, needs, given, off }: NonNullable<CageView["air"]>): string {
  const all = who.length > 1, lit = all ? "Next turn the name is lit again." : "Next turn its name is lit again.";
  if (off === true) return `${all ? "They're off the air and lose their next move." : "It's off the air and loses its next move."} ${lit}`;
  const dark = all ? `Frighten them ${needs} between them in one turn and the name goes dark: they're off the air and make no move.` : `Frighten it ${needs} in one turn and its name goes dark: it's off the air and makes no move.`;
  return `${dark} ${lit}${given > 0 ? ` So far this turn: ${given}.` : ""}`;
}
