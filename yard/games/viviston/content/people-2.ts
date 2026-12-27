// More people who may come aboard (asked for so by the owner, 2026-12-27: "the events And your essentially crew that joins will need variety"). As in people.ts: `text` and `on`
// are what somebody gives, `asks` is what they want for it. Each rule is meant to be able to break the game with the right hands ("everything feels broken" is what he likes).

import { rule } from "../fight/types.ts";
import type { C, Hand } from "../fight/types.ts";
import type { Person } from "../rules/types.ts";
import type { RunUse } from "./verbs.ts";

/** Whether another hand holds this one. */
const isHeld = (c: C, a: Hand): boolean => c.holders(a.id).length > 0;
/** The grip of every hand that hangs on this one: that holds it, or holds one that does. As it stands on them, so nothing goes round in a circle. */
const hanging = (c: C, a: Hand, deep = 0): number => (deep > 40 ? 0 : c.holders(a.id).reduce((n, h) => n + h.grip + hanging(c, h, deep + 1), 0));
/** Moira gets into this ship, if it is the first one caught. */
const within = (c: C, share: number, id: string): void => {
  const f = c.foe(id);
  if (!f || !c.hulled(f) || !c.caught(f) || Number(c.noted("moira", "in") ?? 0) > c.holders("qmoira").length || f.memo["moira"] !== undefined) return;
  c.note("moira", "in", Number(c.noted("moira", "in") ?? 0) + 1);
  c.memo(f, "moira", c.s.turn);
  c.hurt(f, Math.floor(f.hull / share), "qmoira");
};

/** Whoever has no painting, no small face or no figure for the comic yet: nobody meets them, for they would be a letter in a ring. Take an id out as soon as somebody is whole. */
export const NOT_YET: readonly string[] = ["gwen", "kostas", "buzz", "haroldIris", "verity", "ambrose", "breshka", "moira"];

export const MORE_PEOPLE = {
  // Hands that hold hands (the owner, 2026-12-27: "some crazy combo strat that's just hands holding hands; you just need to be able to actually make it happen!").
  oksana: {
    tier: "plain", looks: "mast",
    fight: rule({
      n: { free: 0 }, text: "A hand that another hand holds takes no place.",
      on: { places: (c, a, n, p) => (isHeld(c, a) ? n.free : p) },
      asks: {
        text: "When a hand lets go of a hand, everybody down that chain lets go.",
        // Each that opens says so of the next, down to the one on the ship. One that somebody has taken over is still held.
        on: { letGo: (c, _a, _n, l) => { const b = l.last ? c.hand(l.id) : undefined; if (b && b.on !== null) c.letGo(b, "made"); } },
      },
    }),
  },
  achille: {
    tier: "plain", looks: "arm",
    fight: rule({
      n: {}, text: "A hand that another hand holds has the grip of both, and so on down the chain.",
      on: { power: (c, a, _n, g) => g + hanging(c, a) },
      // He took 1 grip from every hand that was alone on a ship: that was no price for a chain but one for having him aboard, and cost 4 blood a fight (counted 2026-12-27).
      asks: { text: "A hand that another hand holds can't throw.", no: "Another hand holds that one, so it can't throw. A hand that nobody holds can.", on: { throws: (c, a) => !isHeld(c, a) } },
    }),
  },

  // Throwing.
  dot: {
    tier: "plain", looks: "claw",
    fight: rule({
      n: { less: 1 }, text: "A ship you throw is not hurt by it, and no hand lets go of it.",
      on: { spares: () => true, keepsHold: () => true },
      asks: { text: "Each hand on it loses {less} grip.", on: { threw: (c, _a, n, t) => { if (t.kind === "foe") for (const h of c.holders(t.id)) c.tire(h, n.less); } } },
    }),
  },
  tariq: {
    tier: "plain", looks: "fan",
    fight: rule({
      n: { first: 0.5, second: 3, more: 4 }, text: "The second thing you throw in a turn hits {second:times} as hard, every one after it {more:times}.",
      on: { multiplies: (c, _a, n) => [n.first, n.second][c.s.now.threw] ?? n.more },
      asks: { text: "The first hits half as hard.", on: {} },
    }),
  },

  // The city's lights: each is a district that still fights, though the siege has ordered Viviston dark (settled 2026-12-27).
  gwen: {
    tier: "plain", looks: "bell",
    fight: rule({
      n: { x: 1, lights: 10, out: 1 }, text: "Dockers from Viviston hold every ship, too: {x} grip for every {lights:word} lights.",
      on: { moors: (c, _a, n) => n.x * Math.max(0, Math.floor(c.s.lights / n.lights)) },
      asks: { text: "{out:word} light goes out as each fight begins.", on: { fightStart: (c, _a, n) => c.darken(n.out) } },
    }),
  },
  kostas: {
    tier: "plain", looks: "container",
    // The choice is made each time the last ship breaks: what she picks up she keeps.
    fight: rule({
      n: { x: 1 }, text: "Each wreck still adrift when you win goes to Viviston as weapons: {x:word} light comes on.",
      on: { fightEnd: (c, _a, n) => { const many = c.adrift().filter((x) => x.kind === "wreck" && x.memo["pays"] !== 0).length; if (many > 0) c.earn({ v: "lights", n: n.x * many }); } },
      asks: { text: "You don't get that wreck.", on: {} },
    }),
  },
  buzz: {
    tier: "plain", looks: "eye",
    fight: rule({
      n: { x: 1, lights: 2, out: 1 }, text: "Your first throw each turn hits {x} harder for every {lights:word} lights.",
      on: {
        adds: (c, _a, n) => (c.s.now.threw === 0 ? n.x * Math.max(0, Math.floor(c.s.lights / n.lights)) : 0),
        night: (c) => { if (c.s.now.threw > 0) c.note("buzz", "threw", 1); },
      },
      asks: {
        text: "After a fight without a throw, {out:word} light goes out.",
        on: { fightEnd: (c, _a, n) => { if (c.s.now.threw === 0 && c.noted("buzz", "threw") !== 1) c.darken(n.out); } },
      },
    }),
  },

  // The others.
  haroldIris: {
    tier: "plain", looks: "heart",
    fight: rule({
      n: { hands: 2 }, text: "{hands:word} hands on the same ship each have the grip of both.",
      on: { power: (c, a, _n, g, on) => { const [other, ...more] = c.foe(on) ? c.holders(on as string).filter((h) => h.id !== a.id) : []; return other && more.length === 0 ? g + other.grip : g; } },
      asks: { text: "With a third hand there, none of them does.", on: {} },
    }),
  },
  verity: {
    tier: "plain", looks: "spine",
    fight: rule({
      n: { x: 2, fee: 1 }, text: "When a wound closes, the ship that made it is hurt by {x:times} its size. If that ship is gone, the one with the least hull is.",
      on: {
        anyClosed: (c, _a, n, rib, was) => {
          const f = c.foe(c.s.wounds[rib]?.by ?? null) ?? c.weakest();
          if (f && c.hurt(f, n.x * was, "qverity") > 0) c.note("verity", "won", 1);
        },
      },
      asks: { text: "Her fee is {fee:word} container for each fight in which she did.", on: { fightEnd: (c, _a, n) => { if (c.noted("verity", "won") === 1) c.earn({ v: "pay", n: n.fee }); } } },
    }),
  },
  ambrose: {
    tier: "plain", looks: "lung",
    fight: rule({
      // By the turn and not by as much each time: "keep hyper-growing them" is what the owner asked for (2026-12-27).
      n: { one: 1, two: 2, three: 3, blood: 1 }, text: "Every container in your bays grows by {one} as the first turn ends, by {two} as the second ends, by {three} as the third ends, and so on.",
      on: { after: (c) => { for (const x of c.back()) if (x.kind === "crate") c.grow(x, c.s.turn); } },
      asks: { text: "That takes {blood} blood each time.", on: { after: (c, _a, n) => { if (c.back().some((x) => x.kind === "crate")) c.lose(n.blood); } } },
    }),
  },
  breshka: {
    tier: "plain", looks: "claw",
    fight: rule({
      n: { x: 2 }, text: "For each ship that breaks, every hand has {x} more grip for this fight.",
      on: {
        anyBroke: (c, _a, _n, what) => { if (what.kind === "foe") c.note("breshka", "broke", Number(c.noted("breshka", "broke") ?? 0) + 1); },
        power: (c, _a, n, g) => g + n.x * Number(c.noted("breshka", "broke") ?? 0),
      },
      asks: { text: "On the first turn your hands take nothing but ships.", no: "Breshka lets your hands take nothing but ships on the first turn.", on: { canGrab: (c, _a, _n, id) => (c.s.turn === 1 && !c.foe(id) ? false : undefined) } },
    }),
  },
  moira: {
    tier: "plain", looks: "tongue",
    fight: rule({
      n: { share: 3 }, text: "The first ship you catch in a fight loses a third of its hull: she is inside it.",
      on: {
        grab: (c, _a, n, id) => within(c, n.share, id),
        ends: (c, _a, n) => { for (const f of c.s.foes) within(c, n.share, f.id); },
      },
      asks: {
        text: "It can't be thrown before the next turn is over: she has to get out first.", no: "Moira Finch is still inside it. It can't be thrown before the next turn is over.",
        on: { throws: (c, _a, _n, id) => { const f = c.foe(id); return f === undefined || f.memo["moira"] === undefined || c.s.turn > Number(f.memo["moira"]) + 1; } },
      },
    }),
  },
} as const satisfies Record<string, Person<RunUse>>;
