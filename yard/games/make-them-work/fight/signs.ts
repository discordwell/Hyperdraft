// What a card does, in signs and numbers, for a card too narrow for its sentence (the owner, of every game: "an icon with numbers is all you need"; since 30 December 2026 a hand has
// six to eight cards nearly every morning, and on a phone they showed only their names). The signs are those over people's heads, and so is how they are put together: `5×` and somebody
// is five for each, `+1/2` and an email is one more for every two, `›` is "and then". Two of them at the most.

import type { CardMark } from "../../../packages/shell/src/game.ts";
import type { UseOf } from "../../../packages/run/src/index.ts";
import type { FIGHT_VERBS, FightVerb } from "./cards.ts";
import { PEOPLE } from "./people.ts";
import { signsOf } from "./says.ts";

type Signs = readonly CardMark[] | null;
const s = (glyph: string, text?: string | number): CardMark => ({ glyph, ...(text === undefined ? {} : { text: String(text) }) });
const more = (n: number): string => (n < 0 ? `−${-n}` : `+${n}`), often = (n: number): string | undefined => (n === 1 ? undefined : `×${n}`);
/** So many for each, or for every so many. */
const per = (n: number, every = 1): string => (every === 1 ? `${n}×` : `${n}/${every}`);
const gain = (n: number, every = 1): string => `+${per(n, every)}`;
/** So many at first, and so many for each. */
const and = (n: number, each: string): string => (n > 0 ? `${n}+${each}` : each);
const works = (times: number): CardMark => s("work-again", often(times));

/** Of each verb, what matters most first: where a card does two things each has one sign. Null: no signs say it, and its picture and its name stand alone. */
const SIGNS: { readonly [V in FightVerb]: (p: Extract<UseOf<typeof FIGHT_VERBS>, { v: V }>) => Signs } = {
  hand: (p) => [s("hours", p.n)],
  hands: (p) => [s("hours", `${p.n}×${p.times}`)],
  perEmail: (p) => [s("hours", and(p.n, per(p.each))), s("email")],
  allhands: (p) => [s("hours", per(p.n)), s("person")],
  handCans: (p) => [s("hours", and(p.n, per(p.each))), s("can")],
  handSteps: (p) => [s("hours", and(p.n, per(p.each))), s("step")],
  shrug: (p) => [s("shrug", p.n)],
  outOfOffice: (p) => [s("shrug", p.n), s("email", per(p.each))],
  shrugRivals: (p) => [s("shrug", and(p.n, per(p.each))), s("rival")],
  shrugSteps: (p) => [s("shrug", and(p.n, per(p.each))), s("step")],
  shrugSleep: (p) => [s("shrug", and(p.n, per(p.each))), s("rest")],
  returns: (p) => [s("shrug", "›"), s("hours", often(p.n))],

  draw: (p) => [s("draw", more(p.n))],
  drawRivals: (p) => [s("draw", `+${and(p.more, per(1))}`), s("rival")],
  wedding: (p) => [s("draw", gain(1, p.every)), s("person")],
  tomorrow: (p) => [s("draw", more(p.n)), s("morning")],
  energy: (p) => [s("energy", more(p.n))],
  headcount: (p) => [s("energy", gain(1, p.every)), s("person")],
  referral: (p) => [s("person", "›"), s("energy", more(p.n))],
  unsubscribe: (p) => [s("draw", `×${p.more > 0 ? ` +${p.more}` : ""}`)],

  works: (p) => [works(p.times)],
  everybody: () => [s("work-again", "×"), s("person")],
  bySteps: () => [s("work-again", "×"), s("step")],
  last: (p) => [works(p.times)],
  swap: (p) => [s("person", "↔"), works(p.times)],
  package: (p) => [s("person", "↔"), works(p.n)],
  micro: (p) => [s("energy", "›"), works(p.n)],
  party: (p) => [s("person", "›"), works(p.n)],
  exit: (p) => [s("person", "−1"), works(p.n)],
  standup: (p) => [s("work-again"), s("rival", more(p.more))],
  trophy: () => [s("rival", "›"), s("rival", "›")],
  sleepwalk: (p) => [s("rest", "›"), works(p.times)],
  fomo: (p) => [s("work-again", "›"), s("person", more(p.n))],
  corner: () => null,

  step: (p) => [s("step", more(p.n))],
  same: () => [s("step", "=")],
  highest: (p) => [s("step", "+1"), works(p.times)],
  titles: () => [s("step", "1›2")],
  month: () => [s("step", "+1"), s("morning")],
  options: (p) => [s("step", "›"), works(p.n)],
  olympics: (p) => [s("rival"), s("step", more(p.above))],
  demote: () => [s("step", "›1")],
  nepotism: (p) => [s("step", more(p.n)), s("person", "=")],
  dayOff: (p) => [s("step", more(p.n)), s("rest")],

  intern: (p) => [s("person", more(p.n))],
  friends: () => [s("person", "×2")],
  offer: (p) => [s("hours", `≤${per(p.each)}`), s("person")],
  voicemail: (p) => [s("health", "="), s("email", `−${per(1, p.hours)}`)],
  letGo: (p) => [s("person", "−1"), s("person", more(p.n))],
  parachute: (p) => [s("person", "−1"), s("health", p.n)],
  joins: (p) => peopleSigns(p.who, p.step),
  chairs: () => null,
  rival: () => [s("rival")],
  mutual: (p) => [s("rival", "×2"), ...(p.works > 0 ? [works(p.works)] : [])],
  openplan: () => [s("person", "›"), s("rival")],
  seating: () => [s("rival", "×"), s("person")],

  cans: (p) => [s("can", more(p.n))],
  newcans: (p) => [s("can", more(p.n)), s("person")],
  rivalcans: (p) => [s("can", more(p.n)), s("rival")],
  firstday: (p) => [s("person", "›"), s("can", more(p.n))],
  noclocks: (p) => [s("can", more(p.n)), s("morning")],
  sip: (p) => [works(p.times), s("can", "−1")],
  cake: (p) => [s("step", gain(1, p.every)), s("can")],
  redeye: (p) => [s("can", "+1"), s("hours", `×${p.n + 1}`)],
  sleepIn: () => [s("rest")],
  wake: () => null,

  urgent: (p) => [works(p.times), s("email", "+")],
  write: (p) => [s("email", more(p.n))],
  emailSteps: (p) => [s("email", gain(p.n)), s("step")],
  copier: (p) => [s("work-again", "›"), s("email", more(p.n))],
  openbar: (p) => [s("can", "›"), s("email", more(p.n))],
  each: (p) => [s("hours", `+${per(1, p.every)}`), s("email")],
  thread: (p) => [s("hours", p.n), s("email", more(p.n))],
  inboxZero: (p) => [s("energy", gain(1, p.every)), s("draw", gain(1, p.every))],
  archive: (p) => [s("email", p.all ? "×2" : "×1.5"), s("morning")],
  call: (p) => [s("call", more(p.n)), s("work-again")],
  receipts: (p) => [s("hours", per(p.n)), s("email")],
  hold: (p) => [s("call", more(p.n))],
};

/** The words among the signs over people's heads that have a sign of their own here. The others go: "× 3 evenings" is ×3, and "+ lunch" is left to the sentence. */
const SAID: Readonly<Record<string, string>> = { day: "morning", tomorrow: "later" };
/** What stands over somebody who works, as marks: each sign with whatever is written after it. */
function peopleSigns(who: string, step: number): readonly CardMark[] {
  const marks: CardMark[] = PEOPLE[who]!.several === undefined ? [] : [s("person", `×${PEOPLE[who]!.several}`)];
  for (const bit of signsOf(who, step, 0)) {
    if ("sign" in bit) marks.push(s(bit.sign));
    else {
      const says = "n" in bit ? bit.n : bit.mark, text = /^\+ [a-z]+$/.test(says) ? "" : says.replace(/[a-z]+|\s/g, ""), last = marks.pop();
      if (last !== undefined || text !== "") marks.push({ ...last, text: `${last?.text ?? ""}${text}` });
      marks.push(...(says.match(/[a-z]+/g) ?? []).flatMap((w) => (SAID[w] === undefined ? [] : [s(SAID[w])])));
    }
  }
  return marks;
}

/** The signs of a card that does all this. */
export function cardSigns(does: readonly { readonly v: string }[]): readonly (readonly CardMark[])[] {
  const each = does.map((u) => (SIGNS[u.v as FightVerb] as ((p: unknown) => Signs) | undefined)?.(u) ?? null), [first = null] = each;
  // Without a sign for the first thing it does, one for the second would say that this is all.
  if (first === null) return [];
  return [each.length === 1 ? first : each.flatMap((x) => x?.slice(0, 1) ?? []).slice(0, 2)];
}
