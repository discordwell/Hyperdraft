// Content integrity, the static authoring lints of bible part 1 section 5,
// and the numbers section 6 states, checked against the data.
// Unit: noir content (U6).

import { describe, expect, it } from "vitest";
import type { CaseDef, Condition, Effect, EnemyDef, FlagId, Op, PatternDef, StepDef } from "@yard/core";
import { OPS_ALLOWED_IN, caseSlots, caseSteps, triggerFeedsItself } from "@yard/core";
import type { Trigger } from "@yard/core";
import { content } from "../src/index.ts";

// ---------------------------------------------------------------------------
// Walking the content

/** Every operation in an effect, `if` branches included. A delayed effect (V11) is located on its own, in the `spent` slot. */
function opsIn(effect: Effect): Op[] {
  return effect.flatMap((op) => (op.op === "if" ? [op, ...opsIn(op.then), ...opsIn(op.else)] : [op]));
}

/** A trigger's slot: a `caseClosed` trigger's is `run` (V27), every other relic or Habit trigger's `passive`. */
function triggerSlot(t: Trigger): Slot {
  return t.on === "caseClosed" ? "run" : "passive";
}

type Slot = keyof typeof OPS_ALLOWED_IN;
type Located = { readonly where: string; readonly slot: Slot; readonly effect: Effect };

const cases = Object.values(content.cases);
const enemies = Object.values(content.enemies);
const leads = Object.values(content.leads);

/** A pattern's actions: an enemy's are its intents; a Scene's use OPS_ALLOWED_IN.scene (an enemy's and rule 60's drain). */
function patternEffects(where: string, pattern: PatternDef | null, slot: "intent" | "scene" = "intent"): Located[] {
  return pattern === null ? [] : pattern.actions.map((a) => ({ where: `${where} ${a.id}`, slot, effect: a.effect }));
}

function stepEffects(where: string, s: StepDef): Located[] {
  return [{ where: `${where} onFill`, slot: "caseEffect", effect: s.onFill }];
}

/** Every effect in the content, with the slot whose operations it may use. Rewrite targets' on-fill effects included. */
function allEffects(): Located[] {
  const out: Located[] = [];
  for (const card of Object.values(content.cards)) {
    if (card.type === "junk") continue;
    for (const [level, f] of [["base", card.base], ["upgraded", card.upgraded]] as const) {
      out.push({ where: `card ${card.id} ${level}`, slot: card.favor === true ? "favor" : "card", effect: f.effect });
      if (f.held !== undefined) out.push({ where: `card ${card.id} ${level} held`, slot: "held", effect: f.held });
      if (f.spent !== undefined) out.push({ where: `card ${card.id} ${level} spent`, slot: "spent", effect: f.spent });
      if ("passives" in f) for (const t of f.passives.triggers) out.push({ where: `card ${card.id} ${level} ${t.on}`, slot: triggerSlot(t), effect: t.effect });
    }
  }
  for (const relic of Object.values(content.relics)) {
    for (const t of relic.passives.triggers) out.push({ where: `relic ${relic.id} ${t.on}`, slot: triggerSlot(t), effect: t.effect });
  }
  for (const e of enemies) {
    out.push(...patternEffects(`enemy ${e.id}`, e.pattern));
    for (const t of e.triggers) out.push({ where: `enemy ${e.id} ${t.on}`, slot: "intent", effect: t.effect });
  }
  for (const c of cases) {
    out.push(...patternEffects(`case ${c.id} scene`, c.scene.pattern, "scene"));
    for (const s of caseSteps(c)) out.push(...stepEffects(`case ${c.id} step ${s.key}`, s));
    if (c.optional !== null) out.push({ where: `case ${c.id} optional`, slot: "caseEffect", effect: c.optional.reward });
    if (c.rival !== null) out.push({ where: `case ${c.id} rival`, slot: "caseEffect", effect: c.rival.result });
    out.push({ where: `case ${c.id} onClose`, slot: "caseEffect", effect: c.onClose });
  }
  for (let i = 0; i < out.length; i++) {
    const { where, effect } = out[i]!;
    for (const op of opsIn(effect)) {
      if (op.op === "rewriteStep" && "goals" in op.to) out.push(...stepEffects(`${where} rewrite`, op.to));
      if (op.op === "delay") out.push({ where: `${where} delay`, slot: "spent", effect: op.effect });
    }
  }
  return out;
}

/** Every step a case can show: its own steps and every step a Rewrite in it puts in place. */
function rewritesIn(c: CaseDef): { where: string; op: Extract<Op, { op: "rewriteStep" }> }[] {
  const sources: [string, Effect][] = [
    ...(c.scene.pattern?.actions.map((a): [string, Effect] => [`scene ${a.id}`, a.effect]) ?? []),
    ...caseSteps(c).map((s): [string, Effect] => [`step ${s.key} onFill`, s.onFill]),
    ...(c.rival === null ? [] : [["rival", c.rival.result] as [string, Effect]]),
    ...c.enemies.flatMap((slot) => enemyOf(slot.enemy).pattern.actions.map((a): [string, Effect] => [`enemy ${slot.enemy} ${a.id}`, a.effect])),
  ];
  return sources.flatMap(([where, effect]) => opsIn(effect).flatMap((op) => (op.op === "rewriteStep" ? [{ where, op }] : [])));
}

function enemyOf(id: string): EnemyDef {
  const e = enemies.find((x) => x.id === id);
  if (e === undefined) throw new Error(`no enemy ${id}`);
  return e;
}

function caseOf(id: string): CaseDef {
  const c = content.cases[id as CaseDef["id"]];
  if (c === undefined) throw new Error(`no case ${id}`);
  return c;
}

function conditionsIn(effect: Effect): Condition[] {
  return opsIn(effect).flatMap((op) => (op.op === "if" ? [op.cond] : []));
}

function triggerConditions(): Condition[] {
  const triggers = [
    ...Object.values(content.relics).flatMap((r) => r.passives.triggers),
    ...Object.values(content.cards).flatMap((c) => (c.type === "habit" ? [...c.base.passives.triggers, ...c.upgraded.passives.triggers] : [])),
    ...enemies.flatMap((e) => e.triggers),
  ];
  return triggers.flatMap((t) => (t.when === null ? [] : [t.when]));
}

/** Rule 105's "reads": every place a flag changes what happens. A lead's `reads` only shows them, so it is not one. */
function flagReads(): { flag: FlagId; where: string }[] {
  const out: { flag: FlagId; where: string }[] = [];
  const conds = (where: string, cs: readonly Condition[]) => {
    for (const c of cs) if (c.cond === "flag") out.push({ flag: c.flag, where });
  };
  for (const { where, effect } of allEffects()) conds(where, conditionsIn(effect));
  conds("triggers", triggerConditions());
  const swaps = (where: string, p: PatternDef | null) => {
    for (const s of p?.swaps ?? []) if (s.when.swap === "flag") out.push({ flag: s.when.flag, where });
  };
  for (const e of enemies) swaps(`enemy ${e.id}`, e.pattern);
  for (const c of cases) {
    swaps(`case ${c.id} scene`, c.scene.pattern);
    for (const s of caseSlots(c)) if (s.ifFlag !== undefined) out.push({ flag: s.ifFlag, where: `case ${c.id} enemies` });
    const steps: StepDef[] = [...caseSteps(c), ...rewritesIn(c).flatMap((r) => ("goals" in r.op.to ? [r.op.to] : []))];
    for (const s of steps) for (const sp of s.startProgress) out.push({ flag: sp.flag, where: `case ${c.id} ${s.name}` });
    // Rule 141 (Her Mark 4c): a start from a group of flags reads each of them (the Ball's exhibits).
    for (const s of steps) for (const sf of s.startFrom ?? []) if ("flags" in sf) for (const flag of sf.flags) out.push({ flag, where: `case ${c.id} ${s.name}` });
  }
  for (const act of content.acts) for (const v of act.boss.variants) conds(`act ${act.act} boss`, v.when);
  // Rule 186's cutscenes read flags as the ending does.
  for (const act of content.acts) {
    for (const [what, slots] of [["ending", act.ending], ["closing", act.closing], ["opening", act.opening]] as const) for (const slot of slots ?? []) for (const c of slot) conds(`act ${act.act} ${what}`, c.when);
  }
  return out;
}

/** The exhibits a kind of lead turns up, whatever the case (content `jobs`). */
/** Exhibits no case sets: a kind of lead's and a caller's. */
const givenExhibits = [...cases.flatMap((c) => (c.pays ?? []).flatMap((w) => (w.gives ?? []).flatMap((g) => (g.grant === "exhibit" ? [g.flag] : g.grant === "oneOf" ? g.of.flatMap((x) => (x.gives === "exhibit" ? [x.flag] : [])) : [])))), ...Object.values(content.jobs?.kinds ?? {}).flatMap((k) => (k.inKind ?? []).flatMap((g) => (g.grant === "exhibit" ? [g.flag] : []))), ...(content.callers?.list ?? []).flatMap((c) => c.ways.flatMap((w) => w.gets.flatMap((g) => ("exhibit" in g ? [g.exhibit] : []))))];

/** The flags no operation sets: a caller's answer (content `CallerGift` sets), and a case's own rule (Old Tuesday taken off you). */
const stringsIn = (x: unknown): string[] => (typeof x === "string" ? [x] : x !== null && typeof x === "object" ? Object.values(x).flatMap(stringsIn) : []);
const setElsewhere = [...(content.callers?.list ?? []).flatMap((c) => c.ways.flatMap((w) => w.gets.flatMap((g) => ("sets" in g ? [g.sets] : [])))), ...cases.flatMap((c) => stringsIn(c.mech).filter((s): s is FlagId => s in content.flags))];

/** Rules 104, 118, 185: setFlag operations, consequence leads, the act's calendar and the exhibits a kind of lead or a case's own pay gives. */
function flagWrites(): { flag: FlagId; where: string }[] {
  const out: { flag: FlagId; where: string }[] = [];
  for (const { where, effect } of allEffects()) for (const op of opsIn(effect)) if (op.op === "setFlag") out.push({ flag: op.flag, where });
  for (const lead of leads) if (lead.cold.cold === "consequence") out.push({ flag: lead.cold.flag, where: `lead ${lead.id} cold` });
  // Rule 185: the act's calendar.
  for (const act of content.acts) for (const c of act.calendar ?? []) out.push({ flag: c.flag, where: `act ${act.act} calendar day ${c.from}` });
  for (const flag of [...givenExhibits, ...setElsewhere]) out.push({ flag, where: "a kind of lead, a caller or a case's rule" });
  return out;
}

// ---------------------------------------------------------------------------

describe("noir content integrity", () => {

  it("every id it references exists", () => {
    const missing: string[] = [];
    const need = (table: object, id: string, where: string) => {
      if (!(id in table)) missing.push(`${where}: ${id}`);
    };
    for (const id of content.starterDeck) need(content.cards, id, "starterDeck");
    need(content.cards, content.hardJunk, "hardJunk");
    for (const c of cases) {
      for (const slot of c.enemies) need(content.enemies, slot.enemy, `case ${c.id}`);
      for (const lead of c.followUps) need(content.leads, lead, `case ${c.id} followUps`);
      for (const slot of c.enemies) if (slot.cast?.cast === "fromClosed") for (const ch of slot.cast.choices) need(content.cases, ch.case, `case ${c.id} cast`);
    }
    for (const { where, effect } of allEffects()) {
      for (const op of opsIn(effect)) {
        if (op.op === "summon") need(content.enemies, op.enemy, where);
        if (op.op === "addJunk" || op.op === "addCard") need(content.cards, op.card, where);
      }
    }
    for (const lead of leads) {
      const ids = lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
      for (const id of ids) need(content.cases, id, `lead ${lead.id}`);
    }
    for (const act of content.acts) {
      for (const id of act.coldOpens) need(content.cases, id, `act ${act.act} coldOpens`);
      need(content.cases, act.boss.fallback, `act ${act.act} boss`);
      for (const v of act.boss.variants) need(content.cases, v.case, `act ${act.act} boss variant`);
      for (const id of [act.midpoint, ...act.elites, ...act.pool, ...act.street]) need(content.leads, id, `act ${act.act}`);
    }
    for (const { flag, where } of [...flagReads(), ...flagWrites()]) need(content.flags, flag, where);
    expect(missing).toEqual([]);
  });

  // Rule 35 as reworded for beats (encounter v2's A3, 2026-12-04): a Defeat step or way names one enemy, so a type it
  // names must be that one enemy: in one slot of one wave, a wave that never comes again (rule 182), and never summoned;
  // or (rule 183, story v2 C10, Her Mark 4c) brought in once by a beat as it opens, one at most, and by nothing else: the
  // Ashworth House's beat 2 brings Ashworth through the glass.

  // Rule 183 (encounter v2's A3, 2026-12-04): the owner, BRIEF 1.4: "Elite encounters: defeat the elite and also resolve
  // the symbols." A Defeat step of an elite or boss stands in a beat with a symbol step, so a spend counts during the fight.
  // Soldier Dace asks his symbols first, in two steps a blow can also close, and then the man himself.
  const SYMBOLS_FIRST: readonly string[] = ["soldier_dace"];
  it("rule 183: an elite's or boss's Defeat step stands in a beat beside a symbol step, or after the beats that ask them", () => {
    const bad: string[] = [];
    for (const id of SYMBOLS_FIRST) expect(caseOf(id).beats.slice(0, -1).every((b) => b.steps.some((st) => st.goals.some((g) => g.goal === "symbols"))), id).toBe(true);
    for (const c of cases.filter((x) => x.tier !== "normal")) {
      for (const b of c.beats) {
        const defeatOnly = b.steps.filter((st) => st.goals.every((g) => g.goal === "defeat"));
        if (defeatOnly.length > 0 && !SYMBOLS_FIRST.includes(c.id) && !b.steps.some((st) => st.goals.some((g) => g.goal === "symbols"))) bad.push(`${c.id}: ${defeatOnly.map((st) => st.key).join(", ")}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("operations per slot (OPS_ALLOWED_IN)", () => {

  it("V28: no relic or Habit trigger can fire its own hook without a filter that stops it", () => {
    const triggers: { where: string; trigger: Trigger }[] = [];
    for (const card of Object.values(content.cards)) {
      if (card.type !== "habit") continue;
      for (const f of [card.base, card.upgraded]) for (const t of f.passives.triggers) triggers.push({ where: `card ${card.id}`, trigger: t });
    }
    for (const relic of Object.values(content.relics)) for (const t of relic.passives.triggers) triggers.push({ where: `relic ${relic.id}`, trigger: t });
    expect(triggers.filter((t) => triggerFeedsItself(t.trigger)).map((t) => t.where)).toEqual([]);
  });
});

describe("authoring lints (part 1 section 5)", () => {

  // The run model over the whole content takes about 18 s: the two tests that read it are sweeps, `pnpm game:soak`'s, and
  // the model is built in the first of them, since a tag cannot skip a describe body. `pnpm game` holds the model on
  // Act 1 alone, R16's test below, and each act's model alone, the act-by-act test below, as their samples (L2,
  // 2026-12-08).

  it("lint 6: every flag read has a writer", () => {
    const writes = new Set(flagWrites().map((f) => f.flag as string));
    expect(flagReads().map((f) => f.flag as string).filter((f) => !writes.has(f))).toEqual([]);
  });
});
