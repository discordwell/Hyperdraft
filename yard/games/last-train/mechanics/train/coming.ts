// Each foe's moves after the one it shows, with the numbers that will stand over it then: the page's row of signs
// (client/coming.tsx) and the text's line are read from the same reading (core plan.ts `movesToCome`).

import type { Effect, EncSim, EnemyId, EnemyUid, Game, MovesToCome, MoveToCome, Statuses, ThingsNow } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, movesToCome, moveSaid } from "../../../../packages/core/src/index.ts";
import { SIGHTED, sightedNow } from "./aim.ts";
import { foeDataOf } from "./data.ts";
import { showsOn, showsOver } from "./foe-words/bottles.ts";
import { asNow } from "./foe-words/table.ts";
import { turnAhead, type Falls } from "./forecast.ts";
import { payloadOf } from "./payload.ts";
import { ctxOf, trainIn } from "./port.ts";

/** `falls`: when a foe falls as the turn ends now; what one that is gone would give the others never comes. */
export function foesComing(es: EncSim, falls: (uid: number) => Falls | null): ReadonlyMap<EnemyUid, MovesToCome> {
  const ts = trainIn(es);
  if (ts === null) return new Map();
  const ctx = ctxOf(es, ts);
  // One that moves twice a turn makes the next of them this turn too, and that one stands over its head already.
  const later = showsOn(ctx).length === 0 ? es : encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) });
  if (later !== es) showsOver(ctxOf(later, trainIn(later)!));
  const kinds = new Map(es.enc.enemies.map((e) => [e.uid, String(e.enemy)]));
  return movesToCome(later, (uid) => {
    const f = falls(uid as number);
    return { skip: asNow(ctx, kinds.get(uid)!, uid as number)?.twice === true ? 1 : 0, again: ts.again?.[String(uid)] ?? 0, ...(f === null ? {} : { acts: f === "before" || f === "spared" ? 0 : 1 }) };
  });
}

/** Whether a foe has one move only, and makes it every turn: that one stands over its head already. */
export const sameEachTurn = (c: MovesToCome): boolean => c.once.length === 0 && c.round.length === 1;
export const SAME = "It does the same every turn.";

/** Whether a foe hits for as much more as it has of this status, and what all of those come to (Strength). */
export const addsToHits = (game: Game, id: string): boolean => (game.statuses ?? []).find((d) => d.id === id)?.behaviour === "hitBonus";
export const strengthIn = (game: Game, has: Statuses): number => Object.entries(has).reduce((n, [id, stacks]) => n + (addsToHits(game, id) ? Number(stacks) : 0), 0);

/** What a move does by the foe's own row. */
export function effectOf(game: Game, kind: EnemyId, action: MoveToCome["action"], hard: boolean): Effect {
  const does = game.content.enemies[kind]?.pattern.actions.find((a) => a.id === action);
  return (hard ? does?.hardEffect : undefined) ?? does?.effect ?? [];
}

/** A move with what it counts as it lands left open: how many bottles or cards you will have kept by then nobody knows. */
function move(game: Game, kind: EnemyId, m: MoveToCome, hard: boolean): string {
  const effect = effectOf(game, kind, m.action, hard);
  const kept = foeDataOf(game, kind, hard ? "hard" : "regular")?.moon?.kept;
  const own = effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" ? [op.amount] : []))[0];
  const drinks = effect.flatMap((op) => (op.op === "mech" && op.ev === "drinks" && typeof op.n === "number" ? [op.n] : []))[0];
  const said = moveSaid(m.text.replace(/\.$/, ""));
  if (drinks !== undefined) return said.replace(/has no bottle left to drink|drinks the bottles you leave, for \d+ Strength/, `drinks the bottles you leave, for ${drinks} Strength each`);
  return kept === undefined || own === undefined ? said : said.replace(/\d+ damage/, `${own + strengthIn(game, m.has)} damage (${kept} more for each card you keep)`);
}
/** The order in words: "After that, Snap: 13 damage; then Catch Up: gains 1 Strength; then round again." */
export function comingSaid(game: Game, kind: EnemyId, c: MovesToCome, hard: boolean): string {
  if (sameEachTurn(c)) return SAME;
  const [first, ...rest] = [...c.once, ...c.round].map((m) => move(game, kind, m, hard));
  return `After that, ${[first, ...rest, `round again${c.once.length === 0 ? "" : ` from ${c.round[0]!.name}`}`].join("; then ")}.`;
}

/**
 * What the page says over a foe and the view has not (core mechanic.ts `things`): its later moves, and that the sight is on it.
 * Regression (a check of `try`, 2026-12-26): only the list of acts showed that there is a sight, and "Nothing would change."
 * stood under each move of it, where every carriage then hits somebody else.
 */
export function trainThings(es: EncSim): ThingsNow {
  const hard = es.state.run.difficulty === "hard";
  const kinds = new Map(es.enc.enemies.map((e) => [e.uid, e.enemy]));
  const ts = trainIn(es), sighted = ts === null ? null : sightedNow(ctxOf(es, ts));
  const end = turnAhead(es.game, es.state, payloadOf({ lays: [], lever: "end" }));
  return { foes: Object.fromEntries([...foesComing(es, (uid) => end?.foes[String(uid)]?.falls ?? null)].map(([uid, c]) => [String(uid), { says: [comingSaid(es.game, kinds.get(uid)!, c, hard), ...(uid as number === sighted ? [`${SIGHTED}.`] : [])] }])) };
}
