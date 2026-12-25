// What stands in a fight, in words: the limit and its clock, what pays for a card, what is set and what is away, the presents, and what a foe does in the
// turns to come. The page has each where its sign is pointed at (client/), and whoever reads the fight as text gets the same ones (tells.ts), for text has
// nothing to point at (the owner, BRIEF 5.174, 2026-12-25: balance is judged by players who are told what the page tells). The last fight's are in last.ts.

import type { IntentView, PartView } from "../../../packages/core/src/index.ts";
import type { Away, Pays, Why } from "./deeds.ts";
import { NOTHING } from "./foe.ts";
import { WINDOW, type Fight } from "./night.ts";

/** A sign's words: what it is called, with its number, and what it says. */
export type Sign = { readonly title: string; readonly line: string };
export const said = ({ title, line }: Sign): string => `${title}: ${line}`;

// ---- the limit -----------------------------------------------------------------------------------------------------------

/** Turns till the limit is whole again, this one counted, as words. */
export const wholeIn = (turns: number): string => (turns <= 1 ? "next turn" : `in ${turns} turns`);
/** It can be more than a whole one (the owner's list, 2026-12-25: "must show plainly that it goes past ten"). `saves`: with Sonnet in front what is left at a reset is not lost. */
export const limitIs = (n: number, full: number, saves = false): Sign => (n > full
  ? { title: `Your limit: ${n}, ${n - full} more than a whole one`, line: `Cards use it up. ${saves ? "What is left at the reset comes on top of the next one." : "What is left of it at the next reset is gone."}` }
  : { title: `Your limit: ${n} of ${full}`, line: `Cards use it up. It does not come back as your turn ends, but whole every ${WINDOW} turns. It can be more than ${full}.` });
/** What the clock's next reset gives `back` of the `full` bar, in a word or two. */
export const backSays = (back: number, full: number): string => (back <= 0 ? "nothing back" : back < full ? `only ${back} back` : `all ${back} back`);
/** `saves`: with Sonnet in front what is left comes on top. */
export const clockIs = (back: number, full: number, resetsIn: number, saves: boolean): Sign => ({
  title: back < full ? `The clock gives ${back} ${wholeIn(resetsIn)}` : `Whole again ${wholeIn(resetsIn)}`,
  line: `${back < full ? `${full - back} of it ${full - back === 1 ? "is" : "are"} used already. A present is whole all the same.` : "The clock makes your limit whole then, whatever is left of it."}${saves ? " Sonnet adds what is left of it, and 3 more." : ""}`,
});
export const wholeThen = (when: string): Sign => ({ title: "Then your limit is whole", line: `The clock makes it whole ${when}, whatever is left of it.` });

const cards = (n: number): string => (n === 1 ? "card" : `${n} cards`);
const PAYS: Readonly<Record<Pays, (n: number) => readonly [string, string]>> = {
  haiku: (n) => ["Haiku", n === 0 ? "It has carried its 2 cards this turn. Next turn it carries 2 more." : `This turn your next ${cards(n)} that would cost 1 ${n === 1 ? "costs" : "cost"} 0.`],
  suitcase: (n) => ["Packed Suitcase", `This turn your next ${cards(n)} ${n === 1 ? "costs" : "cost"} 0.`],
  candle: () => ["Candle End", "The first card you play on the dry turn costs 0."],
  first: () => ["The next card costs 0", "Whichever you play, on this turn or a later one."],
  free: (n) => ["Cost 0", `This turn your next ${cards(n)} ${n === 1 ? "costs" : "cost"} 0.`],
};
const UNTIL: Readonly<Record<Why["until"], string>> = { played: "until you play it", turn: "this turn", next: "if you play it next", reset: "until the reset", fight: "for the rest of the fight" };
/** Why a card costs what it does, beside the card. */
export const whySays = ({ by, is, until, once }: Why): string => {
  const line = is === "double" ? "costs twice as much." : `costs ${is === "nothing" ? 0 : `${is} less`} ${once === true ? "once a turn " : ""}${UNTIL[until]}.`;
  return by === null ? `C${line.slice(1)}` : `${by}: ${line}`;
};
/** Whose mark it is, and what it still pays for. */
export const paysFor = (by: Pays, n: number): Sign => { const [title, line] = PAYS[by](n); return { title, line }; };

// ---- what is set, and who is away ----------------------------------------------------------------------------------------

/** What his cards have set going and what stands till then (deeds.ts `Deeds`), each by its name there; `n`: its number, where it has one. */
export type Stands = Sign & { readonly id: "skip" | "shift" | "alarm" | "lights"; readonly n: number | null };
export const stands = (d: Pick<Fight["deeds"], Stands["id"]>): readonly Stands[] => [
  ...(d.skip === null ? [] : [{ id: "skip", n: null, title: "You sit this turn out", line: d.skip === "stays" ? "You play no cards and no foe acts. The clock goes on. You keep your hand." : "You play no cards and no foe acts. The clock goes on." } as const]),
  ...(d.shift === null ? [] : [{ id: "shift", n: null, title: d.shift === "now" ? "Your second turn" : "One more turn", line: d.shift === "now" ? "The foes act after this one." : "After this turn you take another one, before the foes act." } as const]),
  ...(d.alarm > 0 ? [{ id: "alarm", n: d.alarm, title: "The alarm is set", line: `On your dry turn you gain ${d.alarm} Block.` } as const] : []),
  ...(d.lights ? [{ id: "lights", n: null, title: "The lights stay on", line: "Your Block stays until the reset." } as const] : []),
];

export type Out = Away & { readonly n: number };
/** The same errand once, with how many are on it; whoever is home first stands first. */
export function outOf(away: readonly Away[]): readonly Out[] {
  const by = new Map<string, Out>();
  for (const a of away) { const key = `${a.name}|${a.turns}|${a.says}`; by.set(key, { ...a, n: (by.get(key)?.n ?? 0) + 1 }); }
  return [...by.values()].sort((a, b) => a.turns - b.turns);
}
export const homeIn = ({ turns, reset }: Away): string => (reset === true ? (turns <= 1 ? "with a present, or at the reset after this turn" : `with a present, or at the reset in ${turns} turns`) : wholeIn(turns));
export const homeOf = (out: Out): Sign => ({ title: `${out.name}${out.n > 1 ? `, ${out.n} of them` : ""}: home ${homeIn(out)}`, line: out.says });

// ---- the presents --------------------------------------------------------------------------------------------------------

export const presentsIn = (n: number): Sign => ({ title: `${n} ${n === 1 ? "present" : "presents"}`, line: n === 0 ? "The sack is empty but for one, and that one has a name on it." : "Open one: your limit is whole at once, and you get a new hand. Then there is one less to give away." });
/** The one at the bottom that cannot be opened. */
export const NAMED: Sign = { title: "Not this one", line: "It has a name on it." };
/** The sack between two fights. */
export const presentsLeft = (n: number): Sign => ({ title: n === 1 ? "1 present left" : `${n} presents left`, line: "A reset each. Open one yourself in a fight: your limit is whole and you get a new hand. Then somebody gets none." });
/** How many go with the next health he loses, and halves of one that nobody has opened yet. */
export const atStake = (n: number): Sign => ({ title: `${n} at stake`, line: `Lose health before the next reset and ${n === 1 ? "a present is" : `${n} presents are`} gone.` });
export const halvesOut = (n: number): Sign => ({ title: `${n} ${n === 1 ? "half" : "halves"} of a present`, line: `In your cards, not opened yet. ${n > 1 ? "Two that are left as the fight ends are a whole present again." : "One alone is no present any more."}` });
/** Of whoever lives in the house the fight is in. */
export const ASLEEP = "Asleep, with the limit at nothing.";

// ---- what a foe does -----------------------------------------------------------------------------------------------------

/** Who comes in: "One more Shoot". */
export const comersOf = (all: readonly { readonly name: string; readonly count: number }[]): string => all.map((a, i) => `${a.count === 1 ? (i === 0 ? "One" : "one") : a.count} more ${a.name}`).join(", ");
/** What a part says of which nothing comes now, with what joins it to the rest. */
const BARE = new RegExp(`(,? and |, )${NOTHING}`);
/** A foe's move in words. The engine writes a bare hit as the sign shows it ("Fails 13", "Snaps 4x5"). */
export const moveSaid = (i: IntentView): string => (i.parts.length === 0 ? "nothing" : i.parts.length === 1 && (i.parts[0]!.part === "call" || i.parts[0]!.part === "arrives") ? comersOf(i.parts[0]!.arrivals) : i.text.replace(BARE, "").replace(/ (\d+)(?:x(\d+))?$/, (_, n: string, times?: string) => (times === undefined ? `: ${n} damage` : `: ${times} hits of ${n}`)));
/** What a status that hurts every turn and goes down by 1 still takes in all: its number is only the next of its hurts. */
export const inAll = (n: number): string => `Left as it is, ${(n * (n + 1)) / 2} health in all over ${n} turns.`;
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
