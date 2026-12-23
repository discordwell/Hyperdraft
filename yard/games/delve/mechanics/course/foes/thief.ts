// The Lamp-thief (2026-12-22): after his move he takes the light that counts for most into his sack, and his Snatch
// strikes once for each light in it. The first card to take enough from him in a Work shakes one loose; when he falls the
// whole sack is hers. As asked on 2026-12-22, on Hard: "Each light shaken loose this fight makes the next take 40 more
// from one card: 40, 80, 120", every other move of his is the Snatch, and the number he asks now stands on his sack.
// 2026-12-23, as asked ("make what each already is weigh more"): on Hard he comes in with five lights and not three. The
// strongest player shook one loose in each of the first two Works, and his first Snatch had one light to strike with or two.

import type { Json } from "../../../../../packages/core/src/index.ts";
import type { Built, FoeState, HeldLight } from "../../types.ts";
import { THIEF } from "../../../content/act3/foes.ts";
import { MADE, standMade } from "../keepsakes.ts";
import { lightWeight } from "../ops/counts.ts";
import { giveLight, lightSet, lightsByAge, takeLight } from "../ops/lights.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The move he opens on (content/act3/fights.ts `turnOne`), by name. */
const SLIPS = "Slip In";

/** A light in his sack: one he took from her, or null for one he came with, which is no card of hers. The last in is the first out. */
type InSack = HeldLight | null;

const sackOf = (me: FoeState): readonly InSack[] => (me.own?.["sack"] ?? []) as unknown as readonly InSack[];

function pack(me: FoeState, sack: readonly InSack[]): void {
  me.own = { ...me.own, sack: sack as unknown as Json };
  me.n = sack.length;
  me.holds = sack.flatMap((l) => (l === null || l.thing === null ? [] : [l.uid]));
}

/** How many lights he comes in with. */
const opens = (hard: boolean): number => THIEF.opens[hard ? 1 : 0];

/** How many blows his Snatch is with the lights he has. */
const blows = (me: FoeState, hard: boolean): number => Math.min(THIEF.most[hard ? 1 : 0], me.n ?? 0);

/** What the lights in his sack add to his Cosh. */
const weight = (me: FoeState, hard: boolean): number => THIEF.weighs[hard ? 1 : 0] * Math.min(THIEF.weighsMost, me.n ?? 0);

/** What one card must take from him before any light is shaken loose; on Hard each one shaken loose adds `THIEF.step`. */
const asksFirst = (hard: boolean): number => THIEF.shakes[hard ? 1 : 0];
const asksNow = (me: FoeState, hard: boolean): number => me.asks ?? asksFirst(hard);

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
  says: (hard) => `He takes your brightest light each turn. The first card each Work to do ${asksFirst(hard)} shakes one loose${hard ? `, each time ${THIEF.step[1]} more` : ""}.`,
  more: [
    `His sack holds ${opens(true)} lights as he comes in, ${opens(false)} on Regular. His Snatch strikes past your walls once for each light in it, for ${THIEF.snatch[1]} each and ${THIEF.most[1]} times at most, and not at all with an empty sack. On Regular it is ${THIEF.snatch[0]} each, ${THIEF.most[0]} times at most. He slips in first. From turn two every other move of his on Hard is the Snatch.`,
    "He makes his move first. Then he takes the light that counts as most lights, on the course or beside it, and of two alike the one you set last. With no light of yours lit he only makes his move.",
    `The first card, or thing that stands, whose hits take ${THIEF.shakes[1]} health and Guard from him in a Work (${THIEF.shakes[0]} on Regular) shakes one light out. On Hard each light shaken loose this fight makes the next take ${THIEF.step[1]} more from one card: ${[0, 1, 2].map((k) => THIEF.shakes[1] + k * THIEF.step[1]).join(", ")}. The number he asks is marked beside him. One a Work, however many do as much. The one he took last falls first. It stands beside your course, lit at once.`,
    `On Hard he swings the sack in his Cosh: ${THIEF.weighs[1]} harder for each light in it, up to ${THIEF.weighs[1] * THIEF.weighsMost}.`,
    "A light that is part of a wall goes dark while he has it, and burns again on that wall. The light a fight is lit by he cannot take.",
    "When he falls, every light in his sack is yours for the rest of the fight.",
  ],
  seen: ["Snatch"],
  // Every other move of his on Hard is the Snatch, from turn two.
  shows: ({ hard, move }, picked) => (!hard || picked === SLIPS ? picked : move !== "Snatch" ? "Snatch" : picked === "Snatch" ? "Cosh" : picked),
  has: ({ n = 0, asks = 0 }) => (n === 0 ? "His sack is empty." : `His sack holds ${n} ${n === 1 ? "light" : "lights"}.${asks > THIEF.shakes[1] ? ` One card must do ${asks} to shake the next loose.` : ""}`),
  enters: ({ me, hard }) => pack(me, Array.from({ length: opens(hard) }, () => null)),
  readies: ({ me, hard }) => {
    me.asks = asksNow(me, hard);
    me.own = { ...me.own, shook: false };
  },
  landed: (x, { card }, _dealt, tally) => {
    const { me, foe, hard } = x;
    if (me.own?.["shook"] === true || sackOf(me).length === 0 || harmOf(tally, card, foe) < asksNow(me, hard)) return;
    me.own = { ...me.own, shook: true };
    me.asks = asksNow(me, hard) + THIEF.step[hard ? 1 : 0];
    x.sign("shakes", { card });
    loseOne(x);
  },
  blow: ({ me, move, hard }, as) => {
    if (move === "Snatch") return { amount: as.amount, times: blows(me, hard) };
    return move === "Cosh" ? { amount: as.amount + weight(me, hard), times: as.times } : null;
  },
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
  blows: ({ me, hard }) => (THIEF.snatch[hard ? 1 : 0] * blows(me, hard)) / (hard ? 2 : 3),
};
