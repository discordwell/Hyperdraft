// The seventh's own cards: the new pool's words and numbers, on the animals drawn for them (figures.ts), and what each
// does in the toy's own run (rule.ts).

import { p } from "../../skin/palette.ts";
import { portrait } from "../../skin/profile.ts";
import { floor, oval, sea } from "../../skin/sea.ts";
import type { CardDef } from "../base/cards.ts";
import { addCards } from "../base/cards.ts";
import type { Fish, Run } from "../base/fight.ts";
import { powerOf } from "../base/fight.ts";
import type { Flood } from "./rule.ts";

const flood = (r: Run): Flood => r as unknown as Flood;
/** Fry in the water of a card's window: where each is, how high, and how it is turned. */
const shoal = (at: readonly (readonly [number, number, number])[]) => (): string =>
  sea("blue", true) + floor("blue", 532) + oval(827, 679, 440, 37, p.plum, 0.18) + at.map(([x, y, h]) => portrait("fry", "blue", x, y, h * 2.4, h)).join("");

const more = {
  fry: {
    // A Bloom's fry: while it is still her own turn, each that sinks costs the hunter 1.
    name: "Fry", kind: "follower", colours: [], cost: { generic: 0 }, body: [1, 1], text: "", rarity: "common", art: "fry",
    sinks: (r, dead, me) => {
      if (dead !== me || r.events.some((e) => e.t === "hunt")) return;
      for (let i = 0; i < flood(r).f.x.bloom; i++) bites(r, 1, null, dead);
    },
  },
  krill: {
    name: "Krill", kind: "follower", colours: ["glow"], cost: { generic: 0, glow: 1 }, body: [1, 1], rarity: "common", art: "krill", shoal: true,
    text: "Shoal. When it joins, a fry joins too if another follower joined this turn.",
    joins: (r) => void (r.f.joined > 1 && r.join("fry")),
  },
  "herring-ball": {
    name: "Herring Ball", kind: "follower", colours: ["glow"], cost: { generic: 2, glow: 1 }, body: [0, 3], rarity: "uncommon", art: "herring_ball",
    text: "When it joins, two fry join. When one of your fry sinks, the ball grows 1.",
    joins: (r) => {
      r.join("fry");
      r.join("fry");
    },
    sinks: (r, dead, me) => void (dead.key === "fry" && grows(r, me)),
  },
  "sea-lily": {
    name: "Sea Lily", kind: "follower", colours: ["drift"], cost: { generic: 1, drift: 1 }, body: [0, 3], rarity: "uncommon", art: "sea_lily",
    text: "When another follower joins, drop 1 food for each that joined this turn.",
  },
  "king-crab": {
    name: "King Crab", kind: "follower", colours: ["drift", "heat"], cost: { generic: 0, drift: 1, heat: 1 }, body: [1, 3], rarity: "uncommon", art: "king_crab",
    text: "When a follower sinks, the hunter takes damage equal to its power, at least 2.",
    sinks: (r, dead, me) => bites(r, Math.max(2, powerOf(dead)), me.id, dead),
  },
  nautilus: {
    name: "Nautilus", kind: "follower", colours: ["glow", "drift"], cost: { generic: 1, glow: 1, drift: 1 }, body: [2, 3], rarity: "uncommon", art: "nautilus",
    text: "Rise. When it joins, draw a card for each time it has joined this fight.",
    joins: (r, me) => {
      for (let i = flood(r).f.x.times[me.card!.uid]!; i > 0; i--) flood(r).draw(me.id);
    },
  },
  "orange-roughy": {
    name: "Orange Roughy", kind: "follower", colours: ["glow"], cost: { generic: 2, glow: 2 }, body: [3, 4], rarity: "uncommon", art: "orange_roughy", allShoal: true,
    text: "All followers have Shoal.",
  },
  grenadier: {
    name: "Grenadier", kind: "follower", colours: ["drift"], cost: { generic: 1, drift: 1 }, body: [2, 1], rarity: "common", art: "grenadier",
    text: "When another follower sinks, it grows 1.", sinks: (r, dead, me) => void (dead !== me && grows(r, me)),
  },
  "the-bloom": {
    name: "The Bloom", kind: "trick", colours: ["glow"], cost: { generic: 3, glow: 2 }, rarity: "rare", art: "", picture: shoal([[430, 260, 150], [760, 170, 130], [1090, 250, 160], [560, 450, 170], [900, 400, 190], [1230, 470, 150]]),
    text: "Six fry join. When a fry sinks this turn, the hunter takes 1.",
    cast: (r) => {
      flood(r).f.x.bloom++;
      for (let i = 0; i < 6; i++) r.join("fry");
    },
  },
  "little-fry": {
    name: "Little Fry", kind: "trick", colours: ["glow"], cost: { generic: 0, glow: 1 }, rarity: "common", art: "", picture: shoal([[800, 370, 400]]),
    text: "A fry joins. Draw a card.",
    cast: (r) => {
      r.join("fry");
      flood(r).draw(null);
    },
  },
} satisfies Readonly<Record<string, CardDef>>;

// In a play each is one of the steps; as the turn ends it runs in the base's own (fight.ts `endTurn`), which keeps none.
function bites(r: Run, n: number, by: number | null, dead: Fish): void {
  if (flood(r).bite === undefined) r.hurtHunter(n);
  else flood(r).bite(n, by, dead);
}
function grows(r: Run, me: Fish): void {
  if (flood(r).grow === undefined) me.grown++;
  else flood(r).grow(me);
}

addCards(more);
