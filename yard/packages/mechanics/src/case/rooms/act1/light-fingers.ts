// Fingers Farrow Wants Your Best (fights.md 5): as your turn ends he takes the dearest card still in your hand, after the
// pitch, and keeps it by him. What he holds comes back when he goes down or his pockets are turned out (core
// engine/taken.ts).

import type { EnemyId } from "@yard/core";
import { dearestFirst, takeCard } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const thief = (es: Parameters<typeof roomOf>[0]) => es.enc.enemies.find((e) => e.enemy === (roomOf(es).rule!["who"] as EnemyId));

export const lightFingers: RoomRule = {
  id: "light_fingers",
  hooks: {
    turnEnd: (es) => {
      const him = thief(es);
      const card = dearestFirst(es)[0];
      if (him !== undefined && card !== undefined) takeCard(es, card, him.uid);
    },
  },
  // The hand in the order he would take it, so a screen can mark the first that is not already going to the pitch.
  observe: (es) => {
    const him = thief(es);
    return { wants: him === undefined ? null : { by: him.uid, cards: dearestFirst(es) } };
  },
};
