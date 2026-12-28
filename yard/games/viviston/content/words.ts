// Every sentence in the game. Verbs are said here once each; no other file holds a line a player reads. They speak to the player: you and your (decided by the lead, 2026-12-24).

import { RULES } from "../fight/engine.ts";
import { SPREAD } from "../rules/returns.ts";
import type { RunWords } from "../rules/run-verbs.ts";
import type { Begin, Came, Coming, Known, Meets, Use } from "../rules/types.ts";
import { type Back, SIGNALS, type Signal as Tale } from "../story/signals.ts";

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

const NTH = ["Second", "Third", "Fourth", "Fifth"] as const;

const FIGHTS = ["Next", ...NTH] as const, MANY = ["", "", "two", "three", "four", "five"] as const;
/** What she learns of several things is one sentence. */
function knowing(lines: readonly string[]): readonly string[] {
  const is = (l: string): boolean => l.startsWith("You know "), known = lines.filter(is), first = lines.findIndex(is);
  return known.length < 2 ? lines : lines.flatMap((l, i) => (!is(l) ? [l] : i === first ? [`You know ${both(known.map((k) => k.slice("You know ".length)))}`] : []));
}
/** One sentence after the other; but what is said of the same fight is one sentence, and so is what is the same in several fights on end (asked for so, 2026-12-24). */
export function told(lines: readonly string[]): string {
  type Of = { readonly from: number; to: number; says: string };
  const all: (string | Of)[] = [];
  for (const line of knowing(lines)) {
    const [, which = "", says = ""] = /^(\w+) fight(?: from now)?: (.+)$/.exec(line) ?? [], at = (FIGHTS as readonly string[]).indexOf(which), last = all.at(-1);
    if (at < 0) all.push(line);
    // The same thing again, of a choice that cannot be paid now: it is for the fight after that one.
    else if (typeof last === "object" && last.from === at && last.says === says) last.to += 1;
    else if (typeof last === "object" && last.from === at && last.to === at) last.says += `, and ${says}`;
    else if (typeof last === "object" && last.says === says && last.to + 1 === at) last.to = at;
    else all.push({ from: at, to: at, says });
  }
  const fights = ({ from, to }: Of): string => (from === to ? `${FIGHTS[from]} fight${from === 0 ? "" : " from now"}` : from === 0 ? `Next ${MANY[to + 1]} fights` : `${both(FIGHTS.slice(from, to + 1).map((x, i) => (i === 0 ? x : small(x))))} fight from now`);
  return all.map((x) => `${typeof x === "string" ? x : `${fights(x)}: ${x.says}`}.`).join(" ");
}

const KNOW_WORDS: Readonly<Record<Known, string>> = {
  lifeboat: "You know who is in the next escape pod",
  ports: "You know what the docks ahead have, and for how much",
  graveyard: "You know what lies in the next wreck field",
  weak: BEGIN_WORDS.weak,
};

/** Somebody a choice brings only asks, and the choice is paid by then. (Asked for by the lead, 2026-12-22.) */
const asks = (who: string, free = false): string => `${who} asks to come aboard${free ? "" : ". If you say no, the price stays paid"}`;
const is = (n: number, one: string, more: string): string => (n === 1 ? `one ${one} is` : `${n} ${more} are`);
/** What is cut loose for it, once she is asked. */
const goes = (n: number): string => `${n === 1 ? "one container or part is" : `${n} containers or parts are`} cut loose, and you say which`;
/** How it comes out, when that is known; null while it hangs on a later press, or nobody asked. */
const now = (came: Came | "then" | undefined): Came | null => (came === undefined || came === "then" ? null : came);

/** At which stop somebody who comes back is met. */
const AT: Readonly<Record<Meets, string>> = { fight: "at a fight", hard: "at a prison ship", port: "at a dock", quiet: "in the drift", lifeboat: "at an escape pod", graveyard: "at a wreck field" };
const backs = (id: string): Back => { const { back } = (SIGNALS as Readonly<Record<string, Tale>>)[id] ?? {}; if (back === undefined) throw new Error(`"${id}" does not come back`); return back; };
/** Whom a choice brings back, and when: that stands on the page beside their face, and the rest is said when one points at it. Nothing of what they will offer (asked for so, 2026-12-24). */
export const COMES_BACK = {
  /** By name too: of a small face alone a player said "I don't know who or what that is" (asked for so, 2026-12-24). */
  when: ({ id, act, days }: Pick<Coming, "id" | "act" | "days">): string => `${backs(id).who} in ${days === null ? `act ${act}` : many(days, "day")}`,
  /** What stands there: the same, and of somebody who goes home with the part she leaves, that. */
  says: (of: Pick<Coming, "id" | "act" | "days">): string => { const { leaves } = backs(of.id), when = COMES_BACK.when(of); return leaves === undefined ? when : `${leaves}${when.slice(backs(of.id).who.length)}.`; },
  where: ({ id, act, days, at }: Coming): string => `${backs(id).who} will be ${AT[at]} ${days === null ? `in act ${act}` : `${many(days, "day")} from here`}.`,
  /** On the chart, at the stop: who it is and what you did. */
  line: (id: string): string => backs(id).line,
  /** The same before anybody knows which act it is. */
  any: (id: string): string => `${backs(id).who} will be ${COMES_BACK.there(id)}`,
  there: (id: string): string => { const { when, at } = backs(id); return `${AT[at[0]]} ${when === "act" ? "in the next act" : `${when} or ${when + SPREAD} days later, or in the next act`}`; },
};
const sentence = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** The same words in the middle of a sentence, without their full stop. */
const small = (s: string): string => (/^[A-Z][a-z]+ [A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)).replace(/\.$/, "");
const either = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} or ${of.at(-1)}`);
const both = (of: readonly string[]): string => (of.length < 2 ? of.join("") : `${of.slice(0, -1).join(", ")} and ${of.at(-1)}`);
const aShip = (name: string): string => `a${/^[AEIOU]/.test(name) ? "n" : ""} ${name}`;
type Page = { readonly choices: readonly { readonly price: readonly Use[]; readonly gain: readonly Use[] }[] };
/** What a page of an event comes to, for the choice that may lead there: what its first answer takes and gives, and whether one can go on from it. */
const outcome = (id: string): string => {
  const { choices } = (SIGNALS as Readonly<Record<string, Page>>)[id] as Page, [first] = choices as [Page["choices"][number]];
  return `${both([...first.price, ...first.gain].map(inFew))}${choices.some((c) => c.gain.some((u) => u.v === "leads")) ? ", and you may go on" : ""}`;
};
const inFew = (u: Use): string => {
  const n = Number(u["n"]);
  switch (u.v) {
    case "hurt": return `you lose ${n} blood`;
    case "cargo": return many(n, "container");
    case "heal": return `${n} blood`;
    case "person": return "somebody who asks to come aboard";
    case "parts": return `one of three ${String(u["rarity"])} parts${u["family"] === "taken" ? " off wrecks" : ""}`;
    case "away": return `your strongest hand is away for ${many(Number(u["days"]), "day")}`;
    default: throw new Error(`a page of an event has no words for "${u.v}"`);
  }
};

export const RUN_WORDS: RunWords = {
  containers: (n, came) => {
    const got = now(came)?.containers ?? n;
    if (came === "then") return `Take on ${many(n, "container")}, as far as cubicles are free by then`;
    return got === n ? `Take on ${many(n, "container")}` : got === 0 ? "No cubicle is free: no container" : `Take on ${got} of ${many(n, "container")} (${is(got, "cubicle", "cubicles")} free)`;
  },
  // "House for Sale", met with every cubicle full, gave nothing to whoever had paid the house off: in two of three events cargo was no gain by then (393 runs, 2026-12-27).
  cargo: (n, came) => {
    const is = now(came), fit = is?.containers ?? n, on = n - fit, lit = is?.lights ?? 0;
    if (came === "then") return `Take on ${many(n, "container")}; ${n === 1 ? "if no cubicle is free by then, it goes to Viviston and lights a light" : "those without a cubicle by then go to Viviston, and each lights a light"}`;
    if (on === 0 || lit === 0) return RUN_WORDS.containers(n, came);
    const city = `${many(lit, "light")} of the city ${lit === 1 ? "is" : "are"} lit again`;
    return fit === 0 ? `No cubicle is free: ${n === 1 ? "the container goes" : `${n === 2 ? "both" : `all ${n}`} containers go`} to Viviston, and ${city}` : `Take on ${fit} of ${n} containers; ${on === 1 ? "the last one goes" : `the other ${on} go`} to Viviston, and ${city}`;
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
  bloodMax: (n, came) => `You can hold ${Math.abs(n)} ${n > 0 ? "more" : "less"} blood${((got) => (got === 0 ? "" : got > 0 ? `, and get ${got} now` : `, and lose ${-got} now`))(now(came)?.blood ?? 0)}`,
  racks: (n, came) => `${many(Math.abs(n), "cubicle")} ${n > 0 ? "more" : "fewer"}${(now(came)?.over ?? 0) > 0 ? `: ${goes(now(came)?.over ?? 0)}` : ""}`,
  days: (n, came) => `${many(n, "day")}${(now(came)?.blood ?? 0) < 0 ? `, and ${-(now(came)?.blood ?? 0)} blood, for no light is lit` : ""}`,
  lights: (n, came) => {
    const got = now(came)?.lights ?? n;
    if (n < 0) return `${many(-n, "light")} of the city ${n === -1 ? "goes" : "go"} out`;
    return got === 0 ? "Every light is lit: none" : `${many(got, "light")} of the city ${got === 1 ? "is" : "are"} lit again${got === n ? "" : ", and then all of them are"}`;
  },
  card: (name, way, came) => `${name}${further(way)} joins you${(now(came)?.over ?? 0) > 0 ? `: no cubicle is free, ${goes(now(came)?.over ?? 0)}` : ""}`,
  lose: (name) => `${name} leaves you`,
  further: (taken, name) => (taken ? `${name ?? "The part you took off a wreck last"} gets better` : "One part gets better"),
  fuse: () => "One part gets better in both ways. Another one, which you choose, is used up for it",
  twin: () => "You also keep the old one",
  home: () => "You leave one part here, and choose which",
  away: (n, whose, name) => `${name ?? (whose === "strongest" ? "Your strongest hand" : whose === "chosen" ? "One hand, which you choose," : "That hand")} is away for ${many(n, "day")}`,
  brings: (gives) => `When it is back: ${gives.length === 1 ? small(gives[0] ?? "") : `${either(gives.map(small))}. Nobody knows which`}`,
  wins: (per, came) => { const got = now(came)?.containers; return got === undefined ? `Take on 1 container for every ${per} of its grip` : got === 0 ? `${now(came)?.free === 0 ? "No cubicle is free: no" : "Its grip is too small: no"} container` : `Take on ${many(got, "container")}`; },
  arm: () => "One arm more, for the rest of the run",
  landing: (gives) => `As you land at Viviston: ${small(gives.replace(/Next fight: /g, "In the last fight "))}`,
  giveBack: (name) => `${name ?? "The part you took off a wreck last"} leaves you`,
  wreck: (names) => `The whole wreck${names.length === 1 ? "" : "s"} of ${names.map(aShip).join(" and ")}, with every part of ${names.length === 1 ? "its" : "their"} own and one more`,
  leads: (to) => (to.length === 1 ? `Else ${outcome(to[0] as string)}` : `${sentence(either(to.map(outcome)))}. Nobody knows which`),
  risk: (to, of) => `1 in ${of}: ${outcome(to)}, and you get nothing`,
  off: (name) => `${name ?? "Whoever came aboard first"} leaves you`,
  parts: (family, rarity, n) => (n === 1 ? `One part${family === null ? "" : family === "taken" ? " off a wreck" : " that your ship grows"}. You see it first, and may say no` : `Take one of three ${rarity === null ? "" : `${rarity} `}parts${family === null ? "" : family === "taken" ? " off wrecks" : " that your ship grows"}`),
  person: (n, came, free) => {
    const it = now(came);
    if (n > 1 && (it === null || it.people > 0)) return `Three ask to come aboard, and one can${free === true ? "" : ". If you take none, the price stays paid"}`;
    if (it === null || it.people > 0) return asks("Somebody", free);
    return it.containers > 0 ? `Nobody is left to come aboard: take on ${many(it.containers, "container")} for it` : "Nobody is left to come aboard, and no cubicle is free: nothing";
  },
  gain: asks,
  fight: (rank) => (rank === "hard" ? "Beat a prison ship first" : "Win a fight first"),
  // The next fight has the same already: this one is for the fight after it (asked for so, 2026-12-24).
  next: (how, came) => { const nth = now(came)?.begins ?? 1; return nth === 0 ? `${BEGIN_WORDS[how]}, and that was so already` : nth === 1 ? BEGIN_WORDS[how] : BEGIN_WORDS[how].replace("Next fight", `${NTH[nth - 2] ?? `${nth}th`} fight from now`); },
  know: (what) => KNOW_WORDS[what],
  // It said "We will hear of this again", and nobody could tell when or what of (asked for so, 2026-12-23). A page draws it as a sign (`COMES_BACK`).
  promise: (id) => COMES_BACK.any(id),
  shown: (n) => `A wreck shows ${many(n, "part")} more`,
  eats: (percent) => `Eating a wreck gives ${percent}% more blood`,
  strips: (n) => `Stripping a wreck gives ${many(n, "container")} more`,
  heals: (percent) => `The drift heals ${percent}% more`,
  prices: (n) => (n < 0 ? `Everything at a dock costs ${many(-n, "container")} less` : `Everything at a dock costs ${many(n, "container")} more`),
  grows: (n) => `You have ${many(n, "part")} more to choose from when you grow one`,
  feasts: () => "A wreck you eat is stripped as well",
  bothWays: (n) => `In the drift a part that was made better can be made better the other way too, for ${many(n, "day")} more, and then has both upgrades at once`,
};
