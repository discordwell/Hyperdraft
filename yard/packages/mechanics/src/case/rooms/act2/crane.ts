// Crates Off the Molly B. (fights.md 6): the crane never stops. A crate comes down as each of your turns ends, on whoever
// the hook is over, and then it swings along: down the row of them from the nearest, then you, then round again. Each
// step you fill swings it one further, and if whoever it is over goes down it is over the nearest of the rest.

import type { EncSim, EnemyUid, Json } from "@yard/core";
import { dealHit, emitMech, enemyDef } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What a crate does to whoever it lands on. */
const hits = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly hits: number }).hits;

/** Whoever the hook is over. */
type Under = EnemyUid | "you";
const row = (es: EncSim): readonly Under[] => [...es.enc.enemies.map((e) => e.uid), "you"];
const under = (es: EncSim, s: Json): Under => row(es).find((x) => x === s) ?? row(es)[0]!;
const swings = (es: EncSim, s: Json): void => { const all = row(es); keep(es, all[(all.indexOf(under(es, s)) + 1) % all.length]!); };

export const craneRule: RoomRule = {
  id: "crane",
  hooks: {
    turnEnd: (es, s) => {
      const on = under(es, s);
      swings(es, s);
      emitMech(es, "case", "crate", 1, () => "A crate comes off the hook.");
      dealHit(es, { src: "case" }, null, on === "you" ? { unit: "player" } : { unit: "enemy", uid: on }, hits(es), true);
    },
  },
  stepFilled: (es, s) => swings(es, s),
  foes: {
    traits: (es, s, foe) => (under(es, s) === foe ? [{ id: "under_the_hook", name: "Under the hook", n: hits(es), says: `As your turn ends a crate comes down on him: ${hits(es)} damage. Fill a step, and the hook goes on to the next, or to you after the last.` }] : []),
  },
  observe: (es, s) => {
    const on = under(es, s);
    const he = es.enc.enemies.find((e) => e.uid === on);
    return { sign: { n: hits(es), who: on }, short: he === undefined ? "The hook is over you" : `The hook is over ${he.cast ?? enemyDef(es.game.content, he.enemy).name}` };
  },
};
