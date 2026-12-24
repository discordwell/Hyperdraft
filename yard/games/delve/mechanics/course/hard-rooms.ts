// Who waits in a hard room and at the act's end, shown on the map before the way is chosen (2026-12-23, from a first
// player: "The map shows what each room pays before you go in, but not who is in it: every hard fight says only '25 to 35
// gold, a keepsake and a card'"). The room's fight is bound as the act's map is made (core run/map.ts), so what is shown
// is who is met. A plain fight and an Event keep who is in them to themselves.

import type { CaseId, EnemyId, Game, MapStop, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, caseDef, dealtAct, enemyDef, mapRulesOf, pluralOf } from "../../../../packages/core/src/index.ts";
import type { KingComes } from "../../content/act3/ways.ts";
import { KING_COMES } from "../../content/act3/ways.ts";
import { bossOf } from "../noise/index.ts";

/** `comes`: which of his ways The King comes, where it is he. */
export type Waiting = { readonly foe: EnemyId; readonly name: string; readonly comes?: KingComes };

/** Who a fight is about: its boss or its elite, else whoever stands first in it, and how many of him there are. */
export function whoIn(game: Game, id: CaseId): Waiting {
  const there = caseDef(game.content, id).enemies.map((slot) => enemyDef(game.content, slot.enemy));
  const one = there.find((e) => e.role === "boss") ?? there.find((e) => e.role === "elite") ?? there[0]!;
  const n = there.filter((e) => e.id === one.id).length;
  return { foe: one.id, name: n === 1 ? one.name : `${n} ${pluralOf(one.name)}` };
}

/** Who waits at a stop of the run's map; null at every stop but a hard room's and the boss's. */
export function waitingAt(game: Game, run: RunState, stop: MapStop): Waiting | null {
  if (stop.kind === LAST_STOP) {
    const boss = bossOf(game, run);
    const comes = KING_COMES.find((k) => k.fight === boss?.id);
    return boss === undefined ? null : { ...whoIn(game, boss.id), ...(comes === undefined ? {} : { comes }) };
  }
  const does = mapRulesOf(game)?.kinds[stop.kind]?.does;
  return stop.case !== null && does?.does === "fight" && does.tier === "elite" ? whoIn(game, stop.case) : null;
}

/** What the core's map says stands at a stop still ahead (core `HubActs.stands`); a room behind says its fight's own name, as every room does. */
export function standsAt(game: Game, run: RunState, stop: MapStop): { readonly name: string; readonly says: string } | null {
  const behind = run.map?.taken.includes(stop.id) === true || run.map?.passed.includes(stop.id) === true;
  const who = behind ? null : waitingAt(game, run, stop);
  return who === null ? null : { name: who.name, says: "" };
}

/** How The King comes at the end of this run, which every map of it shows from the first act's on; null in a game without him. */
export function kingAhead(game: Game, run: Pick<RunState, "deal">): KingComes | null {
  const last = game.content.acts.at(-1), boss = last === undefined ? undefined : dealtAct(last, run).boss.fallback;
  return KING_COMES.find((k) => k.fight === boss) ?? null;
}
