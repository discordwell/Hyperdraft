// The events of the Site as the wiki lists them (packages/wiki/src/entries.ts `EventEntry`): each room an Unknown may be,
// with everything one can do there and what it pays, the storeroom after the first fight, and the kinds of stop on the map.
// The owner, 2026-12-24: "Events are a section of every wiki, each with all its choices."
//
// Every number, name and prize is read from the pack: a room's things and rungs, its bonus, the economy, the map's plan.

import type { CaseDef, CaseId } from "../../../packages/core/src/index.ts";
import { relicText } from "../../../packages/core/src/index.ts";
import type { Address, EventEntry, EventKind, StopEntry, Way } from "../../../packages/wiki/src/entries.ts";
import { KINDS } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { caseDataOf, hidersIn } from "../mechanics/cage/data.ts";
import { asksNothingIn } from "../mechanics/cage/foes/index.ts";
import { stepOf } from "../mechanics/cage/steps.ts";
import { numberWord } from "../mechanics/cage/words.ts";
import type { OneHand, Rung } from "../mechanics/types.ts";
import { bossHeals } from "./pack.ts";
import { firstHit, mapStops, prizeOf, runParts, stepPays, theName } from "./parts.ts";

const { cases, enemies, firstChoice, relics } = game.content;
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const foe = (id: string): Address => `e:${id}`;
/** A thing as a sentence names it: "the Researcher", "SCP-650". */
const thing = (id: string): string => theName(enemies[id as keyof typeof enemies]!.name);
const things = (c: CaseDef): string[] => c.enemies.map((s) => s.enemy as string);
/** Who is in a room, each kind once: "SCP-1507 (two of them) and Law's Left Hand". */
const whoIn = (ids: readonly string[]): string =>
  and([...new Set(ids)].map((id) => { const n = ids.filter((x) => x === id).length; return n === 1 ? thing(id) : `${thing(id)} (${numberWord(n)} of them)`; }));
/** An event of a later act is behind one press until the player has reached it. */
const waits = (act: number): Pick<EventEntry, "waits"> => (act > 1 ? { waits: { act } } : {});

// ---- rooms one hand long ---------------------------------------------------------------------------------------------

const prize = (r: Rung): string => cap(prizeOf(r));

function rung(r: Rung, inside: number): Way {
  if (typeof r.at === "string") return { name: `Shut in ${thing(r.at)}`, gives: prize(r), leads: [foe(r.at)] };
  if (typeof r.at === "object") return { name: `Shut the door on a push of ${r.at.push}`, gives: prize(r) };
  return { name: `Shut in ${numberWord(r.at)}${inside === 0 ? "" : `, the ${numberWord(inside)} in your cage counted`}`, gives: prize(r) };
}

function oneHand(c: CaseDef, { bars, inside = 0, dreams = 0, rungs }: OneHand, plain: readonly string[]): Omit<EventEntry, "id" | "name"> {
  const ids = things(c), outside = ids.slice(inside);
  const byPush = rungs.some((r) => typeof r.at === "object"), copies = rungs.some((r) => r.pays.pays === "copy");
  const still = [...new Set(ids)].filter((id) => asksNothingIn(id, { plain }));
  const text = [
    inside === 0
      ? `You play one hand, and the room is over. ${cap(whoIn(ids))} are asleep, and ${numberWord(bars)} bars already stand in your cage.`
      : `You play one hand, and the room is over. ${cap(whoIn(ids.slice(0, inside)))} are in your cage already, with ${bars === 0 ? "just the bars that hold them" : `the bars that hold them and ${numberWord(bars)} more`}. ${cap(whoIn(outside))} are asleep outside.`,
    ...(dreams === 0 ? [] : [`${cap(thing(outside[0]!))} is having a bad dream, with ${dreams} Fright on it already.`]),
    ...(byPush ? ["Your noise makes everything in your cage push harder, and here that wins the prizes, so long as your bars hold."] : []),
    ...(copies ? ["You see which card you would get a second of before the door shuts."] : []),
  ];
  const note = [
    `As the door shuts, the hardest of those awake outside your cage hits you once: ${and(outside.map((id) => `${thing(id)} for ${firstHit(game, id)}`))}.`,
    ...(byPush || inside > 0 ? ["If the cage bursts, everything in it hits you once, and you win nothing."] : []),
    ...(still.length === 0 ? [] : [`${still.length === new Set(ids).size ? "Nothing in here follows its own page's rule" : `${cap(and(still.map(thing)))} ${still.length === 1 ? "doesn't follow its own page's rule here" : "don't follow their own pages' rules here"}`}: only Fright and push count.`]),
  ];
  return {
    kind: "one-hand", act: c.act, ...waits(c.act), pic: foe(outside.at(-1)!), text: text.join(" "),
    ways: [...rungs.map((r) => rung(r, inside)), { name: inside === 0 ? "Leave them all asleep" : "Frighten nothing", gives: "You walk on and lose nothing" }],
    note: note.join(" "),
  };
}

// ---- the fights an Unknown may be ------------------------------------------------------------------------------------

function fight(c: CaseDef): Omit<EventEntry, "id" | "name"> {
  const ids = things(c), hiders = [...hidersIn(game, c.id)], step = stepOf(game, c.id);
  const bonus: readonly Way[] = step === null ? [] : [{ name: step.name, asks: bare(step.does), gives: cap(stepPays(game, step.pays)) }];
  return {
    kind: "fight", act: c.act, ...waits(c.act), pic: foe(ids.at(-1)!),
    text: `A fight with ${whoIn(ids)}.${hiders.length === 0 ? "" : ` ${cap(and(hiders.map(thing)))} ${hiders.length === 1 ? "hides: its intent shows" : "hide: their intents show"} once a card is aimed at it.`}`,
    ways: [{ name: "Win the fight", gives: "Prize money for each cell, and one of a few cards", leads: [...new Set(ids)].map(foe) }, ...bonus],
  };
}
/** A bonus's words without the full stop: the page sets a price before what it buys. */
const bare = (s: string): string => s.replace(/\.$/, "");

const unknown = (id: CaseId): EventEntry => {
  const c = cases[id]!, { oneHand: hand, plain } = caseDataOf(game, id);
  return { id: c.id, name: c.name, ...(hand === undefined ? fight(c) : oneHand(c, hand, plain ?? [])) };
};

// ---- the storeroom ---------------------------------------------------------------------------------------------------

/** The three lockers after the first fight: each of the trophies that may lie in them is a choice. */
function storeroom(): EventEntry[] {
  const from = firstChoice?.relics ?? [];
  if (firstChoice === undefined || from.length === 0) return [];
  const sure = (firstChoice.sureRelics ?? []).map((id) => relics[id]!.name);
  return [{
    id: "storeroom", name: "Low security storeroom", kind: "storeroom", act: 1, pic: "section/relics",
    text: `${cap(numberWord(firstChoice.drawRelics ?? from.length))} lockers stand open, with ${numberWord(firstChoice.drawRelics ?? from.length)} of these ${numberWord(from.length)} trophies in them.${sure.length === 0 ? "" : ` At least one of them is ${sure.slice(0, -1).join(", ")} or ${sure.at(-1)}.`}`,
    ways: [...from.map((id): Way => ({ name: relics[id]!.name, gives: relicText({ game, combat: null }, relics[id]!), leads: [`r:${id}`] })), { name: "Leave them", gives: "Nothing" }],
  }];
}

export const events: readonly EventEntry[] = [...storeroom(), ...KINDS.odd.map(unknown)];

export const eventKinds: readonly EventKind[] = [
  { id: "storeroom", name: "After your first fight", line: "Take one trophy, or none.", pic: "glyph:trophy" },
  {
    id: "one-hand", name: "Unknown rooms, one hand long", stop: "unknown", pic: "glyph:lids",
    line: "The map shows a shut eye from the room before. Everything outside your cage is asleep, and walking on costs nothing. A card that frightens a thing wakes it, and noise doesn't. You get every prize you reach, and no other prize money or cards but what a dare wins.",
  },
  { id: "fight", name: "Unknown rooms with a fight", stop: "unknown", pic: "glyph:fight", line: "The map shows a fight's cross from the room before. They pay as any fight does. Two of them never come in a row." },
];

// ---- the stops -------------------------------------------------------------------------------------------------------

/** The mark the map draws a stop by, where it is not named as the stop is (client/grid.tsx `mapGlyphs`). */
const MARKS: Readonly<Record<string, string>> = { "hard-fight": "hard", lockers: "stores" };
/** What a stop holds in full, where the run's page says more than its own line. */
const more = (word: string): readonly string[] => runParts(game)[0]!.lines.filter((x) => x.startsWith(`A ${word} stop has`));
/** The words of the glossary that explain a stop further. */
const WORDS: Readonly<Record<string, string>> = { rest: "rest", shop: "shop" };
/** What a player types for a stop before they know its name here. */
const ASKS: Readonly<Record<string, readonly string[]>> = {
  "hard-fight": ["elite", "elites"], unknown: ["question mark", "?", "mystery", "event", "events", "what is an unknown room", "what does the question mark on the map mean", "closed eye", "what does the eye on the map mean"], lockers: ["treasure", "chest", "free trophy"],
  rest: ["campfire", "sleep", "heal", "upgrade a card", "what does a rest do", "what can I do at a rest"], shop: ["merchant", "store", "buy", "vending machine", "remove a card"], boss: ["last fight", "stairs", "gate"],
};
const asks = (id: string): Pick<StopEntry, "asks"> => (ASKS[id] === undefined ? {} : { asks: ASKS[id] });

export const stops: readonly StopEntry[] = [
  ...mapStops(game).map((s): StopEntry => ({
    id: s.id, name: s.name, line: s.line, pic: `glyph:${MARKS[s.id] ?? s.id}`, ...(more(s.name).length === 0 ? {} : { text: more(s.name) }), ...(WORDS[s.id] === undefined ? {} : { word: WORDS[s.id]! }), ...asks(s.id),
  })),
  {
    id: "boss", name: game.content.map?.last?.word ?? "Boss", line: "The last fight of the act, where every path meets.", pic: "glyph:boss",
    text: [`Between the acts you heal ${bossHeals("regular")} your missing health, and on Hard ${bossHeals("hard")} it.`], ...asks("boss"),
  },
];
