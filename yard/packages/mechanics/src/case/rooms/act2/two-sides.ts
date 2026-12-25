// Both Sides of the Street (fights.md 28): two sides of a row who swing at each other. Each man takes on the one across
// from him, the first of the one side on the first of the other, and as men fall whoever is left closes up. A side's spare
// men double up on the other's, or do what the side says they do. A third side comes on by itself until a step stops it (the
// scene's own move).

import type { ActionId, CardUid, EncSim, EnemyId, EnemyState, StepKey } from "@yard/core";
import { dealHit, enemyByUid, faceOf, isFavor, lying, playCost, progressSteps, showMove } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule, RuleSign } from "../rule.ts";

/** One side: who they are, whom they are against, the swing each has at each of those (by the name he goes by here, or his kind), what one does with nobody left to swing at, and what one does with nobody across from him. */
type Side = { readonly who: EnemyId; readonly against: readonly EnemyId[]; readonly at: Readonly<Record<string, ActionId>>; readonly alone: ActionId; readonly spare?: ActionId };
export const sidesOf = (es: EncSim): readonly Side[] => (roomOf(es).rule as unknown as { readonly sides: readonly Side[] }).sides;

const up = (es: EncSim, who: readonly EnemyId[]): readonly EnemyState[] => who.flatMap((k) => es.enc.enemies.filter((e) => e.enemy === k));

/** The swing this man has now, or null for somebody who is on neither side. */
export function swingOf(es: EncSim, e: EnemyState): ActionId | null {
  const side = sidesOf(es).find((s) => s.who === e.enemy);
  if (side === undefined) return null;
  const across = up(es, side.against);
  if (across.length === 0) return side.alone;
  const at = up(es, [side.who]).findIndex((x) => x.uid === e.uid);
  if (at >= across.length && side.spare !== undefined) return side.spare;
  const him = across[at % across.length]!;
  return side.at[him.cast ?? him.enemy] ?? side.alone;
}

/** What comes on until its step is filled, and what the rule's sign says while it does. */
type Third = { readonly until: StepKey; readonly short: string; readonly sign: RuleSign };
const thirdOf = (es: EncSim): Third => (roomOf(es).rule as unknown as { readonly third: Third }).third;
const comesOn = (es: EncSim): boolean => progressSteps(es.enc.progress).some((x) => x.key === thirdOf(es).until && !x.filled);

/** What a card that costs nothing draws on Hard, as soon as it is done: a stone for so much. */
const stoneOf = (es: EncSim): number | undefined => (roomOf(es).rule as unknown as { readonly stone?: number }).stone;
const costsNothing = (es: EncSim, card: CardUid): boolean => {
  const face = faceOf(es.game, es.run, card);
  return face !== null && !isFavor(es.run, card) && playCost(es, card, face) === 0;
};

export const twoSidesRule: RoomRule = {
  id: "two_sides",
  observe: (es) => {
    const stone = stoneOf(es);
    if (stone !== undefined) return { sign: { n: `−${stone}` } };
    return comesOn(es) ? { short: thirdOf(es).short, sign: thirdOf(es).sign } : null;
  },
  // They show their first moves before anybody asks the room (../../module.ts), so the first turn asks again.
  hooks: {
    turnStart: (es) => { if (es.enc.turn === 1) for (const e of es.enc.enemies) showMove(es, e.uid, swingOf(es, e) ?? e.intent!.action); },
    cardDone: (es, _s, card) => {
      const stone = stoneOf(es);
      if (stone !== undefined && costsNothing(es, card)) dealHit(es, { src: "case" }, null, { unit: "player" }, stone, true);
    },
  },
  foes: {
    move: (es, _s, foe, picked) => swingOf(es, enemyByUid(es, foe)!) ?? picked,
    gone: (es) => {
      const [ours, theirs] = [sidesOf(es)[0]!, sidesOf(es)[0]!.against];
      // The street is clear, and nobody is left to come or lies there to get up: what was still to be done can be done tomorrow.
      if (up(es, theirs).length === 0 && !lying(es).some((d) => theirs.includes(d.enemy.enemy)) && es.enc.waves.every((w) => w.came > 0)) return closeNow(es);
      // Whoever was swinging at him turns to the next. One who is coming for you keeps coming.
      for (const e of es.enc.enemies) {
        const to = swingOf(es, e);
        const now = e.intent?.action;
        if (to !== null && now !== undefined && (e.enemy === ours.who || Object.values(sidesOf(es).find((s) => s.who === e.enemy)!.at).includes(now))) showMove(es, e.uid, to);
      }
    },
  },
};
