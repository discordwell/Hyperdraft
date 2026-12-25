// The scaffold as a round of tuning leaves it, for what is played again after one. YARD_HZ_ROUND picks the round, so
// that a thread told of it by the environment loads the same module as before; unset, the game is as it was.

import type { ActionCardDef, CaseDef, EnemyDef, Game } from "@yard/core";
import { caseId, enemyId } from "@yard/core";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

/** The foe of the last fight, a foe of its own. */
const KEEP = enemyId("scaffold_keep");
const { cases, cards, enemies } = scaffold.content;
const dummy = enemies[enemyId("scaffold_dummy")]!;
const last = cases[caseId("scaffold_last")]!;
const content = (over: Partial<Game["content"]>): Game => ({ ...scaffold, content: { ...before.content, ...over } });
const keep = (hp: number): EnemyDef => ({ ...dummy, id: KEEP, hp });
const guarded: CaseDef = { ...last, enemies: last.enemies.map((e) => ({ ...e, enemy: KEEP })) as unknown as CaseDef["enemies"], beats: last.beats.map((b) => ({ ...b, steps: b.steps.map((s) => ({ ...s, goals: [{ goal: "defeat" as const, enemy: KEEP }] })) })) as unknown as CaseDef["beats"] };
const before: Game = { ...scaffold, content: { ...scaffold.content, enemies: { ...enemies, [KEEP]: keep(dummy.hp) }, cases: { ...cases, [last.id]: guarded } } };

/** The card with the amount of its first effect one higher. */
const more = (id: string): object => ((d) => ({ [id]: { ...d, base: { ...d.base, effect: d.base.effect.map((e, i) => (i === 0 ? { ...e, amount: (e as { readonly amount: number }).amount + 1 } : e)) } } }))(cards[id as never] as ActionCardDef);

const ROUNDS = {
  cards: () => content({ cards: { ...cards, ...more("scaffold_heavy"), ...more("scaffold_brace") } }),
  foe: () => content({ enemies: { ...enemies, [KEEP]: keep(dummy.hp + 10) } }),
} as const satisfies Record<string, () => Game>;
export type Round = keyof typeof ROUNDS;

/** The game after round `r` (none: as it was). */
export const after = (r: Round | null): Game => (r === null ? before : ROUNDS[r]());

const asked = process.env["YARD_HZ_ROUND"];
export const game: Game = after(asked !== undefined && asked in ROUNDS ? (asked as Round) : null);
