// The ids of the game's terms (content/terms.ts), in a file of their own: a page that only points at a term takes these and
// not the wiki's sentences, which come behind the title (2026-12-22, the owner's line brings 60 to 90 KB a second).

import type { STOP } from "./keys.ts";
import { STATUS } from "./keys.ts";

/** Every term's id: its page's address. A mark's is its status's. */
export const TERM = {
  // the table
  creature: "creature",
  follower: "follower",
  kin: "kin",
  hunter: "hunter",
  foe: "foe",
  body: "power-and-toughness",
  size: "size",
  floor: "floor",
  fry: "fry",
  pup: "pup",
  ghost: "ghost",
  copy: "copy",
  // what happens
  join: "join",
  sink: "sink",
  leave: "leave",
  grows: "grows",
  // food
  fall: "the-fall",
  drop: "drop",
  eat: "eat",
  gulp: "gulp",
  gulps: "gulps",
  vent: "vent",
  // orders
  strike: "strike",
  guard: "guard",
  rise: "rise",
  act: "act",
  wait: "wait",
  block: "block",
  // how a creature stands
  fresh: "new",
  tapped: "tapped",
  quick: "quick",
  young: "young",
  guest: "guest",
  shoal: "shoal",
  through: "through",
  shell: "shell",
  // marks
  stung: STATUS.stung,
  dazzled: STATUS.dazzled,
  grown: STATUS.grown,
  // the hunt
  strikeIntent: "strike-intent",
  eatIntent: "eat-intent",
  waitIntent: "wait-intent",
  grow: "grow",
  call: "call",
  stages: "stages",
  beckon: "beckon",
  gape: "gape",
  rake: "rakes",
  tail: "tail",
  swallow: "swallow",
  threads: "threads",
  dark: "dark",
  glowing: "glowing",
  // cards
  trick: "trick",
  held: "held",
  source: "source",
  stones: "mana-stones",
  mana: "mana",
  glow: "glow",
  drift: "drift",
  heat: "heat",
  ink: "ink",
  spent: "spent-pile",
  draw: "the-draw",
  look: "look",
  handLimit: "hand-limit",
  round: "round",
  practised: "practised",
  // between fights
  catch: "catch",
  keepsake: "keepsake",
  cleaners: "the-cleaners",
  deeds: "deeds",
  fight: "fight",
  hard: "hard-fight",
  rest: "rest",
  whale: "from-the-whale",
  treasure: "treasure",
  unknown: "unknown",
  kit: "kit",
} as const;

/** The word of each kind of stop on the map. */
export const STOP_TERM = { fight: TERM.fight, hard: TERM.hard, unknown: TERM.unknown, whale: TERM.whale, treasure: TERM.treasure, shop: TERM.cleaners, rest: TERM.rest } as const satisfies Readonly<Record<keyof typeof STOP, string>>;
