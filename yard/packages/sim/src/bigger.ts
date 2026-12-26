// The game with its foes bigger or smaller: for a fight that a player reckons from those it has met (shown.ts), and for one
// sized to a deck, so that it could go either way (contest of worth.ts).
//
// A kit file (kit.ts).

import type { Amount, Effect, EnemyDef, Game, Op } from "@yard/core";
import type { Bigger } from "../src/trials.ts";

const sized = (n: Amount, by: number): Amount => (typeof n === "number" ? Math.round(n * by) : { ...n, base: Math.round(n.base * by), per: n.per * by });
const harder = (effect: Effect, by: number): Effect => effect.map((op): Op => (op.op === "if" ? { ...op, then: harder(op.then, by), else: harder(op.else, by) } : op.op === "attack" ? { ...op, amount: sized(op.amount, by) } : op));

/** The game with everybody's health and blows so much bigger. */
export function madeBigger(game: Game, { health, blows }: Bigger): Game {
  if (health === 1 && blows === 1) return game;
  const hp = (n: number): number => Math.round(n * health);
  const enemies = Object.fromEntries(Object.values(game.content.enemies).map((def): [string, EnemyDef] => {
    const [first, ...rest] = def.pattern.actions.map((a) => ({ ...a, effect: harder(a.effect, blows), ...(a.hardEffect === undefined ? {} : { hardEffect: harder(a.hardEffect, blows) }) }));
    return [def.id, { ...def, hp: hp(def.hp), ...(def.hardBaseHp === undefined ? {} : { hardBaseHp: hp(def.hardBaseHp) }), pattern: { ...def.pattern, actions: [first!, ...rest] } }];
  }));
  return { ...game, content: { ...game.content, enemies } };
}
