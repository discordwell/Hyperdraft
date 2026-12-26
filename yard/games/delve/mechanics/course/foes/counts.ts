// The count a foe's own rule goes by, as it stands now, and what becomes of him once the others are down. The page has
// each under his feet or where he is pointed at (client/rule-signs.ts, client/table.tsx), and the text on his line
// (words.ts `foeLine`).

import { BADGER } from "../../../content/act1/foes.ts";
import { BREATH } from "../../../content/act2/foes.ts";
import { GOLD, HOUSE, KING } from "../../../content/act3/foes.ts";
import type { FoeSign, FoeState } from "../../types.ts";
import { notchesBehind } from "./foe.ts";
import { GEODE } from "./geode.ts";

/** What a rule's number is read from beside the foe himself. */
export type RuleAt = {
  readonly hard: boolean;
  /** An act's harder fight. */
  readonly elite: boolean;
  /** His health now and the most he has. */
  readonly hp: number;
  readonly max: number;
  /** How many Standing Stones stand. */
  readonly ring: number;
  /** The ore in the stone as the page stands, less what the row as laid takes out of it. */
  readonly ore: number;
  /** What the foes will do in the Work as laid and in their turn after it. */
  readonly signs: readonly FoeSign[];
};
/** A foe as his rule reads him: his state on the course and his uid. */
type Ruled = Partial<Omit<FoeState, "own">> & { readonly uid: number };
/** `n`: the number in `title`; null where the rule has none now. `heads`: `title` counts nothing and only stands over the rule on the page; the text has the rule's line. */
export type RuleCount = { readonly title: string; readonly n: number | null; readonly heads?: true };

/** The most one card can take from him: down to the end of the coil he is in. */
const toCoilsEnd = (hp: number, coil: number): number => hp - Math.floor((hp - 1) / coil) * coil;

/** Each such rule by its foe's key (course/foes `FOES`); null where it asks nothing now. */
export const RULE_COUNTS = {
  // On the Shell-Beast's back (`as`) too: there it must be hit before that falls.
  climber: () => ({ title: "Must be hit", n: null }),
  // As asked, 2026-12-24: the ore it still holds and nothing else.
  geode: (_f, at) => ({ title: at.ore === 0 ? "Open" : `${at.ore} ore in it`, n: at.ore }),
  hallminer: (_f, at) => ({ title: `Falls for ${at.max}`, n: at.max }),
  // As the row lies: he calls one, and none once it makes a noise. A horn's number is always a count (2026-12-23, as asked), so none has none.
  hornblower: (f, at) => ((n): RuleCount => (n === 0 ? { title: "His horn", n: null, heads: true } : { title: `Calls ${n} in`, n }))(at.signs.filter((s) => s.kind === "calls" && s.foe === f.uid).length),
  serpent: (f, at) => (f.n === undefined ? null : ((n) => ({ title: `One card, ${n} at most`, n }))(toCoilsEnd(at.hp, f.n))),
  // What waiting costs her a turn. What the blast does stands at the two flames (client/gas.tsx), and how far the gas has come on her blocks.
  toad: (_f, at) => ((n) => ({ title: `Breath, ${n} a block`, n }))(BREATH[at.hard ? 1 : 0]),
} satisfies { readonly [ask: string]: (f: Ruled, at: RuleAt) => RuleCount | null };

/** The rings on a Shell-Beast's shell. */
export const ringsSaid = (n: number): { readonly title: string; readonly line: string } => ({ title: `${n} ${n === 1 ? "ring" : "rings"} on its shell`, line: "Each makes its blow harder, and the number of its blow counts them. Every card the shut shell stops breaks one." });

/** Beside a boss a foe flees as he falls (core `bossFallEnds`). */
export const FLEES = { title: "Flees as the boss falls", line: "Fell the boss, and the fight is won." } as const;

/** The foes whose health bar has notches: in how many parts, and what comes at each (their own rules: `stowe`, `kinghouse`, `kinggold`, `badger`, `geode`). */
export const NOTCHED: { readonly [ask: string]: { readonly parts: number; readonly who: "He" | "It"; readonly does: string } | undefined } = {
  stowe: { parts: KING.parts, who: "He", does: "calls a Hall Miner in" },
  kinghouse: { parts: HOUSE.parts, who: "It", does: "loses a piece" },
  kinggold: { parts: GOLD.parts, who: "He", does: "closes" },
  badger: { parts: BADGER.parts, who: "He", does: "digs in" },
  geode: { parts: GEODE.parts, who: "It", does: "grows one more ore" },
};
/** The next of his notches, as the page draws it on his bar: at what health it is and what he does there. Null for one who has none, or none left. */
export function notchNext(ask: string | undefined, hp: number, max: number): { readonly at: number; readonly who: "He" | "It"; readonly does: string } | null {
  const own = ask === undefined ? undefined : NOTCHED[ask];
  if (own === undefined) return null;
  const left = own.parts - 1 - notchesBehind(hp, max, own.parts);
  return left <= 0 ? null : { at: Math.floor((max * left) / own.parts), who: own.who, does: own.does };
}
/** The same after his name, as the text has it: "loses a piece at 1072 health". */
export const notchSaid = (...of: Parameters<typeof notchNext>): string | null => ((x) => (x === null ? null : `${x.does} at ${x.at} health`))(notchNext(...of));
/** The same as a line of the list the page has of him: "At 955 health" and what he does there. */
export const notchTold = (at: NonNullable<ReturnType<typeof notchNext>>): { readonly title: string; readonly line: string } => ({ title: `At ${at.at} health`, line: `${at.who} ${at.does}: the next notch of ${at.who === "He" ? "his" : "its"} bar.` });
