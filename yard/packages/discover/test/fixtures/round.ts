// A fix round's changes on the probe pack (harness unit HZ-b, LN378): the pack as one round left it, and the pack after
// a round that changed what the environment names, so a measure read before the round can be read again after it on
// the same module. YARD_HZ_ROUND picks the change; unset, the pack is as it was.
//   three    three reward cards retuned: k03 blocks 6 (was 8), k09 hits 15 (was 13), k11 hits 8 (was 9)
//   one      one reward card retuned: k09 hits 15
//   starter  a starter card every run holds: b_hit hits 7 (was 6)
//   foe      a foe every run meets: the boss case's foe, the Keep, has 10 more health
//   nothing  a change no run reads: the pack's name

import type { CardDef, EnemyDef, Game } from "@yard/core";
import { probe1 } from "../../../content-probe/src/index.ts";

type Def = CardDef & { readonly base: { readonly effect: readonly Record<string, unknown>[] }; readonly upgraded: { readonly effect: readonly Record<string, unknown>[] } };

/** The card with the amount of its first effect set (block or damage), on both faces. */
function amount(game: Game, id: string, n: number): Game {
  const d = (game.content.cards as Record<string, Def>)[id]!;
  const face = (f: Def["base"]) => ({ ...f, effect: f.effect.map((e, i) => (i === 0 ? { ...e, amount: n } : e)) });
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [id]: { ...d, base: face(d.base), upgraded: face(d.upgraded) } } as Game["content"]["cards"] } };
}

function foeHp(game: Game, id: string, more: number): Game {
  const e = (game.content.enemies as Record<string, EnemyDef & { readonly hp: number }>)[id]!;
  return { ...game, content: { ...game.content, enemies: { ...game.content.enemies, [id]: { ...e, hp: e.hp + more } } as Game["content"]["enemies"] } };
}

export const ROUNDS = {
  three: (g: Game) => amount(amount(amount(g, "k03", 6), "k09", 15), "k11", 8),
  one: (g: Game) => amount(g, "k09", 15),
  starter: (g: Game) => amount(g, "b_hit", 7),
  foe: (g: Game) => foeHp(g, "m_keep", 10),
  nothing: (g: Game) => ({ ...g, content: { ...g.content, name: `${g.content.name}, renamed` } }),
} as const satisfies Record<string, (g: Game) => Game>;

export type Round = keyof typeof ROUNDS;

/** The pack after round `r` (none: as it was). */
export const after = (r: Round | null): Game => (r === null ? probe1 : ROUNDS[r](probe1));

const asked = process.env["YARD_HZ_ROUND"];
export const game: Game = after(asked !== undefined && asked in ROUNDS ? (asked as Round) : null);
