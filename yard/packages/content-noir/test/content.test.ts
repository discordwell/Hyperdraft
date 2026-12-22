// Content integrity, the static authoring lints of bible part 1 section 5,
// and the numbers section 6 states, checked against the data.
// Unit: noir content (U6).

import { describe, expect, it } from "vitest";
import type { ActionDef, ActionId, CardDef, CaseDef, CaseStepDef, Condition, Content, Effect, EnemyDef, EnemyId, FlagId, Goal, Op, Passives, PatternDef, StepDef, StepGoals } from "@yard/core";
import { OPS_ALLOWED_IN, caseEffects, caseSlots, caseSteps, cardId, drunkFree, enemiesOfCase, grownStep, mulBps, opsIn as opsInAll, relicId, triggerFeedsItself, triggerText } from "@yard/core";
import type { Trigger } from "@yard/core";
import { content, noir } from "../src/index.ts";
import { FIRE_UNANSWERED } from "../src/act1/flags.ts";
import { SAMPLE_RELICS } from "./verify/helpers.ts";
import { flagRuns } from "./flag-runs.ts";
import type { FlagRuns } from "./flag-runs.ts";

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
      out.push({ where: `card ${card.id} ${level}`, slot: "card", effect: f.effect });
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

/** Rules 104, 118, 185: setFlag operations, consequence leads and the act's calendar. */
function flagWrites(): { flag: FlagId; where: string }[] {
  const out: { flag: FlagId; where: string }[] = [];
  for (const { where, effect } of allEffects()) for (const op of opsIn(effect)) if (op.op === "setFlag") out.push({ flag: op.flag, where });
  for (const lead of leads) if (lead.cold.cold === "consequence") out.push({ flag: lead.cold.flag, where: `lead ${lead.id} cold` });
  // Rule 185: the act's calendar.
  for (const act of content.acts) for (const c of act.calendar ?? []) out.push({ flag: c.flag, where: `act ${act.act} calendar day ${c.from}` });
  return out;
}

/** A step as the bible writes it: "Defeat the Ragpicker, or 3 of lips or book". */
function goalsText(goals: StepGoals): string {
  const one = (g: Goal): string => {
    if (g.goal === "symbols") return `${g.count} of ${g.accepts.join(" or ")}`;
    return `Defeat ${typeof g.enemy === "object" ? g.enemy.cast : enemyOf(g.enemy).name.replace(/^The /, "the ")}`;
  };
  return goals.map(one).join(", or ");
}

function stepText(s: CaseStepDef): string {
  const goals = goalsText(s.goals);
  return goals.toLowerCase() === s.name.toLowerCase() ? s.name : `${s.name}: ${goals}`;
}

// ---------------------------------------------------------------------------
// The first turns, without a player. Enough of rules 47-55 and 65 to read off
// a case's incoming damage and rival advances; it plays no cards, so nothing
// fills and no flag is set. Incoming is counted as each hit lands, after your
// Exposed drops at the end of your turn. The engine's own computation is U1's
// and U7's; this one checks the content without depending on theirs.

type Unit = { readonly uid: number; readonly enemy: EnemyDef; grit: number; acted: number; readonly picks: ActionId[] };

/** Rule 48: the action a pattern shows on its `n`th turn (from 1). A pick is stated, as the bible's examples state rolls. */
function patternAction(pattern: PatternDef, n: number, stated: string | undefined, picks: ActionId[]): ActionDef {
  let id: ActionId;
  if (n <= pattern.opener.length) id = pattern.opener[n - 1]!;
  else if (pattern.then.kind === "cycle") id = pattern.then.order[(n - pattern.opener.length - 1) % pattern.then.order.length]!;
  else {
    const option = pattern.then.options.find((o) => o.action === stated);
    if (option === undefined) throw new Error(`turn ${n}: a pick must be stated (got ${stated})`);
    if (option.notTwice && picks[picks.length - 1] === option.action) throw new Error(`turn ${n}: ${option.action} twice in a row`);
    picks.push(option.action);
    id = option.action;
  }
  const action = pattern.actions.find((a) => a.id === id);
  if (action === undefined) throw new Error(`no action ${id}`);
  return action;
}

type Run = { incoming: number[]; meter: number[]; scene: ActionDef[]; enemies: string[] };

/** Picks are keyed `<enemy uid>/<turn>`; uids count arrivals from 1 (DESIGN.md 2.1). An enemy a flag brings (rule 185's calendar among them) is there only with that flag in `flags`. */
function firstTurns(c: CaseDef, turns: number, stated: Record<string, string> = {}, flags: readonly string[] = []): Run {
  const run: Run = { incoming: [], meter: [], scene: [], enemies: [] };
  const units: Unit[] = [];
  let uid = 0;
  const arrive = (enemy: EnemyDef) => units.push({ uid: ++uid, enemy, grit: 0, acted: 0, picks: [] });
  const there = (slot: CaseDef["enemies"][number]) => slot.ifFlag === undefined || flags.includes(slot.ifFlag);
  for (const slot of c.enemies) if (there(slot)) arrive(enemyOf(slot.enemy));
  let exposed = 0;
  let meter = 0;
  // Rule 60: only the enemies a rival names fill its meter.
  const advances = (enemy: string | null) => c.rival !== null && enemy !== null && c.rival.advancedBy.some((e) => e === enemy);
  const act = (effect: Effect, self: Unit | null, enemy: string | null) => {
    for (const op of effect) {
      if (op.op === "if") throw new Error("conditional intents are not simulated");
      if (op.op === "applyStatus" && op.status === "grit") {
        const n = typeof op.stacks === "number" ? op.stacks : 0;
        if (op.target.sel === "self" && self !== null) self.grit += n;
        else if (op.target.sel === "allEnemies") for (const u of units) u.grit += n;
        else throw new Error(`grit on ${op.target.sel}`);
      }
      if (op.op === "applyStatus" && op.status === "exposed" && op.target.sel === "player") exposed += typeof op.stacks === "number" ? op.stacks : 0;
      if (op.op === "summon") {
        const room = op.upTo === null ? op.count : Math.max(0, Math.min(op.count, op.upTo - units.filter((u) => u.enemy.id === op.enemy).length));
        for (let i = 0; i < room; i++) arrive(enemyOf(op.enemy));
      }
      if (op.op === "advance" && advances(enemy)) meter += op.n;
    }
  };
  for (let turn = 1; turn <= turns; turn++) {
    // Shown intents (rules 48, 53).
    const shown = units.map((u) => ({ u, a: patternAction(u.enemy.pattern, u.acted + 1, stated[`${u.uid}/${turn}`], u.picks) }));
    const sceneAction = c.scene.pattern === null ? null : patternAction(c.scene.pattern, turn, stated[`scene/${turn}`], []);
    // End of your turn (rule 21): your Exposed drops by 1 before the enemies act (rule 76).
    exposed = Math.max(0, exposed - 1);
    // Each hit as it lands (rule 65): the enemy's Grit added, times 1.5 while you are Exposed, rounded down.
    let incoming = 0;
    for (const { u, a } of shown) {
      for (const op of a.effect) if (op.op === "attack") incoming += (op.times as number) * mulBps((op.amount as number) + u.grit, exposed > 0 ? 15000 : 10000);
    }
    for (const op of sceneAction?.effect ?? []) {
      if (op.op === "damage" && op.target.sel === "player") {
        const amount = op.amount;
        incoming += typeof amount === "number" ? amount : NaN;
      }
    }
    run.incoming.push(incoming);
    if (sceneAction !== null) run.scene.push(sceneAction);
    // Enemy turn (rule 51): left to right, then the Scene.
    for (const { u, a } of shown) {
      act(a.effect, u, u.enemy.id);
      u.acted++;
    }
    if (sceneAction !== null) act(sceneAction.effect, null, null);
    // Rules 51 and 177: then each wave whose turn is the next one comes in; a coin's wave (rule 178) on its first turn unless `wave/<i>` is stated "later".
    c.waves.forEach((w, i) => {
      const at = w.turn === null || typeof w.turn === "number" ? w.turn : stated[`wave/${i}`] === "later" ? w.turn[1] : w.turn[0];
      if (at === turn + 1) for (const s of w.enemies) if (there(s)) arrive(enemyOf(s.enemy));
    });
    run.meter.push(meter);
  }
  run.enemies = units.map((u) => u.enemy.id);
  return run;
}

/** The action names a lone enemy shows on its first `n` turns. */
function sequence(id: string, n: number, stated: readonly string[] = []): string[] {
  const e = enemyOf(id);
  const picks: ActionId[] = [];
  return Array.from({ length: n }, (_, i) => patternAction(e.pattern, i + 1, stated[i], picks).name);
}

function actionOf(enemy: string, name: string): ActionDef {
  const a = enemyOf(enemy).pattern.actions.find((x) => x.name === name);
  if (a === undefined) throw new Error(`${enemy} has no ${name}`);
  return a;
}

// ---------------------------------------------------------------------------

describe("noir content integrity", () => {
  it("rules 35, 146: a Defeat step that names a cast names exactly one fixed cast among its case's enemies", () => {
    const bad: string[] = [];
    for (const c of cases) {
      const fixed = c.enemies.flatMap((s) => (s.cast?.cast === "fixed" ? [s.cast.name] : []));
      for (const s of caseSteps(c)) {
        for (const g of s.goals) {
          if (g.goal !== "defeat" || typeof g.enemy !== "object") continue;
          const name = g.enemy.cast;
          if (fixed.filter((n) => n === name).length !== 1) bad.push(`${c.id}/${s.key}: ${name}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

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

  it("each pattern's opener, cycle, picks and swaps name its own actions", () => {
    const bad: string[] = [];
    const check = (where: string, p: PatternDef | null) => {
      if (p === null) return;
      const ids = new Set(p.actions.map((a) => a.id));
      const used = [...p.opener, ...(p.then.kind === "cycle" ? p.then.order : p.then.options.map((o) => o.action)), ...p.swaps.flatMap((s) => [s.from, s.to])];
      for (const id of used) if (!ids.has(id)) bad.push(`${where}: ${id}`);
    };
    for (const e of enemies) check(`enemy ${e.id}`, e.pattern);
    for (const c of cases) check(`case ${c.id}`, c.scene.pattern);
    expect(bad).toEqual([]);
  });

  // Rule 35 as reworded for beats (encounter v2's A3, 2026-12-04): a Defeat step or way names one enemy, so a type it
  // names must be that one enemy: in one slot of one wave, a wave that never comes again (rule 182), and never summoned;
  // or (rule 183, story v2 C10, Her Mark 4c) brought in once by a beat as it opens, one at most, and by nothing else: the
  // Ashworth House's beat 2 brings Ashworth through the glass.
  const summonsIn = (effects: readonly Effect[]) => effects.flatMap((e) => opsIn(e).flatMap((op) => (op.op === "summon" ? [op] : [])));
  function defeatsOfManyEnemies(c: CaseDef): string[] {
    const bad: string[] = [];
    const lastAgain = c.tier !== "normal" && c.waves.length > 0 ? c.waves[c.waves.length - 1]!.enemies : [];
    const opens = c.beats.flatMap((b) => (b.onOpen === undefined ? [] : [b.onOpen]));
    const others = caseEffects(c).filter((e) => !opens.includes(e));
    const summoned = new Set(
      summonsIn([...others, ...[...enemiesOfCase(content, c)].flatMap((id) => [...enemyOf(id).pattern.actions.map((a) => a.effect), ...enemyOf(id).triggers.map((t) => t.effect)])]).map((op) => op.enemy),
    );
    const opened = summonsIn(opens);
    for (const s of caseSteps(c)) {
      for (const g of s.goals) {
        if (g.goal !== "defeat" || typeof g.enemy === "object") continue;
        const slots = caseSlots(c).filter((x) => x.enemy === g.enemy).length;
        const byOpen = opened.filter((op) => op.enemy === g.enemy);
        const once = byOpen.length === 1 && byOpen[0]!.count === 1 && byOpen[0]!.upTo === 1;
        if (slots + byOpen.length !== 1 || (byOpen.length > 0 && !once) || lastAgain.some((x) => x.enemy === g.enemy) || summoned.has(g.enemy)) bad.push(`${c.id}/${s.key}: ${g.enemy}`);
      }
    }
    return bad;
  }
  it("rule 35: a Defeat step or way that names a type names the one enemy of that type its case can bring", () => {
    expect(cases.flatMap(defeatsOfManyEnemies)).toEqual([]);
  });
  it("rule 35 catches a Defeat named on an enemy a beat brings in twice, or also summons by other means", () => {
    const house = cases.find((c) => c.id === "the_ashworth_house_bell_candle")!;
    const twice: CaseDef = { ...house, beats: house.beats.map((b) => (b.onOpen === undefined ? b : { ...b, onOpen: b.onOpen.map((op) => (op.op === "summon" ? { ...op, count: 2, upTo: 2 } : op)) })) as unknown as CaseDef["beats"] };
    expect(defeatsOfManyEnemies(twice)).toEqual(["the_ashworth_house_bell_candle/defeat_alderman_ashworth: ashworth"]);
    const alsoSlotted: CaseDef = { ...house, enemies: [...house.enemies, { enemy: "ashworth" as EnemyId, cast: null, ownStep: null }] };
    expect(defeatsOfManyEnemies(alsoSlotted)).toEqual(["the_ashworth_house_bell_candle/defeat_alderman_ashworth: ashworth"]);
  });

  // Rule 183 (encounter v2's A3, 2026-12-04): the owner, BRIEF 1.4: "Elite encounters: defeat the elite and also resolve
  // the symbols." A Defeat step of an elite or boss stands in a beat with a symbol step, so a spend counts during the fight.
  it("rule 183: an elite's or boss's Defeat step stands in a beat beside a symbol step", () => {
    const bad: string[] = [];
    for (const c of cases.filter((x) => x.tier !== "normal")) {
      for (const b of c.beats) {
        const defeatOnly = b.steps.filter((st) => st.goals.every((g) => g.goal === "defeat"));
        if (defeatOnly.length > 0 && !b.steps.some((st) => st.goals.some((g) => g.goal === "symbols"))) bad.push(`${c.id}: ${defeatOnly.map((st) => st.key).join(", ")}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("rule 139: a swap on a filled step names a step of every case the actor appears in", () => {
    const bad: string[] = [];
    for (const c of cases) {
      const keys = new Set(caseSteps(c).map((s) => s.key));
      const patterns = [["scene", c.scene.pattern] as const, ...c.enemies.map((s) => [s.enemy, enemyOf(s.enemy).pattern] as const)];
      for (const [who, p] of patterns) for (const s of p?.swaps ?? []) if (s.when.swap === "stepFilled" && !keys.has(s.when.step)) bad.push(`${c.id} ${who}: ${s.when.step}`);
    }
    expect(bad).toEqual([]);
  });

  it("step keys are unique within a case, the optional step's included", () => {
    for (const c of cases) {
      const keys = [...caseSteps(c).map((s) => s.key), ...(c.optional === null ? [] : [c.optional.key])];
      expect(new Set(keys).size, c.id).toBe(keys.length);
    }
  });

  it("section 3.2: every lead is open 2, 4 or 6 days", () => {
    for (const lead of leads) expect([2, 4, 6], lead.id).toContain(lead.lifespan);
  });

  it("every flag in the table is read or written somewhere", () => {
    const used = new Set([...flagReads(), ...flagWrites()].map((f) => f.flag));
    expect(Object.keys(content.flags).filter((f) => !used.has(f as FlagId))).toEqual([]);
  });
});

describe("operations per slot (OPS_ALLOWED_IN)", () => {
  it.each(Object.keys(OPS_ALLOWED_IN) as Slot[])("%s effects use only their slot's operations", (slot) => {
    const allowed: readonly string[] = OPS_ALLOWED_IN[slot];
    const located = allEffects().filter((l) => l.slot === slot);
    // Spent: text and caseClosed triggers arrive with the full set (bible part 4); every other slot is in use now.
    if (slot !== "spent" && slot !== "run") expect(located.length).toBeGreaterThan(0);
    const bad = located.flatMap((l) => opsIn(l.effect).filter((op) => !allowed.includes(op.op)).map((op) => `${l.where}: ${op.op}`));
    expect(bad).toEqual([]);
  });

  it("V28: no relic or Habit trigger can fire its own hook without a filter that stops it", () => {
    const triggers: { where: string; trigger: Trigger }[] = [];
    for (const card of Object.values(content.cards)) {
      if (card.type !== "habit") continue;
      for (const f of [card.base, card.upgraded]) for (const t of f.passives.triggers) triggers.push({ where: `card ${card.id}`, trigger: t });
    }
    for (const relic of Object.values(content.relics)) for (const t of relic.passives.triggers) triggers.push({ where: `relic ${relic.id}`, trigger: t });
    expect(triggers.filter((t) => triggerFeedsItself(t.trigger)).map((t) => t.where)).toEqual([]);
  });

  it("V28 catches a trigger on your Grit that gains Grit, under F4's words: 'Whenever you gain Grit, gain 1 Grit.'", () => {
    const loop: Trigger = { on: "statusApplied", to: "player", status: "grit", when: null, effect: [{ op: "gainGrit", n: 1 }] };
    expect(triggerText({ game: noir, combat: null }, loop)).toBe("Whenever you gain Grit, gain 1 Grit.");
    expect(triggerFeedsItself(loop)).toBe(true);
    expect(triggerFeedsItself({ ...loop, effect: [{ op: "block", amount: 3 }] })).toBe(false);
  });

  describe("F2: a condition on the subject's symbols or Drink stands only where a card is the subject", () => {
    // Hooks whose subject is a card (core triggers.ts subjectOf). Anywhere else `subjectHas` reads no card and never holds.
    const CARD_HOOKS: ReadonlySet<string> = new Set(["cardSpent", "cardDrawn", "cardDrawnPaired", "drinkPlayed", "cardMissed"]);
    const readsSubject = (conds: readonly Condition[]) => conds.some((x) => x.cond === "subjectHas");
    const condsIn = (e: Effect): Condition[] => opsInAll(e).flatMap((op) => (op.op === "if" ? [op.cond] : []));
    const astray = (c: Content): string[] => {
      const out: string[] = [];
      const passives = (where: string, p: Passives) => {
        for (const t of p.triggers) if (!CARD_HOOKS.has(t.on) && readsSubject([...(t.when === null ? [] : [t.when]), ...condsIn(t.effect)])) out.push(`${where} ${t.on}`);
        for (const st of p.statics) if ("when" in st && st.when !== undefined && readsSubject([st.when])) out.push(`${where} ${st.mod}`);
      };
      for (const d of Object.values(c.cards)) {
        if (d.type === "junk") continue;
        for (const [level, f] of [["base", d.base], ["upgraded", d.upgraded]] as const) {
          if (readsSubject([...condsIn(f.effect), ...(f.spent === undefined ? [] : condsIn(f.spent))])) out.push(`card ${d.id} ${level}`);
          if ("passives" in f) passives(`card ${d.id} ${level}`, f.passives);
        }
      }
      for (const r of Object.values(c.relics)) passives(`relic ${r.id}`, r.passives);
      for (const e of Object.values(c.enemies)) passives(`enemy ${e.id}`, { triggers: e.triggers, statics: [] });
      return out;
    };

    it("over every card, Habit, relic and enemy", () => {
      expect(astray(content)).toEqual([]);
    });

    it("catches it on a hook with no card, in a card's own text and in a static, and passes Working Stiff's", () => {
      const boot: Condition = { cond: "subjectHas", has: "boot" };
      const grit: Effect = [{ op: "gainGrit", n: 1 }];
      const r = (id: string, triggers: Trigger[], statics: Passives["statics"] = []) => [relicId(id), { id: relicId(id), name: id, rarity: "common", passives: { triggers, statics } }] as const;
      const planted: Content = {
        ...content,
        relics: {
          ...content.relics,
          ...Object.fromEntries([
            r("f2_start", [{ on: "turnStart", when: boot, effect: grit }]),
            r("f2_static", [], [{ mod: "scryBonus", n: 1, when: boot }]),
            r("f2_stiff", [{ on: "cardSpent", when: boot, effect: grit }]),
          ]),
        },
        cards: { ...content.cards, [cardId("jab")]: { ...content.cards[cardId("jab")]!, base: { cost: 1, keywords: [], effect: [{ op: "if", cond: boot, then: grit, else: [] }] } } as CardDef },
      };
      expect(astray(planted)).toEqual(["card jab base", "relic f2_start turnStart", "relic f2_static scryBonus"]);
    });
  });

  it("a card has Drink at most once per face", () => {
    const bad = allEffects()
      .filter((l) => l.slot === "card" && opsIn(l.effect).filter((op) => op.op === "drink").length > 1)
      .map((l) => l.where);
    expect(bad).toEqual([]);
  });
});

describe("authoring lints (part 1 section 5)", () => {
  it("lint 2: a case's last beat asks for 2+ symbols or holds a Defeat step, after any Rewrite too (the wine cellar excepted)", () => {
    // Each step of the last beat as it stands, or as a Rewrite aimed at it would leave it; the beat fails in its weakest shape.
    const shapes = (c: CaseDef): StepGoals[][] => {
      const last = c.beats[c.beats.length - 1]!.steps;
      const ways = last.map((s) => [s.goals, ...rewritesIn(c).filter((r) => r.op.step.step === "key" && r.op.step.key === s.key).map((r) => ("goals" in r.op.to ? r.op.to.goals : grownStep(s, r.op.to, null).goals))]);
      return ways.reduce<StepGoals[][]>((acc, w) => acc.flatMap((a) => w.map((g) => [...a, g])), [[]]);
    };
    const fails = (beat: StepGoals[]) => !beat.flat().some((g) => g.goal === "defeat") && beat.flat().reduce((n, g) => n + (g.goal === "symbols" ? g.count : 0), 0) < 2;
    const bad: string[] = [];
    for (const c of cases) if (c.id !== "wine_cellar" && shapes(c).some(fails)) bad.push(c.id);
    expect(bad).toEqual([]);
    expect(shapes(caseOf("wine_cellar")).some(fails), "the exception is still needed").toBe(true);
  });

  it("lint 4: each Rewrite appears once in its pattern and aims at a step that can still be unfilled when it acts", () => {
    const bad: string[] = [];
    const rewrites = (a: ActionDef) => opsIn(a.effect).some((op) => op.op === "rewriteStep");
    const once = (where: string, p: PatternDef | null) => {
      if (p === null) return;
      for (const a of p.actions.filter(rewrites)) {
        const inOpener = p.opener.filter((id) => id === a.id).length;
        const repeats = p.then.kind === "cycle" ? p.then.order.includes(a.id) : p.then.options.some((o) => o.action === a.id);
        const swappedIn = p.swaps.some((s) => s.to === a.id);
        if (inOpener !== 1 || repeats || swappedIn) bad.push(`${where} ${a.id}: not once`);
      }
    };
    for (const e of enemies) once(`enemy ${e.id}`, e.pattern);
    for (const c of cases) {
      once(`case ${c.id} scene`, c.scene.pattern);
      for (const { where, op } of rewritesIn(c)) {
        const owners = where.startsWith("enemy ") ? c.enemies.filter((s) => where.startsWith(`enemy ${s.enemy} `)) : [];
        const key = op.step.step === "key" ? op.step.key : owners[0]?.ownStep ?? null;
        const index = caseSteps(c).findIndex((s) => s.key === key);
        if (index < 0) {
          bad.push(`${c.id} ${where}: aims at no step of the case`);
          continue;
        }
        // Rule 142: an "its case's step" Rewrite needs every slot of that enemy to name one.
        if (op.step.step === "own" && owners.some((s) => s.ownStep === null)) bad.push(`${c.id} ${where}: a slot names no step`);
        // Beats open one after another, and a beat's steps fill in any order (rule 183): an on-fill Rewrite must aim at a later beat.
        const filling = where.match(/^step (\S+) onFill$/)?.[1];
        const beatOf = (k: string | null) => c.beats.findIndex((b) => b.steps.some((s) => s.key === k));
        if (filling !== undefined && beatOf(key) <= beatOf(filling)) bad.push(`${c.id} ${where}: aims at a step that may have filled`);
        // Rule 141: a step that can start the encounter full is never unfilled.
        const target = caseSteps(c)[index]!;
        const size = target.goals.flatMap((g) => (g.goal === "symbols" ? [g.count] : []))[0];
        const head = target.startProgress.reduce((n, sp) => n + sp.amount, 0);
        if (size !== undefined && head >= size) bad.push(`${c.id} ${where}: target can start full`);
      }
    }
    expect(bad).toEqual([]);
  });

  /**
   * Writes read only in acts not yet authored, keyed by flag (every write of
   * it) or by `flag @ site` (one write). Each names the story's reader; the
   * list must shrink to nothing as Acts 2 and 3 land.
   */
  // Emptied as Acts 2 and 3 landed (run-whole.md section 10 item 11, 2026-12-06): every Act 1 write it listed now has its
  // reader (letter_found: the Hill Account and Ashworth's Mirrors; tuesday_taught and mark_copied: the Reading Room;
  // joe_named: the Man in the Rain; letter_burned: Ashworth's Mirrors, R4).
  const READ_IN_LATER_ACTS: Readonly<Record<string, string>> = {};
  /**
   * Writes nothing reads, keyed by `flag @ site`, each with why. Emptied by Her Mark 4c (story v2 C8 and C10): the Ball's
   * Serve the papers reads hill_signed and coyle_pages among its exhibits, and dot_willing retired with Talk Dot down.
   * The list must stay empty: a write nothing reads is a lint 6 fault.
   */
  const UNREAD_UNTIL_THE_STORY_BUILD: Readonly<Record<string, string>> = {};
  const awaitsTheStoryBuild = (write: string): boolean => write in UNREAD_UNTIL_THE_STORY_BUILD;
  const laterAct = (write: string) => write in READ_IN_LATER_ACTS || write.split(" @ ")[0]! in READ_IN_LATER_ACTS || awaitsTheStoryBuild(write);
  // The run model over the whole content takes about 18 s: the two tests that read it are sweeps, `pnpm game:soak`'s, and
  // the model is built in the first of them, since a tag cannot skip a describe body. `pnpm game` holds the model on
  // Act 1 alone, R16's test below, and each act's model alone, the act-by-act test below, as their samples (L2,
  // 2026-12-08).
  let model: ReturnType<typeof flagRuns> | undefined;
  const runs = () => (model ??= flagRuns(content));
  const dead = (m: ReadonlyMap<string, boolean>) => [...m].filter(([, live]) => !live).map(([k]) => k);

  it("lint 6: every flag read has a writer", () => {
    const writes = new Set(flagWrites().map((f) => f.flag as string));
    expect(flagReads().map((f) => f.flag as string).filter((f) => !writes.has(f))).toEqual([]);
  });

  it("lint 6: every write of a flag is read after it in some run (the run model in flag-runs.ts)", { tags: ["sweep"], timeout: 300_000 }, () => {
    expect(dead(runs().writes).filter((w) => !laterAct(w))).toEqual([]);
    // The exemptions are still needed: each matches a write no run reads.
    for (const key of Object.keys(READ_IN_LATER_ACTS)) expect(dead(runs().writes).some((w) => w === key || w.startsWith(`${key} @ `)), key).toBe(true);
  });

  it("lint 6: every read of a flag is reached with the flag set in some run, and every boss case is chosen in some run", { tags: ["sweep"], timeout: 300_000 }, () => {
    expect(dead(runs().reads)).toEqual([]);
    expect(dead(runs().bosses)).toEqual([]);
  });

  it("lint 6 finds review finding R16: with The Ragman's Vault before the Roofs, ragman_warned is never read and the Roofs never chosen", () => {
    const act = content.acts[0];
    const vaultFirst = { ...act, boss: { ...act.boss, variants: [...act.boss.variants].reverse() } };
    // Act 1 alone, as the finding was made: its cases and leads, with the vault's variant first.
    const only1 = <T extends { readonly act: number }>(table: Readonly<Record<string, T>>) => Object.fromEntries(Object.entries(table).filter(([, v]) => v.act === 1));
    const old = flagRuns({ ...content, acts: [vaultFirst], cases: only1(content.cases) as typeof content.cases, leads: only1(content.leads) as typeof content.leads });
    expect(dead(old.reads)).toEqual(["ragman_warned @ act 1 boss variant the_roofs"]);
    // Since tune-fights (2026-12-06) the Ragman's own swaps read ragman_warned (warned, he fights from his first turn), so
    // the flag's writes are read in whichever of his cases is met; the finding is the dead variant and the dead case.
    expect(dead(old.writes).filter((w) => w.startsWith("ragman_warned"))).toEqual([]);
    expect(dead(old.bosses)).toEqual(["act 1 boss the_roofs"]);
  });

  // `pnpm game`'s sample of the two sweeps above for the content itself (L2's check, 2026-12-08: a write of cufflink as
  // an Act 3 case closed passed every fast test). Each act's model alone takes milliseconds. A run never goes back an
  // act, so a write whose flag nothing in its act or a later one reads is dead in every run, and a read whose flag
  // nothing in its act or an earlier one writes is never reached with it set: the sweeps fail on both. A site in more
  // than one act (an enemy's) passes when one of its acts has what it needs.
  it("lint 6, act by act (pnpm game's sample): every write of a flag has a reader in its act or a later one, and every read a writer in its act or an earlier one", () => {
    const actOnly = (n: number) => <T extends { readonly act: number }>(table: Readonly<Record<string, T>>) => Object.fromEntries(Object.entries(table).filter(([, v]) => v.act === n));
    const models = content.acts.map((a) => ({ act: a.act, model: flagRuns({ ...content, acts: [a], cases: actOnly(a.act)(content.cases) as typeof content.cases, leads: actOnly(a.act)(content.leads) as typeof content.leads }) }));
    expect(models.length).toBe(3);
    type Pick = (m: FlagRuns) => ReadonlyMap<string, boolean>;
    const flagOf = (site: string) => site.split(" @ ")[0]!;
    const flagsIn = (pick: Pick, keep: (act: number) => boolean) => new Set(models.filter((x) => keep(x.act)).flatMap((x) => [...pick(x.model).keys()].map(flagOf)));
    /** Each site, with the acts it is in. */
    const sites = (pick: Pick) => {
      const acts = new Map<string, number[]>();
      for (const { act, model } of models) for (const site of pick(model).keys()) acts.set(site, [...(acts.get(site) ?? []), act]);
      return [...acts];
    };
    const unread = sites((m) => m.writes).filter(([site, acts]) => !acts.some((act) => flagsIn((m) => m.reads, (a) => a >= act).has(flagOf(site))));
    const unwritten = sites((m) => m.reads).filter(([site, acts]) => !acts.some((act) => flagsIn((m) => m.writes, (a) => a <= act).has(flagOf(site))));
    expect(unread.map(([site]) => site).filter((site) => !awaitsTheStoryBuild(site))).toEqual([]);
    expect(unwritten.map(([site]) => site)).toEqual([]);
    // Each exemption is still needed: a write nothing reads.
    for (const write of Object.keys(UNREAD_UNTIL_THE_STORY_BUILD)) expect(unread.map(([site]) => site), write).toContain(write);
  });

  describe("lint 6: no relic or card reads a flag, since only a case can be still to come (rule 118's consequence that vanishes)", () => {
    /** Every flag a card or relic reads: in its effects, its triggers' conditions, and its statics' conditions (V33, F1). */
    const flagReads = (c: Content): Condition[] => {
      const cards = Object.values(c.cards);
      const faces = cards.flatMap((d) => (d.type === "junk" ? [] : [d.base, d.upgraded]));
      const passives = [...cards.flatMap((d) => (d.type === "habit" ? [d.base.passives, d.upgraded.passives] : [])), ...Object.values(c.relics).map((r) => r.passives)];
      const triggers = passives.flatMap((p) => p.triggers);
      const effects: Effect[] = [...faces.flatMap((f) => [f.effect, ...(f.spent === undefined ? [] : [f.spent])]), ...triggers.map((t) => t.effect)];
      const statics = passives.flatMap((p) => p.statics.flatMap((s) => ("when" in s && s.when !== undefined ? [s.when] : [])));
      const conds = [...effects.flatMap(conditionsIn), ...triggers.flatMap((t) => (t.when === null ? [] : [t.when])), ...statics];
      return conds.filter((x) => x.cond === "flag");
    };

    it("over every card and relic", () => {
      expect(flagReads(content)).toEqual([]);
    });

    it("catches a flag in a static's condition (a scry bonus only while a flag is set, form F1)", () => {
      const r = relicId("lint6_planted");
      const when: Condition = { cond: "flag", flag: FIRE_UNANSWERED, set: true };
      const planted: Content = { ...content, relics: { ...content.relics, [r]: { id: r, name: "Planted", rarity: "common", passives: { triggers: [], statics: [{ mod: "scryBonus", n: 2, when }] } } } };
      expect(flagReads(planted)).toEqual([when]);
    });
  });

  it("lint 9: Pocket appears on at most 4 cards", () => {
    const pocket = Object.values(content.cards).filter((c) => c.type !== "junk" && (c.base.keywords.includes("pocket") || c.upgraded.keywords.includes("pocket")));
    expect(pocket.length).toBeLessThanOrEqual(4);
  });

  it("rule 105: a lead lists every flag its case reads when the encounter starts, and only those", () => {
    const startReads = (c: CaseDef): FlagId[] => {
      const swaps = [c.scene.pattern, ...caseSlots(c).map((s) => enemyOf(s.enemy).pattern)].flatMap((p) => p?.swaps ?? []);
      return [
        ...swaps.flatMap((s) => (s.when.swap === "flag" ? [s.when.flag] : [])),
        ...caseSteps(c).flatMap((s) => [...s.startProgress.map((sp) => sp.flag), ...(s.startFrom ?? []).flatMap((sf) => ("flags" in sf ? sf.flags : []))]),
        ...caseSlots(c).flatMap((s) => (s.ifFlag === undefined ? [] : [s.ifFlag])),
      ];
    };
    const bad: string[] = [];
    for (const lead of leads) {
      const ids = lead.target.kind === "case" ? [lead.target.case] : lead.target.routes.map((r) => r.case);
      for (const id of ids) for (const f of startReads(caseOf(id))) if (!lead.reads.includes(f)) bad.push(`${lead.id}: ${f}`);
      // And only those: a flag no route reads as it starts would show a change that never comes.
      for (const f of lead.reads) if (!ids.some((id) => startReads(caseOf(id)).includes(f))) bad.push(`${lead.id} shows ${f}`);
    }
    expect(bad).toEqual([]);
  });
});

describe("section 6.1 to 6.3 tables", () => {
  // [id, type, cost, symbols, rarity, archetype]
  const CARDS: readonly [string, string, number, string[], string, string][] = [
    ["jab", "attack", 1, ["boot"], "starter", "starter"],
    ["duck", "skill", 1, ["key"], "starter", "starter"],
    ["rough_up", "attack", 2, ["boot"], "starter", "starter"],
    ["snoop", "skill", 1, ["lens"], "starter", "starter"],
    ["sweet_talk", "skill", 1, ["lips"], "starter", "starter"],
    ["shot_of_rye", "skill", 0, ["lips"], "starter", "starter"],
    ["case_file", "skill", 1, ["lens", "book"], "starter", "starter"],
    ["gumshoe", "attack", 1, ["lens", "key"], "starter", "starter"],
    ["flurry", "attack", 1, ["boot", "key"], "common", "bruiser"],
    ["haymaker", "attack", 2, ["boot"], "common", "bruiser"],
    ["knuckle_up", "skill", 1, ["boot"], "uncommon", "bruiser"],
    ["bar_brawl", "attack", 2, ["boot", "lips"], "uncommon", "bridge"],
    ["dutch_courage", "skill", 1, ["boot"], "rare", "bruiser"],
    ["canvass", "skill", 1, ["lens", "lips"], "common", "legwork"],
    ["paper_trail", "attack", 1, ["lens", "book"], "uncommon", "legwork"],
    ["smoking_gun", "attack", 1, ["boot", "lens"], "rare", "neutral"],
    ["bluff", "skill", 1, ["lips", "lips"], "common", "grifter"],
    ["mark", "skill", 1, ["lips", "key"], "uncommon", "grifter"],
    ["rumor_mill", "skill", 2, ["lips", "book"], "uncommon", "bridge"],
    ["con_artist", "habit", 1, ["lips"], "rare", "grifter"],
    ["every_angle", "attack", 1, ["lens", "lips"], "uncommon", "grifter"],
    ["pick_the_lock", "skill", 0, ["key"], "common", "fixer"],
    ["inside_man", "skill", 1, ["lens", "key"], "common", "fixer"],
    ["grease_palm", "skill", 1, ["lips", "key"], "uncommon", "fixer"],
    ["double_cross", "attack", 1, ["boot", "key"], "uncommon", "bridge"],
    ["ace_in_the_hole", "skill", 0, ["lips", "key"], "uncommon", "fixer"],
    ["master_plan", "habit", 2, ["key", "key"], "rare", "fixer"],
    ["cross_reference", "skill", 1, ["lens", "key", "book"], "common", "scholar"],
    ["deduce", "skill", 1, ["book"], "common", "scholar"],
    ["theory", "attack", 1, ["boot", "book"], "uncommon", "bridge"],
    ["eureka", "habit", 1, ["book", "book"], "rare", "scholar"],
    ["bourbon", "skill", 0, ["lips"], "common", "drink"],
    ["bathtub_gin", "skill", 0, ["wild"], "uncommon", "drink"],
  ];

  it.each(CARDS)("%s: type, cost, symbols, rarity and archetype", (id, type, cost, syms, rarity, archetype) => {
    const card = content.cards[id as keyof typeof content.cards];
    if (card === undefined || card.type === "junk") throw new Error(`no playable card ${id}`);
    expect([card.type, card.base.cost, [...card.symbols], card.rarity, card.archetype]).toEqual([type, cost, syms, rarity, archetype]);
  });

  it("section 6.1 has 8 distinct starters (part 4's 100 reward cards are counted in content-plan.test.ts)", () => {
    const playable = Object.values(content.cards).filter((c) => c.type !== "junk");
    expect(playable.filter((c) => c.rarity === "starter").length).toBe(8);
  });

  it("the starter deck has 10 cards and 12 symbols covering all five", () => {
    const symbols = content.starterDeck.flatMap((id) => {
      const card = content.cards[id];
      return card === undefined || card.type === "junk" ? [] : [...card.symbols];
    });
    expect(content.starterDeck.length).toBe(10);
    expect(symbols.length).toBe(12);
    expect(new Set(symbols)).toEqual(new Set(["boot", "lens", "lips", "key", "book"]));
  });

  it("section 6.3: relic rarities", () => {
    expect(Object.fromEntries(Object.values(content.relics).filter((r) => SAMPLE_RELICS.has(r.id)).map((r) => [r.id, r.rarity]))).toEqual({
      brass_knuckles: "common", pocket_loupe: "common", rap_sheet: "uncommon", matchbook: "common", little_black_book: "rare",
      press_card: "uncommon", hip_flask: "common", iron_liver: "uncommon", gin_mill: "boss", desk_sergeants_ledger: "boss",
    });
  });

  it("section 5: three Junk cards, each saying when it leaves (rules 9, 135, 145)", () => {
    const junk = Object.values(content.cards).flatMap((c) => (c.type === "junk" ? [[c.id, c.leaves]] : []));
    expect(Object.fromEntries(junk)).toEqual({ bruise: "encounter", hangover: "never", chalked_palm: "act" });
    expect(content.hardJunk).toBe("hangover");
  });

  it("section 3.1: the economy", () => {
    const e = content.economy;
    const t = content.tuning;
    expect([e.maxHp, e.startGold, e.energy, t.draw, e.handCap, t.spendLimit, drunkFree(t), t.drunkCap]).toEqual([70, 99, 3, 5, 10, 2, 2, 10]);
    expect([t.hunch, t.floor]).toEqual([{ threshold: 4, wilds: 1, allFive: 2 }, { minSpent: 2, wilds: 1 }]);
    expect([e.healAfterCase, e.bossHealMissing, e.restHeal]).toEqual([{ regular: 5, hard: 3 }, { regular: 10000, hard: 9000 }, 3000]);
    expect([e.gold, e.cardPrice, e.relicPrice, e.removal]).toEqual([
      { normal: 15, elite: 30, boss: 100 }, { common: 50, uncommon: 75, rare: 150 }, { common: 150, uncommon: 250, rare: 300 }, { base: 75, step: 25 },
    ]);
    expect([e.offerOdds, e.rarePity, e.upgradedOfferByAct]).toEqual([
      { normal: { common: 6000, uncommon: 3700, rare: 300 }, elite: { common: 5000, uncommon: 4000, rare: 1000 } }, { start: -500, perCommon: 100 }, [0, 2500, 5000],
    ]);
  });
});

describe("section 6.4: seven enemies", () => {
  it("hit points", () => {
    const hp = Object.fromEntries(["sewer_rat", "mugger", "pickpocket", "goon", "big_sal", "butler", "chorister"].map((id) => [id, enemyOf(id).hp]));
    // tune-attrition (2026-12-05): the Mugger 32, the Pickpocket 18, the Goon 18.
    // Act3-staged.md section 2.1 (2026-12-06): the Chorister 40. Tune-cards (2026-12-06): Big Sal 50. Her Mark 5, Act 3
    // (2026-12-12): Act 3's regulars a fifth more health, the Chorister 48.
    expect(hp).toEqual({ sewer_rat: 5, mugger: 32, pickpocket: 18, goon: 18, big_sal: 72, butler: 18, chorister: 48 });
  });

  it("rule 48: the Sewer Rat always bites for 2", () => {
    expect(sequence("sewer_rat", 3)).toEqual(["Bite", "Bite", "Bite"]);
    expect(actionOf("sewer_rat", "Bite").effect).toEqual([{ op: "attack", amount: 2, times: 1 }]);
  });

  // tune-attrition (2026-12-05), the maintainer's ruling 17: an ordinary enemy left alive gets worse with time.
  it("rule 48: the Mugger swings every turn for 3 and gains 2 Grit each time, so each swing lands 2 harder", () => {
    expect(sequence("mugger", 4)).toEqual(["Swing", "Swing", "Swing", "Swing"]);
    expect(actionOf("mugger", "Swing").effect).toEqual([{ op: "attack", amount: 3, times: 1 }, { op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } }]);
  });

  it("rule 48: the Pickpocket opens with Jostle (5), then alternates Duck Away (6 Block) and Jostle", () => {
    expect(sequence("pickpocket", 5)).toEqual(["Jostle", "Duck Away", "Jostle", "Duck Away", "Jostle"]);
    expect(actionOf("pickpocket", "Jostle").effect).toEqual([{ op: "attack", amount: 5, times: 1 }]);
    expect(actionOf("pickpocket", "Duck Away").effect).toEqual([{ op: "gainBlock", amount: 6, target: { sel: "self" } }]);
  });

  it("rule 48: the Goon punches for 7 or grabs (3 and 2 Exposed on you) at even odds, never grabbing twice in a row", () => {
    const p = enemyOf("goon").pattern;
    expect(p.opener).toEqual([]);
    expect(p.then).toEqual({ kind: "pick", options: [{ action: "punch", weight: 1, notTwice: false }, { action: "grab", weight: 1, notTwice: true }] });
    // Even odds with no second grab punch 2/3 of turns in the long run, as section 6.4 says (odds.test.ts).
    expect(actionOf("goon", "Punch").effect).toEqual([{ op: "attack", amount: 7, times: 1 }]);
    // Rule 68: the hit comes before the Exposed, so the grab does not boost itself.
    expect(actionOf("goon", "Grab").effect).toEqual([{ op: "attack", amount: 3, times: 1 }, { op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "player" } }]);
    expect(sequence("goon", 4, ["grab", "punch", "punch", "grab"])).toEqual(["Grab", "Punch", "Punch", "Grab"]);
    expect(() => sequence("goon", 2, ["grab", "grab"])).toThrow(/twice in a row/);
    expect(sequence("goon", 2, ["punch", "punch"])).toEqual(["Punch", "Punch"]);
  });

  // tune-fights (2026-12-06): Call the Boys brings a Goon only while none stands (up to 1, was 2).
  it("rules 48, 55: Big Sal opens with Shakedown (8), then repeats Call the Boys (a Goon, up to 1), Count the Money (10 Block, 4 Grit on extra loose, the one tuning), Shakedown", () => {
    expect(sequence("big_sal", 7)).toEqual(["Shakedown", "Call the Boys", "Count the Money", "Shakedown", "Call the Boys", "Count the Money", "Shakedown"]);
    expect(actionOf("big_sal", "Shakedown").effect).toEqual([{ op: "attack", amount: 8, times: 1 }]);
    expect(actionOf("big_sal", "Call the Boys").effect).toEqual([{ op: "summon", enemy: "goon", count: 1, upTo: 1 }]);
    expect(actionOf("big_sal", "Count the Money").effect).toEqual([{ op: "gainBlock", amount: 10, target: { sel: "self" } }, { op: "applyStatus", status: "grit", stacks: 4, target: { sel: "self" } }]);
  });

  // Encounter v2 batch B2 (2026-12-04): the lights going out were the room's act on turn 2; the Butler turns the lamps down himself.
  it("rule 60: the Butler Feed the Fire (Advance 1), Turn Down the Lamps (Advance 1 and Rewrite Search the study to 4 of lens), then Feed the Fire every turn, and never attacks", () => {
    expect(sequence("butler", 5)).toEqual(["Feed the Fire", "Turn Down the Lamps", "Feed the Fire", "Feed the Fire", "Feed the Fire"]);
    const [feeds, lamps] = enemyOf("butler").pattern.actions;
    expect(feeds!.effect).toEqual([{ op: "advance", n: 1 }]);
    expect(lamps!.effect[0]).toEqual({ op: "advance", n: 1 });
    const rw = lamps!.effect[1]!;
    expect(rw.op === "rewriteStep" && rw.step).toEqual({ step: "key", key: "search_the_study" });
    expect(rw.op === "rewriteStep" && "goals" in rw.to && goalsText(rw.to.goals)).toBe("4 of lens");
  });

  // Hymnal 11 since Her Mark 5's whole run (2026-12-12): Act 3's hits a quarter more (act3-staged.md section 2.1 had 9).
  it("rule 48: the Chorister opens with Hold the Note (every enemy gains 1 Grit), then alternates Hymnal (11) and Hold the Note", () => {
    expect(sequence("chorister", 5)).toEqual(["Hold the Note", "Hymnal", "Hold the Note", "Hymnal", "Hold the Note"]);
    expect(actionOf("chorister", "Hold the Note").effect).toEqual([{ op: "applyStatus", status: "grit", stacks: 1, target: { sel: "allEnemies" } }]);
    expect(actionOf("chorister", "Hymnal").effect).toEqual([{ op: "attack", amount: 11, times: 1 }]);
  });
});

describe("section 6.5: four encounters", () => {
  const steps = (id: string) => caseSteps(caseOf(id)).map(stepText);
  const hpOnBoard = (id: string) => caseOf(id).enemies.reduce((n, s) => n + enemyOf(s.enemy).hp, 0);

  // Encounter v2 6.6 (batch B2, 2026-12-04): two steps in order, and their collector waiting across the street.
  // tune-attrition (2026-12-05): from day 5 a corner boy with them and another with the collector; from day 9 the collector's
  // runner on turn 2 (rule 185).
  it("Ninth Street Shakedown: Mugger and Pickpocket (50 HP), no Scene, two steps in order, the collector and a Mugger last; the calendar's people", () => {
    const c = caseOf("ninth_street_shakedown");
    const base = c.enemies.filter((s) => s.ifFlag === undefined);
    expect([c.tier, c.scene.pattern, base.map((s) => s.enemy), base.reduce((n, s) => n + enemyOf(s.enemy).hp, 0)]).toEqual(["normal", null, ["mugger", "pickpocket"], 50]);
    expect(c.enemies.filter((s) => s.ifFlag !== undefined).map((s) => [s.enemy, s.ifFlag])).toEqual([["goon", "word_out"]]);
    expect(steps(c.id)).toEqual(["What they took: 2 of boot or lens", "Run them off: 5 of boot or lips"]);
    expect(c.beats.map((b) => b.steps.length)).toEqual([1, 1]);
    const named = (s: CaseDef["enemies"][number]) => `${s.cast?.cast === "fixed" ? s.cast.name : s.enemy}${s.ifFlag === undefined ? "" : ` (${s.ifFlag})`}`;
    expect(c.waves.map((w) => [w.enemies.map(named), w.turn, w.waits ?? null])).toEqual([
      [["pickpocket (ragman_paying)"], 2, null],
      [["the collector", "mugger", "goon (word_out)"], [4, 5], { x: 0.9, lift: 0.08 }],
    ]);
  });

  it("Smoke Over Tar Street: no enemies, no waves, the fire 5 a turn and 8 once the door is open, three steps in order", () => {
    const c = caseOf("smoke_over_tar_street");
    expect([c.tier, c.enemies, c.waves]).toEqual(["normal", [], []]);
    expect(steps(c.id)).toEqual(["Find her: 2 of lens or lips", "The jammed door: 3 of boot or key", "Out the window: 3 of boot or key"]);
    expect(c.beats.map((b) => b.steps.length)).toEqual([1, 1, 1]);
    // The fire is the Scene's damage, never an attack (rule 64), and its number changes only when the door opens (rule 139).
    expect(c.scene.pattern?.actions.map((a) => a.effect)).toEqual([
      [{ op: "damage", amount: 5, times: 1, target: { sel: "player" } }],
      [{ op: "damage", amount: 8, times: 1, target: { sel: "player" } }],
    ]);
    expect(c.scene.pattern?.swaps).toEqual([{ when: { swap: "stepFilled", step: "the_jammed_door" }, from: "fire", to: "fire_through_the_door" }]);
  });

  // tune-fights (2026-12-06): one boy at the door, and Sal up from his desk on turn 2 at the latest.
  it("Big Sal's Back Office: a Goon (18 HP), Big Sal (36) waiting behind his desk until turn 2, the talk or his boy's fall, his collectors last, elite", () => {
    const c = caseOf("big_sals_back_office");
    expect([c.tier, c.enemies.map((s) => s.enemy), hpOnBoard(c.id)]).toEqual(["elite", ["goon"], 18]);
    // Wave 2 is Sal: on turn 2, or sooner when Talk terms calls him or the room is cleared. The collectors come on turn 5 or 6.
    expect(c.waves.map((w) => [w.enemies.map((s) => s.enemy), w.turn])).toEqual([[["big_sal"], 2], [["goon", "mugger"], [5, 6]]]);
    expect(c.waves[0]!.waits).toBeDefined();
    expect(c.scene.pattern).toBe(null);
    // The maintainer's ruling 12 (2026-12-04): "Talk terms, or put Sal down."
    expect(steps(c.id)).toEqual(["Talk terms: Defeat Big Sal, or 2 of lips or key", "The ledger: 4 of lens or book", "Defeat Big Sal"]);
    expect(c.beats.map((b) => b.steps.map((st) => st.key))).toEqual([["talk_terms"], ["the_ledger", "defeat_big_sal"]]);
    expect(caseSteps(c)[0]!.onFill).toEqual([{ op: "call" }]);
  });

  it("the Ashworth Study: the Butler's meter of 4, a Goon, the cufflink, two steps; no opening line (the words table, 2026-12-09)", () => {
    const c = caseOf("ashworth_study");
    expect([c.tier, c.enemies.filter((s) => s.ifFlag === undefined).map((s) => s.enemy)]).toEqual(["normal", ["butler", "goon"]]);
    expect(steps(c.id)).toEqual(["Search the study: 4 of lens or key", "The locked cabinet: 2 of key"]);
    expect(c.opening).toBeNull();
    expect(c.optional).toEqual({ key: "pocket_the_cufflink", name: "Pocket the cufflink", goal: { goal: "symbols", accepts: ["key"], count: 1 }, reward: [{ op: "reward", grant: { grant: "gold", amount: 10 } }, { op: "setFlag", flag: "cufflink" }] });
  });

  it("rule 61: the Ashworth Study's rival result Rewrites step 2 to 3 of book and sets letter_burned", () => {
    const rival = caseOf("ashworth_study").rival;
    expect(rival?.meter).toBe(4);
    expect(rival?.advancedBy).toEqual(["butler"]);
    const [rw, flag] = rival?.result ?? [];
    expect(rw?.op === "rewriteStep" && rw.step).toEqual({ step: "key", key: "the_locked_cabinet" });
    expect(rw?.op === "rewriteStep" && "goals" in rw.to && goalsText(rw.to.goals)).toBe("3 of book");
    expect(flag).toEqual({ op: "setFlag", flag: "letter_burned" });
  });

  it("rule 104: closing the Ashworth Study sets letter_found unless letter_burned is set", () => {
    expect(caseOf("ashworth_study").onClose).toEqual([
      { op: "if", cond: { cond: "flag", flag: "letter_burned", set: false }, then: [{ op: "setFlag", flag: "letter_found" }], else: [] },
    ]);
  });

  it("rule 48: the Ashworth Study's Scene does nothing; the lights go out as the Butler's second action", () => {
    expect(caseOf("ashworth_study").scene.pattern).toBe(null);
  });

  it("rule 60: the Butler's meter fills on enemy turn 4, his lamps feeding it too, so a 3-turn case wins the race", () => {
    const run = firstTurns(caseOf("ashworth_study"), 4, { "2/1": "punch", "2/2": "grab", "2/3": "punch", "2/4": "punch", "wave/1": "later" });
    expect(run.meter).toEqual([1, 2, 3, 4]);
    expect(run.meter.findIndex((m) => m >= 4) + 1).toBe(4);
  });

  describe("stated incoming damage over turns 1 to 3 (rules 47, 65)", () => {
    it("Ninth Street Shakedown: 8, 5, 12 (the Mugger's swings 3, 5, 7 as his Grit grows; the Pickpocket ducks away on turn 2)", () => {
      expect(firstTurns(caseOf("ninth_street_shakedown"), 3).incoming).toEqual([8, 5, 12]);
    });

    // Rule 185: from day 5 the corner boy punches beside them.
    it("Ninth Street Shakedown from day 5: 15, 12, 19 with the corner boy punching", () => {
      expect(firstTurns(caseOf("ninth_street_shakedown"), 3, { "3/1": "punch", "3/2": "punch", "3/3": "punch" }, ["word_out"]).incoming).toEqual([15, 12, 19]);
    });

    it("Smoke Over Tar Street: 5, 5, 5 while the door is shut", () => {
      expect(firstTurns(caseOf("smoke_over_tar_street"), 3).incoming).toEqual([5, 5, 5]);
    });

    it("Big Sal's Back Office: 7, 15, 7 with the Goon punching; Sal gets up on turn 2 and shakes Augie down, and calls no boy while one stands", () => {
      const run = firstTurns(caseOf("big_sals_back_office"), 3, { "1/1": "punch", "1/2": "punch", "1/3": "punch" });
      expect(run.incoming).toEqual([7, 15, 7]);
    });

    it("rule 65: a grab's 2 Exposed lasts to the next enemy turn and multiplies the attacks there by 1.5", () => {
      const grab = firstTurns(caseOf("big_sals_back_office"), 3, { "1/1": "grab", "1/2": "punch", "1/3": "punch" });
      // Turn 1: the grab's 3. Turn 2: (7 + 8) × 1.5 = 22.5, rounded down. Turn 3: Exposed is gone (2, then 1 at each end of your turn).
      expect(grab.incoming).toEqual([3, 22, 7]);
    });
  });
});

describe("leads and the act (part 1 section 6.5, story part 2 section 8)", () => {
  const steps = (id: string) => caseSteps(caseOf(id)).map(stepText);
  const lead = (id: string) => {
    const l = content.leads[id as keyof typeof content.leads];
    if (l === undefined) throw new Error(`no lead ${id}`);
    return l;
  };

  it("each 6.5 lead's lifespan, cold outcome and kind", () => {
    const shape = (id: string) => [lead(id).kind, lead(id).lifespan, lead(id).cold];
    expect(shape("a1_1_wine_cellar")).toEqual(["pool", 4, { cold: "vanish" }]);
    expect(shape("a1_6_ninth_street")).toEqual(["pool", 4, { cold: "vanish" }]);
    expect(shape("a1_7_tar_street")).toEqual(["pool", 2, { cold: "consequence", flag: "fire_unanswered", says: "The Jungle Under the Viaduct gets one more enemy." }]);
    expect(shape("a1_9_big_sal")).toEqual(["elite", 4, { cold: "sour" }]);
  });

  it("rules 96, 147: the wine cellar's follow-up is the split lead A1-2, docks route then house route", () => {
    expect(caseOf("wine_cellar").followUps).toEqual(["a1_2_employers_letter"]);
    const a12 = lead("a1_2_employers_letter");
    expect([a12.kind, a12.lifespan, a12.cold]).toEqual(["followUp", 2, { cold: "consequence", flag: "letter_burned", says: "The butler burns the letter." }]);
    expect(a12.target).toEqual({
      kind: "split",
      routes: [{ name: "Closing Time at the Anchor", case: "closing_time_at_the_anchor" }, { name: "The Ashworth Study", case: "ashworth_study" }],
    });
  });

  // Encounter v2 6.6 (batch B2, 2026-12-04): Defeat Haller is Corner Haller's second way (rule 37, lint 21), and his friends are stevedores.
  // tune-attrition (2026-12-05): Haller a Mugger, drinking with a friend (the other from day 5, rule 185); the barman from day 9;
  // the dockers at closing time.
  it("rule 146: the docks route's Haller is a Mugger shown as Fritz Haller, named by Corner Haller's Defeat way (rule 35), a friend with him, the dockers the last wave, and closing it sets letter_found", () => {
    const c = caseOf("closing_time_at_the_anchor");
    expect(c.enemies.map((s) => [s.enemy, s.cast, s.ifFlag ?? null])).toEqual([
      ["mugger", { cast: "fixed", name: "Fritz Haller" }, null],
      ["pickpocket", null, null],
      ["pickpocket", null, "word_out"],
    ]);
    expect(c.waves.map((w) => [w.enemies.map((s) => s.enemy), w.turn])).toEqual([[["mugger"], 2], [["mugger", "pickpocket", "pickpocket"], [4, 5]]]);
    expect(steps("closing_time_at_the_anchor")).toEqual(["Corner Haller: Defeat Fritz Haller, or 3 of boot or lips", "Get the letter: 5 of boot or lips"]);
    expect(c.onClose).toEqual([{ op: "setFlag", flag: "letter_found" }]);
  });

  it("the midpoint gains a Goon when fire_unanswered is set, and shows that flag (rule 105), and the calendar's (rule 185)", () => {
    const mid = content.acts[0].midpoint;
    expect(lead(mid).reads).toEqual(["fire_unanswered", "word_out", "ragman_paying"]);
    const target = lead(mid).target;
    const c = caseOf(target.kind === "case" ? target.case : "");
    // The Goon is a wave of his own between the first yard bull and the last wave (encounter v2 batch B2: beside a bull he
    // puts a turn over lint 8's band); the razor man on turn 2 from day 9, and the second bull from day 5 (tune-attrition).
    expect(c.waves.map((w) => w.enemies.map((s) => [s.enemy, s.ifFlag ?? null]))).toEqual([
      [["mack", "ragman_paying"]], [["yard_bull", null]], [["goon", "fire_unanswered"]], [["yard_bull", null], ["pickpocket", null], ["yard_bull", "word_out"]],
    ]);
  });

  it("rule 139: with cufflink, the boss's first intent becomes Hesitate", () => {
    const boss = caseOf(content.acts[0].boss.fallback);
    const ragman = boss.enemies.map((s) => enemyOf(s.enemy)).find((e) => e.id === "ragman")!;
    const swap = ragman.pattern.swaps.find((s) => s.when.swap === "flag" && s.when.flag === "cufflink");
    expect(swap?.from).toBe(ragman.pattern.opener[0]);
    expect(ragman.pattern.actions.find((a) => a.id === swap?.to)?.effect).toEqual([]);
  });

  it("no provisional placeholder is left, and the act lists as many elites as Hard plays", () => {
    const act = content.acts[0];
    const ids = [...Object.keys(content.cases), ...Object.keys(content.leads), ...Object.keys(content.enemies)];
    expect(ids.filter((id) => id.includes("provisional"))).toEqual([]);
    expect(act.elites.length).toBe(content.economy.hard.elites);
  });
});
