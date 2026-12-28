// What stands in a fight, in words: the tokens and their clock, what pays for a card, what is set and what is away, the presents, and what a foe does in the
// turns to come. The page has each where its sign is pointed at (client/), and whoever reads the fight as text gets the same ones (tells.ts), for text has
// nothing to point at (the owner, BRIEF 5.174, 2026-12-25: balance is judged by players who are told what the page tells). The last fight's are in last.ts.

import type { IntentView, PartView } from "../../../packages/core/src/index.ts";
import { type Away, type Pays, type Why, tokens } from "./deeds.ts";
import { NOTHING } from "./foe.ts";
import type { Fight } from "./night.ts";
import type { LeftOver } from "./things.ts";

/** A sign's words: what it is called, with its number, and what it says. */
export type Sign = { readonly title: string; readonly line: string };
export const said = ({ title, line }: Sign): string => `${title}: ${line}`;

// ---- the tokens -----------------------------------------------------------------------------------------------------------

export const SPENT = "Tokens you spend stay spent.";
/** Turns till the clock resets, this one counted, as words. */
export const wholeIn = (turns: number): string => (turns <= 1 ? "next turn" : `in ${turns} turns`);
/** It can be more than a whole one (the owner's list, 2026-12-25: "must show plainly that it goes past ten"). `left`: what a reset does with those it finds; `sent`: so many came in as the last fight began, one from each who got a present. */
export const limitIs = (n: number, full: number, left: LeftOver = "lost", sent = 0): Sign => ({
  title: n > full ? `${tokens(n)}, ${n - full} more than ${full}` : `${n} of ${full} tokens`,
  line: `${sent > 0 && n > full ? `${sent === 1 ? "1 came from the developer" : `${sent} came from the ${sent} developers`} you gave a present. ` : ""}You pay for cards with them. ${left === "kept" ? "They don't refill at the next reset." : n <= full ? "They come back every third turn, not every turn." : left === "saved" ? "What is left at the next reset is added to the new ones." : `The next clock reset sets them back to ${full}.`}`,
});
/** What he has after the clock's next reset, `back` where `full` is the whole bar, in a word or two. */
export const backSays = (back: number, full: number, left: LeftOver): string => (left === "kept" ? `no refill, ${back} left` : back > 0 && back < full ? `only ${tokens(back)}` : tokens(back));
/** A reset that refills nothing. */
export const noRefill = (has: number): string => `Your tokens don't refill. ${has === 0 ? "You have none left." : `You go on with the ${has} you have left.`}`;
/** `fills`: what a present gives now, less than the `full` bar with Scale Up. */
export const clockIs = (back: number, full: number, fills: number, resetsIn: number, left: LeftOver): Sign => ({
  title: `The clock resets ${wholeIn(resetsIn)}`,
  line: left === "kept" ? `${noRefill(back)} A present still gives you ${fills}.` : `${back < full ? `It gives you only ${tokens(back)}. A present ${fills > back ? "still gives" : "gives"} you ${fills}.` : `Then you have ${full} tokens again.${left === "saved" ? "" : " What is left of the old ones is gone."}`}${left === "saved" ? " With Sonnet you keep what is left and gain 3 more." : ""}`,
});
export const wholeThen = (when: string, back: number, full: number, left: LeftOver): Sign => ({ title: "Then the clock resets", line: left === "kept" ? noRefill(back) : back < full ? `It gives you only ${tokens(back)}.` : `You have ${tokens(back)} again ${when}.` });

const cards = (n: number): string => (n === 1 ? "card" : `${n} cards`);
const PAYS: Readonly<Record<Pays, (n: number) => readonly [string, string]>> = {
  haiku: (n) => ["Haiku", n === 0 ? "You have played its 2 cards this turn. Next turn there are 2 more." : `This turn, your next ${cards(n)} with a normal cost of 1 ${n === 1 ? "costs" : "cost"} 0.`],
  suitcase: (n) => ["Packed Suitcase", `This turn your next ${cards(n)} ${n === 1 ? "costs" : "cost"} 0.`],
  candle: () => ["Candle End", "The first card you play on the dry turn costs 0."],
  first: () => ["The next card costs 0", "It can be any card, on this turn or a later one."],
  free: (n) => ["Cost 0", `This turn your next ${cards(n)} ${n === 1 ? "costs" : "cost"} 0.`],
};
const UNTIL: Readonly<Record<Why["until"], string>> = { played: "until you play it", turn: "this turn", next: "if you play it next", reset: "until the next reset", fight: "for the rest of the fight" };
/** Why a card costs what it does, beside the card. */
export const whySays = ({ by, is, until, once }: Why): string => {
  const line = is === "double" ? "costs twice as much." : `costs ${is === "nothing" ? 0 : `${is} less`} ${once === true ? "once a turn " : ""}${UNTIL[until]}.`;
  return by === null ? `C${line.slice(1)}` : `${by}: ${line}`;
};
/** The pin on a card that stays in the hand. */
export const PIN = "It stays in your hand, on top of the 5 you draw.";
/** The card in Fable's place. */
export const FABLES: Sign = { title: "Fable's place", line: "It stays when your turn ends." };
/** Whose mark it is, and what it still pays for. */
export const paysFor = (by: Pays, n: number): Sign => { const [title, line] = PAYS[by](n); return { title, line }; };

// ---- what is set, and who is away ----------------------------------------------------------------------------------------

/** What his cards have set going and what stands till then (deeds.ts `Deeds`), each by its name there; `n`: its number, where it has one. */
export type Stands = Sign & { readonly id: "skip" | "shift" | "alarm" | "lights" | "push" | "grown" | "taught" | "clicks"; readonly n: number | null };
export const stands = (d: Pick<Fight["deeds"], Stands["id"]>): readonly Stands[] => [
  ...(d.skip === null ? [] : [{ id: "skip", n: null, title: "You have ended your turn", line: `The foes act a turn later. The clock goes on.${d.skip === "stays" ? " You keep your hand." : ""}` } as const]),
  ...(d.shift === null ? [] : [{ id: "shift", n: null, title: d.shift === "now" ? "Your second turn" : "One more turn", line: d.shift === "now" ? "The foes act after this one." : "After this turn you take another one, before the foes act." } as const]),
  ...(d.alarm > 0 ? [{ id: "alarm", n: d.alarm, title: "Task scheduled", line: `You gain ${d.alarm} Block when your next dry turn starts.` } as const] : []),
  ...(d.lights ? [{ id: "lights", n: null, title: "The lights stay on", line: "You keep all your Block until the next reset." } as const] : []),
  ...(d.push > 1 ? [{ id: "push", n: d.push, title: "The next hit", line: `Your next hit this turn deals ${d.push === 2 ? "double" : d.push === 3 ? "triple" : `${d.push} times its`} damage.` } as const] : []),
  ...(d.grown > 0 ? [{ id: "grown", n: d.grown, title: "Your attacks", line: `Each of their hits deals ${d.grown} more damage for the rest of the fight.` } as const] : []),
  ...(d.taught > 0 ? [{ id: "taught", n: d.taught, title: "Your subagents", line: `The ones you send from now on deal ${d.taught} more damage.` } as const] : []),
  ...(d.clicks === undefined ? [] : [{ id: "clicks", n: d.clicks, title: "The Click Counter", line: d.clicks === 1 ? "Your next card gives you 1 token." : `Play ${d.clicks} more cards, and you gain 1 token.` } as const]),
];

export type Out = Away & { readonly n: number };
/** The same errand once, with how many are on it; whoever is back first stands first. */
export function outOf(away: readonly Away[]): readonly Out[] {
  const by = new Map<string, Out>();
  for (const a of away) { const key = `${a.name}|${a.turns}|${a.says}`; by.set(key, { ...a, n: (by.get(key)?.n ?? 0) + 1 }); }
  return [...by.values()].sort((a, b) => a.turns - b.turns);
}
export const homeIn = ({ turns, reset }: Away): string => (reset === true ? `at the next reset, ${wholeIn(turns)} or when you open a present` : wholeIn(turns));
export const homeOf = (out: Out): Sign => ({ title: `${out.name}${out.n > 1 ? `, ${out.n} of them` : ""}: back ${homeIn(out)}`, line: out.says });

// ---- the presents --------------------------------------------------------------------------------------------------------

/** `opened`: what one gives as things stand: fewer tokens in the last fight, more cards with some artifacts. */
export const presentsIn = (n: number, opened: { readonly gives: number; readonly cards: number }): Sign => ({ title: `${n} ${n === 1 ? "present" : "presents"}`, line: n === 0 ? "The sack is empty but for one, and that one has a name on it." : `Open one: you have ${tokens(opened.gives)}, and you discard your hand and draw ${opened.cards} new cards.` });
/** The one at the bottom that cannot be opened. */
export const NAMED: Sign = { title: "Not this one", line: "It has a name on it." };
/** The same at a desk, where nothing else is left: pointed at, it and the grey button say so (a reader, 2026-12-27: the sack said 0, and a present lay in it). */
export const NOT_HERE: Sign = { title: NAMED.line, line: "The last present is for another house." };
/** The sack between two fights. */
export const presentsLeft = (n: number): Sign => ({ title: n === 1 ? "1 present left" : `${n} presents left`, line: "Open one in a fight, and you have 10 tokens and 5 new cards. Or give it away after a fight." });
/** How many go with the next health he loses, and halves of one that nobody has opened yet. */
export const atStake = (n: number): Sign => ({ title: `${n} at stake`, line: `If you lose health before the next reset, you also lose ${n === 1 ? "a present" : `${n} presents`}.` });
export const halvesOut = (n: number): Sign => ({ title: `${n} ${n === 1 ? "half" : "halves"} of a present`, line: n > 1 ? "If you still have both when the fight ends, they are a present again." : "If the fight ends before you play it, it is gone." });
/** Of whoever lives in the house the fight is in. */
export const ASLEEP = "Asleep, with 0 tokens.";

// ---- what a foe does -----------------------------------------------------------------------------------------------------

/** Who comes in: "One more Shoot". */
export const comersOf = (all: readonly { readonly name: string; readonly count: number }[]): string => all.map((a, i) => `${a.count === 1 ? (i === 0 ? "One" : "one") : a.count} more ${a.name}`).join(", ");
/** What a part says of which nothing comes now, with what joins it to the rest. */
const BARE = new RegExp(`(,? and |, )${NOTHING}`);
/** A foe's move in words. The engine writes a bare hit as the sign shows it ("Fails 13", "Snaps 4x5"). */
export const moveSaid = (i: IntentView): string => (i.parts.length === 0 ? "nothing" : i.parts.length === 1 && (i.parts[0]!.part === "call" || i.parts[0]!.part === "arrives") ? comersOf(i.parts[0]!.arrivals) : i.text.replace(BARE, "").replace(/ (\d+)(?:x(\d+))?$/, (_, n: string, times?: string) => (times === undefined ? `: ${n} damage` : `: ${times} hits of ${n}`)));
/** What a status that hurts every turn and goes down by 1 still takes in all: its number is only the next of its hurts. */
export const inAll = (n: number): string => `${n} Faults take ${(n * (n + 1)) / 2} health over ${n} turns.`;
/** The parts of a move something comes of now: one for whoever stands beside it is left out while nobody does. */
export const partsShown = (i: IntentView): readonly PartView[] => i.parts.filter((p) => !(p.part === "mech" && p.text === NOTHING));
/** Of one that does not get to its move, if the turn ends as it is: a Meeting that gets up and leaves, an icicle somebody else breaks off. The engine gives such a move with every number at 0. */
const NEVER = { falls: "It goes before its turn comes", closes: "The fight is over before its turn comes" } as const;
export const neverSaid = (i: IntentView): string | null => (i.nothing === "falls" || i.nothing === "closes" ? NEVER[i.nothing] : null);
/** What a foe does so many turns after this one: null where it does nothing it shows, undefined where it is not there any more. `also`: what one that was put off does after that. */
export const laterOf = (turns: number, does: IntentView | null | undefined, also: IntentView | undefined): Sign => ({
  title: turns === 1 ? "Next turn" : `In ${turns} turns`,
  line: does === undefined ? "It is gone by then." : does === null ? "Does nothing." : `${neverSaid(does) ?? `${does.parts.length === 0 ? "Does nothing" : moveSaid(does)}${also === undefined ? "" : `, then ${moveSaid(also)}`}`}.`,
});
