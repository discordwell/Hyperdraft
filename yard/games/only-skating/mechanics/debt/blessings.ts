// The twelve blessings as data: name, god, words, and which module acts on it. A blessing that changes the line is read by
// the line through `state.ts` `blessingWorks` (L62); one that touches only the chassis is the debt's. Unit `debt-hub`.
//
// The words are a card's: what the blessing does in the rule's own words, never the mechanic explained (LN495), one
// word for one thing (LN450). No blessing is named Grip and none says Hold, so the count beside the bar keeps its word,
// and the energy blessing is Frenzy, not Speed (LN637). Each says its numbers as the game's tuning plays them.

import type { Name } from "../line/names.ts";
import type { BlessingId, DebtTuning, Kind } from "../types.ts";
import { BLESSINGS } from "../types.ts";
import { DEBT_TUNING } from "./tuning.ts";

/** One blessing: its name, its god, its words at the game's numbers, the module that acts on it, the first act the gods show it in, and the kind of card its words name, where they name one (line/names.ts). */
export type BlessingDef = { readonly id: BlessingId; readonly name: string; readonly god: Kind; readonly says: string; readonly by: "line" | "debt"; readonly from: number; readonly names?: Name };

/** A blessing's numbers, by what each does (`DebtTuning.blessings[id]`). */
type Numbers = Readonly<Record<string, number>>;

/** "a third", "a half", else a per cent: a share as a card says it. */
function share(x: number): string {
  const named: readonly (readonly [number, string])[] = [
    [1 / 4, "a quarter"],
    [1 / 3, "a third"],
    [1 / 2, "a half"],
  ];
  return named.find(([v]) => Math.abs(v - x) < 1e-9)?.[1] ?? `${Math.round(x * 100)} per cent`;
}

const cards = (n: number): string => (n === 1 ? "1 more card" : `${n} more cards`);

/**
 * One blessing's words and data at its numbers. `from`: the first act the gods show it in (absent, Act 1), for one that
 * wins most fights by itself beside something Act 1 gives: the two are as strong as they were and met an act apart, so that
 * the first half is something to hope with (docs/yard/only-skating/pairs.md).
 */
type Spec = { readonly name: string; readonly god: Kind; readonly by: "line" | "debt"; readonly from?: number; readonly names?: Name; readonly says: (n: Numbers) => string };

/** The twelve, three a god. */
const SPECS: Readonly<Record<BlessingId, Spec>> = {
  frenzy: { name: "Frenzy", god: "spin", by: "debt", says: (n) => `${n["energy"]} more energy every turn.` },
  edge: { name: "Edge", god: "spin", by: "line", names: "spin", says: (n) => `Each landing counts ${n["spins"]} more spin. Your spins don't decay.` },
  bloodIn: { name: "Blood In", god: "spin", by: "line", says: (n) => `Your landings hit ${share(n["share"]!)} harder. Each landing costs you ${n["hp"]} health.` },
  callus: { name: "Callus", god: "grind", by: "debt", says: (n) => `Start every turn with ${n["block"]} Block.` },
  overgrowth: { name: "Overgrowth", god: "grind", by: "debt", says: (n) => `Your Block stays between turns. Start every fight with ${n["block"]} Block.` },
  regrowth: { name: "Regrowth", god: "grind", by: "debt", says: (n) => `Raise your most health by ${n["maxHp"]}. Heal ${n["heal"]} after every fight.` },
  more: { name: "More", god: "flip", by: "debt", says: (n) => `Draw ${cards(n["cards"]!)} every turn.` },
  again: { name: "Again", god: "flip", by: "line", says: () => "Your first trick each turn puts its symbols on the bar twice." },
  afterglow: { name: "Afterglow", god: "flip", by: "line", names: "flip", says: (n) => `Ride: each flip keeps ${n["saves"]} more symbol. ${n["energy"]} more energy on turn 1 and after riding.` },
  foresight: { name: "On Guard", god: "hands", by: "line", from: 2, says: (n) => `Start every turn with ${n["grip"]} Grip. End it with ${n["block"]} Block for each Grip you have.` },
  loophole: { name: "Loophole", god: "hands", by: "line", says: (n) => `They start closing in ${n["late"]} turns late. Bailiffs start hitting ${n["bailiffs"] === 1 ? "a turn" : `${n["bailiffs"]} turns`} late.` },
  upTheSleeve: { name: "Up the Sleeve", god: "hands", by: "debt", says: (n) => `The first card you play each turn costs ${n["less"]} less.` },
};

/** A blessing's numbers, at the tuning `t` plays. */
export const blessingNumbers = (id: BlessingId, t: DebtTuning = DEBT_TUNING): Numbers => t.blessings[id] ?? {};

/** The twelve, three a god, at the numbers `t` plays. */
export const blessingsOf = (t: DebtTuning = DEBT_TUNING): readonly BlessingDef[] => BLESSINGS.map((id) => blessingDef(id, t));

/** One blessing's data. */
export function blessingDef(id: BlessingId, t: DebtTuning = DEBT_TUNING): BlessingDef {
  const spec = SPECS[id];
  return { id, name: spec.name, god: spec.god, says: spec.says(blessingNumbers(id, t)), by: spec.by, from: spec.from ?? 1, ...(spec.names === undefined ? {} : { names: spec.names }) };
}
