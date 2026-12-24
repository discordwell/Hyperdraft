// Fingers Farrow Wants Your Best (fights.md 5): he shakes your hand as you walk up, and has the dearest card out of it. As
// your turn ends he takes the dearest card still in your hand, after the
// pitch, and keeps it by him. What he holds comes back when he goes down or his pockets are turned out (core
// engine/taken.ts).

import type { EncSim, EnemyId } from "@yard/core";
import { dearestFirst, takeCard } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const thief = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === (roomOf(es).rule!["who"] as EnemyId));

const takes = (es: EncSim): void => {
  const him = thief(es);
  const card = dearestFirst(es)[0];
  if (him !== undefined && card !== undefined) takeCard(es, card, him.uid);
};

export const lightFingers: RoomRule = {
  id: "light_fingers",
  hooks: {
    // The handshake: your first hand is dealt, and he has been through it.
    afterDraw: (es) => { if (es.enc.turn === 1) takes(es); },
    turnEnd: takes,
  },
  // By the time he comes to swing in the turn after, he has one more of yours, whichever it is.
  turnAhead: (es) => {
    const him = thief(es);
    const card = dearestFirst(es, [...es.enc.piles.discard, ...es.enc.piles.unseen])[0];
    if (him !== undefined && card !== undefined) takeCard(es, card, him.uid);
  },
  // The hand in the order he would take it, so a screen can mark the first that is not already going to the pitch.
  observe: (es) => {
    const him = thief(es);
    return { wants: him === undefined ? null : { by: him.uid, cards: dearestFirst(es) } };
  },
};
