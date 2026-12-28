// What the page's signs by a thing say of it as it stands now, past the rule its page tells (foes/words.ts `asksText`): on the
// page behind the sign (client/slip.tsx, furnace.tsx, cage.tsx, one-hand.tsx), and in the text game on the thing's own line (tells.ts).

import type { Fire, Slip } from "../types.ts";
import { eaten, givesBack } from "./foes/lizard.ts";
import type { CageThing, SignWords } from "./words.ts";
import { signSaid } from "./words.ts";

const NEW_SLIP = "Next turn he holds out a new one.";

/** What he is told of the slip, by a hover and to a reader. `then`: how much of it would be filled once the card held is played, null for no change. */
export function slipTip(slip: Slip, then: number | null): SignWords {
  const { signs, filled } = slip;
  if (filled === signs.length) return { title: "His slip is full", line: "He's writing it down, so he makes no move this turn. He holds out a new one next turn." };
  if (then === signs.length) return { title: "This card fills his slip", line: "He writes it down and makes no move this turn. His patients still make theirs." };
  if (then === 0) return { title: "This card doesn't fit his slip", line: "It does all it says, and the slip starts again from its first sign." };
  return { title: `His slip: ${then ?? filled} of ${signs.length}`, line: `Play cards in a row that fit all its signs, top to bottom, quiet or Loud, and he makes no move this turn. ${NEW_SLIP}` };
}

/** What the Doorman's furnace says when pointed at. */
export function furnaceTip(fire: Fire | null): SignWords {
  if (fire === null) return { title: "The furnace is shut", line: "It shut with the Doorman." };
  return { title: "The Doorman's furnace", line: `As each turn ends it burns the last card you played, or the one with the biggest number in your hand if you have played none that burns. He hits harder by the biggest number on it from then on. ${fire.fed === 0 ? "It has burned nothing yet." : `So far that is ${fire.fed}.`}` };
}

const paysBack = (foe: NonNullable<CageThing["foe"]>): string => `Shut a door on it, and you get ${givesBack(foe)} at once.`;

/** What the Coin Lizard has eaten, and what a door that shuts on it gives back. */
export const bellyTip = (foe: NonNullable<CageThing["foe"]>): SignWords => ({ title: `${givesBack(foe)} back`, line: `It has eaten ${eaten(foe).money} prize money. ${paysBack(foe)}` });

const SLEEPS_ON = "Noise doesn't wake it.";
/** One asleep in a room one hand long, and one awake there that does not get to him. */
export const ASLEEP_LINE = `It hits nobody unless a card of yours frightens it. ${SLEEPS_ON}`;
export const BEHIND_LINE = "It's awake, but of those left outside only the one that hits hardest gets to you.";

/** Its nerve is gone and something keeps it out of the cage, so it has its hand up. */
export const handUp = (x: Pick<CageThing, "waits" | "fright" | "nerve" | "foe">): boolean => x.waits === true && x.foe?.n === undefined && x.fright >= x.nerve;

/** Over one with its hand up (`handUp`), or that the card held would leave so. */
export const keptTip = (x: Pick<CageThing, "keptBy">, now: boolean): SignWords => ({ title: now ? "It's waiting" : "It will wait", line: `It has broken, and ${x.keptBy ?? "something in there"} keeps it out of the cage. More Fright on it is extra push.` });

/** Who keeps a thing out of the cage that has not broken; empty where nobody does. */
export const keptOut = (x: Pick<CageThing, "waits" | "keptBy">): string => (x.keptBy === undefined || x.waits !== true ? "" : `${x.keptBy} keeps it out of the cage.`);

/** The day a thing waits for by its own rule (foes/squonk.ts, white.ts, kennel_dog.ts): "tomorrow" today, then his next card; null for one that waits for none. */
export const dueOf = (x: Pick<CageThing, "foe">): "tomorrow" | "next" | null => (!["squonk", "white", "kennel_dog"].includes(x.foe?.ask ?? "") || x.foe?.n === undefined ? null : x.foe.n > 0 ? "tomorrow" : "next");

/** Over a thing that waits a day (`dueOf`): when it runs in, and what it pushes with then. */
export const dueTip = (due: "tomorrow" | "next", push: number): SignWords => ({ title: due === "tomorrow" ? "It waits for your next turn" : "It runs in with your next card", line: due === "tomorrow" ? `It stays out of the cage this turn, and runs in with your next turn's first card. It will push with ${push}.` : `It runs in as the next card you play is done, whatever the card is. It will push with ${push}.` });

/** What of these the text game does not say with the thing's rule: who keeps it out, when it runs in, what it pushes with next turn, a new slip, what the furnace has burned, what is got back, and that noise wakes nobody here. */
export function signsNow(x: CageThing, asleep: boolean): readonly string[] {
  const { foe } = x, due = x.inCage ? null : dueOf(x), kept = x.inCage ? "" : handUp(x) ? keptTip(x, true).line : keptOut(x);
  return [
    ...(kept === "" ? [] : [kept]),
    ...(due === null ? [] : [dueTip(due, x.push).line]),
    ...(x.nextChain === undefined ? [] : [`Next turn it pushes ${x.nextChain.push}.`]),
    ...(foe?.slip === undefined || foe.slip.filled === foe.slip.signs.length ? [] : [NEW_SLIP]),
    ...(foe?.fire === undefined ? [] : [signSaid(furnaceTip(foe.fire))]),
    ...(foe === undefined || givesBack(foe) === 0 ? [] : [paysBack(foe)]),
    ...(asleep ? [SLEEPS_ON] : []),
  ];
}
