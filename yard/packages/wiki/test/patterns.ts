// Foes written in a line, for the tests of what a page says of them and of the checks that hold it to the fights.

import type { ActionDef, ActionId, CaseDef, EnemyDef, EnemySlot, Game, PatternDef } from "@yard/core";
import { actionId, caseId, enemyId } from "@yard/core";
import { MUGGER, noir } from "@yard/content-noir";
import { plainSentence } from "../src/behaviour.ts";
import type { Behaviour } from "../src/behaviour.ts";

const words = (xs: string): string[] => xs.split(" ").filter((x) => x !== "");
/** The id of a move as it is written: `A7/9` is `a7_9`. */
export const idOf = (x: string): ActionId => actionId(x.toLowerCase().replace("/", "_"));
export const some = <T>(xs: readonly T[]): readonly [T, ...T[]] => xs as unknown as readonly [T, ...T[]];

/** A move by its letter and what it hits for: `A7` hits for 7, `A7/9` for 9 on Hard, and `A` does nothing. */
export function move(x: string, also: ActionDef["effect"] = []): ActionDef {
  const [regular, hard] = x.slice(1).split("/");
  const hits = (n: string | undefined): ActionDef["effect"] => [...(n === undefined || n === "" ? [] : [{ op: "attack" as const, amount: Number(n), times: 1 }]), ...also];
  return { id: idOf(x), name: x[0]!, effect: hits(regular), ...(hard === undefined ? {} : { hardEffect: hits(hard) }) };
}

/** A foe's moves: what it opens with, then its round; `besides` are those no order gives. */
export const pattern = (opener: string, round: string, besides = ""): PatternDef => ({
  actions: some([...new Set(words(`${opener} ${round} ${besides}`))].map((x) => move(x))),
  opener: words(opener).map(idOf),
  then: { kind: "cycle", order: some(words(round).map(idOf)) },
  swaps: [],
});

export const says = (b: Pick<Behaviour, "sentences">): string => b.sentences.map(plainSentence).join(" ");

export const PLANTED = enemyId("planted");
export const foe = (its: PatternDef, more: Partial<EnemyDef> = {}): EnemyDef => ({ ...noir.content.enemies[MUGGER]!, id: PLANTED, name: "Planted", pattern: its, ...more });

type Slot = Pick<EnemySlot, "opensOn" | "opensWith" | "hardOpensWith" | "skip">;
/** What a fight has its foes begin with, and what those who come in later begin with, on Hard alone or on both. */
export type Met = { readonly first: readonly Slot[]; readonly later?: readonly Slot[]; readonly onHard?: true };
/** The first game with one more foe and these fights that bring it: `planted_0`, `planted_1` ... */
export function met(def: EnemyDef, ...fights: readonly Met[]): Game {
  const base = Object.values(noir.content.cases).find((k) => k.enemies.length === 1 && k.waves.length === 0)!;
  const own = JSON.parse(JSON.stringify(base).replaceAll(`"${base.enemies[0]!.enemy}"`, `"${def.id}"`)) as CaseDef;
  const slot = (s: Slot): EnemySlot => ({ enemy: def.id, cast: null, ownStep: null, ...s });
  const cases = fights.map(({ first, later = [], onHard }, i): CaseDef => {
    const waves = later.length === 0 ? [] : [{ enemies: some(later.map(slot)), turn: 2 }];
    return { ...own, id: caseId(`planted_${i}`), enemies: first.map(slot), ...(onHard === true ? { waves: [], hardWaves: some(waves) } : { waves }) };
  });
  return { ...noir, content: { ...noir.content, enemies: { ...noir.content.enemies, [def.id]: def }, cases: { ...noir.content.cases, ...Object.fromEntries(cases.map((k) => [k.id, k])) } } };
}
