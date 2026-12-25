// The numbers and names the terms, their questions and their proofs say, read from the pack (content-noir's economy and
// tuning) and the engine, so none is typed twice.

import { RACK, RULE_FACTORS, cardId, caseId, dollars, goldRange, healsNoneFrom, relicId, restOn } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";

export { noir };

export const eco = noir.content.economy;
export const tune = noir.content.tuning;
const has = <T>(v: T | null | undefined, what: string): T => {
  if (v === null || v === undefined) throw new Error(`wiki/numbers.ts: the pack has no ${what}, and the wiki says it has`);
  return v;
};
export const floor = has(tune.floor, "Floor");
export const lastWave = has(tune.lastWaveGrows, "last wave that grows");

/** Rule 118: a soured lead's days. The engine keeps the number to itself; test/wiki-questions.test.ts reads it off a board. */
export const SOUR_DAYS = 2;
/** The same on Hard, where every lead is open that much shorter, and a day at the least (rule 131). */
export const SOUR_DAYS_HARD = Math.max(1, SOUR_DAYS - eco.hard.leadLifespan);
/** How many cards fewer a soured lead offers: what its take adds to a case's own reward (core `offerSlots`), whatever relics do to the two. */
export const SOUR_FEWER = 2;

const pct = (bps: number): string => `${Math.round(bps / 100)}%`;

/** Rule 74's "50% more" and rule 75's "a third less", from the engine's factors. */
export const MORE = pct(RULE_FACTORS.exposed - 10000);
export const LESS = Math.round((10000 - RULE_FACTORS.shaken) / 100) === 33 ? "a third" : pct(10000 - RULE_FACTORS.shaken);
export const REST = pct(eco.restHeal);
export const REST_HP = Math.floor((eco.maxHp * eco.restHeal) / 10000);
const onHard = restOn(eco, "hard");
export const REST_ON_HARD = pct(onHard);
export const REST_HP_ON_HARD = Math.floor((eco.maxHp * onHard) / 10000);
/** The act from which on a closed case heals nothing, on both settings (2026-12-25). Before it, it heals the economy's `healAfterCase`. */
export const NO_HEAL_FROM = has(healsNoneFrom(noir.content, "regular") === healsNoneFrom(noir.content, "hard") ? healsNoneFrom(noir.content, "hard") : null, "act from which on a closed case heals nothing");
/** What Head Start leaves of a Rest, on Regular and on Hard. */
const headStart = has(noir.content.relics[relicId("float")]?.passives.statics.flatMap((s) => (s.mod === "economy" && s.field === "restHeal" && s.delta !== undefined ? [s.delta] : []))[0], "smaller Rest of Head Start's");
export const REST_HEAD_START = pct(eco.restHeal + headStart);
export const REST_HEAD_START_ON_HARD = pct(onHard + headStart);
export const HARD_BETWEEN = pct(eco.bossHealMissing.hard);
export const HARD_HP = pct(eco.hard.eliteBossHp - 10000);
/** The act from which, on Hard, whoever shows a blow as an ordinary case closes lands it first. */
export const LAST_BLOWS = Math.min(...Object.values(noir.content.cases).filter((c) => c.lastBlows === true).map((c) => c.act));

/** What a symbol put on somebody is worth in health, where any goes on them in the end: in Acts 1 and 2, and in Act 3. */
const onThem = (id: string): number => has(noir.content.cases[caseId(id)]?.beats.flatMap((b) => b.steps).flatMap((s) => s.goals).flatMap((g) => (g.goal === "defeat" && g.symbolWorth !== undefined ? [g.symbolWorth] : []))[0], `worth of a symbol in ${id}`);
export const ON_HIM = onThem("captain_royce");
export const ON_HIM_IN_ACT_3 = onThem("the_quiet_house");

/** The Drunk at which an Attack starts to miss, and at which symbols start to die. */
export const MISS_FROM = tune.missByDrunk.findIndex((x) => x > 0);
export const DEAD_FROM = tune.deadByDrunk.findIndex((x) => x > 0);
export const missAt = (drunk: number): string => pct(tune.missByDrunk[drunk]!);
export const deadAt = (drunk: number): string => pct(tune.deadByDrunk[drunk]!);

/** The Drunk that Drunk and Disorderly pours as it is played. */
const loud = noir.content.cards[cardId("drunk_and_disorderly")];
export const POURS = has(loud?.type !== "habit" ? null : loud.base.effect.flatMap((op) => (op.op === "drink" ? [op.n] : []))[0], "Drunk and Disorderly that pours");

/** "1 wild", "2 wilds". */
export const wilds = (n: number): string => `${n} ${n === 1 ? "wild" : "wilds"}`;

/** How many can owe you one at a time. */
export const FAVORS = RACK;

/** What a case of a kind pays, from the least any act pays for one to the most. */
export const pays = (tier: "normal" | "elite" | "boss"): string => {
  // The last act's boss case pays nothing (rule 102).
  const acts = noir.content.acts.filter((_, i, all) => tier !== "boss" || i < all.length - 1).map((a) => goldRange(eco, tier, 1, a));
  const [lo, hi] = [Math.min(...acts.map((g) => g.lo)), Math.max(...acts.map((g) => g.hi))];
  return dollars({ min: lo, max: hi });
};

/** How many acts a run has. */
export const ACTS = noir.content.acts.length;

/** The last day a lead can be followed in an act with no late case. */
export const LAST_FREE = eco.daysPerAct - 1;

export const cardName = (id: string): string => {
  const def = Object.values(noir.content.cards).find((c) => c.id === id);
  if (def === undefined) throw new Error(`wiki/numbers.ts: no card ${id}`);
  return def.name;
};
export const relicName = (id: string): string => {
  const def = Object.values(noir.content.relics).find((r) => r.id === id);
  if (def === undefined) throw new Error(`wiki/numbers.ts: no relic ${id}`);
  return def.name;
};

/** The acts whose cases of one kind all have more health each day (content `CaseDef.grows`), in words, and the day it stops. */
const growsIn = (tier: "normal" | "elite"): { readonly acts: string; readonly until: number } => {
  const all = Object.values(noir.content.cases).filter((c) => c.tier === tier);
  const acts = noir.content.acts.map((a) => a.act).filter((act) => all.filter((c) => c.act === act).every((c) => c.grows !== undefined));
  return { acts: `${acts.length === 1 ? "Act" : "Acts"} ${acts.join(", ").replace(/, (?=\d$)/, " and ")}`, until: Math.max(...all.filter((c) => acts.includes(c.act)).map((c) => c.grows!.days[1])) };
};
/** Where the man of a hard case has less health the earlier you go, and where everybody in an ordinary case does. */
export const ELITES_GROW = growsIn("elite");
export const CASES_GROW = growsIn("normal");

/** Whom your Block only half stops, on Hard: the men their cases' rules name (mechanics case/rooms/half-block.ts). */
export const HALF_STOPPED = Object.values(noir.content.cases).flatMap((c) => {
  const who = (c.mech?.["case"] as { readonly hard?: { readonly rule?: { readonly halves?: string } } } | undefined)?.hard?.rule?.halves;
  return who === undefined ? [] : [noir.content.enemies[who as never]!.name];
}).join(" and ");
