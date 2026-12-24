// Encounter v2's authoring lints 15 to 20 (part 1 section 5; encounter v2
// 3.4, as the audit and the maintainer's rulings of 2026-12-04 correct it),
// each as a function that lists the faults it finds in any content, so a test
// can hold the noir content to it and show that it catches each break.

import type { ActionDef, ActionId, CaseDef, Content, DefeatTarget, Effect, EnemyDef, EnemySlot, Goal, Mark, Op, PatternDef, PieceKind, Trigger } from "@yard/core";
import { caseSlots, caseSteps, enemiesOfCase, opsIn, peopleAt } from "@yard/core";

// ---------------------------------------------------------------------------
// Patterns: every run of actions an enemy or a Scene can show

/** What an action does, read from its operations, `if` branches included. */
const does = (effect: Effect) => {
  const ops = opsIn(effect);
  return {
    hits: ops.some((op) => op.op === "attack" || (op.op === "damage" && op.target.sel === "player")),
    calls: ops.some((op) => op.op === "summon"),
    fills: ops.some((op) => op.op === "advance"),
    leaves: ops.some((op) => op.op === "flee" && op.target.sel === "self"),
    grows: ops.some((op) => op.op === "applyStatus" && op.status === "grit" && (op.target.sel === "self" || op.target.sel === "allEnemies")),
  };
};

/**
 * Whether some run of the pattern shows `k` actions in a row that are `bad`
 * (`k` from the first action when `fromStart`), with any of its swaps (rule
 * 139) coming into force at any point and staying there. A state is where the
 * pattern stands (the opener's next action, the cycle's, or a pick's last
 * pick), the swaps in force and the run of bad actions so far; an action that
 * leaves (a flee) ends the run.
 */
function badRun(pattern: PatternDef, k: number, bad: (a: ActionDef) => boolean, fromStart = false): boolean {
  const byId = new Map<ActionId, ActionDef>(pattern.actions.map((a) => [a.id, a]));
  const swaps = pattern.swaps;
  const shown = (picked: ActionId, on: number): ActionDef => {
    let id = picked;
    for (let pass = 0; pass <= swaps.length; pass++) {
      const i = swaps.findIndex((s, j) => (on & (1 << j)) !== 0 && s.from === id);
      if (i === -1) break;
      id = swaps[i]!.to;
    }
    const a = byId.get(id);
    if (a === undefined) throw new Error(`action ${id} is not in the pattern`);
    return a;
  };
  type State = { readonly at: number; readonly last: ActionId | null; readonly on: number; readonly run: number };
  const seen = new Set<string>();
  const queue: State[] = [];
  // Flag swaps are in force from the start or never; step swaps may start at any action.
  for (let on = 0; on < 1 << swaps.length; on++) queue.push({ at: 0, last: null, on, run: 0 });
  const nextPicks = (s: State): { picked: ActionId; at: number; last: ActionId | null }[] => {
    const opened = pattern.opener[s.at];
    if (opened !== undefined) return [{ picked: opened, at: s.at + 1, last: s.last }];
    const then = pattern.then;
    if (then.kind === "cycle") {
      const i = (s.at - pattern.opener.length) % then.order.length;
      return [{ picked: then.order[i]!, at: pattern.opener.length + ((i + 1) % then.order.length), last: s.last }];
    }
    const options = then.options.filter((o) => o.weight > 0 && !(o.notTwice && o.action === s.last));
    return options.map((o) => ({ picked: o.action, at: s.at, last: o.action }));
  };
  while (queue.length > 0) {
    const s = queue.pop()!;
    const key = `${s.at}|${s.last}|${s.on}|${s.run}`;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const n of nextPicks(s)) {
      // A step swap may come into force before this action is shown.
      for (let more = 0; more < 1 << swaps.length; more++) {
        if ((more & s.on) !== s.on) continue;
        const a = shown(n.picked, more);
        const run = bad(a) ? s.run + 1 : 0;
        if (run >= k) return true;
        if (does(a.effect).leaves) continue;
        if (fromStart && run === 0) continue;
        queue.push({ at: n.at, last: n.last, on: more, run });
      }
    }
  }
  return false;
}

const harmless = (a: ActionDef): boolean => {
  const d = does(a.effect);
  return !d.hits && !d.calls && !d.fills;
};

/** His pattern without the moves a step puts a stop to: that he does less once it fills is what the step is for. */
const unstopped = (p: PatternDef): PatternDef => ({ ...p, swaps: p.swaps.filter((s) => !(s.when.swap === "stepFilled" && s.to === "hesitate")) });

/** Lint 16: an enemy that can show two harmless actions in a row (one that leaves by its fourth action is let off). */
export function harmlessEnemies(content: Content): string[] {
  const out: string[] = [];
  for (const e of Object.values(content.enemies)) {
    if (!badRun(unstopped(e.pattern), 2, harmless)) continue;
    // "Or leaves by its fourth": every run of four actions holds a flee.
    if (!badRun(e.pattern, 4, (a) => !does(a.effect).leaves, true)) continue;
    out.push(`${e.id}: can show two harmless actions in a row`);
  }
  return out;
}

/** Lint 16's second clause: a case whose first wave shows nothing harmful on enemy turn 1. */
export function quietFirstTurns(content: Content): string[] {
  const out: string[] = [];
  for (const c of Object.values(content.cases)) {
    if (c.enemies.length === 0) continue;
    const acts = c.enemies.some((slot) => {
      const p = enemyOf(content, slot).pattern;
      return !badRun(p, 1, harmless, true);
    });
    if (!acts) out.push(`${c.id}: no enemy of its first wave attacks, calls help or fills a meter on enemy turn 1`);
  }
  return out;
}

/** Lint 17: an elite or boss that can show four actions in a row without gaining Grit. */
export function eliteNotGrowing(content: Content): string[] {
  return Object.values(content.enemies)
    .filter((e) => e.role === "elite" || e.role === "boss")
    .filter((e) => badRun(unstopped(e.pattern), 4, (a) => !does(a.effect).grows))
    .map((e) => `${e.id}: can show four actions in a row without gaining Grit`);
}

/**
 * Rules 139 and 193 (Her Mark 4c): a pattern as a kit makes it for a whole encounter, each piece swap of a held kind
 * in force from the first action and the others never. The pattern's other swaps stay, coming in at any point.
 */
export function patternForKit(p: PatternDef, held: readonly PieceKind[]): PatternDef {
  const to = new Map<ActionId, ActionId>(p.swaps.flatMap((s) => (s.when.swap === "piece" && held.includes(s.when.kind) ? [[s.from, s.to] as const] : [])));
  const as = (id: ActionId): ActionId => to.get(id) ?? id;
  const then: PatternDef["then"] = p.then.kind === "cycle" ? { kind: "cycle", order: p.then.order.map(as) as unknown as typeof p.then.order } : { kind: "pick", options: p.then.options.map((o) => ({ ...o, action: as(o.action) })) as unknown as typeof p.then.options };
  return { ...p, opener: p.opener.map(as), then, swaps: p.swaps.filter((s) => s.when.swap !== "piece").map((s) => ({ ...s, from: as(s.from) })) };
}

/**
 * Lints 16 and 17 on a case as a kit makes it (story v2 C10's check: the Ashworth House's ten forms, each with every
 * swap its kit makes): every enemy the case can bring, its pattern as `patternForKit` reads it.
 */
export function kitFaults(content: Content, c: CaseDef, held: readonly PieceKind[]): string[] {
  const enemies = Object.fromEntries([...enemiesOfCase(content, c)].map((id) => [id, { ...content.enemies[id]!, pattern: patternForKit(content.enemies[id]!.pattern, held) }]));
  const asKit: Content = { ...content, enemies: enemies as Content["enemies"] };
  return [...harmlessEnemies(asKit), ...eliteNotGrowing(asKit)].map((f) => `${c.id}: ${f}`);
}

/** Lint 18: a meter something other than an enemy fills. */
export function metersNotByEnemies(content: Content): string[] {
  const out: string[] = [];
  for (const c of Object.values(content.cases)) {
    for (const a of c.scene.pattern?.actions ?? []) if (does(a.effect).fills) out.push(`${c.id}: the Scene's ${a.name} fills a meter`);
    for (const s of caseSteps(c)) if (does(s.onFill).fills) out.push(`${c.id}: ${s.key}'s on-fill fills a meter`);
    if (c.rival !== null) for (const e of c.rival.advancedBy) if (content.enemies[e] === undefined) out.push(`${c.id}: its rival names ${e}, which is no enemy`);
  }
  return out;
}

/** Lint 19: a case with no enemies that has waves, or whose Scene can show an action that deals you no damage. */
export function emptyRoomsThatDoNotBurn(content: Content): string[] {
  const out: string[] = [];
  for (const c of Object.values(content.cases)) {
    if (c.enemies.length > 0) continue;
    if (c.waves.length > 0) out.push(`${c.id}: no enemies but ${c.waves.length} later waves`);
    const p = c.scene.pattern;
    if (p === null || badRun(p, 1, (a) => !does(a.effect).hits)) out.push(`${c.id}: its Scene can pass an enemy turn without dealing you damage`);
  }
  return out;
}

function enemyOf(content: Content, slot: EnemySlot): EnemyDef {
  const e = content.enemies[slot.enemy];
  if (e === undefined) throw new Error(`no enemy ${slot.enemy}`);
  return e;
}

// ---------------------------------------------------------------------------
// Lint 15: the shape of a case's steps

const symbolWay = (goals: readonly Goal[]) => goals.some((g) => g.goal === "symbols");

/** Lint 15's faults in one case. */
export function stepShapeFaults(c: CaseDef): string[] {
  const out: string[] = [];
  const slots = caseSlots(c);
  c.beats.forEach((b, i) => {
    for (const s of b.steps) {
      const defeat = s.goals.find((g) => g.goal === "defeat");
      if (c.tier === "normal" && !symbolWay(s.goals)) out.push(`${c.id} ${s.key}: an ordinary step with no symbol way`);
      if (defeat !== undefined && defeat.goal === "defeat" && symbolWay(s.goals)) {
        const who = defeat.enemy;
        const times = slots.filter((x) => (typeof who === "object" ? x.cast?.cast === "fixed" && x.cast.name === who.cast : x.enemy === who)).length;
        if (times !== 1) out.push(`${c.id} ${s.key}: its Defeat way names an enemy that comes ${times} times in its case`);
      }
      if (c.tier !== "normal" && !symbolWay(s.goals)) {
        if (!b.steps.some((t) => symbolWay(t.goals))) out.push(`${c.id} ${s.key}: a Defeat step in a beat with no symbol step`);
        if (i === 0) out.push(`${c.id} ${s.key}: a Defeat step in the first beat`);
      }
    }
  });
  return out;
}

// ---------------------------------------------------------------------------
// Lint 20: the people a step names are in the picture

/** The words that name a person in a step's name: "The landlady" by "landlady", "Lottie Brandt" by "Lottie" or "Brandt". */
function namesOf(name: string): RegExp {
  const words = /^the /i.test(name) ? [name.replace(/^the /i, "")] : name.split(/\s+/).filter((w) => !/^(old|abe)$/i.test(w));
  // A possessive names the person's thing, not the person (Act 3's "Tuesday's marks" in the Reading Room, the book read
  // the way Tuesday taught Augie to read).
  return new RegExp(`\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b(?!['’]s\\b)`, "i");
}

/**
 * The people the story keeps out of an act's pictures, whom its steps still name: run-whole.md 1.3 (2026-12-06), "Act 1:
 * traces. She is never drawn. Her room, her old crew, her bedroll and her page are." Dot's things are named in Act 1
 * ("Dot's bedroll", "What Dot took"), and she is first drawn in Act 2's cold open.
 */
const UNDRAWN_IN: Readonly<Record<string, readonly number[]>> = { dot: [1] };

/** The people a lint 20 clause reads for a case: those its act may draw. */
function drawablePeople(content: Content, c: CaseDef) {
  return Object.values(content.people).filter((p) => !(UNDRAWN_IN[p.id] ?? []).includes(c.act));
}

/**
 * Whether a step names this person as the enemy it defeats: one man is one name (VOICE rule 5), so Benny Lusk the
 * person in Act 2's pictures and Benny Lusk on the plate his Envelope fights are the same words, and "Defeat Benny
 * Lusk" is worked on the plate (the words table, 2026-12-09). Alderman Ashworth is Corwin Ashworth once he fights.
 */
function defeatsByName(content: Content, s: CaseDef["beats"][number]["steps"][number], name: string): boolean {
  return s.goals.some((g) => g.goal === "defeat" && (typeof g.enemy === "object" ? g.enemy.cast === name : namesOf(name).test(content.enemies[g.enemy]?.name ?? "")));
}

/** Whether a step says what thing it is worked on: "Swear Nell Pacek" is worked on the witness stand, and she need not be in the picture. */
const worksAThing = (s: CaseDef["beats"][number]["steps"][number]): boolean => s.subject !== undefined && "thing" in s.subject;

/**
 * Whether the words a step names `name` by also name its subject, a person in the picture: "Haul the driver out" names
 * the laundry driver it is worked on (Her Mark 4c, story v2 C9), not Act 1's driver, whose role name is the shorter.
 */
function namesItsSubject(content: Content, s: CaseDef["beats"][number]["steps"][number], name: string, drawn: ReadonlySet<string>): boolean {
  const subject = s.subject !== undefined && "person" in s.subject ? s.subject.person : null;
  if (subject === null || !drawn.has(subject)) return false;
  const who = content.people[subject]?.name;
  return who !== undefined && who !== name && namesOf(name).test(who);
}

/** The cases whose steps are calls: whoever a step names is on the telephone, and nobody stands in the picture. */
const ON_THE_TELEPHONE: ReadonlySet<string> = new Set(["the_night_exchange"]);

/** Lint 20's first clause: a step that names a person who is not in the picture while its beat is open. */
export function namedButNotDrawn(content: Content, c: CaseDef): string[] {
  if (ON_THE_TELEPHONE.has(c.id)) return [];
  const out: string[] = [];
  const people = drawablePeople(content, c);
  c.beats.forEach((b, i) => {
    const drawn = new Set<string>(peopleAt(c, i).map((p) => p.who));
    for (const s of b.steps) {
      if (worksAThing(s)) continue;
      for (const p of people) if (namesOf(p.name).test(s.name) && !drawn.has(p.id) && !defeatsByName(content, s, p.name) && !namesItsSubject(content, s, p.name, drawn)) out.push(`${c.id} ${s.key}: names ${p.name}, who is not in the picture`);
    }
  });
  return out;
}

// ---------------------------------------------------------------------------
// Lint 20's facing clause (screen-core-asks item 7, 2026-12-04): a step's pose faces its subject

const markX = (m: Mark): number => (typeof m === "number" ? m : m.x);

/**
 * Lint 20's facing clause: Augie faces what he works (ui-v2 D14; the owner, 2026-12-04: "it should still make sense").
 * A step names its subject (`subject`) when it is worked on a person of the picture (by name, as lint 20's first clause
 * reads one, or otherwise) or is a force step, whose shoulder must have something to push; it faces the side that
 * subject stands on (`faces`, right when left out); a person it is worked on stands in the picture in its beat; and a
 * step worked with an enemy (`names`, or a Defeat way) faces right, where every enemy stands (lint 20's spots).
 */
export function facingFaults(content: Content, c: CaseDef): string[] {
  if (ON_THE_TELEPHONE.has(c.id)) return [];
  const out: string[] = [];
  const people = drawablePeople(content, c);
  c.beats.forEach((b, i) => {
    const drawn = peopleAt(c, i);
    const drawnIds = new Set<string>(drawn.map((p) => p.who));
    for (const s of b.steps) {
      const at = `${c.id} ${s.key}`;
      const faces = s.faces ?? "right";
      const named = worksAThing(s) ? undefined : people.find((p) => namesOf(p.name).test(s.name) && !defeatsByName(content, s, p.name) && !namesItsSubject(content, s, p.name, drawnIds));
      const subject = s.subject;
      if (named !== undefined && (subject === undefined || !("person" in subject) || subject.person !== named.id)) out.push(`${at}: names ${named.name}, who is not its subject`);
      if (s.pose === "force" && (subject === undefined || !("thing" in subject))) out.push(`${at}: a force step names no thing it pushes`);
      // A Defeat step is worked on its enemy; a two-way step's pose is its symbol way's (the fence, not the gate bull).
      const enemy = s.names !== undefined || s.goals.every((g) => g.goal === "defeat");
      if (enemy && faces !== "right") out.push(`${at}: worked with an enemy, and faces ${faces}`);
      if (subject === undefined) continue;
      let where: Mark;
      if ("person" in subject) {
        const p = drawn.find((x) => x.who === subject.person);
        if (p === undefined) {
          out.push(`${at}: worked on ${subject.person}, who is not in the picture`);
          continue;
        }
        where = p.at;
      } else where = subject.at;
      const dx = markX(where) - markX(s.at);
      const side = dx < 0 ? "left" : "right";
      if (Math.abs(dx) > 0.005 && side !== faces) out.push(`${at}: faces ${faces}, and ${"person" in subject ? subject.person : subject.thing} is on his ${side}`);
    }
  });
  return out;
}

// ---------------------------------------------------------------------------
// Lint 21: a step worked with someone in the fight never waits on them once they are gone

/**
 * Lint 21's faults in one case (the maintainer's ruling 12, 2026-12-04: "A step that names a person fills only while
 * that person is there, or has a second way"). A step that names an enemy of its case, by the enemy's name or a fixed
 * cast's (as lint 20 reads a person's), declares it in `names`; a step that names an enemy also fills when that enemy is
 * defeated (rule 37); and that enemy is in the first wave or drawn waiting in the picture (rule 184), so the step is
 * worked with someone who is there. A Defeat-only step names its enemy to defeat it and is left out.
 */
export function namedWithNoSecondWay(content: Content, c: CaseDef): string[] {
  const out: string[] = [];
  const slots = caseSlots(c);
  const label = (who: DefeatTarget) => (typeof who === "object" ? who.cast : content.enemies[who]?.name ?? who);
  const isWho = (who: DefeatTarget) => (slot: EnemySlot) => (typeof who === "object" ? slot.cast?.cast === "fixed" && slot.cast.name === who.cast : slot.enemy === who);
  for (const s of caseSteps(c)) {
    if (!symbolWay(s.goals)) continue;
    const who = s.names;
    if (who === undefined) {
      for (const slot of slots) {
        // A cast is a person's name, read as lint 20 reads one ("Stanley" or "Kowalczyk"); an enemy's own name only whole ("Big Sal", not "a bull" for the Yard Bull).
        const cast = slot.cast?.cast === "fixed" ? slot.cast.name : null;
        const name = cast ?? content.enemies[slot.enemy]?.name;
        const whole = name === undefined ? null : new RegExp(`\\b${name.replace(/^the /i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        if (name !== undefined && (cast !== null ? namesOf(cast) : whole!).test(s.name)) out.push(`${c.id} ${s.key}: names ${name} but does not say so (names)`);
      }
      continue;
    }
    if (!s.goals.some((g) => g.goal === "defeat" && (typeof who === "object" ? typeof g.enemy === "object" && g.enemy.cast === who.cast : g.enemy === who))) out.push(`${c.id} ${s.key}: names ${label(who)} but does not also fill when they are defeated`);
    if (!c.enemies.some(isWho(who)) && !c.waves.some((w) => w.waits !== undefined && w.enemies.some(isWho(who)))) out.push(`${c.id} ${s.key}: names ${label(who)}, who is neither in the first wave nor waiting in the picture`);
  }
  return [...new Set(out)];
}

// ---------------------------------------------------------------------------
// Lint 26: a later beat's line is never said by an enemy who stands in the room from turn 1

/**
 * Lint 26's faults in one case (the Her Mark 4c look, finding 2). Rule 175 drops a line whose speaker has left the fight,
 * so a beat after the first whose line is said by an enemy of the case's first wave is lost whenever the player puts him
 * down before that beat opens: the County Recorder, killed before the October books were found, never said Every Death
 * in Harrow's only line. A speaker who comes in later (a wave, the beat's own onOpen) is the beat's to bring; a line the
 * first-wave enemy must say goes in the case's opening.
 */
export function beatLineFromTheFirstWave(content: Content, c: CaseDef): string[] {
  return c.beats.flatMap((b, i) => {
    const line = b.line;
    if (i === 0 || line === undefined || line === null || line.who.by !== "enemy") return [];
    const who = line.who;
    const there = c.enemies.some((s) => s.enemy === who.enemy && (who.cast === undefined || (s.cast?.cast === "fixed" && s.cast.name === who.cast)));
    return there ? [`${c.id} beat ${i + 1}: its line is said by ${content.enemies[who.enemy]?.name ?? who.enemy}, who stands from turn 1 and can be put down before it opens`] : [];
  });
}

/** Lint 20's clause on spots, given where the leftmost enemy of a row of `n` stands and Augie's width (shares of the picture). */
export function spotsInTheRow(c: CaseDef, largestRow: number, leftmost: (n: number) => number, augieWidth: number): string[] {
  if (largestRow === 0) return [];
  const limit = leftmost(largestRow) - augieWidth;
  const x = (m: Mark) => (typeof m === "number" ? m : m.x);
  return caseSteps(c)
    .filter((s) => x(s.at) > limit + 1e-9)
    .map((s) => `${c.id} ${s.key}: Augie works it at ${x(s.at)}, inside a row of ${largestRow} (clear left of ${Math.round(limit * 1000) / 1000})`);
}

// ---------------------------------------------------------------------------
// Lint 22, the standing constraint: nothing that outlasts the encounter is earned without limit inside it

/** Hooks that fire a bounded number of times in an encounter: once, once a step, once a case. Every other hook can repeat as long as the fight does. */
const BOUNDED_HOOKS: ReadonlySet<string> = new Set(["encounterStart", "firstHit", "caseClosed", "playerStepFilled", "anyStepFilled", "meterFull"]);

/**
 * An operation whose gain outlasts the encounter: healing (HP carries to the next fight) and rewards (gold, cards and
 * relics paid when the case closes). Grit, statuses, energy, cards drawn and the spend limit all end with the encounter
 * (rules 83, 97), so growing them farms nothing (2026-12-06, BRIEF 5.10: no cap kept only for safety).
 */
function outlasts(op: Op): boolean {
  return op.op === "heal" || op.op === "reward";
}

/**
 * Lint 22 (the maintainer's ruling 13, 2026-12-04, narrowed by BRIEF 5.10 on 2026-12-06 to the job it has besides
 * safety, anti-farm): every relic and Habit trigger on a hook that can repeat in a fight (a kill, a turn, a drink, a
 * status, a spend) whose effect gives something that outlasts the encounter carries a cap in its words, so lingering
 * earns nothing that leaves the fight. Growth that ends with the encounter has no limit; lint 12 and rule 160 bound
 * what one turn can do.
 */
export function uncappedGrowth(content: Content): string[] {
  const out: string[] = [];
  const check = (who: string, triggers: readonly Trigger[]) => {
    for (const t of triggers) {
      if (BOUNDED_HOOKS.has(t.on) || !opsIn(t.effect).some(outlasts)) continue;
      // "The first Drink of a case" is a cap as "up to 3 a case" is.
      if (t.when === null || t.when.cond !== "compare" || !("atMost" in t.when || "exactly" in t.when)) out.push(`${who}: pays past the encounter on ${t.on} with no cap`);
    }
  };
  for (const r of Object.values(content.relics)) check(`relic ${r.id}`, r.passives.triggers);
  for (const c of Object.values(content.cards)) {
    if (c.type === "junk") continue;
    if (c.type !== "habit") continue;
    for (const face of [c.base, c.upgraded]) check(`card ${c.id}`, face.passives.triggers);
  }
  return [...new Set(out)];
}

/**
 * R7 (story v2 BUILD R7; story v3 10.3, the owner, BRIEF 5.14: "I'd like it if you had a small benefit from all of
 * them"): every optional step pays something small when it fills, from the table every act draws from: gold, a heal, a
 * second card choice (a `reward` op's card grant, rule 43) or a hot tip. A flag it sets is kept beside the pay, never
 * in its place. Each fault names the case and the step.
 */
export function optionalsWithNoPay(content: Content): string[] {
  const pays = (op: Op): boolean =>
    op.op === "heal" || op.op === "tip" || (op.op === "reward" && (op.grant.grant === "gold" || op.grant.grant === "card"));
  return Object.values(content.cases).flatMap((c) => (c.optional === null || opsIn(c.optional.reward).some(pays) ? [] : [`${c.id}: ${c.optional.key}`]));
}

/**
 * The hot tip is an optional step's pay and nothing else's (ops.ts TipOp: OPS_ALLOWED_IN lets any case effect hold it,
 * and this lint holds it to the optional step's reward): a case's step, Scene, rival, close or wave that tips names the
 * case and where.
 */
export function tipsOutsideOptionals(content: Content): string[] {
  const tips = (effect: Effect): boolean => opsIn(effect).some((op) => op.op === "tip");
  return Object.values(content.cases).flatMap((c) => {
    const where = [
      ...caseSteps(c).flatMap((s) => (tips(s.onFill) ? [`step ${s.key}`] : [])),
      ...(c.rival !== null && tips(c.rival.result) ? ["rival"] : []),
      ...(tips(c.onClose) ? ["close"] : []),
      ...c.waves.flatMap((w, i) => (w.onIn !== undefined && tips(w.onIn) ? [`wave ${i}`] : [])),
      ...(c.scene.pattern !== null && c.scene.pattern.actions.some((a) => tips(a.effect)) ? ["scene"] : []),
    ];
    return where.map((w) => `${c.id}: ${w}`);
  });
}
