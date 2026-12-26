// What the cards' own words are worth to whoever plays without a face: they read damage and Block off a card, and nothing of who comes
// home, what waits for a reset or what a power will do. Estimates by hand, and nobody playing the game meets any of them.

import type { CardUid, Effect, EncSim, Mechanic } from "../../../packages/core/src/index.ts";
import { faceOf } from "../../../packages/core/src/index.ts";
import type { Fight } from "./night.ts";
import { fullOf, refill } from "./things.ts";

/** One play beside what its face says plainly, as points of damage; improved, the second. A power's is for the fight. */
const PLAY: Readonly<Record<string, readonly [number, number]>> = {
  alarm: [7, 10], ship: [10, 15], workaround: [1, 1], seen: [4, 6], refresh: [4, 7], delegate: [10, 14], review: [2, 3], hotfix: [3, 4], lights: [3, 4], reschedule: [5, 8], heavy: [6, 9], favour: [6, 8],
  followup: [3, 5], ticket: [3, 3], pushback: [0, 9], running: [2, 3], stash: [5, 7], quit: [1, 1], triage: [5, 7], again: [5, 7], cherry: [8, 10], inbox: [10, 16], meeting: [4, 6], window: [5, 6],
  byhand: [8, 11], useit: [24, 34], dnd: [14, 19], samefix: [8, 12], memoize: [8, 10], standup: [2, 5], sync: [10, 16], borrow: [8, 10], build: [34, 46], context: [9, 14], launch: [8, 10],
  until: [16, 22], plug: [8, 10], night: [6, 8], merge: [8, 8], squash: [8, 12], expense: [10, 15], wall: [10, 15], split: [10, 12], trial: [8, 11], reboot: [6, 6], pool: [6, 10],
  repro: [5, 7], known: [8, 14], fuzz: [10, 18], wontfix: [12, 14], trace: [6, 6], coredump: [14, 18], cascade: [16, 26], overfit: [6, 9], makedo: [6, 8], forcepush: [16, 28], learn: [12, 17], onboard: [8, 11], scale: [22, 26],
  paygo: [10, 14], warm: [8, 12], fan: [12, 16], crunch: [14, 22], refund: [14, 14], friday: [14, 17], logging: [14, 14], allhands: [25, 32], scratch: [43, 58], paste: [14, 14], holiday: [16, 16], shift: [16, 16],
};
/** What a power does for him in each turn it is there, in health. */
const TURN: Readonly<Record<string, readonly [number, number]>> = { dnd: [4, 5], sync: [2, 4], context: [3, 5], paygo: [2, 3], warm: [2, 4], crunch: [3, 5], logging: [3, 3], wall: [3, 5], wontfix: [3, 3], learn: [2, 3], onboard: [1, 2], scale: [5, 5] };

const kindOf = (id: string): string => id.replace("_fornow", "");
/** Damage and Block that are still to come, in health. */
function comes(es: EncSim, effect: Effect): number {
  const { enemies } = es.enc;
  return effect.reduce((v, o) => {
    if (o.op === "damage" && typeof o.amount === "number") return v + 0.5 * enemies.reduce((n, e) => n + Math.min(e.hp, o.amount as number), 0);
    if (o.op === "mech" && o.ev === "weakest" && typeof o.n === "number") return v + 0.5 * o.n;
    // It comes again each turn till its foe is dead; three turns of it are what one can count on.
    if (o.op === "mech" && o.ev === "goal" && typeof o.n === "number") return v + 1.5 * o.n;
    if (o.op === "mech" && o.ev === "playsHome") return v + 3;
    if (o.op === "block" && typeof o.amount === "number") return v + 0.5 * o.amount;
    return o.op === "draw" ? v + 1 : v;
  }, 0);
}

export const worth = {
  cardWorth: (_, card, upgraded) => PLAY[kindOf(card)]?.[upgraded ? 1 : 0] ?? 0,
  // A foe's health at some fifteen a turn, which is what ten in three turns come to with a hand of five.
  turnsLeft: (es) => Math.min(9, Math.max(1, Math.ceil(es.enc.enemies.reduce((n, e) => n + e.hp, 0) / 15))),
  habitWorth: (es, card: CardUid) => {
    const it = es.run.deck[card], each = it === undefined || faceOf(es.game, es.run, card) === null ? undefined : TURN[kindOf(it.card)];
    return each === undefined ? 0 : each[it!.tier > 0 ? 1 : 0] * Math.min(8, Math.max(0, Math.ceil(es.enc.enemies.reduce((n, e) => n + e.hp, 0) / 15) - 1));
  },
  value: (es, s) => {
    const { deeds: d } = s, away = es.enc.delayed.reduce((v, line) => v + comes(es, line.effect), 0);
    const builds = d.builds.reduce((v, b) => v + 0.5 * Math.min(b.n, es.enc.enemies.find((e) => e.uid === b.foe)?.hp ?? 0), 0);
    return away + builds + d.aside.length * 2 + d.alarm * 0.5 + d.mine.length * 2 + d.halves * 5 + d.stake * -4 + d.grown * 3 + d.taught + (d.push - 1) * 6 + Object.values(d.parts).reduce((a, b) => a + b, 0) * 3 - s.owed - (refill(es) === null ? 0 : refill(es) === "gone" ? fullOf(es.run) : Math.max(0, fullOf(es.run) - es.enc.player.energy));
  },
} satisfies Partial<Mechanic<Fight>>;
