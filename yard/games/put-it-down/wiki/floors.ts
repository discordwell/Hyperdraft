// The house, floor by floor: where something new begins, who is met there and what is different. Whom one meets, who waits behind the doors
// and from which floor on is read from the rules (../fight/foes.ts); where nobody is home and where a door stands open is the house's plan
// (../content/index.ts), and ../test/wiki.test.ts holds the lines to four hundred drawn houses.

import type { Address, EventEntry, Way } from "../../../packages/wiki/src/entries.ts";
import { BOOK } from "../content/house.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { GROUP_NAMES, STOPS } from "../content/words.ts";
import { GROUPS, KINDS, LATER, NAPS, NOON, UPPER, WASHING, WET, laterOn, tiredOn } from "../fight/foes.ts";
import { LAST, waits } from "./pages.ts";

/** The floors of an act on which nobody is home. */
const HOME = [8, 12] as const;
const low = (s: string): string => `${s.charAt(0).toLowerCase()}${s.slice(1)}`;
const listed = (xs: readonly string[]): string => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const N = ["nobody", "one", "two", "three"] as const;
/** Everybody once, "two boys" for two. */
const people = (ids: readonly string[]): string => listed([...new Set(ids)].map((id) => ((n) => (n > 1 ? `${N[n]} times ${low(KINDS[id]!.name)}` : low(KINDS[id]!.name)))(ids.filter((x) => x === id).length)));
const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;

/** One of the groups that can stand there: who is on the piano, who of them sleeps, and who comes after them. */
const groupOf = (id: string): Way => {
  const { rank, foes } = GROUPS[id]!, naps = (NAPS[id] ?? []).map((i) => foes[i]!), later = LATER[id] ?? [];
  return {
    name: GROUP_NAMES[id]!, asks: STOPS[rank === "hard" ? "hard" : "fight"].name,
    gives: `${cap(people(foes))}.${naps.length === 0 ? "" : ` Asleep: ${people(naps)}.`}${later.length === 0 ? "" : ` Behind the doors: ${listed(later.map((x) => low(KINDS[x]!.name)))}.`}`,
    leads: [...new Set(foes)].map((x): Address => `e:${x}`),
  };
};
const groups = (is: (id: string) => boolean): readonly Way[] => Object.keys(GROUPS).filter((id) => GROUPS[id]!.rank !== "boss" && is(id)).map(groupOf);
/** The floors on which as many wait behind the doors as on this one, from the first to the last. */
const alike = (from: number): number => ((n) => { let to = from; while (to + 1 < TO_AN_ACT && laterOn(to) === n) to++; return to; })(laterOn(from - 1));
const span = (from: number, to: number): string => (from === to ? `Floor ${from}` : `Floors ${from} to ${to}`);

export function floors(): readonly EventEntry[] {
  const one = 2, two = alike(one) + 1, three = alike(two) + 1, act = (id: string): number => GROUPS[id]!.act, soft = (id: string): boolean => GROUPS[id]!.soft === true, hard = (id: string): boolean => GROUPS[id]!.rank === "hard";
  const up = (n: number): number => TO_AN_ACT + n, floor = (from: number, to: number, pic: string, text: string, ways?: readonly Way[]): EventEntry => ({ id: `floor-${from}`, name: span(from, to), kind: "floor", act: from > TO_AN_ACT ? 2 : 1, pic, text, ...(ways === undefined ? {} : { ways }), ...(from > TO_AN_ACT ? { waits: waits.afternoon } : {}) });
  return [
    floor(1, 1, "bg/start", "Whoever is on the piano is all there is: nobody waits behind the doors yet. It is one of these three.", groups((id) => act(id) === 1 && soft(id))),
    floor(one, two - 1, "bg/fight/low", `Others hear it now. When somebody goes home, ${N[laterOn(one - 1)]} more comes out of the doors. On floor ${BOOK.door} one of them stands open, and there you can buy.`, groups((id) => act(id) === 1 && !soft(id) && !hard(id))),
    floor(two, three - 1, "bg/fight/whole", `${cap(N[laterOn(two - 1)]!)} wait behind the doors. The same people as below, and from here on a whole floor can stand in your way, if you take that door. On floor ${HOME[0]} nobody is home.`, groups((id) => act(id) === 1 && hard(id))),
    floor(three, BOOK.last + 1, "bg/fight/high", `${cap(N[laterOn(three - 1)]!)} wait behind the doors, and the piano weighs ${tiredOn(UPPER, false, false)} more at each end from the first turn on. The people are the same. On floor ${HOME[1]} nobody is home.`),
    { ...floor(TO_AN_ACT, TO_AN_ACT, "bg/fight/lift", "The lift works, and people come out of it. Sending them home does not win here. It can be met in two ways, and only when you stand there you see whether it is [[e:lift|the one]] or [[e:cage|the other]]."), name: `Floor ${TO_AN_ACT}: the lift` },
    floor(NOON + 1, WET, "bg/fight/siesta", `It is afternoon, and some of them lie asleep on the piano. On floor ${up(BOOK.door)} a door stands open. [[u:afternoon|What the afternoon changes]].`, groups((id) => act(id) === 2 && !WASHING.includes(id))),
    floor(WET + 1, 2 * TO_AN_ACT - 1, "bg/fight/wash", `The stairs have been washed, and everybody lets go one rung sooner. On floors ${up(HOME[0])} and ${up(HOME[1])} nobody is home.`, groups((id) => WASHING.includes(id))),
    { id: "corner", name: `Floor ${2 * TO_AN_ACT}: the corner`, kind: "floor", act: 2, pic: "bg/fight/corner", text: LAST.corner[0], waits: waits.corner, asks: ["last boss", "second boss", "final fight"], ways: [groupOf("corner")] },
  ];
}
