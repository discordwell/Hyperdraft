// Every word the pages say of themselves. Names and sentences of the game's things are in `content/`.
//
// A page speaks to the player, here and in every other file: YOU and YOUR, also for the ship and her blood, bays and hands. "We" is only in what somebody
// aboard says aloud, and "she" for the ship stands nowhere a player reads (decided by the lead, 2026-12-24).
// One word for one act: a part is made better, a part is left behind, a person comes aboard (decided by the lead, 2026-12-24).

import type { No } from "../rules/observe.ts";
import { fill } from "../rules/fill.ts";
import { EACH, GROWTH, PER, STORMS, WHOLE, swarmersAt } from "../rules/siege.ts";
import { FEEDS } from "../rules/plus.ts";
import type { DealKind, StopKind, Unasked } from "../rules/types.ts";

export const TITLE = "HOLD FAST";
const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const days = (n: number): string => s(n, "day");
export const boxes = (n: number): string => s(n, "container");
export const hands = (n: number): string => s(n, "hand");
export const lights = (n: number): string => s(n, "light");
/** The city's lights as one number (rules/siege.ts): so many are lit, or, less than 0, so many are black. */
export const litOr = (n: number): string => (n < 0 ? `${-n} black` : `${lights(n)} lit`);

export const TITLE_WORDS = {
  // Who she is, what is to be done and what presses: two plain sentences, and no other opening (asked for so, 2026-12-23).
  hook: "You are a living freight ship, bringing weapons to Viviston, a city under siege. One of its lights goes out each day.",
  /** On the page of another way to set out, in place of the hook. */
  begins: (parts: readonly string[]): string => `You begin with ${parts.slice(0, -1).join(", ")} and ${parts.at(-1)} beside your usual parts. A run from here counts in no row of wins.`,
  /** No line stands over them: pointing at one, or a finger held on it, says what it is (asked for so, 2026-12-23). */
  /* nothing is said here of how far Undo goes (asked for so, 2026-12-26) */
  begin: { hard: { title: "Hard", line: "A new run. Ships strike at full strength." }, regular: { title: "Regular", line: "A new run. Ships strike for less in act 1." } },
  /** Its name on every page (asked for so, 2026-12-24). */
  tutorial: { title: "Tutorial", line: "Learn to fight in six short steps. No run begins, and you can leave at any time." },
  regular: { title: "Regular", line: "Ships strike for less in act 1." },
  hard: { title: "Hard", line: "Ships strike at full strength." },
  go: { title: "Continue", line: "Go on with the run you left." },
  /** A run on Regular that is over: he stands there one step before its end (asked for so, 2026-12-24). */
  lost: { title: "Go back into the run you lost", line: "You stand one step before the end of it.", where: (act: number, day: number): string => `act ${act}, day ${day}` },
  /** A run that was won, until a new one is begun: whoever closed the page after its comic could neither look at it again nor keep it (2026-12-28). */
  won: { title: "Look at the run you won", line: "Its comic and its last page. There you can keep it.", where: (day: number): string => `day ${day}` },
  /** A run that was lost, by her ship that lies far off there: on Hard nothing led back to it, on Regular only the way back into it (2026-12-28). */
  ended: { title: "Look at the run you lost", line: "Its last page. There you can keep it." },
  /** Under that ship, and behind the word of a difficulty. */
  last: (won: boolean, day: number): string => (won ? `Your last run: there on day ${day}` : `Your last run: lost on day ${day}`), row: (n: number): string => (n === 1 ? "won" : `won ${n} in a row`),
  /** `start`: the way it set out, unless it is the usual one. */
  waits: (start: string | null, hard: boolean, act: number, day: number): string => `${start === null ? "" : `${start}: `}${hard ? "Hard" : "Regular"}, act ${act}, day ${day}`,
  wiki: { title: "The wiki", line: "Every part, person, ship and stop, with the odds." },
  settings: { title: "Settings", line: "Speed, motion and sound." },
  /** On the button itself, at its first press while a run is under way: what the second does, and what it costs (asked for so, 2026-12-24). */
  sure: { title: { hard: "Start Hard", regular: "Start Regular" }, gives: (which: string): string => `Give up ${which}`, line: "Press again and the new run begins. Press anywhere else and nothing changes." },
} as const;

/** Where one of her cubicles is pointed at that is not open; the one under her tail never will be (asked for so, 2026-12-23). */
export const SHUT = { opens: "Closed. Some finds open it.", stays: "Closed, for good." } as const;

export const BAR = {
  blood: { title: "Blood", line: "At 0 you die. Eating wrecks brings it back, and so does the drift." },
  /** What a throw costs, beside what is thrown while it is still in the hand; `more`: under what the throw does. */
  /** What is done now takes back that a ship breaks as the turn ends. */
  lives: (name: string, hull: number): string => `${name.replace(/^./, (c) => c.toUpperCase())} no longer breaks: ${hull} left.`,
  /** The act that broke it is taken back by what is done now. */
  again: (name: string, hull: number): string => `${name.replace(/^./, (c) => c.toUpperCase())} is back: ${hull} left.`,
  price: (lights: number, more: boolean): string => `${more ? "Costs" : "Thrown, it costs"} Viviston ${lights === 1 ? "a light" : `${lights} lights`}.`,
  /** What her containers are for, and that none thrown is a fault: where they are pointed at, and beside them the first time one is gone (asked for so, 2026-12-23). */
  cargo: (relights: number): string => `Weapons for Viviston. Throw them, pay with them: each one you deliver is ${relights === 1 ? "one more light" : `${relights} more lights`} for the city.`,
  racks: (relights: number): { readonly title: string; readonly line: string } => ({ title: "Containers", line: `${BAR.cargo(relights)} Each takes a cubicle, and so does a part that joins you: when none is free, you say what is cut loose.` }),
  // What they are, what a day does to them and what they do in the last battle (the owner's rules, 2026-12-26).
  lights: { title: "The lights of Viviston", line: (n: number): string => n > 0 ? `${litOr(n)}, each a district that still fights. One goes out each day. In the last battle every ${EACH} of them are one Swarmer, who fights for you.`
    : `${n === 0 ? "No light is left." : `${litOr(n)}.`} Each day one more turns black, and with ${WHOLE} black the city has fallen. In the last battle every ${EACH} black ones are one Swarmer against you.` },
  // The lead, 2026-12-22: "The siege tightens", with these marks and this effect: the mark we are past, and the next.
  siege: (marks: readonly { readonly lights: number; readonly harder: number }[]): string => `With ${marks.map((m, i) => `${m.lights === 0 ? (i === 0 ? "no" : "none") : m.lights}${i === 0 ? `${m.lights === 0 ? "" : " or fewer"} lights each ship's first blow of a turn is` : ","} ${m.harder} larger`).join("; with ")}.`,
  // The lead, 2026-12-23: why, in one sentence, where the mark of a blow and its +1 are pointed at, and the first time it is so.
  blows: "Their blows",
  // Only the first blow of each ship in a turn is (asked for so, 2026-12-24): fight/engine.ts `planned`.
  harder: (n: number): string => `The darker the city, the larger each ship's first blow of a turn: ${n} more now.`,
  darker: (lights: number, harder: number): string => `With ${lights === 0 ? "no light" : `${lights} lights`} left it is ${harder}.`,
  // On the bar it is a mark and its number (asked for so, 2026-12-23).
  day: (n: number, dark: boolean): { readonly title: string; readonly line: string } => ({ title: `Day ${n}`, line: dark ? CHART.dark : "Each day one light of the city goes out." }),
  /** One of hers is not with her: which, until when, and what it was sent for. */
  away: (name: string, back: number, brings: string): { readonly title: string; readonly line: string } => ({ title: `${name} is away`, line: `It is back on day ${back}, by itself.${brings === "" ? "" : ` ${brings}`}` }),
  her: { title: "Your parts", line: "Every part you have, and both ways it can get better." },
  map: { title: "The map", line: "Every stop of this act, and the ways between them." },
  wiki: { title: "The wiki", line: "Every part, person, ship and stop, with the odds." },
  /* the key stands in the words: a keycap is shown only to whoever has pressed a key already */ sound: { title: (on: boolean): string => `Sound is ${on ? "on" : "off"}`, line: (on: boolean, phone: boolean): string => `Press ${phone ? "" : "here or S "}to turn it ${on ? "off" : "on"}.` },
  settings: { title: "Settings", line: "Speed, motion and sound." },
  more: (n: number): string => `${n} more aboard`,
} as const;

/** A name in the middle of a sentence. */
export const amid = (name: string): string => name.replace(/^(An?|The) /, (x) => x.toLowerCase());
/** The lines of the way back: where one stood, in a name one finds at a glance (asked for so, 2026-12-24). */
export const WAY_BACK = {
  on: (name: string, day: number): string => `${name} on day ${day}`,
  chart: "The map", wrecks: "The wrecks", arm: "A new arm", aboard: "Who comes aboard",
  seam: (act: number): string => `The way to ${CHART.act[act] ?? "Viviston"}`,
} as const;
export const UNDO = { word: "Undo", yet: "Nothing to undo", kept: "You saw something new", came: "This is where you came in", changed: "The game has changed since", end: "This is as far back as you can go", can: { title: "Undo", line: "Takes back the last thing you did." }, hold: "Hold it for the whole way back.", names: (last: string): string => `Takes back: ${last}.` } as const;

export const WHY: Readonly<Record<No, string>> = {
  racks: "No cubicle is free.",
  containers: "Too few containers.",
  whole: "Your blood is full.",
  hands: "Too few free hands.",
  grown: "No part can be made better.",
  done: "Done.",
  price: "You cannot pay that.",
  nothing: "It would change nothing now.",
  city: "Viviston would have fallen by then.",
};

// A line says what one gets or risks there, and nothing else (asked for so, 2026-12-23).
export const STOPS: Readonly<Record<StopKind, { readonly name: string; readonly line: string }>> = {
  gate: { name: "The way in", line: "" },
  fight: { name: "A fight", line: "A part, blood or a container for each wreck you hold." },
  hard: { name: "A prison ship", line: "A hard fight. Its prisoner may come aboard." },
  port: { name: "A dock", line: "Containers buy a part, blood, a person, or make a part better. You can leave one part here for good." },
  quiet: { name: "The drift", line: "Days buy blood, a new part, or make a part better." },
  lifeboat: { name: "Escape pods", line: "Three people. One of them comes aboard." },
  graveyard: { name: "A wreck field", line: "Parts and other finds. Take what you can hold." },
  signal: { name: "A signal", line: "Two or three choices, each with a price." },
  // The lead, 2026-12-22: one name for the end of an act, here and in the wiki, with the ship's own name under it.
  boss: { name: "The way out", line: "One ship lies across it. Beaten, it pays one more arm." },
};
/** The end of the last act is no way out: it is where we are going (the lead, 2026-12-22). */
export const BERTH = "The berth", BERTH_LINE = "The last ship lies across it. The run ends there.";

export const CHART = {
  act: ["The Approach", "The Cordon", "The Siege"],
  // The lead, 2026-12-22: by the city the count, and the one line that says whose lights they are; a lit window and its number stand there, and these words where it is pointed at (asked for so, 2026-12-23).
  city: (n: number): string => `Viviston, ${litOr(n)}`,
  /** Under the city on the chart; `then`: what the way that is pointed at would leave. */
  lit: (n: number, then = n): string => (n < 0 ? `${-n} black` : `${n}${then < 0 || then === n ? "" : ` → ${then}`} ${(then < 0 ? n : then) === 1 ? "light" : "lights"}`),
  /** And under that what a light is, for as long as the first act lasts, what a day does to them and what she brings: three of four learned the one on the last day, and two the other on the tenth, one with five containers thrown by then (four new readers, 2026-12-27). */
  sum: { is: "each a district that still fights", day: "−1 a day", brings: (n: number): string => `+${n} for what you carry` },
  // For somebody who has not heard of the last ship yet (the lead, 2026-12-23).
  helps: (n: number): string => BAR.lights.line(n),
  // The dark shape before the city, whose name is not said before it is met (asked for so, 2026-12-24).
  before: { title: "The last ship before the city", line: "It puts out a light each day." },
  /** Two of the same are two: the second is for the fight after the next (asked for so, 2026-12-24). */
  times: { title: (n: number): string => `The next ${n} fights`, line: (n: number): string => (n === 2 ? "You have this twice: the fight after the next begins so too." : `You have this ${n} times: each of the next ${n} fights begins so.`) },
  first: (name: string): string => `The way there passes ${name}. You stop there first.`,
  arrive: (n: number): string => (n === 0 ? "no days" : days(n)),
  left: (n: number): string => litOr(n),
  // The lead, 2026-12-22: "6 lights, and 4 for what we carry".
  relit: (n: number): string => `and ${n} for what you carry`,
  lands: (what: string): string => `As you land: ${what.charAt(0).toLowerCase()}${what.slice(1)}`,
  /** Gwen Pritchard calls the dockers out of a district. */ called: (n: number): string => `${n} more goes out in the fight, for the dockers.`,
  falls: "Viviston falls before you get there, and the run is lost.",
  dark: "No light is left. Each day one more turns black.",
  harder: (n: number): string => `and each ship's first blow is ${n} larger`,
  /** The ships at a fight, for whoever hears the page: the chart draws them. */
  ships: (whose: readonly string[]): string => [...new Set(whose)].map((who) => { const n = whose.filter((x) => x === who).length; return `${n} ${who === "" ? "" : `${who} `}${n === 1 ? "ship" : "ships"}`; }).join(", "),
  hits: "Harder than a plain fight.",
  // Asked for by the lead, 2026-12-22: what a day in the drift gives, and at the last ship its hull and what the city fires.
  /** `lacks`: what she could still take when she gets there. */
  heals: (n: number, lacks: number): string => (lacks <= 0 ? `A day there gives ${n} blood. You lack none.` : lacks < n ? `A day there gives ${n} blood. You lack ${lacks}.` : `A day there gives ${n} blood.`),
  hull: (n: number): string => `It has ${n} hull.`,
  with: (n: number): string => `If you go now, the battle begins with ${litOr(n)}${Math.abs(swarmersAt(n)) === 0 ? ", and nobody has Swarmers" : `: ${s(Math.abs(swarmersAt(n)), "Swarmer")} ${n > 0 ? "for" : "against"} you`}.`,
  each: "Each wreck you hold",
  /** Where somebody aboard keeps the smallest, with their face after it; and where there is no other (reported 2026-12-24). */
  but: "but the smallest", only: (name: string): string => `There will be one wreck, and ${name} keeps it.`,
  // Asked for by the lead, 2026-12-23, in these words. `feasts`: eating it strips it as well. `shows`: "2 or 3" where a ship calls others that show fewer; the number is true, the words stay (asked for so, 2026-12-24).
  gives: ({ shows, eat, strip, feasts }: { readonly shows: readonly number[]; readonly eat: number; readonly strip: number; readonly feasts: boolean }): readonly [string, string, string] =>
    feasts ? [`graft one of ${shows.join(" or ")} parts,`, `or eat it for ${eat} blood`, `and strip it for ${boxes(strip)}`] : [`graft one of ${shows.join(" or ")} parts,`, `eat it for ${eat} blood,`, `or strip it for ${boxes(strip)}`],
  person: "Somebody asks to come aboard.", locked: (name: string): string => `${name} asks to come aboard.`,
  // Asked for by the lead, 2026-12-23: where nobody is left to meet, only what lies there instead.
  instead: (n: number): string => boxes(n),
  arm: "You grow another arm.",
  go: "Go",
  sheet: (hard: boolean, act: number): string => `${hard ? "Hard" : "Regular"}, act ${act}`,
  feed: { title: "Eat a container", line: (n: number, d: number): string => `+${n} blood, ${days(d)}` },
  point: "Each stroke across a way is a day. Point at a stop to see the way there.",
  /** Under the row of containers in the bar, on the first map anybody sees. */ cargo: (n: number): string => `${["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"][n] ?? n} ${n === 1 ? "container, a light" : "containers, each a light"} for Viviston.`,
} as const;

/** What she was told of a stop ahead (news.tsx). */
export const NEWS = {
  of: { port: "You were told what it has", graveyard: "You were told what lies there", lifeboat: "You were told who is in it" },
  better: "Make a part better", blood: (n: number): string => `+${n} blood`,
  known: "You were told of it.",
  /** Of stops that this act has none of any more. */
  next: (what: readonly string[]): string => { const all = what.flatMap((w) => ({ lifeboat: "who is in the escape pods", ports: "what the docks have", graveyard: "what lies in the wreck field" } as Readonly<Record<string, string>>)[w] ?? []); return `In the next act you will know ${[all.slice(0, -1).join(", "), all.at(-1)].filter((x) => x !== "").join(" and ")}.`; },
} as const;
export const WRECKS = {
  title: (n: number): string => (n === 0 ? "Your hands are empty" : n === 1 ? "Choose one thing" : "Choose one thing for each wreck"),
  graft: "Graft",
  eat: "Eat",
  strip: "Strip",
  gives: { eat: (n: number): string => `+${n} blood`, strip: (n: number): string => `+${boxes(n)}` },
  /** What the drop and the container at a wreck mean, said when one points at them (asked for so, 2026-12-23). `strip`: null: no rack is free. */
  leave: "leave it", leaves: "Leave it", none: "no free cubicle",
  worth: (eat: number, strip: number | null, feasts: boolean): string => (eat <= 0 && strip === null ? "Your blood is full, and no cubicle is free for a container." : strip === null ? `You eat it for ${eat} blood. No cubicle is free for a container.` : `You eat it for ${eat} blood${strip === 0 ? "" : `, ${feasts ? "and" : "or"} strip it for ${boxes(strip)}`}.`),
  /** Somebody aboard keeps the smallest wreck of a fight. */
  kept: (name: string): string => `${name} keeps it.`,
  /** And there is no other. `ship`: "the Raider". */
  only: (name: string, ship: string): string => `${name} keeps the wreck of ${ship}, and you hold no other.`, on: "Go on",
  fate: { graft: "grafted", eat: "eaten", strip: "stripped" },
} as const;

export const ROOM = {
  takes: (n: number): string => `A part takes a cubicle for good. ${n === 1 ? "One is" : `${n} are`} free.`,
  overboard: "No cubicle is free. You say what is cut loose for it.",
  title: "What goes?", waits: (name: string): string => `${name} needs a cubicle, and none is free: what you press is cut loose.`, lost: "You hold more than you have cubicles for: what you press is cut loose.", goes: "Cut loose", container: "A container", old: (name: string): string => `Let the old ${name} go`, orOld: "Or let the old one go.", /** On a phone. */ it: "Let it go",
} as const;

/**
 * Somebody asks to come aboard, or some of whom one may: `n` of them. Where all may be left (`refuse`), nobody is a choice like any
 * of them. In a lifeboat one can always be had for nothing, and the word is not there. (Asked for so, 2026-12-23.)
 */
export const ABOARD = {
  title: (n: number): string => (n === 1 ? "Take them aboard?" : "Who comes aboard?"),
  under: (from: Unasked, n: number, refuse: boolean): string => (n > 1 || refuse ? `${n > 1 ? "One of them can, and whoever" : "Whoever"} you leave is not met again${from === "signal" ? ", and what you paid stays paid" : ""}.` : ""),
  does: "Does", costs: "Costs", nothing: "Nothing.",
  yes: (name: string): string => `${name} ${name === "The Abernathys" ? "come" : "comes"} aboard`,
  nobody: { act: "Nobody comes aboard", name: "Nobody" },
} as const;
export const ARM = {
  title: "Which arm do you grow?",
  /** `more`: each of them brings a hand more every turn; those of the second boss have their own rules for that, on their cards. */
  under: (arms: number, more: boolean): string => { const nth = ["fifth", "sixth", "seventh", "eighth"][arms - 5] ?? `${arms}th`; const a = nth.startsWith("eighth") ? "An" : "A"; return more ? `${a} ${nth} arm, and a hand more each turn.` : `${a} ${nth} arm: an empty hand moves into it for nothing, if it fits.`; },
} as const;
/** What the next press does, on the name of what is picked (asked for so, 2026-12-23): alone, and with what it is done to. */
const low = (name: string): string => name.replace(/^(A|An|The|Your) /, (a) => a.toLowerCase()), pick = (does: string, deed: (name: string) => string) => (name: string): { readonly does: string; readonly deed: string } => ({ does, deed: deed(low(name)) });
export const PICKS = {
  take: pick("Take", (name) => `Take ${name}`), back: pick("Put back", (name) => `Put ${name} back`), hire: pick("Hire", (name) => `Hire ${name}`), grow: pick("Grow", (name) => `Grow ${name}`),
  /* it said "Grow" there, as for a new part (one word for one act: decided by the lead, 2026-12-24) */ better: pick("Make better", (name) => `Make ${name} better`), way: pick("Choose", (name) => `Choose ${name}`),
  home: pick("Leave here", (name) => `Leave ${name} here`), send: pick("Send out", (name) => `Send ${name} out`), use: pick("Use up", (name) => `Use ${name} up`), loose: pick("Cut loose", (name) => `Cut ${name} loose`), eat: "Eat", strip: "Strip",
} as const;
/** What a press has done, on the very place that was pressed, as long as that takes no other (`move/did.ts`). "Taken", "Hired" and "Grown" in these very words (asked for so, 2026-12-24). */
export const DID = { taken: "Taken", hired: "Hired", grown: "Grown", eaten: "Eaten", stripped: "Stripped", aboard: "Aboard", better: "Made better", left: "Left here", sent: "Sent out", used: "Used up", loose: "Cut loose", done: "Done" } as const;
export const PARTS = { grow: "What do you grow?", signal: "Take one", none: "None of them",
  /** Where one that is better already is offered: whether it goes on getting stronger was asked, and no page said it (asked for so, 2026-12-28). */
  ages: `A part with a + gets 1 stronger every ${FEEDS} days.` } as const;
/** What time does for a part that was made better. */
const ON = `From then on it gets 1 stronger every ${FEEDS} days.`;
/** How it comes to its grip, where one looks at it. */
export const GROWN_TO = (from: number, more: number, d: number): string => `${from}, +${more} for ${days(d)}`;
export const FURTHER = {
  title: "Which part gets better?", ways: "Which way?", /* "Your own way" and "The metal's way" were understood by none of three (2026-12-26): each has its name and its words */ own: "One way", metal: "Or the other",
  /** Of one that has been made better already, with somebody aboard who can do the rest: at the drift on the map, on its page, and under the part itself (2026-12-27). */
  other: { stop: (many: number, d: number): string => `${many === 1 ? "One part of yours" : `${many} parts of yours`} can be made better the other way, too: ${days(1 + d)}.`, page: (d: number): string => `The other way, too: ${days(1 + d)}.`, part: (d: number): string => `The other way, too: ${days(1 + d)}.` },
  /** With somebody aboard who has her keep the old one: that costs room, and was found out by its price (2026-12-27). */ twin: "You keep the old one, too. It takes a cubicle.",
  /** Where one is used up for another. */
  both: "Both ways", fuses: "It gets better in both ways. Then you use up another part.",
  /** Before the names of the two ways, under a part that is pointed at. */
  can: ["Can get better as", "or as"],
  pays: (d: number, price: number): string => [d > 0 ? `It takes ${days(d)}` : "", price > 0 ? `${d > 0 ? "and costs" : "It costs"} ${boxes(price)}` : ""].filter((x) => x !== "").join(" ") + (d > 0 || price > 0 ? ". " : "") + ON,
} as const;
export const HOME = { title: "Which part do you leave here?", asks: "You leave one part here.", pays: (n: number): string => (n === 0 ? "" : `It costs ${boxes(n)}. `), frees: "Only a part that joined on the way leaves a cubicle free.", none: "It has no cubicle.", bye: "Stays here", does: "home" } as const;
/** One of hers goes: for good, or `days` and she has it back, or it is used up for the part that is called `into`. */
export const goesWords = (days_: number | undefined, into: string | undefined): { readonly title: string; readonly asks: string; readonly frees: string; readonly bye: string; readonly does: "home" | "send" | "use" } =>
  days_ !== undefined ? { title: "Which hand do you send out?", asks: "One hand goes out.", frees: `It is back in ${days(days_)}, by itself.`, bye: `Away for ${days(days_)}`, does: "send" }
  : into !== undefined ? { title: "Which part is used up?", asks: `One part is used up for ${into}.`, frees: "It is gone for good.", bye: "Used up", does: "use" }
  : HOME;
export const PORT = {
  title: "A dock", leave: "Undock",
  // It stands under the trader's name and has no verb: some of them are one ("The Nerve Surgeon") and some are many ("The Volunteers").
  wants: (n: number, for_: DealKind): string => `${boxes(n)} ${{ part: "for a part", person: "for a person", surgery: "to make a part better", blood: "for blood" }[for_]}`,
  /** What came of a deal that is done. */
  done: "Paid.",
  // It is an offer, and not a sum. What the next one costs is told to whoever points at it (these words asked for so, 2026-12-23).
  home: { title: "Leave a part here", wants: (n: number): string => (n === 0 ? "free" : `for ${boxes(n)}`), done: "Done.", name: "Leave a part here", line: "It stays for good. If it had a cubicle, that is free again.", next: (n: number): string => `The next one to stay costs ${boxes(n)}.` },
  surgery: "Make a part better", surgeryIs: "You choose which, and which of its two ways.",
  blood: (n: number): string => (n > 0 ? `+${n} blood` : "Blood"), bloodIs: (to: number, most: number): string => `That makes ${to} of ${most}.`, bloodFull: (n: number): string => `Up to ${n}. You lack none.`,
} as const;
export const QUIET = {
  title: "The drift", costs: (d: number): string => `takes ${days(d)}`,
  heal: { title: "Lie still", gives: (n: number): string => `+${n} blood` }, further: { title: "Make a part better", line: `One part, in one of two ways. ${ON}` }, grow: { title: "Grow a new part", line: (n: number): string => `One of ${n} of your own, better already. You see them once the time is spent.` }, leave: "Go on",
} as const;
export const GRAVES = {
  title: "A wreck field", held: (held: number, all: number): string => `${held} of ${all} hands full`, done: "Take them", /** What is taken hangs in her hands already (asked for so, 2026-12-23). */ on: "Go on", nothing: "Take nothing", lift: "Lift", down: "Put down",
  overboard: (n: number): string => `${n === 1 ? "one cubicle" : `${n} cubicles`} too few: you say what is cut loose`,
  behind: (n: number): string => `${boxes(n)} ${n === 1 ? "stays" : "stay"} here: no cubicle is free`,
} as const;
export const SIGNAL = { leave: "Go on", /** Beside choices, "Go on" did not say that it takes none of them (2026-12-23). */ none: "None of these" } as const;
export const SEAM = {
  /** Said beside the lights as an act ends: her blood had gone up and nothing told why (reported 2026-12-26). */
  mends: (n: number): string => `On the way ${n} blood comes back.`, on: "Go on",
  /** The end of an act is a picture and the count of what came this far (asked for so, 2026-12-23). */
  brings: (n: number): string => `${boxes(n)} aboard`,
  /** Beside the lights of the city as the first act ends: what is left, and what the containers aboard are worth there (asked for so, 2026-12-23). */
  left: (n: number): string => `${lights(n)} left.`,
  lights: (n: number, more: number): string => (n === 0 ? "No container is aboard to light more." : `The ${n === 1 ? "container" : boxes(n)} aboard will light ${more} more.`),
} as const;
/** She has landed outside the city and unloaded, and the enemy sends its flagship: the plain page until the comic hangs its two there (asked for so by the owner, 2026-12-26). */
export const ARRIVAL = {
  title: "Outside Viviston",
  /** For one whose run was saved in the middle of that battle in a build before (these words asked for so, 2026-12-26). */
  again: "The battle has changed since you left. It starts over here.",
  unloads: (cargo: number, before: number, after: number): string => { const is = (n: number): string => (n < 0 ? `${-n} black` : `${n} lit`); return cargo === 0 ? `You have nothing to unload. The city has ${after < 0 ? `${-after} of its lights black` : litOr(after)}.` : `You unload ${boxes(cargo)}. ${cargo === 1 ? "It puts" : "Each puts"} one light on: ${is(before)}, now ${is(after)}.`; },
  keeps: (cargo: number): string => (cargo === 0 ? "" : "The empty containers stay with you. They still stop a blow, and you can throw them."),
  comes: (name: string): string => `The enemy has seen you, and sends its flagship: ${name}.`,
  /** What the lights are worth as she lands, said there and on the map at the last stop (asked for so by the lead, 2026-12-27). */
  first: (n: number): string => (n === 0 ? `With fewer than ${PER} lights the city can't strike first.` : `The city strikes it first${n === 1 ? "" : n === 2 ? ", twice" : ", three times"}: ${n === 1 ? "a quarter" : n === 2 ? "half" : "three quarters"} of its hull is gone before your first turn.`),
  fight: "Fight",
} as const;
/** The battle over the city (the owner's rules, 2026-12-26). */
export const BATTLE = {
  swarmers: (n: number): string => (n === 1 ? "Swarmer" : "Swarmers"),
  who: { title: "Swarmers", line: fill("The people of Viviston come out to help you, one for every {each:word} lights. Send them to a ship, a wound or you. Those it doesn't need go to the others.", { each: EACH }) },
  /** `takes`: so many hold it by themselves; null: nothing holds it. `go`: so many of `n` go there. Three of five sent all to a ship that lacked 1 grip, and waited for the rest to go elsewhere (found 2026-12-26). */
  ship: (n: number, takes: number | null, go: number): string => `${takes === null ? "Nothing holds this ship." : `It takes ${takes} Swarmers to hold this ship: they count as if no hand of yours were on it.`} ${go >= n ? (n === 1 ? "The one you have goes to it." : `${n === 2 ? "Both" : `All ${n}`} go to it, and none to another.`) : `${go} go to it, and the other ${n - go} spread over the other ships.`} Each squeezes for 1.`,
  /** At the few that are on a ship, a wound or her, beside what they do there. */
  press: "Press to send all your Swarmers somewhere else.",
  out: { title: "Puts lights out" },
  wound: "As many as it takes close that wound. The others spread over your other wounds, then over the ships. Each on you gives 1 blood.",
  her: "They spread over all your wounds, then give you the blood you lack, 1 each. The rest go to the ships.",
  you: "You",
  /** Why nothing comes of it: they go there now, or she has neither a wound nor blood to win back. Two were let go of on her and nothing was said (reported 2026-12-27). */
  already: "They go there now.", whole: "You have no wound, and all your blood. They can't help you now.",
  // These words (asked for so, 2026-12-26).
  theirs: { title: "Their Swarmers", line: (n: number): string => `As this turn ends they take ${n} blood and open a wound of ${n} somewhere at random. It can't be blocked.` },
  /** Said once each, in the first and in the second turn of the first such battle. */
  /* "one thing each turn" was said, and then they went to several (a player, 2026-12-27) */ first: fill("Every {each:word} lights are one Swarmer for you. Send them to a ship, a wound or you. Those it doesn't need go to the others.", { each: EACH }),
  /** The two ways to win, in sight for the whole battle: one had broken his ship and did not know whether that wins, and another had won by the lights without knowing it (asked for so, 2026-12-27). */
  wins: (kind: string): string => `Break ${kind === "talok" ? "his ship" : kind === "appeal" ? "all of its ships" : "Absolute itself"} or light all ${WHOLE}: either wins.`,
  city: "As each turn ends more lights come on by themselves, and the more are lit, the more come on. Each loose ship puts one out.",
  /** The city's strike, as it comes in the middle of the battle: two of four took it for their own hands (2026-12-27). `at`: the mark it has reached; undefined: before the first turn. */
  strikes: (at: number | undefined): string => (at === undefined ? "The city strikes first" : `${at} lights: the city strikes`),
  /** On the ship, in the turn before. */
  willStrike: (n: number, at: number): string => `As this turn ends the city reaches ${at} lights, and strikes this ship for ${n}.`,
  /** At its lights: what comes on by itself, and what the ships put out. */
  comesOn: (n: number): string => `As this turn ends ${lights(n)} ${n === 1 ? "comes" : "come"} on by itself: 1 a turn${GROWTH.slice(1).map((g) => `, ${g.by} from ${g.from} lights on`).join("")}.`.replace("come on by itself", "come on by themselves"),
  goesOut: (n: number): string => (n === 1 ? "One loose ship puts a light out as this turn ends. Caught, it puts out none." : `${n} go out as this turn ends, 1 for each loose ship. One you catch puts out none.`),
  none: "No Swarmers. With so few lights nothing grows.",
  lights: (itsShips: boolean): string => `At ${STORMS.slice(0, -1).join(", ")} and ${STORMS.at(-1)} the city strikes ${itsShips ? "the Appeal's ships" : "the flagship"}, at ${WHOLE} you have won. With all ${WHOLE} black it has fallen.`,
  /** Whoever puts lights out by name, for that is whom one catches: how quickly they went was not seen (asked for so, 2026-12-27). */
  grows: (by: number, out: readonly { readonly name: string; readonly n: number }[]): string => `As this turn ends ${lights(by)} ${by === 1 ? "comes" : "come"} on${out.length === 0 ? "." : `, and ${lights(out.reduce((n, x) => n + x.n, 0))} ${out.length === 1 && out[0]!.n === 1 ? "goes" : "go"} out: ${out.map((x) => `${x.name} ${x.n}`).join(", ")}. A ship you catch puts out none.`}`,
  /** Above her blood in the battle over the city. */
  count: "The lights of Viviston",
  blackens: (by: number): string => `As this turn ends ${by} more ${by === 1 ? "turns" : "turn"} black.`,
  still: "Nothing changes as this turn ends.",
  /** What he is ready for, on his ship; behind the arrow what he will be ready for next turn; and that he is hurt more now. */
  ready: { threw: "throwing", held: "holding ships", kept: "guarding" }, readyFor: "Ready for", /** What that is, under it: three hands were laid on him for nothing before a finger on the sign said why (2026-12-27). */ means: { threw: "He catches the first thing you throw.", held: "Your squeezes do nothing.", kept: "He strikes the bays you leave open." }, next: (what: string): string => `Next turn: ${what}.`,
  /** And at the hand, before it is let go of: what is lost. */
  lost: { threw: "He's ready for that. He catches it, and it comes back next turn.", held: "He's ready for that. The squeeze does nothing.", kept: "He's ready for that. His blow goes to another bay." }, /** Where that is pointed at, behind what it does. */ otherwise: "Do something else most this turn, and whatever hurts his ship hurts it twice as much.", hurt: (times: number): string => `hurt ×${times}`,
  /** What Talok says, once, at half his hull (asked for so, 2026-12-26). */
  there: "There you are.",
  /** What a ship that comes back did when it was met before (asked for so, 2026-12-26). */
  record: (turns: number | null, blood: number): string => [turns === null ? "" : s(turns, "turn"), blood > 0 ? `${blood} blood` : ""].filter((q) => q !== "").join(", "),
  shades: (n: number): string => `It is loose: as the turn ends it puts out ${lights(n)}. Caught, it puts out none.`,
} as const;
export const END = {
  won: "Delivered", lost: "Lost", fallen: "Viviston has fallen",
  /** How far she got, as the mark of the run says it. */
  where: (act: number, day: number): string => `on day ${day}, in ${amid(CHART.act[act - 1] ?? "")}`,
  /** The button that keeps the run in this browser; once it is kept, the way to its page; and where the browser has no room (asked for so, 2026-12-24). */
  keep: { /* "Keep this run" said nothing to three of four (2026-12-27) */ keep: "Keep it to look at later", open: "Open this run", file: "Save as a file" },
  /** Under her small picture. */
  before: "As you set out",
  /** 2026-12-22: "it does not say how near it was, which is what I want to know most". */ lostLine: (who: string, near: { readonly left: number; readonly of: number; readonly ships?: true } | null): string => `Against ${amid(who)}.${near === null ? "" : near.ships ? ` It had ${near.left} of ${near.of} ships left.` : ` It had ${near.left} of ${near.of} left.`}`,
  /** Those that she set down as she landed, before the last battle: "3 containers arrived" was held against the 2 that the bar had shown in it (a player, 2026-12-28). */
  arrived: (n: number): string => `${boxes(n)} unloaded in the city`, carried: (n: number): string => `${boxes(n)} lost with you`, lights: (n: number): string => (n < 0 ? `${s(-n, "light")} black` : n === WHOLE ? `${lights(n)} lit, all of them` : `${lights(n)} still lit`),
  /** After a battle that was won every one of them is lit again, and here is how many had held until then: "19 lights still lit" stood under a city that was free (a player, 2026-12-28). */
  held: (n: number): string => (n < 0 ? `${s(-n, "light")} black at the end` : n === WHOLE ? `${lights(n)} lit, all of them` : `${lights(n)} held to the end`),
  aboard: "Still aboard", nobody: "Nobody", again: (hard: boolean): string => `Once more, ${hard ? "Hard" : "Regular"}`, fresh: (hard: boolean): string => `New run, ${hard ? "Hard" : "Regular"}`,
  bled: (n: number, wounds: number, /** Of that, out of the wounds; the rest was blows. */ open = n): string => (wounds === 0 ? `You lost ${n} blood on the last turn.` : ((out: string) => (open === n ? `You bled ${n} on the last turn, ${out}.` : `You lost ${n} blood on the last turn, ${open} of it ${out}.`))(wounds === 1 ? "out of one wound" : `out of ${wounds} wounds`)), title: "Title", /** `where` she was lost; null when she arrived. */ days: (n: number, where: string | null): string => `${n === 1 ? "day" : "days"}, ${where === null ? "to Viviston" : `as far as ${where}`}`,
} as const;
export const HER = { title: "Your parts", hint: "Right-click a part to see both ways it can grow.", deck: (n: number, away: number): string => `${n} parts${away === 0 ? "" : `, and ${away} away`}`,
  /** Under one that is not with her. */
  back: (n: number): string => `Away. Back in ${days(n)}.` } as const;
export const PAIR = { now: "Now", own: "Better, one way", metal: "Better, the other way", none: "It cannot be made better." } as const;
export const FIGHT = { end: { title: "End the turn", line: "Then the ships do what they show." },
  /** From the turn on which each end of a turn puts a light out, the button says so, and what that costs (asked for so by the lead, 2026-12-22). */
  dims: { mark: "A light goes out", line: "Then the ships do what they show, and a light of Viviston goes out." },
  /** One hand's act taken back by itself, as UNDO and a run told again name it. */
  back: (hand: string): string => `${hand}: its act taken back`,
  // These titles were asked for so by the lead, 2026-12-22.
  take: { title: "Take what you hold", line: "What your hands hold comes along. The rest is lost." },
  /** Containers in her hands that no cubicle is free for: that was said only when they were gone (a player, 2026-12-28). */
  stays: (n: number): string => `${n === 1 ? "One container finds" : `${n} containers find`} no cubicle`,
  full: (n: number): string => `No cubicle is free for ${n === 1 ? "one container" : `${n} containers`}: ${n === 1 ? "it is" : "they are"} left behind.`,
  /** Under a button that says what comes next, where nothing she holds pays. */
  none: "Nothing is left to take.",
  in: { title: "Go in", line: "The last ship is broken." }, /** On the button of a turn that wins: what still bleeds comes first (reported 2026-12-24). */ /* with the number alone it was read as what the button asks for (2026-12-26) */ bleeds: (n: number): string => `Your wounds bleed ${n} first`, lost: { title: "This kills you", line: "Too little blood is left for the end of this turn. Hold a wound, or stop a blow." },
  /** Her wounds alone kill her, before a ship strikes: one closed them with nine orders and died of the blows (a player, 2026-12-27). */
  bled: { title: "Your wounds kill you", line: (n: number, has: number): string => `They bleed ${n} before the ships strike, and you have ${has}. If you live through that, the blows still land.` },
  /** The battle over the city ends by its lights with this turn (the owner's rules, 2026-12-26). */
  lit: { title: "This wins", line: `As this turn ends all ${WHOLE} lights of Viviston are lit.` }, falls: { title: "Viviston falls", line: `As this turn ends all ${WHOLE} lights are black. Only breaking the last ship now stops it.` } } as const;
export const SAID = {
  blood: (n: number): string => (n > 0 ? `${n} blood back` : `${-n} blood lost`),
  behind: (n: number): string => `${boxes(n)} found no cubicle and ${n === 1 ? "was" : "were"} left behind.`,
  containers: (n: number): string => (n > 0 ? `${boxes(n)} taken on` : `${boxes(-n)} gone`),
  days: (n: number): string => `${days(n)} went by`, stronger: (n: number, name: string): string => (n === 1 ? `${name} got stronger` : `${n} parts got stronger`), relit: (n: number): string => `${lights(n)} came on for what you brought`,
  joined: (name: string): string => `${name} joined`, home: (name: string): string => `${name} was left there`, overboard: (name: string): string => `${name} was cut loose`, furthered: (name: string): string => `${name} got better`,
  out: (name: string): string => `${name} went off`, back: (name: string): string => `${name} is back`,
  aboard: (name: string): string => `${name} came aboard`, refused: (name: string): string => `${name} stayed behind`, off: (name: string): string => `${name} got off`, arm: (name: string): string => `Another arm: ${name}`,
  fight: (name: string): string => `A fight: ${name}`, won: (name: string): string => `Beaten: ${name}`,
} as const;
