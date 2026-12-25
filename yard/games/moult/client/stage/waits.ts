// What waits on her, as marks under her health: every thing a card, a jar or a relic has set that has yet to happen, with
// its number, so nothing she is owed or owes is known only to whoever remembers playing it. The marks are drawn in
// marks.ts, each under the name it has here.

import type { EncounterView } from "../../../../packages/core/src/index.ts";
import type { StatusChip } from "../../../../packages/shell/src/game.ts";
import type { BeastsView } from "../../mechanics/beasts.ts";
import type { MoultView } from "../../mechanics/moult.ts";
import { ANY } from "../../mechanics/moult.ts";
import type { ThingView } from "../../mechanics/things.ts";

const chip = (glyph: string, n: number, title: string, tip: string, state = false): StatusChip => ({ glyph, n, title, tip, ...(state ? { shown: "none" as const } : {}) });
const more = (n: number, one: string, many: string): string => (n === 1 ? one : many.replace("%", String(n)));

/** Number Nine's Lid, from the start of a fight to its end: whether it will hold, and that it has. */
const HINGE: Readonly<Record<NonNullable<ThingView["door"]>, string>> = {
  shuts: "End your turn now, and nothing can hit you until your next turn.",
  ready: "Ready. End a turn with 2 energy left, and nothing can hit you until your next turn.",
  used: "It has held once. It will not hold again in this fight.",
};

/** On whom the King's Leg comes down as the fight stands: each blow of the turn may move it, so its sign lies with whoever that is. */
export function underLeg(under: number | string | null | undefined, who: "her" | number): StatusChip[] {
  const on = who === "her" ? (under === "her" ? "you" : under === "cast" ? "your old shell" : null) : under === who ? "it" : null;
  return on === null ? [] : [chip("scratches", 1, "Under the leg", `As it stands, the King's leg comes down on ${on}.`, true)];
}

/** Whom the Headsman cuts as the fight stands (mechanics/beasts/king.ts `worst`): the sign lies with whoever that is. */
export const worstHurt = (cuts: BeastsView["cuts"] | undefined, who: "her" | number): StatusChip[] =>
  cuts == null || cuts.on !== who ? [] : [chip("worst", cuts.n, "Hurt the worst", who === "her" ? `As it stands, the Headsman cuts you for ${cuts.n}, past Shell: no other foe has lost more health.` : `As it stands, the Headsman cuts this one for ${cuts.n}: it has lost more health than you.`)];

/** Her back is sewn shut (mechanics/beasts/king.ts `sews`). */
export const sewnShut = (sewn: boolean | undefined, v: MoultView | null): StatusChip[] => (sewn !== true ? [] : [chip("sewn", v?.moult.torn ?? 0, "Sewn shut", `A moult now costs you ${v?.moult.torn ?? 0} health: 1 for each Might your Shell gives.`)]);

export function waitingOn(v: MoultView & Partial<ThingView>, enc: Pick<EncounterView, "nextTurn"> & Partial<Pick<EncounterView, "enemies" | "plays">>): StatusChip[] {
  const out: StatusChip[] = [], first = enc.enemies?.flatMap((e) => e.traits ?? []).find((t) => t.id === "knows")?.n ?? 0;
  // Loy's first hits come to her whatever she has for them (mechanics/beasts/loy.ts `knows`): the note under her said that they miss (a player, 2026-12-25).
  const butLoys = first === 0 ? "" : ` Not Loy's first ${first === 1 ? "hit" : `${first} hits`} each turn.`;
  if (v.due > 0) out.push(chip("wDue", v.due, "Waited long enough", `${v.due} damage lands as this turn ends, unless you moult.`));
  if (v.owed > 0) out.push(chip("wOwed", v.owed, "It can wait", `${v.owed} damage waits till the end of your next turn. A moult gets you out of it.`));
  if (v.chin) out.push(chip("wChin", 1, "Chin out", "This turn your Shell stops nothing.", true));
  if (v.tight > 0) out.push(chip("wTight", v.tight, "Too tight", `Each attack costs you ${v.tight} health until you moult.`));
  if (v.eyes > 0) out.push(chip("wEyes", v.eyes, "Put by for the next moult", `Straight after your next moult you gain ${v.eyes} Shell.`));
  if (v.moult.gets !== undefined) out.push(chip("wWind", v.moult.per, "Get My Wind Back", `Your next moult gives 1 energy and a card for every ${v.moult.per} Shell instead of Might.`, true));
  for (const per of v.bets ?? []) out.push(chip("wMissed", per, "Missed Me", `End this turn Soft, and next turn you gain 1 Might for every ${per} damage thrown at you that did not hurt.`, true));
  if (v.next.happens > 1) out.push(chip("wAgain", v.next.happens, "And again", `Your next attack this turn happens ${v.next.happens} times.`));
  if (v.next.hits > 1) out.push(chip("wTwice", v.next.hits, "More hits", `Each hit of your next attack lands ${v.next.hits === 2 ? "twice" : `${v.next.hits} times`}.`));
  if (v.slip > 0) out.push(chip("slip", v.slip, "Misses", more(v.slip, "The next hit on you misses.", "The next % hits on you miss.") + butLoys));
  if (v.decoys > 0) out.push(chip("decoy", v.decoys, "An empty shell", more(v.decoys, "The next hit that would reach you finds an empty shell.", "The next % hits that would reach you find an empty shell.") + butLoys));
  if (v.better >= ANY) out.push(chip("wBetter", 1, "A limb instead", `Every hit that would get past your Shell this turn takes a limb and no health, while you have one to spare.${butLoys}`, true));
  else if (v.better > 0) out.push(chip("wBetter", v.better, "A limb instead", more(v.better, "The next hit that would get past your Shell takes a limb and no health.", "The next % hits that would get past your Shell take a limb each and no health.") + butLoys));
  if (v.roped) out.push(chip("wRope", 1, "Tied to the old shell", "Your attacks hit twice while the old shell stands.", true));
  if (v.boundless) out.push(chip("wBoundless", 1, "No end to it", "Your shell holds any amount.", true));
  if (v.bed) out.push(chip("wBed", 1, "Camp Bed", "You have moulted, and gain no more Shell this turn.", true));
  if (v.door) out.push(chip(v.door === "used" ? "openDoor" : "door", 1, "Number Nine's Lid", HINGE[v.door], true));
  // From the twentieth card of a turn on (content/road.ts): the thirtieth was the last, and nothing had said so before it (a player, 2026-12-25).
  if (enc.plays != null) out.push(chip("deck", enc.plays.limit - enc.plays.played, "Cards this turn", more(enc.plays.limit - enc.plays.played, "You can play one more card this turn.", "You can play % more cards this turn.")));
  if (enc.nextTurn.length > 0) out.push(chip("wNext", enc.nextTurn.length, "Still to come", enc.nextTurn.join(" ")));
  return out;
}
/** What she has hold of on a foe, or waits for from it. */
export function waitingOnFoe(v: MoultView, uid: number): StatusChip[] {
  const has = (all: readonly { readonly foe: unknown; readonly n: number }[]): number => all.filter((x) => x.foe === uid).reduce((n, x) => n + x.n, 0);
  const grip = has(v.grips), held = has(v.held);
  return [
    ...(grip > 0 ? [chip("grip", grip, "Your limb is on it", `As each of your turns ends it takes ${grip}: a limb you lost is shut on it.`)] : []),
    ...(held > 0 ? [chip("wHeld", held, "Held on to", `As each of your turns ends it takes ${held}, until you play another attack.`)] : []),
  ];
}
