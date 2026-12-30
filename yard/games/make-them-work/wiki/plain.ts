// What each word means for somebody who knows none of the others: one or two sentences, one worked example, no other word of
// the game's. Where it is listed, its sign, and which of them one needs first. The words themselves are terms.ts.

import type { Address } from "../../../packages/wiki/src/entries.ts";
import { HERO } from "../content/who.ts";
import { words } from "../content/words.ts";
import { EMAILS, PEOPLE } from "../fight/people.ts";
import { numbers, onCard } from "./numbers.ts";

export const AMONG = { work: "Their week and yours", night: "Cans and OVERTIME", row: "Your people", desk: "What lies on the table", list: "Your cards" } as const;
export type Plain = { readonly plain: string; readonly group: keyof typeof AMONG; readonly sign: string; readonly first?: number; readonly shows?: Address; readonly asks?: readonly string[] };

export function plains(): Readonly<Record<string, Plain>> {
  const intern = PEOPLE["intern"]!.n, lawyer = PEOPLE["lawyer"]!.n, line = onCard("lawn"), shrugs = onCard("duck"), six = 2 * EMAILS.every;
  return {
    hours: { plain: `The time somebody still has this week. Hand ${line} to somebody with 14, and ${14 - line} are left.`, group: "work", sign: "hours", first: 1, shows: "c:lawn", asks: ["free", "h free", "damage"] },
    sign: { plain: `Somebody has no time left and comes over to you. An Intern who cost you ${intern} a day now does ${intern} a day for you.`, group: "work", sign: "person", first: 2, shows: "e:intern", asks: ["join", "recruit", "signature"] },
    patience: { plain: "How much more of these people you can take. It is all the health you have: at 0 the run is over.", group: "work", sign: "health", first: 3, asks: ["health", "heart", "life"] },
    shrug: { plain: `It takes that much off what they cost you today. They come to 10, you have ${shrugs}, so you lose ${10 - shrugs}.`, group: "work", sign: "shrug", first: 4, shows: "c:duck", asks: ["block", "armor", "defend"] },
    boss: { plain: "The one whose week has to be full for you to win. Everybody else up there can stay as they are.", group: "work", sign: "boss", first: 5, shows: "e:rival" },
    energy: { plain: `What you pay for a card with. You have ${numbers().energy} every morning, and a card with a 1 on it takes one of them.`, group: "list", sign: "energy", asks: ["mana", "lightning"] },
    can: { plain: "A drink that keeps somebody at it. Whoever has two of them saved can work three times on one evening and not once, if you ask for it.", group: "night", sign: "can", first: 6, shows: "c:nightshift", asks: ["energy drink", "drink", "tin"] },
    overtime: { plain: "The button that has your people go on for as long as they have something to drink. Whoever has nothing left then sleeps through the next day.", group: "night", sign: "work-again", first: 7, asks: ["night", "extra round"] },
    row: { plain: "The people who work for you, side by side. The one at the left works first, then the next one.", group: "row", sign: "person" },
    relocate: { plain: "Somebody takes another place beside the others. Drag the last one to the front, and now they work first.", group: "row", sign: "before", shows: "c:hotdesk" },
    step: { plain: `How far up somebody is, and so how much they do. An Intern does ${intern} on step 1, ${2 * intern} on step 2 and ${3 * intern} on step 3.`, group: "row", sign: "step", first: 8, shows: "c:promotion", asks: ["level", "arrow", "strength"] },
    outdo: { plain: "One of yours can't watch another one work without doing more. If the Intern outdoes the Lawyer, the Intern works too, each time the Lawyer does.", group: "row", sign: "rival", shows: "c:team", asks: ["rival", "chain", "link"] },
    email: { plain: `Some people write them, and others do more the more of them there are. With ${six} of them the First-Year Lawyer does ${lawyer + Math.floor(six / EMAILS.every)} and not ${lawyer}.`, group: "desk", sign: "email", shows: "e:banker" },
    call: { plain: "A phone that rings until somebody picks up who does that. With 2 of them ringing, a Side Hustler does the whole job three times.", group: "desk", sign: "call", shows: "e:consultant", asks: ["phone"] },
    list: { plain: `All the cards you have, a line each. ${HERO} takes it off his fridge on the first morning, and nothing on it is done.`, group: "list", sign: "deck", asks: ["deck", "this weekend"] },
    underline: { plain: `It makes a card better for the rest of the run. ${words.card("lawn", 0).name} hands over ${line}, and ${onCard("lawn", 1)} once it is done.`, group: "list", sign: "upgrade", shows: "c:lawn", asks: ["upgrade", "plus", "improve"] },
  };
}

/** Other signs that stand over somebody or on a card, and have no word of their own. The names are the ones of client/glyphs.tsx, which only the page can read: change both. */
export const SIGNS: readonly { readonly sign: string; readonly name: string; readonly line: string; readonly under: string; readonly looks: string }[] = [
  { sign: "before", name: "Whoever stands before", line: "It is about the one to the left of this one.", under: "Over somebody", looks: "an arrow to the left" },
  { sign: "after", name: "Whoever stands after", line: "It is about the one to the right of this one.", under: "Over somebody", looks: "an arrow to the right" },
  { sign: "draw", name: "Draw pile", line: "It is about the cards you draw tomorrow: one less, or one more.", under: "Over somebody", looks: "a card with an arrow down" },
  { sign: "later", name: "Later", line: "It comes on a later day, and the day is written beside it.", under: "Over somebody", looks: "a clock" },
  { sign: "morning", name: "Every morning", line: "The card does it every morning until the fight is over, and once as you play it.", under: "On a card", looks: "a sun coming up" },
  { sign: "rest", name: "A bed", line: "Somebody sleeps, and does nothing that day.", under: "On a card", looks: "a bed" },
];
