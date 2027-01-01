// How she died, by whoever did it: each kind of them has a painting of it on the last page of a run (death.tsx). The owner, 31
// December 2026: "can we add some gruesome death scenes (varied by enemy!)". Every foe is in this table, so a new one is asked
// whose painting is his; while there is none he stands over her as he did in the fight (stood.ts).

import { story } from "../bible/story.ts";
import type { FoeKey } from "../content/keys.ts";
import { art } from "./art.tsx";
import type { SkateObs } from "./shape.tsx";

export type Death =
  | "conscripts" | "officers" | "nuns" | "priests" | "knights" | "keepers" | "undercity" | "brutes" | "swarm" | "debtors" | "privateers" | "hunter" | "troupe" | "preserved" | "turncoats" | "seers"
  | "pay_wagon" | "town_clock" | "giant" | "cook" | "prizefighter" | "brother" | "lord" | "lord_deep" | "velvet" | "own_doing"
  | "skinner" | "hill_bomb" | "butchers_bill" | "weeper" | "good_boy" | "old_bellyful" | "heel" | "seen_it" | "too_much" | "two_for_one" | "fine_print" | "told_you_so" | "her_highness";

const BY: Readonly<Record<FoeKey, Death>> = {
  trooper: "conscripts", unpaid: "conscripts", sergeant: "conscripts", front_trooper: "conscripts", provost: "officers", marshal: "officers", sister: "nuns", wright: "priests", shrine_walker: "priests",
  attendant: "keepers", crater_attendant: "keepers", deep_attendant: "keepers", framer: "keepers", knight: "knights", knight_captain: "knights",
  many: "undercity", handful: "undercity", bedtime: "undercity", quiet: "undercity", inspector: "undercity", lost: "undercity", old_no: "undercity", no_spin: "undercity", no_grind: "undercity", no_hands: "undercity", no_flip: "undercity",
  brute: "brutes", crawler: "swarm", swarm_mother: "swarm", bought: "debtors", privateer: "privateers", huntsman: "hunter", mummer: "troupe", critic: "troupe", seer: "seers", deep_trooper: "preserved", deep_brute: "preserved", oathless: "turncoats",
  pay_wagon: "pay_wagon", town_clock: "town_clock", giant: "giant", cook: "cook", prizefighter: "prizefighter", brother: "brother", lord: "lord", lord_collection: "lord", lord_deep: "lord_deep",
  skinner: "skinner", hill_bomb: "hill_bomb", butchers_bill: "butchers_bill", weeper: "weeper", good_boy: "good_boy", old_bellyful: "old_bellyful", heel: "heel", seen_it: "seen_it", too_much: "too_much",
  two_for_one: "two_for_one", two_for_one_half: "two_for_one", fine_print: "fine_print", told_you_so: "told_you_so", velvet: "velvet", receiver: "her_highness",
};

/** All that are painted, each once. */
export const DEATHS: readonly Death[] = [...new Set([...Object.values(BY), "own_doing" as const])].filter((d) => art.picture(`death/${d}`) !== null);

/** Whose painting a lost run has: of whoever struck the last blow, or of her own doing where nobody did; null for a run that isn't lost, or before anything of its last fight is known. */
export function deathOf(o: Pick<SkateObs, "screen" | "diary">): Death | null {
  const stood = o.screen.view === "over" && o.screen.result === "lost" ? (o.diary?.stood ?? null) : null;
  if (stood === null) return null;
  const by = stood.foes.find((f) => f.uid === stood.by)?.enemy;
  return by === undefined ? "own_doing" : (BY[by as FoeKey] ?? null);
}

/** Its picture (final `death.<whose>`). */
export const deathKey = (d: Death): string => `death/${d}`;
/** The painting a lost run's page has, by its key; null where there is none. */
export const paintedDeath = (o: Parameters<typeof deathOf>[0]): string | null => ((d) => (d === null || art.picture(deathKey(d)) === null ? null : deathKey(d)))(deathOf(o));
/** The paintings there are for these foes, each once. */
export const paintedBy = (foes: readonly string[]): readonly string[] => [...new Set(foes.flatMap((f) => ((d) => (d === undefined ? [] : [deathKey(d)]))(BY[f as FoeKey] as Death | undefined)))].filter((key) => art.picture(key) !== null);
/** What stands under YOU LOST with it, where the painting wants a word (bible `death/<whose>`). */
export const deathSays = (d: Death): string | null => story.strings?.find((x) => x.path === deathKey(d))?.text ?? null;
