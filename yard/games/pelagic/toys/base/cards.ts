// The cards of the toys: the new pool's own words and numbers, and beside each what it does, in a line or two. A card
// here says nothing the toy does not do. Where its animal is not modelled yet, another stands in (marked below).

import type { FigureId, Size } from "../../../../packages/shell/src/game.ts";
import type { PgFace } from "../../client/shape.tsx";
import type { Act } from "../../skin/palette.ts";
import { p } from "../../skin/palette.ts";
import { portrait } from "../../skin/profile.ts";
import type { Animal } from "../../skin/figures.ts";
import { floor, oval, sea, svg } from "../../skin/sea.ts";
import { windowArt } from "../../skin/windows.ts";
import type { Fight, Fish, Held, Run } from "./fight.ts";
import { figOf, powerOf } from "./fight.ts";

export type Colour = "glow" | "drift" | "heat";
export const COLOURS: readonly Colour[] = ["glow", "drift", "heat"];

export type CardDef = {
  readonly name: string;
  readonly kind: "follower" | "trick" | "source";
  readonly colours: readonly Colour[];
  readonly cost: { readonly generic: number } & Partial<Readonly<Record<Colour, number>>>;
  readonly body?: readonly [number, number];
  readonly text: string;
  readonly rarity: PgFace["rarity"];
  /** Its animal, as the stage's figure and its picture's (skin/figures.ts `animals`). */
  readonly art: string;
  /** The stage's figure where that differs: a foe's kind on her side is `ally_`. */
  readonly figure?: string;
  /** What it is let go on; none: the water. */
  readonly aim?: "foe" | "follower";
  readonly picture?: () => string;

  readonly shoal?: true;
  readonly allShoal?: true;
  readonly hitBack?: number;
  readonly wholeFood?: true;
  readonly noFood?: true;
  /** Nothing can block it now. */
  readonly clear?: (f: Fight) => boolean;
  /** When it joins; when any follower sinks (`dead`, itself too); when a foe hits it; when she has played a trick; the trick itself. */
  readonly joins?: (r: Run, me: Fish) => void;
  readonly sinks?: (r: Run, dead: Fish, me: Fish) => void;
  readonly hit?: (r: Run, me: Fish) => void;
  readonly trick?: (r: Run, me: Fish) => void;
  readonly cast?: (r: Run, on: FigureId | null) => void;
};

const hurt = (n: number) => (r: Run, on: FigureId | null): void => {
  const k = r.f.kin.find((x) => figOf(x) === on);
  if (k !== undefined) r.hurtKin(k, n);
  else r.hurtHunter(n);
};
const source = (c: Colour): CardDef => ({ name: `${c[0]!.toUpperCase()}${c.slice(1)} Source`, kind: "source", colours: [c], cost: { generic: 0 }, text: `Gives ${c} mana.`, rarity: "starter", art: "", picture: () => windowArt(`source_${c}`, [c]) });

const DEPTH: Readonly<Record<Colour, Act>> = { glow: "blue", drift: "sparks", heat: "bottom" };

export const CARDS = {
  "source-glow": source("glow"),
  "source-drift": source("drift"),
  "source-heat": source("heat"),

  krill: {
    name: "Krill", kind: "follower", colours: ["glow"], cost: { generic: 0, glow: 1 }, body: [1, 1], rarity: "common", art: "krill", shoal: true,
    text: "Shoal. When it joins, a fry joins too if another follower joined this turn.",
    joins: (r) => void (r.f.joined > 0 && r.join("fry")),
  },
  "orange-roughy": {
    // Its own animal is not modelled on this branch: the lancetfish's stands in.
    name: "Orange Roughy", kind: "follower", colours: ["glow"], cost: { generic: 2, glow: 2 }, body: [3, 4], rarity: "rare", art: "lancetfish", figure: "ally_lancetfish", allShoal: true,
    text: "All followers have Shoal.",
  },
  hatchetfish: {
    name: "Hatchetfish", kind: "follower", colours: ["glow"], cost: { generic: 1, glow: 1 }, body: [2, 1], rarity: "common", art: "hatchetfish", shoal: true,
    text: "Shoal. On a turn you play a trick, nothing can block it.", clear: (f) => f.tricks > 0,
  },
  bosun: {
    name: "Bosun", kind: "follower", colours: ["drift"], cost: { generic: 1, drift: 1 }, body: [2, 3], rarity: "starter", art: "bosun",
    text: "When you play a trick, he has +1 power this turn.", trick: (_r, me) => void me.pump++,
  },
  "brittle-star": {
    name: "Brittle Star", kind: "follower", colours: ["drift"], cost: { generic: 1, drift: 1 }, body: [1, 4], rarity: "common", art: "brittle_star",
    text: "When it is hit, drop 2 food.", hit: (r) => r.drop(2),
  },
  grenadier: {
    name: "Grenadier", kind: "follower", colours: ["drift"], cost: { generic: 1, drift: 1 }, body: [2, 1], rarity: "common", art: "grenadier",
    text: "When another follower sinks, it grows 1.", sinks: (_r, dead, me) => void (dead !== me && me.grown++),
  },
  "king-crab": {
    // Its own animal is not modelled on this branch: the hairy crab's stands in.
    name: "King Crab", kind: "follower", colours: ["drift", "heat"], cost: { generic: 0, drift: 1, heat: 1 }, body: [1, 3], rarity: "uncommon", art: "hairy_crab", figure: "ally_hairy_crab",
    text: "When a follower sinks, the hunter takes that one's power, at least 2.", sinks: (r, dead) => r.hurtHunter(Math.max(2, powerOf(dead))),
  },
  "sea-pigs": {
    name: "Sea Pigs", kind: "follower", colours: ["drift", "heat"], cost: { generic: 1, drift: 1, heat: 1 }, body: [2, 3], rarity: "uncommon", art: "kit_pigs", wholeFood: true,
    text: "When your followers sink, they leave food for all their toughness, growth and all.",
  },
  rockfish: {
    name: "Rockfish", kind: "follower", colours: [], cost: { generic: 2 }, body: [2, 2], rarity: "starter", art: "rockfish", hitBack: 1,
    text: "A foe that hits it takes 1.",
  },

  jet: {
    name: "Jet", kind: "trick", colours: ["heat"], cost: { generic: 1, heat: 1 }, rarity: "common", art: "", aim: "foe", picture: () => windowArt("jet", ["heat"]),
    text: "3 damage to a foe. If you Vented this turn, it comes back to your hand.",
    cast: (r, on) => {
      hurt(3)(r, on);
      if (r.f.vented) r.f.hand.push(r.f.spent.pop()!);
    },
  },
  "hot-light": {
    name: "Hot Light", kind: "trick", colours: ["glow", "heat"], cost: { generic: 0, glow: 1, heat: 1 }, rarity: "uncommon", art: "", picture: () => windowArt("hot_light", ["glow", "heat"]),
    text: "Vent 1 for each follower that joined this turn, one at a time.",
    cast: (r) => {
      for (let i = r.f.joined; i > 0; i--) r.vent(1);
    },
  },
  nip: {
    name: "Nip", kind: "trick", colours: [], cost: { generic: 1 }, rarity: "starter", art: "", aim: "foe", picture: () => windowArt("nip", []),
    text: "2 damage to a foe. If that sinks it, drop 1 more food.",
    cast: (r, on) => {
      const n = r.f.kin.length;
      hurt(2)(r, on);
      r.sweep();
      if (r.f.kin.length < n) r.drop(1);
    },
  },
  scraps: {
    name: "Scraps", kind: "trick", colours: [], cost: { generic: 1 }, rarity: "common", art: "", picture: () => windowArt("settle", ["glow"]),
    text: "Drop 2 food.", cast: (r) => r.drop(2),
  },
} satisfies Readonly<Record<string, CardDef>>;

/** Bodies with no card. */
const KIT = {
  fry: { name: "Fry", kind: "follower", colours: [], cost: { generic: 0 }, body: [1, 1], text: "", rarity: "common", art: "fry" },
  ghost: { name: "Ghost", kind: "follower", colours: [], cost: { generic: 0 }, body: [0, 3], text: "", rarity: "common", art: "maren", noFood: true },
} satisfies Readonly<Record<string, CardDef>>;

const ALL: Record<string, CardDef> = { ...CARDS, ...KIT };
/** A toy's own cards and bodies, beside these. */
export const addCards = (more: Readonly<Record<string, CardDef>>): void => void Object.assign(ALL, more);
export const cardDef = (key: string): CardDef => {
  const def = ALL[key];
  if (def === undefined) throw new Error(`no card ${key}`);
  return def;
};

// ---- its face --------------------------------------------------------------------------------------------------------

/** A card as the shell's own Card draws it, with the game's head on it (client/cards.tsx `PgFace`). */
export function faceOf(c: Held): PgFace {
  const d = cardDef(c.key);
  const pips = Object.fromEntries(COLOURS.flatMap((x) => ((d.cost[x] ?? 0) > 0 ? [[x, d.cost[x]!]] : [])));
  return {
    uid: c.uid, title: d.name, text: d.text, kind: d.kind, rarity: d.rarity, art: `toy/${c.key}`, glyph: d.colours[0] ?? "generic", cost: null, upgraded: false, tier: 0,
    head: { words: d.name, cost: d.kind === "source" ? null : { generic: d.cost.generic, pips }, kind: d.kind, body: d.body === undefined ? null : { power: d.body[0], toughness: d.body[1] } },
    // A source's band is read off the pack by its id (client/skin.tsx `band`); no other card's id is asked for.
    card: d.kind === "source" ? `source_${d.colours[0]!}` : c.key,
  };
}

/** A card's picture: its animal in its colour's water, or its own drawing. */
export function pictureOf(key: string): (size: Size) => string {
  const d = cardDef(key);
  const act = DEPTH[d.colours[0] ?? "glow"];
  const body = d.picture !== undefined ? d.picture() : sea(act, true) + floor(act, 532) + oval(827, 679, 440, 37, p.plum, 0.23) + portrait(d.art as Animal, act, 800, 380, 1380, 661, d.figure !== undefined);
  return (size) => svg(size, 1600, 800, body);
}
