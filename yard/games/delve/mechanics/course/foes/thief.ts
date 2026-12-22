// The Lamp-thief (2026-12-22): after his move he takes the light that counts for most into his sack, and his Snatch
// strikes once for each light in it. The first card to take enough from him in a Work shakes one loose; when he falls the
// whole sack is hers.

import type { Json } from "../../../../../packages/core/src/index.ts";
import type { Built, FoeState, HeldLight } from "../../types.ts";
import { THIEF } from "../../../content/act3/foes.ts";
import { MADE, standMade } from "../keepsakes.ts";
import { lightWeight } from "../ops/counts.ts";
import { giveLight, lightSet, lightsByAge, takeLight } from "../ops/lights.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** A light in his sack: one he took from her, or null for one he came with, which is no card of hers. The last in is the first out. */
type InSack = HeldLight | null;

const sackOf = (me: FoeState): readonly InSack[] => (me.own?.["sack"] ?? []) as unknown as readonly InSack[];

function pack(me: FoeState, sack: readonly InSack[]): void {
  me.own = { ...me.own, sack: sack as unknown as Json };
  me.n = sack.length;
  me.holds = sack.flatMap((l) => (l === null || l.thing === null ? [] : [l.uid]));
}

/** How many blows his Snatch is with the lights he has. */
const blows = (me: FoeState): number => Math.min(THIEF.most, me.n ?? 0);

/** Of her lights the one that counts as most, the newest of two alike; undefined with none. */
const brightest = ({ c, data }: FoeCtx) => lightsByAge(c, data).reduce<Built | undefined>((best, b) => (best === undefined || lightWeight(c, data, b) > lightWeight(c, data, best) ? b : best), undefined);

/** The light he took last falls out, lit beside her course at once, or on the wall it was part of; one whose wall is gone is gone with it. */
function loseOne(x: FoeCtx): void {
  const { es, c, me, data } = x;
  const sack = sackOf(me);
  const light = sack.at(-1);
  if (light === undefined) return;
  pack(me, sack.slice(0, -1));
  if (light !== null) {
    if (!giveLight(c, data, light)) return loseOne(x);
    x.sign("gives", { light: light.uid });
  } else {
    const uid = standMade(es, c, MADE.lamp, -1);
    lightSet(c, uid);
    x.sign("gives", { light: uid });
  }
}

export const thief: Foe = {
  says: (hard) => `He takes your brightest light each turn. The first card each Work to do ${THIEF.shakes[hard ? 1 : 0]} shakes one loose.`,
  more: [
    `His sack holds ${THIEF.opens} lights as he comes in. His Snatch strikes past your walls once for each light in it, ${THIEF.most} times at most, and not at all with an empty sack.`,
    "He makes his move first. Then he takes the light that counts as most lights, on the course or beside it, and of two alike the one you set last. With no light of yours lit he only makes his move.",
    `The first card, or thing that stands, whose hits take ${THIEF.shakes[1]} health and Guard from him in a Work (${THIEF.shakes[0]} on Regular) shakes one light out. One a Work, however many do as much. The one he took last falls first. It stands beside your course, lit at once.`,
    "A light that is part of a wall goes dark while he has it, and burns again on that wall. The light a fight is lit by he cannot take.",
    "When he falls, every light in his sack is yours for the rest of the fight.",
  ],
  seen: ["Snatch"],
  // Every other move of his on Hard is the Snatch.
  shows: ({ hard, move }, picked) => (!hard ? picked : move !== "Snatch" ? "Snatch" : picked === "Snatch" ? "Cosh" : picked),
  has: ({ n = 0 }) => (n === 0 ? "His sack is empty." : `His sack holds ${n} ${n === 1 ? "light" : "lights"}.`),
  enters: ({ me }) => pack(me, Array.from({ length: THIEF.opens }, () => null)),
  readies: ({ me }) => void (me.own = { ...me.own, shook: false }),
  landed: (x, { card }, _dealt, tally) => {
    const { me, foe, hard } = x;
    if (me.own?.["shook"] === true || sackOf(me).length === 0 || harmOf(tally, card, foe) < THIEF.shakes[hard ? 1 : 0]) return;
    me.own = { ...me.own, shook: true };
    x.sign("shakes", { card });
    loseOne(x);
  },
  blow: ({ me, move }, as) => (move === "Snatch" ? { amount: as.amount, times: blows(me) } : null),
  after: (x) => {
    const light = brightest(x);
    if (light === undefined) return;
    x.sign("takes", { light: light.uid });
    pack(x.me, [...sackOf(x.me), takeLight(x.c, x.data, light)]);
  },
  falls: (x) => {
    while (sackOf(x.me).length > 0) loseOne(x);
  },
  // One move of his three is the Snatch, on Hard every other.
  blows: ({ me, hard }) => (THIEF.snatch[hard ? 1 : 0] * blows(me)) / (hard ? 2 : 3),
};
