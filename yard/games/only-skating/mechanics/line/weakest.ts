// A foe held to his weakest hit (You're Doing Great): for as long as the card that picked him lies in her line he makes that
// one and no other, from the turn it is played. The card keeps the foe it picked for the fight, so that a copy of it has the
// same one, and nothing is queued: he is free as soon as the card is gone. Where the card says it goes stale, each time he
// makes it counts for less, by the steps her own cards go by (stale.ts), until she lands.

import type { ActionId, EncSim, EnemyUid, FoeAttack, FoeTrait, SizedAttack } from "../../../../packages/core/src/index.ts";
import { actionDef, blowsOf, effectiveAction, enemyByUid, enemyDef, opsIn, showMove } from "../../../../packages/core/src/index.ts";
import type { LineState } from "../types.ts";
import { daemonBlow } from "./daemons.ts";
import { spotAttack, spotShows } from "./spots.ts";
import { worn } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** The cards in her line that hold this one, and whether one of them has his hit go stale. */
function heldBy(s: LineState, uid: number): { readonly card: number; readonly tires: boolean } | null {
  const by = (s.picked ?? []).filter((p) => p.foe === uid && s.cards.some((c) => c.uid === p.card));
  return by.length === 0 ? null : { card: by[0]!.card, tires: by.some((p) => p.tires) };
}

/** While his moves are weighed against each other, each counts whole. */
let weighing = false;

/** Of the moves in his order that hit her, the one that comes to least as the fight stands; of two as weak the one that does nothing else. Null for one who has none. */
export function weakestOf(es: EncSim, s: LineState, uid: EnemyUid): ActionId | null {
  const e = enemyByUid(es, uid);
  if (e === null) return null;
  const { pattern } = enemyDef(es.game.content, e.enemy);
  const order = [...pattern.opener, ...(pattern.then.kind === "cycle" ? pattern.then.order : pattern.then.options.map((o) => o.action))];
  const moves = [...new Set(order.map((id) => spotShows(es, s, uid, effectiveAction(es, { actor: "enemy", uid }, id))))];
  const hits = moves.flatMap((id) => {
    const does = opsIn(actionDef(pattern, id, es.run.difficulty).effect), other = does.filter((o) => o.op !== "attack").length;
    const printed = does.reduce((n, o) => (o.op === "attack" && typeof o.amount === "number" && typeof o.times === "number" ? n + o.amount * o.times : n), 0);
    return does.length === other ? [] : [{ id, now: comesTo(es, uid, id), printed, other }];
  });
  // Where a place has him hit nobody this turn, nothing he does comes to anything, and what is printed on his moves counts.
  const held = hits.every((h) => h.now === 0), sum = (h: (typeof hits)[number]): number => (held ? h.printed : h.now);
  hits.sort((a, b) => sum(a) - sum(b) || a.other - b.other);
  return hits[0]?.id ?? null;
}

/** What a move of his would come to if he made it now, just in or not. */
function comesTo(es: EncSim, uid: EnemyUid, action: ActionId): number {
  const enemies = es.enc.enemies.map((e) => (e.uid === uid ? { ...e, justIn: false, intent: { action, hesitate: false } } : e));
  const was = weighing;
  weighing = true;
  try {
    const as = { ...es, enc: { ...es.enc, enemies } };
    return blowsOf(as, enemyByUid(as, uid)!).reduce((n, x) => n + x, 0);
  } finally {
    weighing = was;
  }
}

/** A card has picked him, or a copy of it comes for the one it picked before: he turns to his weakest hit at once in her turn, and from his next move on in theirs. */
export function picks(es: EncSim, s: LineState, card: number, aim: EnemyUid | null, tires: boolean): boolean {
  const before = s.picked?.find((p) => p.card === card), foe = aim ?? before?.foe ?? null;
  if (foe === null || enemyByUid(es, foe as EnemyUid) === null) return false;
  // A second play of it on the same one is half of what it says, and takes nothing back that the first did.
  const still = before?.foe === foe && before.tires && heldBy(s, foe as number) !== null;
  s.picked = [...(s.picked ?? []).filter((p) => p !== before), { card, foe: foe as number, tires: tires || still }];
  const to = es.enc.phase === "player" ? weakestOf(es, s, foe as EnemyUid) : null;
  if (to !== null) showMove(es, foe as EnemyUid, to);
  return true;
}

/** The move one of them shows for the turn to come: his weakest hit while he is held to it, else what the place makes of the one he chose. */
export const foeShows = (es: EncSim, s: LineState, uid: EnemyUid, picked: ActionId): ActionId =>
  (heldBy(s, uid as number) === null ? null : weakestOf(es, s, uid)) ?? spotShows(es, s, uid, picked);

/** How much his hit counts for now: whole, but where it goes stale. */
function shareOf(es: EncSim, s: LineState, uid: number): number {
  if (weighing || heldBy(s, uid)?.tires !== true) return 1;
  const { steps } = lineTuning(es.game).stale;
  return steps[Math.min(s.tired?.[uid] ?? 0, steps.length - 1)]!;
}

/** His attack as it lands now: one of the gods' own as his deed has it, anybody's as the place has it, and as stale as it is. With nothing left of it he hits her still, for nothing. */
export function foeAttack(es: EncSim, s: LineState, uid: EnemyUid, as: FoeAttack): SizedAttack | null {
  const his = daemonBlow(es, s, uid, as), here = spotAttack(es, s, uid, his === null ? as : { ...as, ...his }) ?? his, share = shareOf(es, s, uid as number);
  if (share === 1) return here;
  const hit = here ?? as;
  return { ...hit, amount: worn(hit.amount, share) };
}

/** He has made his move: where it goes stale the next one counts for less. */
export function foeActed(s: LineState, uid: EnemyUid): void {
  if (heldBy(s, uid as number)?.tires === true) s.tired = { ...s.tired, [uid]: (s.tired?.[uid] ?? 0) + 1 };
}

/** What stands on one who is held to it. */
export function weakestTrait(es: EncSim, s: LineState, uid: EnemyUid): readonly FoeTrait[] {
  const by = heldBy(s, uid as number);
  if (by === null) return [];
  const share = shareOf(es, s, uid as number);
  const now = !by.tires ? "" : share === 1 ? " Each time it does, that hit counts for less." : ` It is stale until you land: it hits for ${share === 0 ? "nothing" : share === 0.5 ? "half" : "a quarter"} now.`;
  return [{ id: "weakest", name: "You're Doing Great", says: `It only makes its weakest hit for as long as You're Doing Great is in your line.${now}` }];
}
