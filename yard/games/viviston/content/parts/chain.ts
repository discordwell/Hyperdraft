// Hands that hold hands (the owner, 2026-12-27: "I like the idea of some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!").
// Until then a chain had four parts, and two of them were offered nowhere. Each of these has a job in it that none of the others has: it begins one, it brings the next hand, it pays for its
// length, it takes it from ship to ship, it keeps blows off her, it strikes with all of it.

import { part } from "../../fight/types.ts";
import type { C, Hand } from "../../fight/types.ts";
import { has } from "./lid.ts";
import { chainOf, foot, holdsOf, isHand } from "./links.ts";

const gripOf = (c: C, all: readonly Hand[], times: (i: number) => number = () => 1): number => all.reduce((sum, h, i) => sum + c.power(h) * times(i), 0);

/** Fingers, one after the other, each on the one before; the first on this hand. */
const climb = (c: C, on: Hand, many: number, grip?: number): void => {
  let last = on.id;
  for (let i = 0; i < many; i++) { const f = c.born("finger", { on: last, ...(grip === undefined ? {} : { grip }) }); if (f === undefined) return; last = f.id; }
};
export const fingerLadder = part({
  id: "fingerLadder", name: "Finger Ladder", family: "grown", rarity: "common", looks: "nerve", grip: 3, places: 1, n: { fingers: 3, more: 1 },
  text: "When it grabs, {fingers:word} Fingers climb onto it in a chain, each on the one before.",
  job: "a chain of four hands in the place of one",
  on: { grab: (c, a, n) => climb(c, a, n.fingers) },
  own: {
    name: "Climbing On", grip: 4, text: "Each turn, {more:word} more Finger climbs onto the end of its chain.",
    on: { turn: (c, a, n) => { const all = chainOf(c, a); if (a.on !== null) climb(c, all.at(-1) ?? a, n.more); } },
  },
  metal: { name: "Iron Rungs", grip: 4, text: "Each Finger has as much grip as this hand.", on: { grab: (c, a, n) => climb(c, a, n.fingers, a.grip) } },
});

/** A hand has joined the chain that this one is in: another comes. */
const joined = (c: C, a: Hand, n: { readonly hands: number; readonly more: number; readonly hurt: number }): void => {
  const long = chainOf(c, a).length;
  for (const b of c.draw(n.hands)) if (has(a, "graspReflex", "own")) c.plus(b, n.more * long);
  const f = has(a, "graspReflex", "metal") ? c.foe(holdsOf(c, a)) : undefined;
  if (f) c.hurt(f, n.hurt * long, a);
};
export const graspReflex = part({
  id: "graspReflex", name: "Grasp Reflex", family: "grown", rarity: "uncommon", looks: "tongue", grip: 2, places: 1, n: { hands: 1, more: 1, hurt: 2 },
  text: "When a hand joins its chain, a new hand comes at once, and can act.",
  job: "a chain that goes on for as long as the deck lasts",
  on: {
    grab: (c, a, n, id) => { if (isHand(id) && c.held(a).includes(id)) joined(c, a, n); },
    otherGrab: (c, a, n, b, id) => { if (isHand(id) && c.held(b).includes(id) && chainOf(c, a).includes(b)) joined(c, a, n); },
  },
  own: { name: "Firm Grasp", grip: 3, text: "That new hand has {more} more grip in this fight for each hand in the chain." },
  metal: { name: "Jerk", grip: 3, text: "The ship that the chain holds is hurt by {hurt} for each hand in it, too." },
});

export const tugOfWar = part({
  id: "tugOfWar", name: "Tug of War", family: "taken", rarity: "uncommon", looks: "cable", grip: 3, places: 1, n: { more: 2, ease: 1 },
  text: "Every hand in its chain grips what the chain holds, too.",
  job: "a chain that pulls with every hand in it",
  on: { tugs: (c, a, _n, b) => chainOf(c, a).includes(b) },
  own: {
    name: "Heave", grip: 4, text: "Each of them has {more} more grip there than the hand before it.",
    on: { lend: (c, a, n, g, b, on) => { const all = chainOf(c, a), at = all.indexOf(b); return at > 0 && on !== null && !isHand(on) && on === holdsOf(c, a) ? g + n.more * at : g; } },
  },
  metal: {
    name: "Dig In", grip: 4, text: "Each turn, a ship so held is easier to catch by {ease} for each hand in the chain, for good.",
    on: { after: (c, a, n) => { const f = c.foe(holdsOf(c, a)), all = chainOf(c, a); if (f && all.length > 0) c.pull(f, -n.ease * all.length); } },
  },
});

/** The whole chain goes over to this. */
const swings = (c: C, a: Hand, to: string): void => {
  const b = foot(c, a), was = holdsOf(c, a);
  if (was === null) return;
  const flies = has(a, "trapeze", "metal") && c.foe(to) !== undefined && (c.foe(was) ? c.caught(c.foe(was)!) : c.thing(was) !== undefined);
  c.swap(b, was, to);
  if (flies && c.held(b).includes(to)) c.hurl(was, to);
};
export const trapeze = part({
  id: "trapeze", name: "Trapeze", family: "taken", rarity: "uncommon", looks: "cable", grip: 3, places: 1, n: {},
  text: "Once a turn, its whole chain can swing over to another ship or wound, and no hand lets go.",
  job: "a chain that outlives its ship",
  on: {
    usesNow: () => true,
    uses: (c, a) => {
      if (chainOf(c, a).length === 0) return [];
      const b = foot(c, a), was = holdsOf(c, a);
      return [...c.s.foes.filter((f) => f.id !== was && c.lets(f.id, b)).map((f) => f.id), ...c.openWounds().map((r) => `w${r}`).filter((id) => id !== was)];
    },
    use: (c, a, _n, to) => swings(c, a, to),
  },
  own: {
    name: "Follow Through", grip: 4, text: "When a ship breaks in it, the chain holds the next ship to the right at once, and squeezes it.",
    on: {
      anyBroke: (c, a, _n, what) => {
        if (what.kind !== "foe" || what.wreck === null || holdsOf(c, a) !== what.wreck || chainOf(c, a).length === 0) return;
        const b = foot(c, a), row = c.s.foes.filter((f) => c.lets(f.id, b)).sort((p, q) => p.slot - q.slot), to = row.find((f) => f.slot > (what.slot ?? -1)) ?? row[0];
        if (to === undefined) return;
        c.swap(b, what.wreck, to.id);
        for (const h of chainOf(c, a)) c.squeeze(h);
      },
    },
  },
  metal: { name: "Slingshot", grip: 4, text: "What the chain held is thrown at the ship it swings over to, a ship only if it was caught." },
});

export const armInArm = part({
  id: "armInArm", name: "Arm in Arm", family: "grown", rarity: "common", looks: "arm", grip: 3, places: 1, n: { less: 2 },
  text: "Every blow is {less} smaller for each hand in its chain.",
  job: "a chain that keeps blows off you",
  on: { softens: (c, a, n, x) => Math.max(0, x - n.less * chainOf(c, a).length) },
  own: { name: "Linked Elbows", grip: 4, text: "What is taken off a blow hurts the ship that struck.", on: { softened: (c, a, _n, less, _rib, by) => { const f = c.foe(by); if (f && chainOf(c, a).length > 0) c.hurt(f, less, a); } } },
  metal: { name: "Iron Links", grip: 4, n: { less: 3 }, text: "Instead: Every blow is {less} smaller for each hand in its chain." },
});

/** What it strikes with now. */
const crack = (c: C, a: Hand, x: number): number => x * gripOf(c, chainOf(c, a), has(a, "crackTheWhip", "own") ? (i) => i + 1 : undefined);
export const crackTheWhip = part({
  id: "crackTheWhip", name: "Crack the Whip", family: "grown", rarity: "rare", looks: "spine", grip: 3, places: 1, n: { x: 2 },
  text: "Once a turn, flings the last hand of its chain at a ship: that hurts it by {x:times} the grip of the whole chain, and the hand then holds it.",
  job: "the whole chain as one blow, each turn",
  now: { text: "{sum} now.", n: (c, a, n) => ({ sum: crack(c, a, n.x) }) },
  on: {
    usesNow: () => true,
    uses: (c, a) => (chainOf(c, a).length === 0 ? [] : c.s.foes.filter((f) => c.inReach(f)).map((f) => f.id)),
    use: (c, a, n, to) => {
      const x = crack(c, a, n.x), last = chainOf(c, a).at(-1), f = c.foe(to);
      if (last === undefined || f === undefined) return;
      const on = c.held(last).find(isHand);
      if (has(a, "crackTheWhip", "metal")) c.catches(f);
      c.hurt(f, x, a);
      if (on !== undefined && c.foe(to)) c.swap(last, on, to);
    },
  },
  own: { name: "Long Crack", grip: 4, text: "The grip of each hand counts once more for every hand before it in the chain." },
  metal: { name: "Stinging End", grip: 4, text: "That ship is caught this turn." },
});
