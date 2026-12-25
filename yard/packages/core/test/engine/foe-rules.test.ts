// A module's rules for single foes (mechanic.ts `FoeRules`; delve, 2026-12-22): what one does before, in place of and
// after its move, the move it shows, and the attack it sizes, the same in the turn and in what is shown of it (KEPT.md, bugs 4 to 7).

import { afterEach, describe, expect, it } from "vitest";
import type { FallenFoe, FoeRules, Mechanic } from "../../src/mechanic.ts";
import { runTurnStart } from "../../src/mechanic.ts";
import { forecastTurn } from "../../src/engine/forecast.ts";
import { runEnemyTurn } from "../../src/engine/enemy-turn.ts";
import { pushEffect } from "../../src/engine/interpreter.ts";
import { addEnemy, arrivalOrigin, defeatEnemies, raiseFallen } from "../../src/engine/encounter.ts";
import { hesitate, resume, showAgain, showMove } from "../../src/ops/changeIntent.ts";
import { intentNow } from "../../src/plan.ts";
import { actionText } from "../../src/text/render.ts";
import { coreOps } from "../../src/ops/index.ts";
import { actionDef, showIntents } from "../../src/engine/intents.ts";
import { enemyDef } from "../../src/engine/lookup.ts";
import { clearedBy } from "../../src/observe.ts";
import type { EnemyUid } from "../../src/ids.ts";
import type { EncSim } from "../../src/rules.ts";
import { foldEvents, projectView } from "../../src/view.ts";
import type { ActionId, EnemyDef, EnemyId, EventBlock, Game, GameEvent, GameState, LogEntry } from "../../src/index.ts";
import { actionId, caseId, cloneState, createLog, encSim, enemyId, newRun, seed, startEncounter } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const A = { jab: actionId("jab"), guard: actionId("guard"), bite: actionId("bite") }, E = { dummy: enemyId("dummy"), rat: enemyId("rat") }, ROOM = caseId("room");
const foeOf = (id: EnemyId, name: string, hp: number, moves: readonly [ActionId, EnemyDef["pattern"]["actions"][number]["effect"]][]): EnemyDef =>
  ({ id, name, acts: [1], role: "test", hp, pattern: { actions: moves.map(([m, effect]) => ({ id: m, name: m, effect })), opener: [], then: { kind: "cycle", order: moves.map(([m]) => m) }, swaps: [] }, triggers: [] }) as unknown as EnemyDef;
const FOES = {
  [E.dummy]: foeOf(E.dummy, "Dummy", 20, [[A.jab, [{ op: "attack", amount: 3, times: 1 }]], [A.guard, [{ op: "gainBlock", amount: 5, target: { sel: "self" } }]]]),
  [E.rat]: foeOf(E.rat, "Rat", 5, [[A.bite, [{ op: "attack", amount: 2, times: 1 }]]]),
};

/** Two modules that do nothing of themselves; each case below gives them its rules. */
const quiet = (id: string, role: Mechanic["role"]) => ({ id, role, secondWay: false, writes: [], tuning: {}, rules: [], check: () => [], hooks: {} }) as { -readonly [k in keyof Mechanic]: Mechanic[k] };
const module = quiet("case", "defining"), drink = quiet("drink", "risk");
module.endTurn = { none: () => "", menu: () => [""], problem: () => null, name: () => "End", cards: () => [], search: { seeds: () => [""] } };
afterEach(() => {
  drink.hooks = {};
  for (const key of ["foes", "intentHidden", "hitWords", "beforeBlock"] as const) delete module[key];
  delete drink.foes;
});

const some = Object.values(noir.content.cases).find((c) => c.tier === "normal" && c.enemies.length > 0)!;
/** A fight in its first turn, each foe showing its first move, with a block of the log open. */
function fight(foes: FoeRules, enemies: readonly EnemyId[] = [E.dummy]): EncSim {
  const kase = { ...some, id: ROOM, waves: [], enemies: enemies.map((enemy) => ({ enemy, cast: null, ownStep: null })) };
  const game = { ...noir, rules: { ...noir.rules, mechanics: { defining: module, risk: drink } }, content: { ...noir.content, tuning: { ...noir.content.tuning, firstInWait: false }, enemies: { ...noir.content.enemies, ...FOES }, cases: { ...noir.content.cases, [ROOM]: kase } } } as unknown as Game;
  const state: GameState = { ...cloneState(newRun(game, { seed: seed(11), difficulty: "regular" })), screen: { screen: "board" } }, log = createLog(true);
  startEncounter({ game, state, log }, { caseId: ROOM, soured: false, street: null });
  const es = encSim({ game, state, log });
  es.enc.mech = { case: {}, drink: {} };
  module.foes = foes;
  log.take();
  log.open("play", "outside");
  return es;
}
const three = [E.dummy, E.dummy, E.dummy], two = [E.dummy, E.dummy];

type Told = GameEvent | { readonly block: string };
const flatten = (entries: readonly LogEntry[]): Told[] => entries.flatMap((x): Told[] => ("block" in x ? [{ block: (x as EventBlock).block }, ...flatten((x as EventBlock).children)] : [x]));
/** What is told while `body` runs. */
function capture(es: EncSim, body: () => void): Told[] {
  es.log.close();
  es.log.take();
  es.log.open("play", "test");
  body();
  es.log.close();
  const out = flatten(es.log.take());
  es.log.open("play", "outside");
  return out;
}
/** Its hits and its shown moves, a line each. */
const labels = (told: readonly Told[]): string[] => told.flatMap((ev) => (!("e" in ev) ? [] : ev.e === "hit" ? [`hit:${ev.target.unit}:${ev.amount}`] : ev.e === "intent" ? [`intent:${ev.actor}:${ev.action}`] : []));

describe("a module's rules for its foes", () => {
  it("sizes an attack once as it starts, and the move shown says the same number", () => {
    let asked = 0;
    const es = fight({ attack: (_es, _s, _foe, as) => (asked++, { amount: as.amount + 1, times: as.times + 1 }) });
    const foe = es.enc.enemies[0]!;
    const jab = actionDef(enemyDef(es.game.content, foe.enemy).pattern, A.jab);
    const ctx = { source: { src: "enemy", enemy: foe.uid }, target: null, subject: null, paired: false } as const;
    expect(actionText({ game: es.game, combat: { es, ctx } }, jab, "enemy")).toBe(`${jab.name} 4x2`);
    expect(forecastTurn(es).hits).toBe(8);
    asked = 0;
    const hits = labels(capture(es, () => runEnemyTurn(es))).filter((l) => l.startsWith("hit:"));
    expect(hits).toEqual(["hit:player:4", "hit:player:4"]);
    expect(asked).toBe(1);
  });

  // Regression (2026-12-24): delve's Stone Hound bites in the player's turn. Blinded by a card after it had bitten for 16,
  // it said 10 over its head.
  it("says of a blow that has landed already what it landed for, whatever statuses its foe has by then", () => {
    const es = fight({ attack: () => ({ amount: 16, times: 2, landed: true }) });
    const foe = es.enc.enemies[0]!;
    Object.assign(foe.statuses, { shaken: 1, grit: 5 });
    const shown = intentNow(es, foe.uid)!;
    expect([shown.text, shown.parts]).toEqual([`${shown.name} 16x2`, [expect.objectContaining({ part: "hit", hits: 2, perHit: 16 })]]);
  });

  it("puts words of its own on an attack, which the hit carries as the move shown does", () => {
    const es = fight({ attack: (_es, _s, _foe, as) => ({ amount: as.amount, times: as.times, flags: [...as.flags, "low"] }) });
    module.hitWords = (_game, flag) => (flag === "low" ? "comes in low" : null);
    const heard: (readonly string[])[] = [];
    module.beforeBlock = (_es, _s, hit) => (heard.push(hit.flags), { pass: hit.amount, block: true });
    const foe = es.enc.enemies[0]!;
    const ctx = { source: { src: "enemy", enemy: foe.uid }, target: null, subject: null, paired: false } as const;
    expect(actionText({ game: es.game, combat: { es, ctx } }, actionDef(enemyDef(es.game.content, foe.enemy).pattern, A.jab), "enemy")).toContain("(comes in low)");
    runEnemyTurn(es);
    expect(heard).toEqual([["low"]]);
  });

  it("leaves the 0 out where a module's words give a hit its size and there is no fight to count it in", () => {
    module.hitWords = (_game, flag) => (flag === "thrown" ? "as much as you wear" : null);
    const { game } = fight({});
    const says = (more: { readonly flags?: readonly string[]; readonly sized?: true }) => actionText({ game, combat: null }, { ...actionDef(enemyDef(game.content, E.dummy).pattern, A.jab), name: "Throws you", effect: [{ op: "attack", amount: 0, times: 1, ...more }] }, "enemy");
    // The last as Pelagic says a strike it has sized itself: its 0 is meant (red on the trunk for them, 2026-12-23).
    expect([says({ flags: ["thrown"] }), says({}), says({ flags: ["thrown"], sized: true })]).toEqual(["Throws you: damage (as much as you wear)", "Throws you 0", "Throws you 0 (as much as you wear)"]);
  });

  it("acts before its move, in its place, and after it; a foe that hesitates does none of it", () => {
    const did: string[] = [];
    const rules = (instead: boolean): FoeRules => ({ acts: () => (did.push("acts"), instead), acted: () => void did.push("acted") });
    const hits = (es: EncSim) => labels(capture(es, () => runEnemyTurn(es))).filter((l) => l.startsWith("hit:player"));
    expect(forecastTurn(fight({ acts: () => true })).enemies.values().next().value!.nothing, "its own rule stands in the move's place, so it does not do nothing").toBeNull();
    expect([hits(fight(rules(false))).length, hits(fight(rules(true))).length, did]).toEqual([1, 0, ["acts", "acted", "acts", "acted"]]);
    did.length = 0;
    const still = fight(rules(false));
    still.enc.enemies[0]!.intent = { action: A.jab, hesitate: true };
    expect([hits(still).length, did]).toEqual([0, []]);
  });

  // Regression (Moult, 2026-12-25): what its Hornet does after its blow waited until everybody had moved, and no forecast saw it.
  it("has what its own rule sets going after its move done before the next foe moves, and forecast there", () => {
    const es = fight({
      acted: (sim, _s, uid) => { if (uid === sim.enc.enemies[0]!.uid) pushEffect(sim, [{ op: "attack", amount: 9, times: 1 }], { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false }, null); },
    }, two);
    expect(forecastTurn(es).hits).toBe(15);
    expect(labels(capture(es, () => runEnemyTurn(es))).filter((l) => l.startsWith("hit:player"))).toEqual(["hit:player:3", "hit:player:9", "hit:player:3"]);
  });

  it("moves again before the next foe while a module says so, each time the next move of its order, and shows the one after", () => {
    const moves = (times: number) => {
      let left = times;
      const es = fight({ again: (_es, _s, uid) => uid === es.enc.enemies[0]!.uid && left-- > 0 }, two);
      const [first, second] = es.enc.enemies.map((e) => e.uid);
      const order = enemyDef(es.game.content, E.dummy).pattern;
      const did: string[] = [];
      runEnemyTurn(es, (_es, who, at) => void (at === "runs" && who.actor === "enemy" && did.push(who.uid === first ? "first" : "second")));
      return { did, second: second !== undefined, taken: es.enc.enemies[0]!.cursor.taken, order: order.actions.length };
    };
    const [once, twice, thrice] = [moves(0), moves(1), moves(2)];
    expect([once.did, twice.did, thrice.did]).toEqual([["first", "second"], ["first", "first", "second"], ["first", "first", "first", "second"]]);
    expect([twice.taken - once.taken, thrice.taken - once.taken], "its order goes on by a move each time").toEqual([1, 2]);
  });

  // Regression (a look at Last Train's Devil, 2026-12-23): his second move laid Drag on a train that lets it slip off, and
  // his plate read "0 damage" over the 34 he hit for.
  it("shows a move as one that does nothing only where no move of its turn does anything", () => {
    const nothing = (...lands: readonly boolean[]) => {
      const es = fight({}, [E.rat]);
      const nth = (sim: EncSim): number => sim.enc.enemies[0]!.cursor.taken - es.enc.enemies[0]!.cursor.taken;
      module.foes = { again: (sim) => nth(sim) < lands.length - 1, attack: (sim, _s, _foe, as) => ({ ...as, times: lands[nth(sim)] === true ? 1 : 0 }) };
      return forecastTurn(es).enemies.get(es.enc.enemies[0]!.uid)!.nothing;
    };
    expect([nothing(true, false), nothing(false, true), nothing(false, false), nothing(true), nothing(false)]).toEqual([null, null, "noEffect", null, "noEffect"]);
  });

  it("does not move again once it has fallen, or the fight is over", () => {
    let asked = 0;
    const es = fight({ acted: (sim, _s, uid) => defeatEnemies(sim, [uid], "killed"), again: () => (asked++, true) });
    runEnemyTurn(es);
    expect(asked).toBe(0);
  });

  // Regression (a test player on Mothlight, 2026-12-23): Whalebone's Flame felled a foe that had just struck, and the game's next rule for it broke the run.
  it("a foe that one module's rule fells after its move is no longer there for the next module's", () => {
    const asked: string[] = [];
    const fells = (by: string): FoeRules => ({
      acted: (es, _s, uid) => {
        asked.push(by);
        defeatEnemies(es, [uid], "killed");
      },
    });
    const es = fight(fells("one"), two);
    es.enc.enemies[1]!.intent = null;
    drink.foes = fells("other");
    runEnemyTurn(es);
    expect([asked.length, es.enc.enemies.length, es.enc.outcome]).toEqual([1, 1, null]);
  });

  it("a module may have a foe show another of its moves, which it then makes, with its pattern where it was", () => {
    const es = fight({});
    const foe = es.enc.enemies[0]!;
    const cursor = { ...foe.cursor };
    const other = enemyDef(es.game.content, foe.enemy).pattern.actions.find((a) => a.id !== A.jab)!.id;
    expect(labels(capture(es, () => showMove(es, foe.uid, other)))).toEqual([`intent:${foe.uid}:${other}`]);
    expect([foe.intent, foe.cursor]).toEqual([{ action: other, hesitate: false }, cursor]);
    expect([showMove(es, foe.uid, other), labels(capture(es, () => runEnemyTurn(es))).some((l) => l.startsWith("hit:player:3"))]).toEqual([false, false]);
  });

  it("a hidden move does nothing in a forecast, and what the foe's own rule does is heard there", () => {
    const es = fight({ acts: (sim) => (sim.log.emit({ e: "mech", by: "case", ev: "own", n: 1 }), false) });
    module.intentHidden = () => true;
    const heard: string[] = [];
    const f = forecastTurn(es, { listen: (e, enemyTurn) => void (enemyTurn && heard.push(e.e)) });
    expect([f.hits, f.enemies.get(es.enc.enemies[0]!.uid)!.shown]).toEqual([0, false]);
    expect(heard).toContain("mech");
    expect(heard).not.toContain("hit");
  });

  it("hears a foe come in before it shows a move, chooses the move it shows, and hears it go", () => {
    const did: string[] = [];
    const es = fight({ came: (sim, _s, foe) => void did.push(`came:${sim.enc.enemies.find((e) => e.uid === foe)!.intent === null}`), move: (_es, _s, _foe, picked) => (did.push(`move:${picked}`), A.guard), gone: (_es, _s, foe) => void did.push(`gone:${foe}`) });
    const uid = addEnemy(es, E.dummy, { origin: arrivalOrigin(es, E.dummy), cast: null, ownStep: null, from: null });
    expect(es.enc.enemies.find((e) => e.uid === uid)!.intent!.action).toBe(A.guard);
    defeatEnemies(es, [uid], "killed");
    expect(did).toEqual(["came:true", `move:${A.jab}`, `gone:${uid}`]);
  });

  it("gets a fallen foe up as the same one, in its place in the line, as good as new; it sits that turn out and its moves run on", () => {
    const fell: FallenFoe[] = [];
    const came: number[] = [];
    let raise = false;
    const es = fight(
      {
        gone: (_es, _s, _foe, was) => void fell.push(was),
        came: (_es, _s, foe) => void came.push(foe),
        acts: (sim, _s, foe) => {
          if (!raise || foe !== sim.enc.enemies.at(-1)!.uid) return false;
          raise = false;
          raiseFallen(sim, fell[0]!);
          return true;
        },
      },
      three,
    );
    const [first, second, third] = es.enc.enemies.map((e) => e.uid);
    const middle = es.enc.enemies[1]!;
    middle.block = 5;
    middle.cursor.taken = 2;
    defeatEnemies(es, [middle.uid], "killed");
    raise = true;
    const before = projectView(es.state);
    const block = capture(es, () => runEnemyTurn(es));
    expect(labels(block).filter((l) => l.startsWith("hit:player")).length).toBe(1);
    expect(es.enc.enemies.map((e) => e.uid)).toEqual([first, second, third]);
    const up = es.enc.enemies[1]!;
    expect([up.hp, up.block, up.intent !== null, up.cursor.taken, up.justIn]).toEqual([up.maxHp, 0, true, 3, false]);
    expect(came).toEqual([second]);
    expect(foldEvents(before, [{ block: "play", label: "", children: block.filter((e) => "e" in e) }]).encounter!.enemies.map((e) => e.uid)).toEqual([first, second, third]);
  });

  it("gets a fallen foe up with part of its health and the move it was about to make, which it makes that turn", () => {
    const es = fight({ gone: (sim, _s, _foe, was) => raiseFallen(sim, was, { hp: 3, acts: true }) });
    const uid = es.enc.enemies[0]!.uid;
    const before = projectView(es.state);
    const block = capture(es, () => defeatEnemies(es, [uid], "killed"));
    expect(es.enc.enemies.map((e) => [e.uid, e.hp, e.intent?.action])).toEqual([[uid, 3, A.jab]]);
    expect(es.enc.outcome).toBeNull();
    expect(foldEvents(before, [{ block: "play", label: "", children: block.filter((e) => "e" in e) }]).encounter!.enemies.map((e) => [e.uid, e.hp])).toEqual([[uid, 3]]);
    // Regression (2026-12-24): what felling it brings was told as "1 Dummy comes in", a second one.
    expect(clearedBy(es.game, block.filter((e) => "e" in e))).toMatchObject({ then: "up", comes: [], text: `1 ${enemyDef(es.game.content, E.dummy).name} gets up again` });
    expect(labels(capture(es, () => runEnemyTurn(es))).filter((l) => l.startsWith("hit:player")).length).toBe(1);
  });

  it("a foe called to stand before its caller comes in right in front of it, and the view has it there", () => {
    const es = fight({}, three);
    const [first, second, third] = es.enc.enemies.map((e) => e.uid);
    const before = projectView(es.state);
    const by = { source: { src: "enemy" as const, enemy: es.enc.enemies[1]!.uid }, target: null, subject: null, paired: false };
    const block = capture(es, () => coreOps.summon.execute({ op: "summon", enemy: E.dummy, count: 1, upTo: null, before: true }, by, es));
    const line = es.enc.enemies.map((e) => e.uid);
    expect([line.length, line[0], line[2], line[3]]).toEqual([4, first, second, third]);
    expect(foldEvents(before, [{ block: "play", label: "", children: block.filter((e) => "e" in e) }]).encounter!.enemies.map((e) => e.uid)).toEqual(line);
  });

  // Regression (2026-12-22): the Beast's Masked Man burned a cell open, and the page still held who had been in it among
  // the caged, for the list was taken from with no event to say so.
  it("one a module lets out of its cage comes in as new, and is among the caged no more, in the view too", () => {
    const es = fight({}, three);
    const [first, second, third] = es.enc.enemies.map((e) => e.uid);
    const start = projectView(es.state);
    const folded = (blocks: ReturnType<typeof capture>) => foldEvents(start, [{ block: "play", label: "", children: blocks.filter((e) => "e" in e) }]).encounter!;
    const out = (uid: EnemyUid) => addEnemy(es, E.dummy, { origin: arrivalOrigin(es, E.dummy), cast: null, ownStep: null, from: null, was: uid });
    const one = capture(es, () => (defeatEnemies(es, [first!, second!], "caged"), out(second!)));
    expect([folded(one).caged, projectView(es.state).encounter!.caged]).toEqual([[first], [first]]);
    const both = [...one, ...capture(es, () => out(first!))];
    expect([folded(both).caged, projectView(es.state).encounter!.caged]).toEqual([undefined, undefined]);
    expect(folded(both).enemies.map((e) => e.uid)).toEqual([third, 4, 5]);
  });

  it("one a module puts back as if it had never gone makes its move in the turn that comes, where a new one waits a turn", () => {
    const hits = (acts: boolean): number => {
      const es = fight({}, two);
      const [, second] = es.enc.enemies.map((e) => e.uid);
      defeatEnemies(es, [second!], "caged");
      const uid = addEnemy(es, E.dummy, { origin: arrivalOrigin(es, E.dummy), cast: null, ownStep: null, from: null, was: second!, ...(acts ? { acts } : {}) });
      const it = es.enc.enemies.find((e) => e.uid === uid)!;
      expect([it.justIn, it.intent !== null]).toEqual([!acts, true]);
      return labels(capture(es, () => runEnemyTurn(es))).filter((l) => l.startsWith("hit:player")).length;
    };
    expect([hits(false), hits(true)]).toEqual([1, 2]);
  });

  it("a module changes the move a foe shows, and a turn lost stays lost", () => {
    const es = fight({});
    const foe = es.enc.enemies[0]!;
    foe.intent = { action: A.jab, hesitate: true };
    showMove(es, foe.uid, A.guard);
    expect(foe.intent).toEqual({ action: A.guard, hesitate: true });
  });

  it("a module gives a foe back the move it lost, the one it showed, and it makes it", () => {
    const es = fight({});
    const foe = es.enc.enemies[0]!;
    const shown = { ...foe.intent! };
    expect(resume(es, foe.uid)).toBe(false);
    hesitate(es, foe.uid);
    expect(labels(capture(es, () => resume(es, foe.uid)))).toEqual([`intent:${foe.uid}:${shown.action}`]);
    expect(foe.intent).toEqual(shown);
    expect(labels(capture(es, () => runEnemyTurn(es))).some((l) => l.startsWith("hit:player:3"))).toBe(true);
  });

  it("a module has a foe show its lost move again next turn, and its order goes on after it", () => {
    const es = fight({});
    const foe = es.enc.enemies[0]!;
    const shown = foe.intent!.action;
    const other = fight({});
    hesitate(es, foe.uid);
    expect(showAgain(es, foe.uid)).toBe(true);
    showIntents(es, 2);
    expect(foe.intent).toEqual({ action: shown, hesitate: false });
    showIntents(es, 3);
    showIntents(other, 2);
    expect(foe.intent).toEqual(other.enc.enemies[0]!.intent);
  });

  // Regression (2026-12-22): a foe the noise brought in as the turn started threw the L62 fault, since the course gave it
  // its state inside the noise's hook.
  it("the defining module may answer a foe a risk hook brings in with a write of its own; the risk hook still may not write", () => {
    const enter = (es: EncSim) => void addEnemy(es, E.dummy, { origin: arrivalOrigin(es, E.dummy), cast: null, ownStep: null, from: null });
    const met = { came: (_es, s, foe) => void ((s as { met?: number }).met = foe) } satisfies FoeRules;
    const es = fight(met), other = fight(met);
    drink.hooks = { turnStart: enter };
    runTurnStart(es);
    expect(es.enc.mech!["case"]).toEqual({ met: es.enc.enemies.at(-1)!.uid });
    drink.hooks = { turnStart: (sim) => (enter(sim), void ((sim.enc.mech!["case"] as { mine?: number }).mine = 1)) };
    expect(() => runTurnStart(other)).toThrow(/L62/);
  });
});
