// The Last Park's last boss (2.10, promises 30 and 31; the owner, LN614, LN620): Velvet's health stops at 1, since the
// Receiver holds her up. While she stands there its arm reaches out of her in place of her own moves; landed on again,
// she goes and it stands up at full health. It has one count, `LineState.reached`, from the arm's first reach on: each
// turn of it is the Receiver's interest (its habit, `n` on every hit), whether it is in her or out. So she never hangs
// there safely: a turn more for a bigger line, or for the 8x4, is a turn of its growing.
//
// It takes the Block she has left after each of its hits (its moves' `collect`), and what she keeps as it comes out, and
// wears it, and it hits harder by half the Block it wears: a wall that stands turn after turn comes back at her, unless she
// breaks it off it first.

import type { EncSim, EnemyId, EnemyState, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { addBlock, addEnemy, arrivalOrigin, defeatEnemies, emitMech, enemyByUid, enemyDef, loseBlock, opsIn } from "../../../../packages/core/src/index.ts";
import type { FoeHabit, LineState } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { foeLineOf } from "./data.ts";
import { FOE_EV, FOE_STATUS, foeName, setStacks } from "./foes.ts";
import { lineTuning } from "./tuning.ts";

/** How much Block it wears for each 1 its hit is harder: half of it comes back at her (words.ts `line.receiver`, content/park.ts). */
const WORN_PER_HARDER = 2;

/** A foe's number on the run's setting: its habit's own on Hard, where it states one. */
export const habitN = (es: EncSim, h: FoeHabit): number => (es.run.difficulty === "hard" ? (h.hard ?? h.n) : h.n);

/** Velvet on the board, or null. */
export function velvetOf(es: EncSim): EnemyState | null {
  return es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "velvet") ?? null;
}

/** Velvet where she stands at her floor, held up, or null. */
export function heldUp(es: EncSim): EnemyState | null {
  const v = velvetOf(es);
  return v !== null && v.hp <= lineTuning(es.game).velvetFloor ? v : null;
}

const RECEIVER = new WeakMap<Game, EnemyId | null>();
/** The game's Receiver, who stands up out of her, or null. */
export function receiverOf(game: Game): EnemyId | null {
  let id = RECEIVER.get(game);
  if (id === undefined) RECEIVER.set(game, (id = Object.values(game.content.enemies).find((d) => foeLineOf(game, d.id)?.role === "receiver")?.id ?? null));
  return id;
}

/** What its hits have grown by, `reached` turns in. */
function interest(es: EncSim, s: LineState): number {
  const id = receiverOf(es.game);
  const h = id === null ? undefined : foeLineOf(es.game, id)?.habit;
  return h?.does === "interest" ? habitN(es, h) * Math.max(0, s.reached - 1) : 0;
}

/** Her turn has ended: with Velvet held up, every move she would make from now on is the arm's (the one of her moves that collects). */
export function armOut(es: EncSim): void {
  const v = heldUp(es);
  if (v === null) return;
  const actor = { actor: "enemy", enemy: v.enemy } as const;
  if (es.enc.swaps.some((x) => x.actor.actor === "enemy" && x.actor.enemy === v.enemy)) return;
  const { actions } = enemyDef(es.game.content, v.enemy).pattern;
  const arm = actions.find((a) => opsIn(a.effect).some((o) => o.op === "mech" && o.id === LINE && o.ev === "collect"));
  if (arm !== undefined) for (const a of actions) if (a !== arm) es.enc.swaps.push({ actor, from: a.id, to: arm.id });
}

/** Her turn starts: with the Receiver at her, in Velvet or out, its interest goes up; just come out, it takes the Block she kept. */
export function interestAtTurnStart(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined) return;
  s.reached += 1;
  if (s.cameOut) collect(es, who.uid);
  s.cameOut = false;
  weigh(es, s);
}

/**
 * The Receiver's hits as they stand: its interest, and half the Block it wears on top, shared over a move's hits. It is
 * worked out again wherever that Block may have changed (her turn's start and end, a landing in the middle of it, Block
 * she gains), so breaking the Block takes it off the hit it shows.
 */
export function weigh(es: EncSim, s: LineState): void {
  const who = atHer(es);
  if (who === undefined || s.reached === 0) return;
  const next = who.intent === null ? undefined : enemyDef(es.game.content, who.enemy).pattern.actions.find((a) => a.id === who.intent!.action);
  const hits = opsIn(next?.effect ?? []).reduce((n, o) => n + (o.op === "attack" && typeof o.times === "number" ? o.times : 0), 0);
  setStacks(es, who, FOE_STATUS.interest, interest(es, s) + Math.floor(who.block / WORN_PER_HARDER / Math.max(1, hits)));
}

/** The one the Receiver acts through: Velvet held up, or itself once it is out. */
const atHer = (es: EncSim): EnemyState | undefined => heldUp(es) ?? es.enc.enemies.find((e) => e.hp > 0 && foeLineOf(es.game, e.enemy)?.role === "receiver");

/** What a foe's hits gain with each turn from here: the interest of the one the Receiver acts through, once it has reached; 0 for any other. */
export function interestOn(es: EncSim, s: LineState, uid: EnemyUid): number {
  const id = receiverOf(es.game);
  const h = id === null ? undefined : foeLineOf(es.game, id)?.habit;
  return s.reached > 0 && h?.does === "interest" && atHer(es)?.uid === uid ? habitN(es, h) : 0;
}

/** The Block she has left goes on the foe who collects. */
export function collect(es: EncSim, by: EnemyUid): void {
  const took = loseBlock(es, { unit: "player" }, es.enc.player.block);
  if (took <= 0) return;
  addBlock(es, { unit: "enemy", uid: by }, took);
  emitMech(es, LINE, FOE_EV.collected, took, () => `${foeName(es, by)} takes the ${took} Block you have left.`, { foe: by });
}

/** The Receiver stands up out of Velvet hit at her floor, at full health, in the same fight, and she is gone (promise 31): it keeps the Block its arm took and what its hits have grown by. */
export function bringReceiver(es: EncSim, s: LineState, velvet: EnemyUid): void {
  const id = receiverOf(es.game);
  if (id === null || s.receiver) return;
  const wore = enemyByUid(es, velvet)?.block ?? 0;
  const uid = addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
  s.receiver = true;
  s.cameOut = true;
  emitMech(es, LINE, LINE_EV.receiver, uid as number, undefined, { foe: uid });
  addBlock(es, { unit: "enemy", uid }, wore);
  defeatEnemies(es, [velvet], "fled");
  weigh(es, s);
}
