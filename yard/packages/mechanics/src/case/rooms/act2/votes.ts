// One of Each (fights.md 48): the count. Each of the five who gets to the door is a vote, and so is every dead man a
// Repeater votes, one for each of them standing as each of your turns ends. A Repeater put down can't be counted, not once.

import type { EncSim, EnemyId, EnemyUid, Json, StepKey } from "@yard/core";
import { emitMech, progressSteps } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who votes the dead, and the steps that are somebody living. */
type Data = { readonly dead: EnemyId; readonly living: readonly StepKey[] };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How often each of them has voted. */
type Box = { readonly [uid: string]: number };
const boxOf = (s: Json): Box => (s as Box | null) ?? {};

const dead = (s: Json): number => Object.values(boxOf(s)).reduce((n, x) => n + x, 0);
const living = (es: EncSim): number => progressSteps(es.enc.progress).filter((x) => x.filled && dataOf(es).living.includes(x.key)).length;
const repeats = (es: EncSim, foe: EnemyUid): boolean => es.enc.enemies.some((e) => e.uid === foe && e.enemy === dataOf(es).dead);

/** What the count is called where a condition reads it: by how many the living are ahead. */
export const AHEAD = "votes ahead";

/** What it is worth to a test player to have won, in health. */
const WON = 8;

export const votesRule: RoomRule = {
  id: "votes",
  hooks: {
    turnEnd: (es, s) => {
      const them = es.enc.enemies.filter((e) => e.enemy === dataOf(es).dead);
      if (them.length === 0) return;
      const box = { ...boxOf(s) };
      for (const e of them) box[e.uid] = (box[e.uid] ?? 0) + 1;
      keep(es, box);
      emitMech(es, "case", "votes", them.length, () => `${them.length === 1 ? "One dead man votes" : `${them.length} dead men vote`}. The dead have ${dead(box)}.`);
    },
  },
  foes: {
    gone: (es, s, foe) => {
      const { [foe]: _, ...box } = boxOf(s);
      keep(es, box);
    },
    traits: (es, s, foe) => (repeats(es, foe) ? [{ id: "votes_the_dead", name: "Votes the dead", n: boxOf(s)[foe] ?? 0, says: "He votes another dead man as each turn ends. Put him down, and none of his count." }] : []),
  },
  counter: (es, s) => living(es) - dead(s),
  value: (es, s) => (living(es) > dead(s) ? WON : 0),
  observe: (es, s) => ({ short: `The living ${living(es)}, the dead ${dead(s)}`, sign: { n: `${living(es)}:${dead(s)}` } }),
};
