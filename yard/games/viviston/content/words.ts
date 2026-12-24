// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads. They speak to the player: you and your (decided by the lead, 2026-12-24).

import { RULES } from "../fight/engine.ts";
import type { RunWords } from "../rules/run-verbs.ts";
import type { Begin, Came, Known, Use } from "../rules/types.ts";
import { GROWN, TAKEN } from "../story/names.ts";
import { PEOPLE } from "../story/people.ts";
import { SIGNALS } from "./signals.ts";

const many = (n: number, one: string, more = `${one}s`): string => (n === 1 ? `1 ${one}` : `${n} ${more}`);
const further = (way: "own" | "metal" | null): string => (way === null ? "" : way === "own" ? ", made better your own way" : ", made better the metal's way");

// Short, for they stand on the chart while they are so, where all else is a mark and its number (asked for so, 2026-12-23).
export const BEGIN_WORDS: Readonly<Record<Begin, string>> = {
  seen: "Next fight: on the first turn their blows are half again as hard",
  tired: "Next fight: one hand fewer on your first turn",
  unseen: "Next fight: they do nothing on the first turn",
  rested: "Next fight: one hand more on your first turn",
  wounded: `Next fight: a wound of ${RULES.wounded} is open from the start`,
  weak: "You know where the ship at the way out is thin: the first hand on it has twice its grip",
};

const KNOW_WORDS: Readonly<Record<Known, string>> = {
  lifeboat: "You know who is in the next escape pod",
  ports: "You know what the docks ahead want",
  graveyard: "You know what lies in the next wreck field",
  weak: BEGIN_WORDS.weak,
};

/** Somebody a choice brings only asks, and the choice is paid by then. (Asked for by the lead, 2026-12-22.) */
const asks = (who: string): string => `${who} asks to come aboard. If you say no, the price stays paid`;
const is = (n: number, one: string, more: string): string => (n === 1 ? `one ${one} is` : `${n} ${more} are`);
/** What is cut loose for it, once she is asked. */
const goes = (n: number): string => `${n === 1 ? "one container or part is" : `${n} containers or parts are`} cut loose, and you say which`;
/** How it comes out, when that is known; null while it hangs on a later press, or nobody asked. */
const now = (came: Came | "then" | undefined): Came | null => (came === undefined || came === "then" ? null : came);

/** What a choice at a signal that follows gives, in a few words; what comes only an act after that, by whoever it brings. */
const inShort = (u: Use): string => {
  const n = Number(u["n"]), id = String(u["id"]);
  switch (u.v) {
    case "containers": return many(n, "container");
    case "heal": return `${n} blood`;
    case "lights": return `${many(n, "light")} of the city`;
    case "card": return CALLED[id]?.name ?? id;
    case "gain": return `${CALLED[id]?.name ?? id} comes aboard`;
    case "person": return "somebody comes aboard";
    case "further": return "one part made better";
    case "parts": return `a ${u["rarity"] ?? "new"} part`;
    case "next": return "a first turn on which they do nothing";
    case "promise": return `${brings(id)[0]} one act later`;
    default: throw new Error(`a promise has no words for "${u.v}"`);
  }
};
const CALLED: Readonly<Record<string, { readonly name: string }>> = { ...GROWN, ...TAKEN, ...PEOPLE };
const brings = (id: string): string[] => (SIGNALS as Readonly<Record<string, { readonly choices: readonly { readonly gain: readonly Use[] }[] }>>)[id]?.choices.map((c) => c.gain.toSorted((a, b) => Number(a.v === "next") - Number(b.v === "next")).map(inShort).join(" and ")) ?? [];

export const RUN_WORDS: RunWords = {
  containers: (n, came) => {
    const got = now(came)?.containers ?? n;
    if (came === "then") return `Take on ${many(n, "container")}, as far as cubicles are free by then`;
    return got === n ? `Take on ${many(n, "container")}` : got === 0 ? "No cubicle is free: no container" : `Take on ${got} of ${many(n, "container")} (${is(got, "cubicle", "cubicles")} free)`;
  },
  pay: (n) => `Give ${many(n, "container")}`,
  heal: (n, came) => {
    const got = now(came)?.blood ?? n;
    if (came === "then") return `Get ${n} blood back, as far as you need it by then`;
    return got === n ? `Get ${n} blood back` : got === 0 ? "Your blood is full: nothing to get back" : `Get ${got} blood back (then it is full)`;
  },
  hurt: (n) => `Lose ${n} blood`,
  // "10 more blood at most" was read as "up to 10". The wording is the lead's, 2026-12-22.
  // What she can hold more comes full, and an offer says so.
  bloodMax: (n, came) => `You can hold ${Math.abs(n)} ${n > 0 ? "more" : "less"} blood${(now(came)?.blood ?? 0) > 0 ? `, and get ${now(came)?.blood} now` : ""}`,
  racks: (n, came) => `${many(Math.abs(n), "cubicle")} ${n > 0 ? "more" : "fewer"}${(now(came)?.over ?? 0) > 0 ? `: ${goes(now(came)?.over ?? 0)}` : ""}`,
  days: (n, came) => `${many(n, "day")}${(now(came)?.blood ?? 0) < 0 ? `, and ${-(now(came)?.blood ?? 0)} blood, for no light is lit` : ""}`,
  lights: (n, came) => {
    const got = now(came)?.lights ?? n;
    if (n < 0) return `${many(-n, "light")} of the city ${n === -1 ? "goes" : "go"} out`;
    return got === 0 ? "Every light is lit: none" : `${many(got, "light")} of the city ${got === 1 ? "is" : "are"} lit again${got === n ? "" : ", and then all of them are"}`;
  },
  card: (name, way, came) => `${name}${further(way)} joins you${(now(came)?.over ?? 0) > 0 ? `: no cubicle is free, ${goes(now(came)?.over ?? 0)}` : ""}`,
  lose: (name) => `${name} leaves you`,
  further: () => "One part gets better",
  twin: () => "You also keep the old one",
  home: () => "You leave one part here, and choose which",
  parts: (family, rarity) => `Take one of three ${rarity === null ? "" : `${rarity} `}parts${family === null ? "" : family === "taken" ? " off wrecks" : " of your own"}`,
  person: (came) => {
    const it = now(came);
    if (it === null || it.people > 0) return asks("Somebody");
    return it.containers > 0 ? `Nobody is left to come aboard: take on ${many(it.containers, "container")} for it` : "Nobody is left to come aboard, and no cubicle is free: nothing";
  },
  gain: (name) => asks(name),
  fight: (rank) => (rank === "hard" ? "Beat a prison ship first" : "Win a fight first"),
  next: (how, came) => `${BEGIN_WORDS[how]}${now(came)?.begins === 0 ? ", and that was so already" : ""}`,
  know: (what) => KNOW_WORDS[what],
  // It said "We will hear of this again", and nobody could tell when or what of. (Asked for so, 2026-12-23.)
  // It read two ways, as if some of it came by itself: it is a choice, and says so (asked for so, 2026-12-23). What has an "and" in it stands last.
  promise: (id) => `At the first signal of the next act you choose: ${brings(id).toSorted((a, b) => Number(a.includes(" and ")) - Number(b.includes(" and "))).join(", or ")}`,
  shown: (n) => `A wreck shows ${many(n, "part")} more`,
  eats: (percent) => `Eating a wreck gives ${percent}% more blood`,
  strips: (n) => `Stripping a wreck gives ${many(n, "container")} more`,
  heals: (percent) => `The drift heals ${percent}% more`,
  prices: (n) => (n < 0 ? `Everything at a dock costs ${many(-n, "container")} less` : `Everything at a dock costs ${many(n, "container")} more`),
  grows: (n) => `You have ${many(n, "part")} more to choose from when you grow one`,
  feasts: () => "A wreck you eat is stripped as well",
  bothWays: (n) => `In the drift a part that was made better can be made better the other way too, for ${many(n, "day")} more, and then has both upgrades at once`,
};
