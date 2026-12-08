// Lab module (one-tuning, 2026-12-08): the games the dial is measured on. Each is extra loose with some of its paths
// moved back or moved further, built the way a variant file is applied (core tunings.ts), so a lab game is exactly a
// candidate variant file. Lab only: nothing here ships.

import { noir } from "../../packages/content-noir/src/index.ts";
import { EXTRA_LOOSE } from "../../packages/content-noir/variants/index.ts";
import { applyTuning, contentAt } from "../../packages/core/src/tunings.ts";
import type { Game, TuningValue } from "../../packages/core/src/index.ts";

/** A dial on extra loose: paths set (a value equal to loose's drops the path) and paths dropped back to loose's. */
export type Dial = { readonly set?: Readonly<Record<string, TuningValue>>; readonly drop?: readonly string[] };

/** The ten paths of the starters' upgraded faces (Study's jump on extra loose). */
export const STARTER_UPGRADES = Object.keys(EXTRA_LOOSE.sets).filter((p) => /^cards\.(jab|duck|rough_up|snoop|sweet_talk|case_file|gumshoe)\.upgraded\./.test(p));

/** The candidate dials, by name. Filled in as the measurements name them (notes/one-tuning.notes.md). */
export const DIALS: Record<string, Dial> = {
  xl: {},
  // The starters' upgrades as loose has them (a plain step: Jab+ 9, Duck+ 8, Rough Up+ 11 and 2 Exposed, Snoop+ Scry 4
  // and draw 1, Sweet Talk+ 3, Case File+ costs 0, Gumshoe+ 6/6).
  plainstart: { drop: STARTER_UPGRADES },
  // The starters' upgrades a step under doubling and above loose's: no upgraded face doubles its base (Jab 6 to 10, Duck
  // 5 to 9, Rough Up 9 to 13 with 2 Exposed, Snoop Scry 5 and draw 1, Sweet Talk 2 to 3, Case File costs 0 and draws 2,
  // Gumshoe 4/4 to 7/6). Measured against loose's plain step after it cost the expert's Act 1 decks 3 to 21 HP a fight.
  midstart: {
    drop: ["cards.snoop.upgraded.effect.1.n", "cards.sweet_talk.upgraded.effect.0.stacks", "cards.case_file.upgraded.effect.0.n", "cards.gumshoe.upgraded.effect.1.amount", "cards.rough_up.upgraded.effect.1.stacks"],
    set: { "cards.jab.upgraded.effect.0.amount": 10, "cards.duck.upgraded.effect.0.amount": 9, "cards.rough_up.upgraded.effect.0.amount": 13, "cards.gumshoe.upgraded.effect.0.amount": 7 },
  },
  // The starters' upgrades stop doubling, each by the least move (BRIEF 5.19, "double their effects"): every upgraded
  // number under twice its base where extra loose doubles or more (Jab 12 to 11, Duck 10 to 9, Gumshoe's damage 8 to 7,
  // Snoop's draw 2 to 1, Sweet Talk 5 to 3, Rough Up's Exposed 3 to 2: 1 to 2 is loose's own step); what does not double
  // stays (Rough Up's 14, Gumshoe's Block 7, Snoop's Scry 5, Case File+'s cost 0 and draw 3).
  nodouble: {
    drop: ["cards.snoop.upgraded.effect.1.n", "cards.sweet_talk.upgraded.effect.0.stacks", "cards.rough_up.upgraded.effect.1.stacks"],
    set: { "cards.jab.upgraded.effect.0.amount": 11, "cards.duck.upgraded.effect.0.amount": 9, "cards.gumshoe.upgraded.effect.0.amount": 7 },
  },
  // Dutch Courage, the doubler (the card sweep's largest outlier, every act): its first gain back to loose's 1, or a
  // cost of 1 on both faces (the upgrade's energy then pays it back), or both.
  dutch_gain1: { drop: ["cards.dutch_courage.base.effect.0.n.base", "cards.dutch_courage.upgraded.effect.0.n.base"] },
  dutch_cost1: { set: { "cards.dutch_courage.base.cost": 1, "cards.dutch_courage.upgraded.cost": 1 } },
  // Dead to Rights, the owner's engine: 1 Grit a scry, as loose has it (still uncommon, still costs 1 and 0).
  dtr1: { drop: ["cards.dead_to_rights.base.passives.triggers.0.effect.0.n", "cards.dead_to_rights.upgraded.passives.triggers.0.effect.0.n"] },
  // Dead to Rights at 2 a scry but costing 2 (1 upgraded), Bad Temper's cost.
  dtr_cost2: { set: { "cards.dead_to_rights.base.cost": 2, "cards.dead_to_rights.upgraded.cost": 1 } },
  // Jimmy back to loose's 3 a hit (4 upgraded): a common over its rarity's spread in Acts 1 and 2.
  jimmy3: { drop: ["cards.jimmy.base.effect.0.amount", "cards.jimmy.upgraded.effect.0.amount"] },
  dutch_both: { drop: ["cards.dutch_courage.base.effect.0.n.base", "cards.dutch_courage.upgraded.effect.0.n.base"], set: { "cards.dutch_courage.base.cost": 1, "cards.dutch_courage.upgraded.cost": 1 } },
};

/** Dials put together: every drop and every set of each. */
export function both(...ds: Dial[]): Dial {
  return { drop: ds.flatMap((d) => d.drop ?? []), set: Object.assign({}, ...ds.map((d) => d.set ?? {})) };
}
for (const [name, parts] of Object.entries({
  v1a: ["plainstart", "dutch_both", "dtr1"],
  v1b: ["plainstart", "dutch_gain1", "dtr1"],
  v1c: ["plainstart", "dutch_both", "dtr_cost2"],
  v2a: ["plainstart", "dutch_both", "dtr1", "jimmy3"],
  v2b: ["plainstart", "dutch_gain1", "jimmy3"],
  // The chosen dial's cards (one-tuning-design.md): the starters' plain step, the doubler's cost and gain, Jimmy's hit.
  v3: ["plainstart", "dutch_both", "jimmy3"],
  v4: ["midstart", "dutch_both", "jimmy3"],
  v5: ["nodouble", "dutch_both", "jimmy3"],
})) DIALS[name] = both(...parts.map((p) => DIALS[p]!));

export function setsOf(d: Dial): Record<string, TuningValue> {
  const sets: Record<string, TuningValue> = { ...EXTRA_LOOSE.sets };
  for (const p of d.drop ?? []) delete sets[p];
  for (const [p, v] of Object.entries(d.set ?? {})) sets[p] = v;
  for (const [p, v] of Object.entries(sets)) if (JSON.stringify(contentAt(noir.content, p)) === JSON.stringify(v)) delete sets[p];
  return sets;
}

/** Elite rewards: `two` as extra loose has them; `one` with the take removed (the elite's own card reward alone). */
export type EliteContent = "two" | "one";

const built = new Map<string, Game>();

/**
 * The Grit study's lab relics (never in a run: only lab-cards.ts gives them): `lab_grit_t<T>` gains 3 Grit at the
 * start of turn T, so a lab arm reads what Grit gained on turn 1, 3 or 6 is worth against each act's fights.
 */
function withGritRelics(content: Game["content"]): Game["content"] {
  const relics = { ...content.relics } as Record<string, (typeof content.relics)[keyof typeof content.relics]>;
  for (const t of [1, 3, 6]) {
    const id = `lab_grit_t${t}`;
    relics[id] = { id, name: `Lab Grit ${t}`, rarity: "boss", passives: { statics: [], triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: t }, effect: [{ op: "gainGrit", n: 3 }] }] } } as unknown as (typeof content.relics)[keyof typeof content.relics];
  }
  return { ...content, relics: relics as typeof content.relics };
}

export function dialGame(name: string, elite: EliteContent = "two", grit = false): Game {
  const key = `${name}|${elite}|${grit}`;
  const known = built.get(key);
  if (known !== undefined) return known;
  const d = DIALS[name];
  if (d === undefined) throw new Error(`no dial ${name}: ${Object.keys(DIALS).join(", ")}`);
  let content = applyTuning(noir.content, { name: "extra-loose", title: EXTRA_LOOSE.title, about: EXTRA_LOOSE.about, sets: setsOf(d) });
  if (elite === "one") {
    const cases = { ...content.cases } as Record<string, (typeof content.cases)[keyof typeof content.cases]>;
    for (const [id, c] of Object.entries(cases)) {
      if (c.tier !== "elite") continue;
      cases[id] = { ...c, onClose: c.onClose.filter((op) => !(op.op === "reward" && op.grant.grant === "card")) };
    }
    content = { ...content, cases: cases as typeof content.cases };
  }
  if (grit) content = withGritRelics(content);
  const game: Game = { ...noir, content, tuningName: "extra-loose" };
  built.set(key, game);
  return game;
}
