// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads.

import { RULES } from "../fight/engine.ts";
import type { RunWords } from "../rules/run-verbs.ts";
import type { Begin, Known } from "../rules/types.ts";

const many = (n: number, one: string, more = `${one}s`): string => (n === 1 ? `1 ${one}` : `${n} ${more}`);
const further = (way: "own" | "metal" | null): string => (way === null ? "" : way === "own" ? ", grown further our way" : ", grown further the metal's way");

export const BEGIN_WORDS: Readonly<Record<Begin, string>> = {
  seen: "In the next fight they strike half again as hard on the first turn",
  tired: "In the next fight we have one hand fewer on the first turn",
  unseen: "In the next fight they do nothing on the first turn",
  rested: "In the next fight we have one hand more on the first turn",
  wounded: `The next fight starts with a wound of ${RULES.wounded} already open`,
  weak: "We know where this act's boss is thin: the first hand on it there counts double",
};

const KNOW_WORDS: Readonly<Record<Known, string>> = {
  lifeboat: "We know who is in the next lifeboat",
  ports: "We know what the ports ahead want",
  graveyard: "We know what lies in the next graveyard",
  weak: BEGIN_WORDS.weak,
};

export const RUN_WORDS: RunWords = {
  containers: (n) => `Take on ${many(n, "container")}`,
  pay: (n) => `Give ${many(n, "container")}`,
  heal: (n) => `Get ${n} blood back`,
  hurt: (n) => `Lose ${n} blood`,
  bloodMax: (n) => (n > 0 ? `${n} more blood at most` : `${-n} less blood at most`),
  racks: (n) => (n > 0 ? `${many(n, "rack")} more` : `${many(-n, "rack")} fewer`),
  days: (n) => many(n, "day"),
  lights: (n) => (n > 0 ? `${many(n, "quarter")} of the city ${n === 1 ? "is" : "are"} lit again` : `${many(-n, "quarter")} of the city ${n === -1 ? "goes" : "go"} dark`),
  card: (name, way) => `${name}${further(way)} joins us`,
  lose: (name) => `${name} leaves us`,
  further: () => "One part grows further",
  twin: () => "It has a twin, as it was before",
  home: () => "Somebody goes home",
  parts: (family, rarity) => `Take one of three ${rarity === null ? "" : `${rarity} `}parts${family === null ? "" : family === "taken" ? " off wrecks" : " of our own"}`,
  person: () => "Somebody comes aboard",
  gain: (name) => `${name} comes aboard`,
  fight: (rank) => (rank === "hard" ? "Win a hard fight first" : "Win a fight first"),
  next: (how) => BEGIN_WORDS[how],
  know: (what) => KNOW_WORDS[what],
  promise: () => "We will hear of this again",
  shown: (n) => `A wreck shows ${many(n, "part")} more`,
  eats: (percent) => `Eating a wreck gives ${percent}% more blood`,
  strips: (n) => `Stripping a wreck gives ${many(n, "container")} more`,
  heals: (percent) => `Quiet water heals ${percent}% more`,
  prices: (n) => (n < 0 ? `Everything in a port costs ${many(-n, "container")} less` : `Everything in a port costs ${many(n, "container")} more`),
  grows: (n) => `We have ${many(n, "part")} more to choose from when we grow one`,
  feasts: () => "A wreck we eat is stripped as well",
  bothWays: (n) => `In quiet water a part that has grown further can grow its other way too, for ${many(n, "day")} more`,
};
