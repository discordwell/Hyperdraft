// What a stop between the fights is, as data (mechanics/road/stops.ts reads it): the story's scene that is said there, and
// its choices, each a name and the steps it does, in order. What a choice asks and gives is worded from its steps
// (mechanics/road/steps.ts), so nothing is promised that is not done. "Keep rolling" stands beside them all and does nothing.

import type { Term } from "../../mechanics/types.ts";
import type { ActNo, FightKey } from "../keys.ts";
import type { OwedKey, RiderKey } from "../riders.ts";
import type { CastFight } from "./cast.ts";

export type OfferRarity = "common" | "uncommon" | "rare";
export type CardWork = "upgrade" | "remove";

/**
 * One thing a choice does:
 * - `lose` health, or `pay` money (`all`: every bit of it, `n` at the least), before anything else; one who has not got
 *   it can't choose it. `shrink`: less health for good.
 * - `heal` n, or to full; `grow`: more health for good. `money`. `carriage`: n more, or at the cap what a Pick-up pays.
 * - `cards`: choose 1 of n of a rarity. `fitting`: 1 of n of these rarities, or any of them there is (`any`); a single
 *   one is named before it is chosen. `junk`: an Ear Tag goes into the deck. `work`: cards of the deck upgraded or taken out.
 * - `owe`: one thing owed (riders.ts `OWED`), for so long. `tab`: money owed at the Company Store.
 * - `fight`: a fight here and now, and what winning it does. `ahead`: a fight put on the line on every track.
 * - `late`: the next plain fight is a hard one. `jump`: a row of the line is skipped.
 * - `ride`: a rider climbs aboard, with her help for the rest of the run.
 * - `ask`: the stop asks which card or fitting (mechanics/road/ask.ts). `bill`: n of the Devil's bills of sale.
 * A step that opens a page of its own (`cards`, `fitting`, `work`, `fight`, `ask`) is a choice's last.
 */
export type Step =
  | { readonly do: "lose" | "shrink" | "grow" | "money" | "tab" | "bill"; readonly n: number }
  /** `of`: a rider's, who brings it. */
  | { readonly do: "carriage"; readonly n: number; readonly of?: RiderKey }
  | { readonly do: "pay"; readonly n: number; readonly all?: true }
  | { readonly do: "heal"; readonly n: number | "full" }
  | { readonly do: "cards"; readonly of: OfferRarity; readonly n: number; readonly upgraded?: true }
  | { readonly do: "fitting"; readonly of: readonly OfferRarity[]; readonly n: number | "any" }
  | { readonly do: "work"; readonly work: CardWork; readonly n: number }
  | { readonly do: "owe"; readonly what: OwedKey; readonly for: Term | "act" | "hard fights of the act" }
  | { readonly do: "fight"; readonly who: CastFight; readonly won: readonly Step[] }
  | { readonly do: "ahead"; readonly who: CastFight }
  | { readonly do: "ride"; readonly who: RiderKey }
  | { readonly do: "ask"; readonly of: "siding" | "repent" | "sell" | "favour"; readonly n?: number }
  | { readonly do: "junk" | "late" | "jump" };

export type StepKind = Step["do"];
export type StepOf<K extends StepKind> = Step & { readonly do: K };

/**
 * One way to answer a stop. `was`, `not`: only where the run has done this, or has not ("a1-points/rob"; "left/old_milkers").
 */
export type Choice = { readonly key: string; readonly name: string; readonly steps: readonly Step[]; readonly was?: string; readonly not?: string };

/** One happening of an Unknown stop. `after`: only once this one has been met, and then at the next stop it can stand at. `boss`: only in a run whose act ends on this boss, for what it gives works on no other. */
export type EventRow = { readonly act: ActNo; readonly choices: readonly Choice[]; readonly after?: string; readonly boss?: FightKey };
export type EventRows = Readonly<Record<string, EventRow>>;
