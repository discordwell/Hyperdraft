// The checker's fix rounds on the probe pack (harness unit HZ check, LN378), for the census's own command: the pack as a
// round left it, and the pack after a round, picked by YARD_HZCK_ROUND, so `discover:census --game <this>#game` reads
// it before and after on one module.
//   three   three reward cards retuned: k04 hits 6 (was 4), k07 bleeds 3 (was 5), k12 hits 11 (was 14)
//   foe     a foe the first fight of every run fields: each rat has 10 more health
//   none    the pack as it was

import type { CardDef, EnemyDef, Game } from "@yard/core";
import { probe1 } from "../../../content-probe/src/index.ts";

type Face = { readonly effect: readonly Record<string, unknown>[] };
type Def = CardDef & { readonly base: Face; readonly upgraded: Face };

/** The card with `key` of its first effect set to `n`, on both faces. */
function first(game: Game, id: string, key: string, n: number): Game {
  const d = (game.content.cards as Record<string, Def>)[id]!;
  const face = (f: Face): Face => ({ ...f, effect: f.effect.map((e, i) => (i === 0 ? { ...e, [key]: n } : e)) });
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: { ...d, base: face(d.base), upgraded: face(d.upgraded) } } as Game["content"]["cards"] } };
}

function hardier(game: Game, id: string, more: number): Game {
  const e = (game.content.enemies as Record<string, EnemyDef & { readonly hp: number }>)[id]!;
  return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [id]: { ...e, hp: e.hp + more } } as Game["content"]["enemies"] } };
}

const ROUNDS: Readonly<Record<string, (g: Game) => Game>> = {
  three: (g) => first(first(first(g, "k04", "amount", 6), "k07", "stacks", 3), "k12", "amount", 11),
  foe: (g) => hardier(g, "m_rat", 10),
};

const round = process.env["YARD_HZCK_ROUND"];
export const game: Game = round !== undefined && ROUNDS[round] !== undefined ? ROUNDS[round](probe1) : probe1;
