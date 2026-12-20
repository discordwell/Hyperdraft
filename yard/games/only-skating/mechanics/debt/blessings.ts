// Each arm's twelve blessings as data (synthesis 3; attempts/session/rules.json, attempts/codex/rules.json): name, god,
// words, and which module acts on it. A blessing that changes the line is read by the line through `state.ts`
// `blessingWorks` (L62); one that touches only the chassis is the debt's. Unit `debt-hub`.
//
// The words are a card's: what the blessing does in the rule's own words, never the mechanic explained (LN495), one
// word for one thing (LN450). No blessing is named Grip and none says Hold, so the count beside the bar keeps its word,
// and the energy blessing is Frenzy, not Speed (LN637). Each says its numbers as the game's tuning plays them: the
// session arm's from `DebtTuning.blessings`, the codex arm's from the same place over its attempt's own numbers
// (`CODEX_NUMBERS`), which stand until the codex arm is built (asks T3-judge-line, T3-rest-service, T3-reward-first).

import type { Arm, BlessingId, DebtTuning, Kind } from "../types.ts";
import { BLESSINGS_OF } from "../types.ts";
import { DEBT_TUNING } from "./tuning.ts";

/** One blessing: its name, its god, its words at the game's numbers, and the module that acts on it. */
export type BlessingDef = { readonly id: BlessingId; readonly name: string; readonly god: Kind; readonly says: string; readonly by: "line" | "debt" };

/** A blessing's numbers, by what each does (`DebtTuning.blessings[id]`). */
type Numbers = Readonly<Record<string, number>>;

/** The codex arm's numbers as its attempt gives them (attempts/codex/rules.json `gifts`), read where the tuning names none. */
export const CODEX_NUMBERS: Readonly<Partial<Record<BlessingId, Numbers>>> = {
  frenzy: { energy: 1 },
  hunger: { first: 60 },
  spite: { every: 40 },
  nerve: { block: 4 },
  shelter: { block: 9 },
  bone: { block: 9 },
  luck: { cards: 1 },
  echo: { per: 12 },
  thorns: { per: 12 },
  air: { block: 5 },
  silk: { block: 7 },
  wings: { cards: 2 },
};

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

/** One blessing's words and data at its numbers. */
type Spec = { readonly name: string; readonly god: Kind; readonly by: "line" | "debt"; readonly says: (n: Numbers) => string };

/** The session arm's twelve, three a god (attempts/session/rules.json `gods.blessings`), in `BLESSINGS_OF.session` order. */
const SESSION: Readonly<Record<(typeof BLESSINGS_OF.session)[number], Spec>> = {
  frenzy: { name: "Frenzy", god: "spin", by: "debt", says: (n) => `${n["energy"]} more energy every turn.` },
  edge: { name: "Edge", god: "spin", by: "line", says: (n) => `Each landing counts ${n["spins"]} more spin. Your spins don't decay.` },
  bloodIn: { name: "Blood In", god: "spin", by: "line", says: (n) => `Your landings hit ${share(n["share"]!)} harder. Each landing costs you ${n["hp"]} health.` },
  callus: { name: "Callus", god: "grind", by: "debt", says: (n) => `Start every turn with ${n["block"]} Block.` },
  overgrowth: { name: "Overgrowth", god: "grind", by: "debt", says: (n) => `Your Block stays between turns. Start every fight with ${n["block"]} Block.` },
  regrowth: { name: "Regrowth", god: "grind", by: "debt", says: (n) => `Raise your most health by ${n["maxHp"]}. Heal ${n["heal"]} after every fight.` },
  more: { name: "More", god: "flip", by: "debt", says: (n) => `Draw ${cards(n["cards"]!)} every turn.` },
  again: { name: "Again", god: "flip", by: "line", says: () => "Your first trick each turn puts its symbols on the bar twice." },
  afterglow: { name: "Afterglow", god: "flip", by: "line", says: (n) => `Each flip saves ${n["saves"]} more symbol. After a ride, ${n["energy"]} more energy.` },
  foresight: { name: "Foresight", god: "hands", by: "line", says: (n) => `Start every turn with ${n["grip"]} Grip.` },
  loophole: { name: "Loophole", god: "hands", by: "line", says: (n) => `They start closing in ${n["late"]} turns late.` },
  upTheSleeve: { name: "Up the Sleeve", god: "hands", by: "debt", says: (n) => `The first card you play each turn costs ${n["less"]} less.` },
};

/** The codex arm's twelve, three a god (attempts/codex/rules.json `gifts`; its Speed is Frenzy), in `BLESSINGS_OF.codex` order. */
const CODEX: Readonly<Record<(typeof BLESSINGS_OF.codex)[number], Spec>> = {
  frenzy: SESSION.frenzy,
  hunger: { name: "Hunger", god: "spin", by: "line", says: (n) => `Your first landing in each fight deals ${n["first"]} more.` },
  spite: { name: "Spite", god: "spin", by: "line", says: (n) => `Every landing deals ${n["every"]} more.` },
  nerve: { name: "Nerve", god: "grind", by: "debt", says: (n) => `Start every turn with ${n["block"]} Block.` },
  shelter: { name: "Shelter", god: "grind", by: "debt", says: (n) => `Start every fight with ${n["block"]} Block.` },
  bone: { name: "Bone", god: "grind", by: "line", says: (n) => `Gain ${n["block"]} Block on a turn you play two kinds.` },
  luck: { name: "Luck", god: "flip", by: "debt", says: (n) => `Draw ${cards(n["cards"]!)} every turn.` },
  echo: { name: "Echo", god: "flip", by: "line", says: (n) => `Each landing deals ${n["per"]} more for each symbol of its longest kind.` },
  thorns: { name: "Thorns", god: "flip", by: "line", says: (n) => `Each landing deals ${n["per"]} more for each trick in it.` },
  air: { name: "Air", god: "hands", by: "line", says: (n) => `Gain ${n["block"]} Block when you ride on.` },
  silk: { name: "Silk", god: "hands", by: "line", says: (n) => `Gain ${n["block"]} Block when you land.` },
  wings: { name: "Wings", god: "hands", by: "line", says: (n) => `Draw ${cards(n["cards"]!)} after a ride.` },
};

const SPECS: Readonly<Record<Arm, Readonly<Partial<Record<BlessingId, Spec>>>>> = { session: SESSION, codex: CODEX };

/** A blessing's numbers in an arm: the tuning's, over the codex arm's own where the tuning names none. */
export function blessingNumbers(arm: Arm, id: BlessingId, t: DebtTuning = DEBT_TUNING): Numbers {
  const own = arm === "codex" ? (CODEX_NUMBERS[id] ?? {}) : {};
  return { ...own, ...(t.blessings[id] ?? {}) };
}

/** Each arm's twelve, three a god, at the numbers `t` plays. */
export function blessingsOf(arm: Arm, t: DebtTuning = DEBT_TUNING): readonly BlessingDef[] {
  return BLESSINGS_OF[arm].map((id) => blessingDef(arm, id, t));
}

/** One blessing's data in an arm. */
export function blessingDef(arm: Arm, id: BlessingId, t: DebtTuning = DEBT_TUNING): BlessingDef {
  const spec = SPECS[arm][id];
  if (spec === undefined) throw new Error(`debt/blessings.ts: the ${arm} arm has no blessing ${id}`);
  return { id, name: spec.name, god: spec.god, says: spec.says(blessingNumbers(arm, id, t)), by: spec.by };
}
