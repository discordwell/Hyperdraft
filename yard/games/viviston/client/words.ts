// Every word the pages say of themselves. Names and sentences of the game's things are in `content/`.

import type { No } from "../rules/observe.ts";
import type { DealKind, StopKind, Unasked } from "../rules/types.ts";

export const TITLE = "HOLD FAST";
const s = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const days = (n: number): string => s(n, "day");
export const boxes = (n: number): string => s(n, "container");
export const hands = (n: number): string => s(n, "hand");
export const lights = (n: number): string => s(n, "light");

export const TITLE_WORDS = {
  hook: "You are a freighter made of four hundred people, and you have a delivery for a city under siege.",
  fresh: "New run",
  regular: { title: "Regular", line: "The siege strikes more softly." },
  hard: { title: "Hard", line: "The game as it is meant." },
  go: { title: "Continue", line: "Go on with the run you left." },
  waits: (hard: boolean, act: number, day: number): string => `${hard ? "Hard" : "Regular"}, act ${act}, day ${day}`,
  wiki: { title: "The wiki", line: "Every part, person, ship and stop, with the odds." },
  settings: { title: "Settings", line: "Speed, motion and sound." },
  sure: "You have a run under way. Start over?",
  yes: "Start over",
  no: "Keep it",
} as const;

export const BAR = {
  blood: { title: "Blood", line: "At nothing she dies. Eating wrecks brings it back, and so does the drift." },
  racks: { title: "Racks", line: "Each holds a container, or a part that joined her. A new part takes a free one. When none is free, you say what is cut loose for it." },
  // The lead, 2026-12-22: the lights say both ways in numbers, what each does for us and what fewer of them cost.
  lights: { title: "Lights", line: (n: number, dark: number): string => (n <= 0 ? `No light of Viviston is left. None burns the last ship for us, and each day costs ${dark} blood.` : `${lights(n)} of Viviston. In the last fight each burns the last ship for 1, every turn. One goes out each day.`) },
  // The lead, 2026-12-22: "The siege tightens", with these marks and this effect: the mark we are past, and the next.
  siege: (marks: readonly { readonly lights: number; readonly harder: number }[]): string => `The siege tightens: ${marks.map((m, i) => `with ${m.lights === 0 ? "none" : `${m.lights} or fewer`}${i === 0 ? " their blows are" : ","} ${m.harder} larger`).join("; ")}.`,
  // The lead, 2026-12-22: "their shots +2", apart from the lights, which are ours.
  shots: (n: number): string => `their blows +${n}`,
  day: "Day",
  her: { title: "Her", line: "All of her: every part, and both ways it can grow." },
  wiki: { title: "The wiki", line: "Every part, person, ship and stop, with the odds." },
  sound: { on: { title: "Sound is on", line: "Press for silence." }, off: { title: "Sound is off", line: "Press to hear her." } },
  settings: { title: "Settings", line: "Speed, motion and sound." },
  rack: { container: "A container", nothing: "A free rack" },
  more: (n: number): string => `${n} more aboard`,
} as const;

/** A name in the middle of a sentence. */
const amid = (name: string): string => name.replace(/^(An?|The) /, (x) => x.toLowerCase());
export const UNDO = { word: "Undo", yet: "Nothing to undo", kept: "You saw something new", can: { title: "Undo", line: "Takes back the last thing you did." } } as const;

export const WHY: Readonly<Record<No, string>> = {
  racks: "No rack is free.",
  containers: "Too few containers.",
  whole: "Her blood is full.",
  hands: "Too few free hands.",
  grown: "Nothing in her can grow further.",
  done: "Done.",
  price: "She cannot pay that.",
  nothing: "It would change nothing now.",
  blood: "The city is dark, and those days would cost her more blood than she has to give.",
};

// A line says what one gets or risks there, and nothing else (asked for so, 2026-12-23).
export const STOPS: Readonly<Record<StopKind, { readonly name: string; readonly line: string }>> = {
  gate: { name: "The way in", line: "" },
  fight: { name: "A fight", line: "A part, blood or a container for each wreck you hold." },
  hard: { name: "A prison ship", line: "A hard fight. Its prisoner may come aboard." },
  port: { name: "A dock", line: "For containers: parts, blood, surgery, a person. One part may go home." },
  quiet: { name: "The drift", line: "Heal, grow, or grow further. It takes days." },
  lifeboat: { name: "Escape pods", line: "Three people. One of them comes aboard." },
  graveyard: { name: "A wreck field", line: "Parts and other finds. Take what you can hold." },
  signal: { name: "A signal", line: "Two or three choices, each with a price." },
  // The lead, 2026-12-22: one name for the end of an act, here and in the wiki, with the ship's own name under it.
  boss: { name: "The way out", line: "One ship lies across it. Beaten, it pays one more arm." },
};
/** The end of the last act is no way out: it is where we are going (the lead, 2026-12-22). */
export const BERTH = "The berth", BERTH_LINE = "The last ship lies across it. The run ends there.";

export const CHART = {
  act: ["The Approach", "The Cordon", "The Shadow"],
  // The lead, 2026-12-22: by the city the count, and the one line that says whose lights they are.
  city: (n: number): string => `Viviston, ${lights(n)}`,
  fires: (n: number): string => (n <= 0 ? "None is left to burn the last ship for us." : n === 1 ? "It burns the last ship for us." : "Each burns the last ship for us."),
  first: (name: string): string => `The way there passes ${name}. She stops there first.`,
  arrive: (n: number): string => (n === 0 ? "no days" : days(n)),
  left: (n: number): string => `${lights(n)} left`,
  // The lead, 2026-12-22: "6 lights, and 4 for what we carry".
  relit: (n: number): string => `and ${n} for what we carry`,
  bleeds: (n: number): string => `No light is left to lose: it costs ${n} blood instead.`,
  dark: (n: number): string => `The city is dark. Every day costs ${n} blood now.`,
  harder: (n: number): string => `and their blows are ${n} larger`,
  /** Of a prison ship. Of the runs that fought one, the worst tenth lost 23 to 60 of 70 blood, by which one it was (players/run.ts). */
  hits: "It strikes hard, and can take half our blood.",
  // Asked for by the lead, 2026-12-22: what a day in the drift gives, and at the last ship its hull and what the city fires.
  /** `lacks`: what she could still take when she gets there. */
  heals: (n: number, lacks: number): string => (lacks <= 0 ? `A day there gives ${n} blood. We lack none.` : lacks < n ? `A day there gives ${n} blood. We lack ${lacks}.` : `A day there gives ${n} blood.`),
  hull: (n: number): string => `It has ${n} hull.`,
  with: (n: number): string => (n <= 0 ? "If we go now, no light is left to burn the last ship with." : `If we go now, the city burns the last ship for ${n} a turn.`),
  carries: "May carry",
  each: "Each wreck you hold",
  shows: (n: number): string => `graft one of ${n} parts`,
  eat: (n: number): string => `or eat it: ${n} blood`,
  strip: (n: number, also: boolean): string => `${also ? "and" : "or"} strip it: ${boxes(n)}`,
  person: "Somebody asks to come aboard.",
  arm: "She grows another arm.",
  go: "Go",
  sheet: (hard: boolean, act: number): string => `${hard ? "Hard" : "Regular"}, act ${act}`,
  point: "Each stroke across a way is a day. Point at a stop to see the way there.",
} as const;

export const WRECKS = {
  title: (n: number): string => (n === 0 ? "Her hands are empty" : n === 1 ? "She holds a wreck" : `She holds ${n} wrecks`),
  /** What to do here, and with what. */
  choose: (n: number, feasts: boolean): string => `${n === 1 ? "Choose one" : "Choose one for each"}: ${feasts ? "graft a part, or eat it and strip it" : "graft a part, eat it, or strip it"}.`,
  graft: "Graft",
  eat: "Eat",
  strip: "Strip",
  gives: { eat: (n: number): string => `+${n} blood`, strip: (n: number): string => `+${boxes(n)}` },
  fate: { graft: "grafted", eat: "eaten", strip: "stripped" },
} as const;

export const ROOM = {
  takes: (n: number): string => `A part takes a rack for good. ${n === 1 ? "One is" : `${n} are`} free.`,
  overboard: "No rack is free. You say what is cut loose for it.",
  title: "What goes?", waits: (name: string): string => `${name} needs a rack, and none is free. What you press is cut loose.`, lost: "We hold more than she has racks for. What you press is cut loose.", goes: "Cut loose", container: "A container",
} as const;

/**
 * Somebody asks to come aboard, or some of whom one may: `n` of them. Where all may be left (`refuse`), nobody is a choice like any
 * of them. In a lifeboat one can always be had for nothing, and the word is not there. (Asked for so, 2026-12-23.)
 */
export const ABOARD = {
  title: { lifeboat: "Escape pods", hard: "Somebody was locked up in there", boss: "Somebody was locked up in there", signal: "Somebody asks to come aboard" } satisfies Readonly<Record<Unasked, string>>,
  under: (from: Unasked, n: number, refuse: boolean): string => `Take ${n === 1 ? "them" : "one of them"}${refuse ? ", or nobody" : ""}.${!refuse && n === 1 ? "" : " Whoever we leave, we don't meet again."}${from === "signal" ? " What we paid stays paid." : ""}`,
  does: "Does", costs: "Costs", nothing: "Nothing.",
  yes: (name: string): string => `${name} comes aboard`,
  nobody: { act: "Nobody comes aboard", name: "Nobody", was: "we go on as we are", says: { lifeboat: "We leave them their pod, and what's in it.", hard: "We leave the door open, and go.", boss: "We leave the door open, and go.", signal: "We say no, and go." } satisfies Readonly<Record<Unasked, string>> },
} as const;
export const ARM = {
  title: "She grows another arm",
  /** `more`: each of them brings a hand more every turn; those of the second boss have their own rules for that, on their cards. */
  under: (arms: number, more: boolean): string => { const nth = ["fifth", "sixth", "seventh", "eighth"][arms - 5] ?? `${arms}th`; return more ? `A ${nth} arm, and a hand more each turn. The ${nth} to come sits there, or swaps with any empty one.` : `A ${nth} arm. An empty hand moves into it for nothing, if it fits.`; },
} as const;
export const PARTS = { grow: "What shall we grow?", signal: "Take one", none: "None of them" } as const;
export const FURTHER = {
  title: "What grows further?", ways: "Which way?", own: "Our own way", metal: "The metal's way",
  /** Before the names of the two ways, under a part that is pointed at. */
  can: ["Can grow further into", "or into"],
  pays: (d: number, price: number): string => [d > 0 ? `It takes ${days(d)}` : "", price > 0 ? `${d > 0 ? "and costs" : "It costs"} ${boxes(price)}` : ""].filter((x) => x !== "").join(" ") + (d > 0 || price > 0 ? "." : ""),
} as const;
export const HOME = { title: "Who goes home?", frees: "One that joined us on the way leaves its rack free. The ones from the start never had a rack.", bye: "Goodbye" } as const;
export const PORT = {
  title: "A dock", leave: "Undock",
  // It stands under the trader's name and has no verb: some of them are one ("The Nerve Surgeon") and some are many ("The Volunteers").
  wants: (n: number, for_: DealKind): string => `${boxes(n)} for ${{ part: "a part", person: "a passage", surgery: "an operation", blood: "blood" }[for_]}`,
  /** What came of a deal that is done. */
  done: { part: "Paid. It joined us.", person: "Paid. Came aboard.", surgery: "Paid.", blood: "Paid." } satisfies Readonly<Record<DealKind, string>>,
  home: { title: "Somebody goes home", wants: "for nothing", done: "Done.", name: "One part leaves", line: "It leaves us here for good, and a rack it had is free again. Only one can go.", gone: { name: "It went home", line: "For good. Nobody else goes here." } },
  surgery: "One part grows further", surgeryIs: "Whichever we say, one of its two ways.", surgeryGone: { name: "One part grew further", line: "It's sore, and rather pleased with itself." },
  blood: (n: number): string => (n > 0 ? `+${n} blood` : "Blood"), bloodIs: (to: number, most: number): string => `That makes ${to} of ${most}.`, bloodFull: (n: number): string => `As much as ${n}, for somebody who lacks it.`, bloodGone: "They gave what they had, and sat down for a bit.",
} as const;
export const QUIET = {
  title: "The drift", costs: (d: number): string => `takes ${days(d)}`,
  heal: { title: "Lie still", gives: (n: number): string => `+${n} blood` }, further: { title: "Grow further", line: "One part, one of two ways." }, grow: { title: "Grow", line: (n: number): string => `One of ${n} parts of our own.` }, leave: "Go on",
} as const;
export const GRAVES = {
  title: "A wreck field", held: (held: number, all: number): string => `${held} of ${all} hands full`, done: "Take them", nothing: "Take nothing", lift: "Lift", down: "Put down",
  overboard: (n: number): string => `${n === 1 ? "one rack" : `${n} racks`} too few: you say what is cut loose`,
  behind: (n: number): string => `${boxes(n)} ${n === 1 ? "stays" : "stay"} here: no rack is free`,
} as const;
export const SIGNAL = { leave: "Go on", /** Beside choices, "Go on" did not say that it takes none of them (2026-12-23). */ none: "None of these" } as const;
export const SEAM = {
  after: ["", "The Approach is behind us", "The Cordon is behind us"],
  mends: (n: number): string => `+${n} blood`, on: "Go on",
  lastMeeting: "Somebody's in our berth", provostHands: "Built for nine hundred",
} as const;
export const END = {
  won: "Delivered", lost: "Lost",
  wonLine: "Viviston has let us in, and somebody is at the dock counting containers.",
  /** Player seven, 2026-12-22: "it does not say how near it was, which is what I want to know most". */ lostLine: (who: string, near: { readonly left: number; readonly of: number } | null): string => `Against ${amid(who)}.${near === null ? "" : ` It had ${near.left} of ${near.of} left.`}`, beat: (who: string, n: number): string => `We got past ${amid(who)} with ${n} blood left.`,
  arrived: (n: number): string => `${boxes(n)} arrived`, carried: (n: number): string => `${boxes(n)} still in her racks`, lights: (n: number): string => `${lights(n)} still lit`, thrown: (n: number): string => `${boxes(n)} thrown, or struck`,
  aboard: "Still aboard", nobody: "Nobody but us", home: "Parts gone home", again: (hard: boolean): string => `Once more, ${hard ? "Hard" : "Regular"}`,
  bled: (n: number, wounds: number): string => `We bled ${n} on the last turn${wounds === 0 ? "" : wounds === 1 ? ", out of one wound" : `, out of ${wounds} wounds`}.`, title: "Title", /** `where` she was lost; null when she arrived. */ days: (n: number, where: string | null): string => `${n === 1 ? "day" : "days"}, ${where === null ? "to Viviston" : `as far as ${where}`}`, day: (n: number): string => `Day ${n}`,
} as const;
export const HER = { title: "Her", close: "Close", hint: "Right-click a part to see both ways it can grow.", deck: (n: number): string => `${n} parts`, people: "Aboard", arms: "Arms", from: { start: "with her from the start" } } as const;
export const PAIR = { now: "Now", own: "Grown our way", metal: "Grown the metal's way", none: "It does not grow further." } as const;
export const FIGHT = { end: { title: "End the turn", line: "Then they do what they said they would." },
  /** From the turn on which each end of a turn puts a light out, the button says so, and what that costs (asked for so by the lead, 2026-12-22). */
  dims: { mark: "A light goes out", line: (last: boolean): string => `Then they do what they said they would, and a light goes out in Viviston. That's one mirror fewer to burn them with${last ? "" : " in the last fight"}.` },
  // These titles were asked for so by the lead, 2026-12-22.
  take: { title: "Take what we hold", line: "They're all gone. What our hands hold comes along, and the rest drifts off." },
  in: { title: "Go in", line: "There's nobody left in the way." }, lost: { title: "This ends us", line: "We've not enough blood left to see the end of the turn. Hold a wound, or get out of the way of something." }, note: "A plain stand-in: the real fight goes here." } as const;
export const SAID = {
  blood: (n: number): string => (n > 0 ? `${n} blood back` : `${-n} blood lost`),
  behind: (n: number): string => `${boxes(n)} found no rack. We left ${n === 1 ? "it" : "them"} where somebody will find ${n === 1 ? "it" : "them"}.`,
  containers: (n: number): string => (n > 0 ? `${boxes(n)} taken on` : `${boxes(-n)} gone`),
  days: (n: number): string => `${days(n)} went by`, relit: (n: number): string => `${lights(n)} came on again for what we carry`,
  joined: (name: string): string => `${name} joined`, home: (name: string): string => `${name} went home`, overboard: (name: string): string => `${name} was cut loose`, furthered: (name: string): string => `${name} grew further`,
  aboard: (name: string): string => `${name} came aboard`, refused: (name: string): string => `${name} stayed behind`, arm: (name: string): string => `Another arm: ${name}`,
  fight: (name: string): string => `A fight: ${name}`, won: (name: string): string => `Beaten: ${name}`,
} as const;
