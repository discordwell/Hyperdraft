// The game with its foes at a share of their numbers, for a probe: which of a foe's health, its hits and the Strength it gives
// itself a fight's cost comes from, and how much of each an act can take, before a row of content/foes/ is written.

import type { Amount, EnemyDef, Game, Op } from "../../../packages/core/src/index.ts";

/** `how`: "hp=120,hits=110,grow=50", in hundredths; with "2:" before it, the foes of Act 2 alone, and with
 * "2r:", "2e:" or "2b:" those of its plain fights, its hard ones or its boss's. What it leaves out stands. The hits a foe makes by a word to the train stand too. */
export function scaled(game: Game, how: string): Game {
  if (how === "") return game;
  const [, act, role, spec] = /^(?:([123])([reb])?:)?(.+)$/.exec(how)!;
  const by = { hp: 100, hits: 100, grow: 100, ...Object.fromEntries(spec!.split(",").map((x) => [x.split("=")[0]!, Number(x.split("=")[1])])) };
  const share = (n: number, pct: number): number => Math.round((n * pct) / 100);
  const less = (n: Amount): Amount => (typeof n === "number" ? share(n, by.grow) : { ...n, base: share(n.base, by.grow), per: by.grow === 0 ? 0 : n.per });
  const effect = (ops: readonly Op[]): Op[] => ops.map((x) => (x.op === "attack" ? { ...x, amount: share(x.amount as number, by.hits) } : x.op === "applyStatus" ? { ...x, stacks: less(x.stacks) } : x) as Op);
  const of = (e: EnemyDef): EnemyDef => ({
    ...e, hp: share(e.hp, by.hp), hardBaseHp: share(e.hardBaseHp ?? e.hp, by.hp),
    pattern: { ...e.pattern, actions: e.pattern.actions.map((a) => ({ ...a, effect: effect(a.effect), ...(a.hardEffect === undefined ? {} : { hardEffect: effect(a.hardEffect) }) })) } as unknown as EnemyDef["pattern"],
  });
  const enemies = Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, (act === undefined || e.acts.includes(Number(act) as 1 | 2 | 3)) && (role === undefined || e.role.startsWith(role)) ? of(e) : e]));
  return { ...game, content: { ...game.content, enemies: enemies as unknown as Game["content"]["enemies"] } };
}
