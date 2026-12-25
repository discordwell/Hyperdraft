// Act three (A4 r1, the act-three author, 2026-12-19): content/act3 holds every encounter of the Yard. This reads the
// act in the pack, which joins the three acts (content/index.ts, the stage's integrator), so the gate's queue reads
// every act's Hard rooms walked past: its cases deal only things the pack has and the cage's check
// holds; its plans meet the map's rules on every dev seed (ask G2-act3-unknown); the front gate shows its queue, holds
// at most three things on the board at once (asks G2-gate-crowd, G2-gate-row); the act's seams and ending are the
// bible's; and whole runs of the act end for the random and the greedy player on both difficulties.
//
// A4 r3 (the act-three author, 2026-12-21): the front gate is the Doorman's in two forms (LN696), then the open door of
// SCP-3125's room, the choice (LN697), and the script inside it (LN699, LN711, LN715, LN723, LN725); mechanics/cage/gate.ts.
// The tests under "the front gate" and "SCP-3125's room" are its regressions.

import { describe, expect, it } from "vitest";
import type { CaseId, Game, GameState } from "../../../packages/core/src/index.ts";
import type { EventBlock, GameEvent } from "../../../packages/core/src/index.ts";
import { createLog, encSim, endTurnPlan, legalAction, legalActions, makeMap, mapFaults, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/text.ts";
import { encounterState, greedyPolicy, makeBot, playRun, publicModel, rand, randomPolicy, seedsOf } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import { ACT_THREE, ACT_THREE_CAST, ACT_THREE_PIECES, foeId, pieceCaseId } from "../content/act3/index.ts";
import { ACT_THREE_STEPS } from "../content/act3/steps.ts";
import { ACT_THREE_THING_KEYS, ACT_THREE_THINGS, ALL_ONE, DOOR_SWINGS, ELITE_TURN, HUNDRED_DAYS_ON, KEY_STEP, SPIDER_NERVES } from "../content/act3/things.ts";
import { FIGHT_TURNS, LAST_TURN, PORTAL_SAYS, SCRIPT, UNLOCKED_SAYS } from "../content/act3/script.ts";
import { game } from "../content/index.ts";
import { HARD, LOOSE } from "../content/fights.ts";
import { BAG, COUNTED } from "../content/keys.ts";
import { FREE_CARDS } from "../mechanics/cage/bag-words.ts";
import { FIELD_BLOCK, HARDER_EACH, HEALS_FIRST, LOST_THERE } from "../mechanics/cage/room-words.ts";
import { cageCheck, caseDataOf, queueOf } from "../mechanics/cage/data.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { CAGE_RULES, ENTER_TIP } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

/**
 * Act 3 alone: the pack (content/index.ts, which joins the three acts) with Act 3 as its only act, so a run starts at
 * the Yard and a whole run here is the Yard's. The pack's tables, the gate's queue among them, are the pack's own.
 */
const joined: Game = { ...game, content: { ...game.content, acts: [ACT_THREE.act] } };

const GATE = pieceCaseId(ACT_THREE_PIECES.find((p) => p.kind === "boss")!);
const allOf = (c: (typeof ACT_THREE.cases)[number]) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)];

describe("act three's encounters", () => {
  it("deal only things the joined pack has, and the cage's data on them holds", () => {
    const missing = ACT_THREE.cases.flatMap((c) => allOf(c).filter((e) => joined.content.enemies[e.enemy] === undefined).map((e) => `${c.id}: ${e.enemy}`));
    expect(missing).toEqual([]);
    expect(cageCheck(joined)).toEqual([]);
  });

  it("hold ordinary rooms, Hard rooms and the boss, together and in order, two to five things in the act's own rooms", () => {
    expect([...new Set(ACT_THREE.cases.map((c) => c.tier))].sort()).toEqual(["boss", "elite", "normal"]);
    expect(ACT_THREE.cases.some((c) => c.waves.length === 0 && c.enemies.length > 1)).toBe(true);
    expect(ACT_THREE.cases.filter((c) => c.waves.length > 0).every((c) => c.waves.every((w) => w.turn === null && w.via !== undefined && c.place.ways.some((x) => x.id === w.via)))).toBe(true);
    // Three on the board at most (ask G2-gate-row). A Fight room of the pool held four to six (synthesis 12.5) until
    // 2026-12-22, when its price went from its company to its things' rules: two to five now.
    // In a room one hand long they are asleep, and there may be four (content/one-hand.ts).
    expect(ACT_THREE.cases.filter((c) => c.enemies.length > 3 && caseDataOf(joined, c.id).oneHand === undefined).map((c) => c.id)).toEqual([]);
    const fights = ACT_THREE_PIECES.filter((p) => p.kind === "fight").map(pieceCaseId);
    expect(ACT_THREE.cases.filter((c) => fights.includes(c.id)).map((c) => allOf(c).length).filter((n) => n < 2 || n > 5)).toEqual([]);
  });

  it("use each of the act's own kinds, each named once, and list every thing and person for the art plan", () => {
    // A room's things, its calls, and the front gate's chain (A4 r3: his second form and what he opens his door to, SCP-3125's part, the spiders, and
    // the figures that stand aside).
    const chainOf = (c: (typeof ACT_THREE.cases)[number]): string[] => {
      const g = caseDataOf(joined, c.id).gate;
      return g === undefined ? [] : [g.risen, ...(g.with === undefined ? [] : [g.with]), g.door, g.part, g.terminal, g.portal, g.spider];
    };
    const used = new Set(ACT_THREE.cases.flatMap((c) => [...allOf(c).map((e) => e.enemy as string), ...(caseDataOf(joined, c.id).calls ?? []), ...chainOf(c)]));
    expect(ACT_THREE_THING_KEYS.map(foeId).filter((id) => !used.has(id))).toEqual([]);
    expect(new Set(ACT_THREE_THING_KEYS.map((k) => ACT_THREE_THINGS[k].name)).size).toBe(ACT_THREE_THING_KEYS.length);
    const listed = new Set(ACT_THREE_CAST.map((c) => c.id));
    // Red Right Hand is in Act 2's cast, and at the gatehouse too; SCP-4975 is in Act 1's, and up the
    // watchtower (2026-12-22); SCP-1048 and the bears it builds are in Act 1's, and in one or two rooms here on Hard (2026-12-23).
    expect([...used].filter((id) => !listed.has(id)).sort()).toEqual([foeId("security"), foeId("old_wing"), foeId("bear")].sort());
    expect(ACT_THREE.people.map((p) => p.id as string).filter((id) => !listed.has(id))).toEqual([]);
  });

  it("give every optional step of the bible's Act 3 a judge its room can meet (ask A1-optional-steps)", () => {
    const optional = story.scenes.filter((s) => s.act === 3 && s.optional !== undefined).map((s) => [s.key, s.optional!.name, s.optional!.pays[0]?.kind]);
    const piece = (k: string) => ACT_THREE_PIECES.find((p) => p.key === k)!;
    expect(ACT_THREE_STEPS.map((x) => [piece(x.piece).scene, x.name, x.pays.kind]).sort()).toEqual([...optional].sort());
    const unmet = ACT_THREE_STEPS.filter((x) => {
      const p = piece(x.piece);
      const dealt = [...p.things, ...(p.then ?? []).flatMap((w) => w.things)];
      if (x.judge.judge === "one-cell") return (p.then ?? []).length > 0;
      if (x.judge.judge === "first" || x.judge.judge === "last") return !dealt.includes(x.judge.thing);
      return false;
    });
    expect(unmet.map((x) => x.piece)).toEqual([]);
  });

  it("puts the Doorman in the gate's fight, alone, in the Porter's place: no Scene acts there and no thing is the Porter (LN696)", () => {
    const gate = joined.content.cases[GATE]!;
    expect(gate.enemies.map((e) => e.enemy)).toEqual([foeId("gate_one")]);
    expect(gate.scene.pattern).toBeNull();
    expect(ACT_THREE.enemies.some((e) => /porter/i.test(e.name))).toBe(false);
    expect(story.cast.find((c) => c.id === "villain")!.name).toBe("the Doorman");
  });

  it("stands its famous SCPs in its three Hard rooms, SCP-079 before the middle and SCP-682 last (LN703, LN729, LN738)", () => {
    const hard = ACT_THREE_PIECES.filter((p) => p.kind === "hard");
    expect(hard.map((p) => [p.scene, p.things[0]])).toEqual([["a3-machine-room", "scp_079"], ["a3-mask", "scp_035"], ["a3-reptile", "scp_682"]]);
    const day = (k: string) => story.scenes.find((x) => x.key === k)!.day;
    expect(hard.map((p) => day(p.scene))).toEqual([4, 7, 7]);
  });

  it("says the Doorman's line and the portal's tooltip in the owner's exact words (LN696, LN699)", () => {
    const boss = story.scenes.find((x) => x.key === "a3-boss")!;
    expect(boss.lines!.filter((l) => l.by === "villain").map((l) => l.text)).toContain(UNLOCKED_SAYS);
    expect(ACT_THREE.enemies.find((e) => e.id === foeId("portal"))!.traits?.map((t) => t.says)).toEqual([PORTAL_SAYS]);
  });
});

describe("act three on the plan", () => {
  it("makes a map with no fault on every dev seed, an Unknown room standing from the second row (ask G2-act3-unknown)", () => {
    const radio = ACT_THREE.caseRows[pieceCaseId(ACT_THREE_PIECES.find((p) => p.key === "a3_radio")!)];
    expect(radio).toBe(1);
    const faults: string[] = [];
    for (const n of seedsOf("dev", 120)) {
      const s = newRun(joined, { seed: seed(n), difficulty: "regular" });
      const map = makeMap(joined, s.run, 3);
      for (const f of mapFaults(joined, map)) faults.push(`seed ${n}: ${f}`);
    }
    expect(faults).toEqual([]);
  });

  // 2026-12-23, the coordinator: the pages that briefed him are gone (the gate's page, the lead-lined room).
  it("plays one scene, his block shut, before the first row", () => {
    expect(ACT_THREE.scenes.map((x) => [x.id, x.row])).toEqual([["a3-home", 0]]);
  });

  it("opens on the bible's opening and ends on its ending, its pictures holding every line of Day One", () => {
    const lines = story.scenes.find((s) => s.key === "a3-end")!.lines!;
    const ending = ACT_THREE.act.ending ?? [];
    expect(ending.length).toBe(11);
    // A page whose cage stands open says what the same page with somebody in it says, and is shown in its place.
    const saidOn = (page: (panel: string) => boolean) => ending.flatMap((slot) => slot.flatMap((c) => (page(c.panel) && Array.isArray(c.says) ? c.says.map((l) => l.says) : [])));
    expect(saidOn((p) => p !== "scene/a3-end-loose").sort()).toEqual(lines.map((l) => l.text).sort());
    expect(saidOn((p) => p === "scene/a3-end-loose")).toEqual(saidOn((p) => p === "scene/a3-end"));
    expect((ACT_THREE.act.opening ?? []).length).toBeGreaterThan(0);
    expect(ACT_THREE.act.closing).toBeUndefined();
  });

  // Regression (the coordinator, 2026-12-23): a run that walked past SCP-3125's room ended on nine lines over one picture
  // of the yard, with SCP-3125 in a cage that run never shut. So did one that read the script through with all five loose.
  it("shows each moment of its ending in a picture of its own, and SCP-3125 caged only where the run caged it", () => {
    const shown = (ACT_THREE.act.ending ?? []).map((slot) => slot.map((c) => ({ panel: c.panel, needs: c.when.length > 0 })));
    const passed = shown.flatMap((slot) => slot.filter((c) => !c.needs).map((c) => c.panel));
    expect(new Set(passed).size).toBe(passed.length);
    expect(passed).not.toContain("scene/a3-end");
    // Beaten in its room, it has two pages: he shows it to everybody, and it asks them not to look.
    const beaten = shown.flatMap((slot) => slot.filter((c) => c.needs).map((c) => c.panel));
    for (const page of ["scene/a3-end", "scene/a3-end-loose"]) expect(beaten.filter((p) => p === page).length, page).toBe(2);
    expect(new Set([...beaten, ...passed]).size).toBe(beaten.length + passed.length - 2);
  });
});

// ---- the front gate --------------------------------------------------------------------------------------------------

/** The walked-past flags of every Hard room the pack holds, the three acts' in order: nine, three an act. */
const WALKED = HARD.map((c) => LOOSE[c]!);

/** The gate's fight on Regular with the starter's ten, and `extra` kinds added to the deck. */
function gateFight(flags: readonly string[], extra: readonly string[] = []): GameState {
  return encounterState(
    joined,
    { caseId: GATE as CaseId, difficulty: "regular", soured: false, deck: ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "hello", ...extra].map((k) => ({ card: kindId(k as "surprise"), upgraded: false, tier: 0 })), relics: [], flags: flags as never, hp: 70 },
    1,
  );
}

const sim = (s: GameState) => encSim({ game: joined, state: s, log: createLog(false) });
const cageOf = (s: GameState): CageState => sim(s).enc.mech![CAGE] as unknown as CageState;

/** Takes one action by its key on the joined game. */
function act(s: GameState, k: string): GameState {
  const l = legalAction(joined, s, k);
  if (l === null) throw new Error(`${k} is not legal`);
  const r = step(joined, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${k} was refused`);
  return r.state;
}

/** Puts the things at these places on the board into the cage at their nerve, with bars enough, and keeps him standing. */
function cageThese(s: GameState, places: readonly number[]): GameState {
  const c = structuredClone(s);
  const es = sim(c);
  const st = es.enc.mech![CAGE] as unknown as CageState;
  for (const i of places) {
    const e = es.enc.enemies[i]!;
    e.hp = 0;
    if (!st.inCage.includes(e.uid)) st.inCage.push(e.uid);
  }
  st.bars = 999;
  c.run.hp = c.run.maxHp;
  // Block past any turn's hits, so the rule under test is the room's and not his health (the spiders hit hard).
  es.enc.player.block = 999;
  return c;
}

const board = (s: GameState): string[] => (s.screen.screen === "encounter" ? sim(s).enc.enemies.map((e) => e.enemy as string) : []);

/** The gate's chain data: its things and the script's two flags (mechanics/types.ts `GateData`). */
const CHAIN = caseDataOf(joined, GATE as CaseId).gate!;
/** The Doorman's first form, the gate's own thing. */
const ONE = foeId("gate_one") as string;

/** The mech events a step's events hold, as `ev` and the module's words. */
const said = (events: readonly GameEvent[] | undefined): { readonly ev: string; readonly told: string }[] =>
  (events ?? []).flatMap((e) => (e.e === "mech" && e.by === CAGE ? [{ ev: e.ev, told: e.told ?? "" }] : []));

/** A step's events, its blocks opened. */
const leaves = (events: readonly (GameEvent | EventBlock)[]): GameEvent[] => events.flatMap((e) => ("children" in e ? leaves(e.children) : [e]));

/** One action by its key, with its events. */
function actTold(s: GameState, k: string): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(joined, s, k);
  if (l === null) throw new Error(`${k} is not legal: ${legalActions(joined, s).map((x) => x.key).join(", ")}`);
  const r = step(joined, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${k} was refused`);
  return { state: r.state, events: leaves(r.events ?? []) };
}

/** Shuts in every thing of these kinds on the board at the turn's end (`cageThese`), then ends the turn with `payload`. */
function shutAndEnd(s: GameState, kinds: readonly string[], payload = "press"): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const at = board(s).flatMap((e, i) => (kinds.includes(e) ? [i] : []));
  return actTold(cageThese(s, at), `endTurn:${payload}`);
}

/** The gate fight to the open door of SCP-3125's room: his first form shut in, then his second. */
function toTheDoor(flags: readonly string[] = [], extra: readonly string[] = []): GameState {
  let s = gateFight(flags, extra);
  s = shutAndEnd(s, [ONE]).state;
  // His second form sits out the things' turn it came in on: shut it in on its first turn of its own.
  return shutAndEnd(s, [CHAIN.risen]).state;
}

/** The gate's own two, last in its line. */
const OWN = [foeId("gate_guard"), foeId("fence_walker")] as readonly string[];

describe("the front gate", () => {
  const firstOf = (flag: string): string => joined.content.cases[Object.entries(joined.content.map!.passed!).find(([, x]) => x === flag)![0] as CaseId]!.enemies[0]!.enemy;

  // Regression (the test players' 32 Hard fights, 2026-12-22): the last walked past came in first, and SCP-682 stood there in 21 of them.
  it("puts each thing walked past in one of the first four places of its line, so none comes in first in most runs", () => {
    // Every way to walk past two or three of each act's three Hard rooms, in every order.
    const orders = (xs: readonly string[]): string[][] => (xs.length === 0 ? [[]] : xs.flatMap((x, i) => orders(xs.filter((_, k) => k !== i)).map((o) => [x, ...o])));
    const past = (xs: readonly string[]): string[][] => [xs, ...xs.map((_, i) => xs.filter((__, k) => k !== i))].flatMap(orders);
    const acts = [0, 3, 6].map((i) => past(WALKED.slice(i, i + 3)));
    const first = new Map<string, number>();
    let runs = 0;
    for (const a of acts[0]!) for (const b of acts[1]!) for (const c of acts[2]!) {
      const line = queueOf(joined, [...a, ...b, ...c]);
      expect(line.length).toBe(a.length + b.length + c.length);
      // The last walked past has one of the first four places, and it moved nobody past another.
      expect(line.indexOf(firstOf(c.at(-1)!))).toBeLessThan(4);
      expect(line.filter((e) => e !== firstOf(c.at(-1)!))).toEqual(queueOf(joined, [...a, ...b, ...c.slice(0, -1)]));
      first.set(line[0]!, (first.get(line[0]!) ?? 0) + 1);
      runs++;
    }
    expect(first.size).toBe(WALKED.length);
    expect(Math.max(...first.values()) / runs).toBeLessThan(0.3);
  });

  it("lines up every Hard room walked past, each room's first thing", () => {
    const flags = [WALKED[3]!, WALKED[0]!, WALKED[4]!];
    const want = queueOf(joined, flags);
    expect([...want].sort()).toEqual(flags.map(firstOf).sort());
    const s = gateFight(flags);
    expect(cageOf(s).waiting).toEqual([...want, ...OWN]);
    // Written from the start, so progress never falls as they come (promise 23): the Doorman, his two calls, the queue,
    // and the chain's own (his second form, SCP-3125's part and its five spiders).
    expect(cageOf(s).written).toBe(1 + 2 + want.length + 2 + FIGHT_TURNS.length);
    // Shown before any comes through (story 6.2).
    const names = want.map((e) => joined.content.enemies[e as never]!.name);
    expect(renderObservation(observe(joined, s))).toContain(`Behind his doors: once he is unlocked he lets in, one at a time, ${names[0]}, ${names[1]} and ${names[2]}, mostly frightened already, then Hammer Down and SCP-3008-2.`);
  });

  it("holds only the yard's own two where none was walked past, and no line in any other room", () => {
    expect(cageOf(gateFight([])).waiting).toEqual(OWN);
    const other = encounterState(joined, { caseId: pieceCaseId(ACT_THREE_PIECES[0]!), difficulty: "regular", soured: false, deck: [{ card: kindId("surprise"), upgraded: false, tier: 0 }], relics: [], flags: WALKED as never, hp: 70 }, 1);
    expect(cageOf(other).waiting).toBeUndefined();
  });

  // Regression (LN696): the Doorman is fought alone first; shut in, he unlocks his own cell, says the owner's line, and
  // his second form is in the fight (the room does not clear and the fight is not won).
  it("starts with the Doorman alone; shut in, he unlocks his cell with the owner's line, and his second form fights on", () => {
    const s = gateFight(WALKED.slice(0, 3));
    expect(board(s)).toEqual([ONE]);
    const r = shutAndEnd(s, [ONE]);
    expect(r.state.screen.screen).toBe("encounter");
    expect(board(r.state)).toEqual([CHAIN.risen]);
    const unlocked = said(r.events).find((x) => x.ev === "unlocked");
    expect(unlocked?.told).toContain(UNLOCKED_SAYS);
    // Its opener calls in the yard's things, and then its doors let the queue through.
    let t = r.state;
    for (let turn = 0; turn < 3; turn++) t = actTold(cageThese(t, []), "endTurn:press").state;
    expect(board(t).length).toBeGreaterThan(1);
  });

  // Regression (LN696): shutting in the second form ends the fight for good: whatever it called flees, no one else
  // comes through the gate, and the open door of SCP-3125's room stands in the empty room.
  it("shut in, his second form takes everything loose with it, nothing more comes, and the open door stands", () => {
    let s = gateFight(WALKED.slice(0, 3));
    s = shutAndEnd(s, [ONE]).state;
    for (let turn = 0; turn < 3; turn++) s = actTold(cageThese(s, []), "endTurn:press").state;
    expect(board(s).length).toBeGreaterThan(1);
    s = shutAndEnd(s, [CHAIN.risen]).state;
    expect(s.screen.screen).toBe("encounter");
    expect(board(s)).toEqual([CHAIN.door]);
    expect(cageOf(s).waiting ?? []).toEqual([]);
  });

  // Regression (LN697, LN698): the choice is the turn's end at the open door, and its words say what each costs. No card
  // aims at the door.
  it("offers walking away or going in at the door, and walking away wins without the script's flag", () => {
    const s = toTheDoor();
    const ends = legalActions(joined, s).filter((l) => l.key.startsWith("endTurn:")).map((l) => l.key).sort();
    expect(ends).toEqual(["endTurn:enter", "endTurn:press"]);
    expect(legalActions(joined, s).some((l) => /^play:\d+:e/.test(l.key))).toBe(false);
    const text = renderObservation(observe(joined, s));
    expect(text).toMatch(/walk away/);
    expect(text).toMatch(/go into SCP-3125's room/);
    const won = actTold(s, "endTurn:press").state;
    expect(won.screen.screen).not.toBe("encounter");
    expect(won.run.lastEncounter?.result).toBe("victory");
    expect(won.run.flags).not.toContain(CHAIN.won);
  });

  it("refuses going in anywhere but at the open door", () => {
    expect(legalActions(joined, gateFight([])).map((l) => l.key)).not.toContain("endTurn:enter");
  });

  // Regression (A4 r3, Regular dev seed 1000017): the greedy player held the Doorman at his last 2 nerve behind 80 bars
  // for a hundred turns, laying Block each turn, because the leaf read his second form and the bars the door would spend
  // as the price of shutting him in. What a clear brings and what its door spent are now the leaf's (value.ts
  // `roomsBrought`), so it shuts him in.
  it("is shut on the Doorman at his last nerve by the greedy player, not held behind its bars", () => {
    const s0 = gateFight([]);
    const held = structuredClone(s0);
    const es = sim(held);
    es.enc.enemies[0]!.hp = 2;
    (es.enc.mech![CAGE] as unknown as CageState).bars = 80;
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const hand = all.filter((u) => ["hello", "duck"].some((k) => held.run.deck[u]!.card === kindId(k as "duck")));
    p.hand = hand.map((uid) => ({ uid, paired: false }));
    p.unseen = all.filter((u) => !hand.includes(u));
    p.window = [];
    p.discard = [];
    const player = makeBot(joined, { bot: "greedy" });
    player.reset();
    let s = held;
    for (let i = 0; i < 10 && s.screen.screen === "encounter"; i++) {
      const k = player.decide(observe(joined, s), publicModel(joined, s)).key;
      s = act(s, k);
      if (k.startsWith("endTurn")) break;
    }
    expect(board(s)).toEqual([CHAIN.risen]);
    expect(cageOf(s).gate?.stage).toBe("two");
  });
});

// The owner, 2026-12-22: "Skip is already a meaningful choice in a normal deck builder because adding a card that's kind of
// mid is a cost." The last boss of every run makes it one (mechanics/cage/bag.ts).
describe("the Doorman's look into the bag", () => {
  /** The gate's fight with a deck this large: the starter's ten, and the rest quiet cards. */
  const withDeck = (n: number): GameState => gateFight([], Array.from({ length: n - 10 }, () => "duck"));
  const statusOf = (s: GameState, enemy: string, status: string): number => (sim(s).enc.enemies.find((e) => e.enemy === enemy)!.statuses as Record<string, number>)[status] ?? 0;
  /** What his turn takes from a player with no Block. */
  const turnTakes = (s: GameState): number => {
    const c = cageThese(s, []);
    sim(c).enc.player.block = 0;
    return c.run.hp - actTold(c, "endTurn:press").state.run.hp;
  };

  it("lets the free cards in, and makes every hit of his 1 harder for each card past them", () => {
    const [first] = ACT_THREE_THINGS.gate_one.moves;
    expect([10, FREE_CARDS, FREE_CARDS + 1, FREE_CARDS + 5].map((n) => turnTakes(withDeck(n)))).toEqual([0, 0, 1, 5].map((over) => first.hit + over));
  });

  it("does it in both his forms, apart from what his second counts by", () => {
    const one = withDeck(FREE_CARDS + 4);
    expect([statusOf(one, ONE, BAG), statusOf(one, ONE, COUNTED)]).toEqual([4, 0]);
    const two = shutAndEnd(one, [ONE]).state;
    expect([statusOf(two, CHAIN.risen, BAG), statusOf(two, CHAIN.risen, COUNTED)]).toEqual([4, 0]);
    const later = shutAndEnd(two, []).state;
    expect([statusOf(later, CHAIN.risen, BAG), statusOf(later, CHAIN.risen, COUNTED)]).toEqual([4, ACT_THREE_THINGS.gate_two.counts]);
  });

  it("is said by him, with the number of cards he lets in", () => {
    // His second form's hover leaves it to his plate and his wiki page (2026-12-22).
    for (const [k, on] of [["gate_one", "traits"], ["gate_two", "rules"]] as const) expect(ACT_THREE_THINGS[k][on]!.map((t) => t.says).filter((x) => x === '"Twenty-five cards, with my compliments. For each one over, every hit of mine lands 1 harder."'), k).toHaveLength(1);
    expect(FREE_CARDS).toBe(25);
  });
});

// The Hard tuning (2026-12-22): the shape of the Doorman's fight. A turn that hurts is one the player saw coming, what he
// calls in can be answered, and no deck outruns him in a turn.
describe("the Doorman's doors", () => {
  const nerveOf = (s: GameState, enemy: string): number => sim(s).enc.enemies.find((e) => e.enemy === enemy)!.hp;
  const second = (flags: readonly string[] = []): GameState => shutAndEnd(gateFight(flags), [ONE]).state;
  /** Ends his second form's turns, nothing in the cage, until the first of his line has come in. */
  const firstIn = (s: GameState): GameState => {
    for (let turn = 0; turn < 6 && board(s).length === 1; turn++) {
      s = structuredClone(s);
      sim(s).run.hp = 70;
      s = actTold(cageThese(s, []), "endTurn:press").state;
    }
    return s;
  };
  /** Ends the turn with this much Block, this many bars and nothing in the cage. */
  const endWith = (s: GameState, block: number, bars = 999) => {
    const c = cageThese(s, []);
    sim(c).enc.player.block = block;
    cageOf(c).bars = bars;
    return actTold(c, "endTurn:press");
  };

  it("swings back on him where the Block takes the whole move, and not where a point of it reaches the player", () => {
    const s = gateFight([]);
    const hit = ACT_THREE_THINGS.gate_one.moves[0].hit;
    const held = endWith(s, hit);
    expect(nerveOf(s, ONE) - nerveOf(held.state, ONE)).toBe(DOOR_SWINGS);
    expect(said(held.events).filter((x) => x.ev === "swung")).toHaveLength(1);
    const through = endWith(s, hit - 1);
    expect(nerveOf(through.state, ONE)).toBe(nerveOf(s, ONE));
    expect(said(through.events).some((x) => x.ev === "swung")).toBe(false);
  });

  // Regression (2026-12-22): the door stopped 1 short of shutting him in. In 63 Hard fights at real doors he stood at that
  // 1 nerve on 35 turns, and each of them asked for one more scare and nothing else.
  it("shuts on him where it takes the last of his nerve, whatever the bars, in either form", () => {
    const at = (s: GameState, nerve: number): GameState => {
      const c = structuredClone(s);
      sim(c).enc.enemies[0]!.hp = nerve;
      return c;
    };
    const first = endWith(at(gateFight([]), DOOR_SWINGS), 40, 3);
    expect(board(first.state)).toEqual([CHAIN.risen]);
    expect(cageOf(first.state).cells.map((c) => [c.kinds, c.hundred])).toEqual([[[ONE], false]]);
    expect(cageOf(first.state).bars).toBe(3);
    expect(nerveOf(endWith(at(gateFight([]), DOOR_SWINGS + 1), 40).state, ONE)).toBe(1);
    // A hit that gets through swings nothing back.
    expect(board(endWith(at(gateFight([]), 1), 0).state)).toEqual([ONE]);
    // His second form's own door ends his fight.
    expect(board(endWith(at(second(), DOOR_SWINGS), 40, 3).state)).toEqual([CHAIN.door]);
  });

  // Regression (a Show deck's 28 turns with him, 2026-12-22): each burst gave him back half his nerve, so a deck short of
  // bars went round with him for as long as it liked.
  it("gets out of each burst with half as much nerve as the time before, and hitting harder each time, in either form", () => {
    for (const from of [gateFight([]), second()]) {
      let s = from;
      const him = sim(s).enc.enemies[0]!;
      const left: number[] = [];
      const cornered: number[] = [];
      for (let i = 0; i < 4; i++) {
        s = structuredClone(s);
        sim(s).enc.enemies = sim(s).enc.enemies.slice(0, 1);
        s = cageThese(s, [0]);
        cageOf(s).bars = 0;
        // What the end of the turn says he gets out with, before it does.
        expect(renderObservation(observe(joined, s))).toContain(["at half the Fright it breaks at", "a quarter short of breaking", "an eighth short of breaking", "a sixteenth short of breaking"][i]!);
        // No Block, so his door does not swing back on him.
        sim(s).enc.player.block = 0;
        s = actTold(s, "endTurn:press").state;
        left.push(nerveOf(s, him.enemy));
        cornered.push(cageOf(s).cornered[`${him.uid}` as never]!);
      }
      const half = him.maxHp - Math.floor(him.maxHp / 2);
      expect(left).toEqual([half, Math.floor(half / 2), Math.floor(half / 4), Math.floor(half / 8)]);
      expect(cornered).toEqual([1, 2, 3, 4]);
    }
  });

  // Regression (the same, and four more runs that never ended): the last boss was a safe place to wait. A deck of Block and
  // Fright and no bars stood with him at 1 nerve for 90 turns.
  it("ends within 16 turns, one way or the other, for a deck of Block and Fright with no bars", () => {
    const deck = ["buffering", "hello", ...Array.from({ length: 6 }, () => "surprise"), "boo", "boo", "jump_scare", "jump_scare", "jump_scare", ...Array.from({ length: 4 }, () => "duck"), "dont_flinch", "dont_flinch", "dont_flinch", "take_cover", "take_cover", "cool_down"];
    const player = makeBot(joined, { bot: "greedy" });
    for (const at of [1, 2, 3]) {
      let s = encounterState(joined, { caseId: GATE, difficulty: "hard", soured: false, deck: deck.map((c) => ({ card: kindId(c as "duck"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 60, act: 1 } as never, at);
      player.reset();
      let turns = 0;
      while (s.screen.screen === "encounter" && ["one", "two"].includes(cageOf(s).gate!.stage) && turns <= 40) {
        const k = player.decide(observe(joined, s), publicModel(joined, s)).key;
        s = act(s, k);
        if (k.startsWith("endTurn")) turns++;
      }
      expect(turns, `from the shuffle ${at}`).toBeLessThanOrEqual(16);
    }
  });

  // Regression (the test players' 32 Hard fights, 2026-12-22): Every Door at Once landed with a guest's own hit beside it, and 6 of the 23 lost ended there.
  it("takes turns with what he let in: on a turn he hits, each of them waits, and on the turn between it moves and counts as high as he does", () => {
    let s = firstIn(second(WALKED.slice(0, 1)));
    const countOf = (e: { readonly statuses: unknown }): number => (e.statuses as Record<string, number>)[COUNTED] ?? 0;
    const seen: (readonly [hits: boolean, waits: boolean])[] = [];
    for (let turn = 0; turn < 4; turn++) {
      s = structuredClone(cageThese(s, []));
      sim(s).run.hp = 70;
      sim(s).enc.player.block = 0;
      const screen = observe(joined, s).screen;
      const his = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : [])) : [];
      const [him, ...guests] = sim(s).enc.enemies;
      seen.push([his.length > 0, guests.every((e) => e.intent!.hesitate)]);
      if (his.length === 0) expect(guests.map(countOf)).toEqual(guests.map(() => countOf(him!)));
      expect(renderObservation(observe(joined, s)).includes("Waits its turn: the Doorman hits this turn, so it makes no move.")).toBe(his.length > 0);
      s = actTold(s, "endTurn:press").state;
      if (his.length > 0) expect(70 - s.run.hp).toBe(his[0]);
    }
    expect(seen).toEqual([[false, false], [true, true], [false, false], [true, true]]);
  });

  it("frightens his second form for each thing he let in that is shut in, and never for his own first cell", () => {
    const s = second();
    expect(nerveOf(s, CHAIN.risen)).toBe(ACT_THREE_THINGS.gate_two.nerve);
    const called = firstIn(s);
    expect(board(called)).toEqual([CHAIN.risen, foeId("gate_guard")]);
    const r = shutAndEnd(called, [foeId("gate_guard")]);
    const paid = (ev: string): number => r.events.reduce((n, e) => n + (e.e === "mech" && e.ev === ev ? e.n : 0), 0);
    expect(paid("allOne")).toBe(ALL_ONE);
    // On a turn he hits, his own door swings back on him beside it where the Block takes it whole.
    expect(nerveOf(called, CHAIN.risen) - nerveOf(r.state, CHAIN.risen)).toBe(ALL_ONE + paid("swung"));
  });

  /** The gate's fight with these cards in his first hand, and every one of them that stays at work played. */
  const putToWork = (atWork: readonly string[]): { readonly state: GameState; readonly events: readonly GameEvent[] } => {
    const deck = [...atWork, ...Array.from({ length: 5 - atWork.length }, () => "duck")];
    let state = encounterState(joined, { caseId: GATE as CaseId, difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k as "surprise"), upgraded: false, tier: 0 })), relics: [], flags: WALKED.slice(0, 1) as never, hp: 70 }, 1);
    const events: GameEvent[] = [];
    for (const k of atWork) {
      const play = legalActions(joined, state).find((l) => l.action.t === "play" && state.run.deck[l.action.card]!.card === kindId(k as "surprise"))!;
      const r = actTold(state, play.key as string);
      events.push(...r.events);
      state = r.state;
    }
    return { state, events };
  };
  const countNow = (s: GameState, i = 0): number => ((sim(s).enc.enemies[i]!.statuses as Record<string, number>)[COUNTED] ?? 0);

  it("opens a door in his coat for each card put to work, which does nothing to his first form's hits, and unlocked he reaches through one a turn, each worth more than the last", () => {
    const { state, events } = putToWork(["help_me_out", "scaffolding", "night_shift"]);
    expect(events.flatMap((e) => (e.e === "mech" && e.ev === "keyHung" ? [e.n] : []))).toEqual([1, 2, 3]);
    expect(countNow(state)).toBe(0);
    expect(renderObservation(observe(joined, state))).toContain("3 doors stand open in his coat");
    let s = shutAndEnd(state, [ONE]).state;
    const counts: number[] = [], guests: number[] = [];
    for (let turn = 0; turn < 5; turn++) {
      counts.push(countNow(s));
      if (sim(s).enc.enemies.length > 1 && !sim(s).enc.enemies[1]!.intent!.hesitate) guests.push(countNow(s, 1));
      s = actTold(cageThese(s, []), "endTurn:press").state;
    }
    // Two for each turn he has stood there, and his three doors.
    const doors = [1, 1 + 2, 1 + 2 + 3].map((n) => n * KEY_STEP);
    expect(counts).toEqual([doors[0], 2 + doors[1]!, 4 + doors[2]!, 6 + doors[2]!, 8 + doors[2]!]);
    // What he let in counts the turns as he does, and none of his doors.
    expect(guests).toEqual([2, 6]);
  });

  it("says over his head what his next hit lands for with the door he reaches through by then in it, one opened this turn too", () => {
    let s = shutAndEnd(putToWork(["help_me_out", "scaffolding"]).state, [ONE]).state;
    const hits: (readonly [says: number, took: number])[] = [];
    for (let turn = 0, says = 0; turn < 5; turn++) {
      s = structuredClone(cageThese(s, []));
      sim(s).enc.enemies = [sim(s).enc.enemies.find((e) => e.enemy === CHAIN.risen)!];
      sim(s).enc.player.block = 0;
      const screen = observe(joined, s).screen;
      const winds = (screen.view === "encounter" ? screen.enemies[0]!.intent!.parts : []).flatMap((p) => (p.part === "mech" && p.ev === "winds" ? [p.n] : []));
      const next = actTold(s, "endTurn:press").state;
      if (says > 0) hits.push([says, s.run.hp - next.run.hp]);
      says = winds[0] ?? 0;
      s = next;
    }
    expect(hits).toEqual([14 + 4 + 3 * KEY_STEP, 16 + 8 + 3 * KEY_STEP].map((n) => [n, n]));
  });

  // Regression (the Hard tuning, 2026-12-22): the room's own two came in first, so in a fight of five turns the run met
  // one of up to nine things it had walked past.
  it("lets in what the run walked past before the yard's own two", () => {
    let s = second(WALKED.slice(0, 1));
    const came: string[] = [];
    for (let turn = 0; turn < 6; turn++) {
      s = actTold(cageThese(s, []), "endTurn:press").state;
      came.push(...board(s).filter((e) => e !== CHAIN.risen && !came.includes(e)));
    }
    expect(came).toEqual([...queueOf(joined, WALKED.slice(0, 1)), OWN[0]]);
  });

  it("lets a thing the run walked past in with three quarters of its nerve gone, and the yard's own two whole", () => {
    const s = second(WALKED.slice(0, 1));
    const [walked] = queueOf(joined, WALKED.slice(0, 1));
    const first = firstIn(s);
    const thing = sim(first).enc.enemies.find((e) => e.enemy === walked)!;
    expect(thing.hp).toBe(Math.ceil(thing.maxHp / 4));
    const own = sim(firstIn(second())).enc.enemies.find((e) => e.enemy === OWN[0])!;
    expect(own.hp).toBe(own.maxHp);
  });

  // Regression (the Hard tuning, 2026-12-22): SCP-049's Cure at the gate called the gate's guard in from its own list, and
  // the line let the same guard in again.
  it("lets in the first in line at a call by a thing the run walked past, so no one comes in twice", () => {
    const flag = WALKED.find((f) => queueOf(joined, [f])[0] === "beast_a2_scp_049")!;
    let s = second([flag]);
    const guards = (x: GameState): number => board(x).filter((e) => e === OWN[0]).length;
    let most = 0;
    for (let turn = 0; turn < 5; turn++) {
      sim(s).run.hp = 70;
      s = actTold(cageThese(s, []), "endTurn:press").state;
      most = Math.max(most, guards(s));
    }
    expect(cageOf(s).waiting).toEqual([OWN[1]]);
    expect(most).toBe(1);
  });

  // Regression (the players' runs, 2026-12-22): he hit on every turn, on the turns he let one in too, and no turn said the
  // next one's hit. In 75 Hard fights at real doors, 35 of the 45 lost ones ended on a turn no play could have saved.
  it("hits every other turn in his second form, for just what was over his head the turn before, and lets one in as he rings and on the turns between", () => {
    // Four cards over, so that his count and the bag are both in what he says; one walked past, so that three wait in line.
    let s = shutAndEnd(gateFight(WALKED.slice(0, 1), Array.from({ length: FREE_CARDS - 6 }, () => "duck")), [ONE]).state;
    const turns: { readonly says: number | null; readonly took: number; readonly came: number }[] = [];
    for (let turn = 0; turn < 7; turn++) {
      // Alone each time, so that what is lost is his.
      s = structuredClone(cageThese(s, []));
      const him = sim(s).enc.enemies.find((e) => e.enemy === CHAIN.risen)!;
      sim(s).enc.enemies = [him];
      sim(s).enc.player.block = 0;
      sim(s).run.hp = 70;
      const screen = observe(joined, s).screen;
      const parts = screen.view === "encounter" ? screen.enemies[0]!.intent!.parts : [];
      const says = parts.flatMap((p) => (p.part === "mech" && p.ev === "winds" ? [p.n] : []))[0] ?? null;
      const next = actTold(s, "endTurn:press").state;
      turns.push({ says, took: 70 - next.run.hp, came: board(next).length - 1 });
      s = next;
    }
    expect(turns.map((t) => [t.says !== null, t.took > 0, t.came])).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => [i % 2 === 1, i % 2 === 0, i === 0 || i === 1 || i === 3 ? 1 : 0]));
    for (const [i, t] of turns.entries()) if (t.says !== null && turns[i + 1] !== undefined) expect(turns[i + 1]!.took).toBe(t.says);
    // 14 and 16 as written, 4 for the bag, and 2 for each turn he has stood there.
    expect([turns[2]!.took, turns[4]!.took]).toEqual([14 + 4 + 4, 16 + 4 + 8]);
  });

  it("has more nerve in his second form than in his first", () => {
    expect(ACT_THREE_THINGS.gate_two.nerve).toBeGreaterThan(ACT_THREE_THINGS.gate_one.nerve);
  });

  // 2026-12-22: the bag and his count landed on each of his three hits, 42 in all with three cards over, and no Block held that.
  // In his first form it landed on both of Mind the Door's.
  it("has no move of more than one hit in either form, and each of his hits swings back on him where it is blocked", () => {
    const hits = (["gate_one", "gate_two"] as const).flatMap((k) => [...(ACT_THREE_THINGS[k].opener ?? []), ...ACT_THREE_THINGS[k].moves]).filter((m) => m.hit > 0);
    expect(hits.map((m) => [m.name, m.times, m.cage?.ev])).toEqual(["After You", "Mind the Door", "Closing Time", "Ring for Service", "Past, Present, Future", "Every Door at Once"].map((name) => [name, 1, "swing"]));
  });
});

describe("SCP-3125's room", () => {
  /** Goes in, and shuts in SCP-3125's part at the first turn's end, which is the script's T1: the next turn is its T2. */
  function toTheScript(): { readonly state: GameState; readonly events: readonly GameEvent[] } {
    const s = actTold(toTheDoor(), "endTurn:enter").state;
    expect(board(s)).toEqual([CHAIN.part]);
    // It sits out the things' turn it came in on; shut it in on its first turn of its own.
    return shutAndEnd(s, [CHAIN.part]);
  }
  const count = (s: GameState, enemy: string) => board(s).filter((e) => e === enemy).length;
  /** The first of the spiders loose in the cage at its nerve behind bars enough, no Block up, and the turn ended. */
  function shutFirst(s: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
    const c = structuredClone(cageThese(s, [board(s).indexOf(CHAIN.spider)]));
    sim(c).enc.player.block = 0;
    return actTold(c, "endTurn:press");
  }

  // A4 r3 (the integrator, 2026-12-21; LN698, cage/field.ts): the part's antimemetic field, strength 1: while it stands,
  // every card played takes a random card from the hand once it is done; shut in, its field goes with it, and the
  // script's turns play with a whole hand. A regression of the field: before it, no card took another from the hand.
  it("takes a card from the hand at every card played while SCP-3125's part stands, and none once it is shut in", () => {
    const hand = (s: GameState): number => sim(s).enc.piles.hand.length;
    const playFirst = (s: GameState): { readonly state: GameState; readonly field: number } => {
      const l = legalActions(joined, s).find((x) => x.action.t === "play");
      if (l === undefined) throw new Error("no play offered");
      const r = actTold(s, l.key as string);
      return { state: r.state, field: said(r.events).filter((x) => x.ev === "field").length };
    };
    let s = actTold(toTheDoor(), "endTurn:enter").state;
    expect(board(s)).toEqual([CHAIN.part]);
    const before = hand(s);
    const one = playFirst(s);
    expect(one.field).toBe(1);
    expect(hand(one.state)).toBe(before - 2);
    const two = playFirst(one.state);
    expect(two.field).toBe(1);
    expect(hand(two.state)).toBe(before - 4);
    // The room keeps which it took, for the page to give them back as its door shuts, and they lie in the discard pile.
    const took = (x: GameState): readonly number[] => (sim(x).enc.mech![CAGE] as unknown as CageState).gate!.taken ?? [];
    expect(took(two.state)).toHaveLength(2);
    expect(sim(two.state).enc.piles.discard).toEqual(expect.arrayContaining([...took(two.state)]));
    s = toTheScript().state;
    expect(took(s)).toEqual([]);
    const full = hand(s);
    const after = playFirst(s);
    expect(after.field).toBe(0);
    expect(hand(after.state)).toBe(full - 1);
  });

  // Regression (LN699, LN711, LN723, LN725): the script's turns, as the owner wrote them.
  // Regression (2026-12-24, as asked): T1 was a turn he could play, so he had two to prepare. It is told now as the turn that
  // shuts the part in ends, and the turn after is T2, the one turn to prepare.
  it("plays the script: T1 the command line as the part is shut in, T2 a reset and the portal, a spider each turn T3 to T7, the portal gone at T7", () => {
    const inside = cageThese(actTold(toTheDoor(), "endTurn:enter").state, [0]);
    inside.run.hp = 20;
    const turn = sim(inside).enc.turn;
    let r = actTold(inside, "endTurn:press");
    let s = r.state;
    expect(sim(s).enc.turn).toBe(turn + 1);
    expect(board(s)).toEqual([CHAIN.terminal, CHAIN.portal]);
    expect(said(r.events).filter((x) => x.ev === "script").map((x) => x.told)).toEqual([...SCRIPT[1]!, ...SCRIPT[2]!].map((l) => expect.stringContaining(l.text)));
    // T1's come once the part is in its cell and Ruth is at the machine, and before the next turn starts.
    const at = (f: (e: GameEvent) => boolean): number => r.events.findIndex(f);
    const [cell, ruth, typed, starts] = [at((e) => e.e === "defeated"), at((e) => e.e === "arrived" && (e.def as string) === CHAIN.terminal), at((e) => e.e === "mech" && e.ev === "script"), at((e) => e.e === "turnStarted")];
    expect([cell, ruth, typed, starts]).toEqual([cell, ruth, typed, starts].toSorted((a, b) => a - b));
    expect(cell).toBeGreaterThan(-1);
    // T2: his health back to full and his Block gone, and the portal.
    expect(s.run.hp).toBe(s.run.maxHp);
    expect(sim(s).enc.player.block).toBe(0);
    expect(count(s, CHAIN.portal)).toBe(1);
    expect(count(s, CHAIN.spider)).toBe(0);
    for (const t of FIGHT_TURNS) {
      r = actTold(cageThese(s, []), "endTurn:press");
      s = r.state;
      // Each turn's lines are told as it begins, T5's scene once he has come through T5 (2026-12-23).
      expect(said(r.events).filter((x) => x.ev === "script").map((x) => x.told), `T${t}`).toEqual(SCRIPT[t]!.map((l) => expect.stringContaining(l.text)));
      // The machine's own is told before its spider comes in (2026-12-23, as asked).
      const told = r.events.findLastIndex((e) => e.e === "mech" && e.ev === "script"), comes = r.events.findIndex((e) => e.e === "arrived");
      expect(comes, `T${t}`).toBeGreaterThan(told);
      expect(count(s, CHAIN.spider), `T${t}`).toBe(t - 2);
      expect(count(s, CHAIN.portal), `T${t}`).toBe(t === 7 ? 0 : 1);
    }
    r = actTold(cageThese(s, []), "endTurn:press");
    const lands = r.events.map((e) => e.e).lastIndexOf("hit"), close = r.events.findIndex((e) => e.e === "mech" && e.ev === "script");
    expect(lands).toBeGreaterThan(-1);
    expect(close).toBeGreaterThan(lands);
    expect(said(r.events).filter((x) => x.ev === "script").map((x) => x.told)).toEqual(SCRIPT[LAST_TURN]!.map((l) => expect.stringContaining(l.text)));
  });

  // Regression (2026-12-22): over 20 doors of players' winning runs with 30 health or more, a careful player came through
  // the room at 1: the part's hits ended 15 of them behind a hand its own field had emptied.
  it("gives 2 Block for each card the part's field takes, and none for a card played with nothing left to take", () => {
    // 2026-12-24, as asked: it was 5.
    expect(FIELD_BLOCK).toBe(2);
    let s = structuredClone(actTold(toTheDoor(), "endTurn:enter").state);
    const block = (x: GameState): number => sim(x).enc.player.block;
    const paid: number[] = [];
    while (sim(s).enc.piles.hand.length > 0) {
      const l = legalActions(joined, s).find((x) => x.action.t === "play");
      if (l === undefined) throw new Error("no play offered");
      sim(s).enc.player.block = 0;
      const r = actTold(s, l.key as string);
      const taken = said(r.events).filter((x) => x.ev === "field").length;
      const blocks = r.events.flatMap((e) => (e.e === "block" && e.unit.unit === "player" ? [e.delta] : []));
      expect(blocks.filter((n) => n === FIELD_BLOCK).length).toBeGreaterThanOrEqual(taken);
      expect(block(r.state)).toBeGreaterThanOrEqual(FIELD_BLOCK * taken);
      paid.push(taken);
      s = structuredClone(r.state);
    }
    expect(paid.length).toBeGreaterThan(1);
    expect(paid.at(-1)).toBe(0);
    expect(paid.slice(0, -1).every((n) => n === 1)).toBe(true);
  });

  /** The hit each spider shows for the end of this turn, in the order they came: nothing where it says it does nothing. */
  const shows = (s: GameState): readonly (string | null)[] => {
    const screen = observe(joined, s).screen;
    if (screen.view !== "encounter") throw new Error("no fight");
    return screen.enemies.filter((e) => (e.enemy as string) === CHAIN.spider).map((e) => (e.justIn === true || e.intent!.hesitate ? null : (/\d+/.exec(e.intent!.text)?.[0] ?? null)));
  };

  // 2026-12-24, as asked: "a bit easy because they all politely waited their turn / they should all attack at once".
  // Regression: only the first of them reached him, and the others stood behind it and counted up.
  // Regression (as asked the same day): the first stood there for a whole turn before it hit, a second turn to prepare.
  it("sends every loose spider at him as each turn ends, from the turn it comes in on, each for 5 more with every turn it has been out", () => {
    let s = structuredClone(actTold(cageThese(toTheScript().state, []), "endTurn:press").state);
    s.run.maxHp = 999;
    const seen: (readonly (string | null)[])[] = [], took: number[] = [], told: number[] = [];
    for (const t of FIGHT_TURNS) {
      const c = structuredClone(s);
      c.run.hp = c.run.maxHp;
      sim(c).enc.player.block = 0;
      seen.push(shows(c));
      // END TURN says the sum before the press.
      told.push(endTurnPlan(joined, c, "press")!.lost);
      const next = actTold(c, "endTurn:press").state;
      took.push(c.run.maxHp - next.run.hp);
      if (t === 6) expect(c.run.maxHp - shutFirst(c).state.run.hp, "the first in its cell, the three others").toBe(35 + 30 + 25);
      s = next;
    }
    expect(seen).toEqual([["25"], ["30", "25"], ["35", "30", "25"], ["40", "35", "30", "25"], ["45", "40", "35", "30", "25"]]);
    expect(took).toEqual([25, 55, 90, 130, 175]);
    expect(told).toEqual(took);
  });

  // 2026-12-24, as asked: each is harder to put away than the one before it, on either difficulty.
  it("brings each spider through with more nerve than the one before it, and says so on it and on the open door", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const nerves = SPIDER_NERVES[difficulty];
      expect(nerves).toHaveLength(FIGHT_TURNS.length);
      for (let k = 1; k < nerves.length; k++) expect(nerves[k], `${difficulty}, ${k + 1}`).toBeGreaterThan(nerves[k - 1]!);
    }
    let s = toTheScript().state;
    for (const _ of FIGHT_TURNS) s = actTold(cageThese(s, []), "endTurn:press").state;
    const spiders = sim(s).enc.enemies.filter((e) => e.enemy === CHAIN.spider);
    expect(spiders.map((e) => [e.hp, e.maxHp])).toEqual(SPIDER_NERVES.regular.map((n) => [n, n]));
    for (const id of [CHAIN.spider, CHAIN.door]) expect(joined.content.enemies[id as never]!.traits!.map((t) => t.says).join(" ")).toContain(HARDER_EACH);
  });

  it("says before he goes in what a loss there costs, in the same words on the door and on GO IN", () => {
    const says = joined.content.enemies[CHAIN.door as never]!.traits!.map((t) => t.says).join(" ");
    expect(says).toContain(LOST_THERE);
    const s = toTheDoor();
    expect(renderObservation(observe(joined, s))).toContain(LOST_THERE);
  });

  // Regression (2026-12-24, as asked: "you should get a heal first"): he met the part with what the Doorman had left him.
  it("puts his health back to full as he goes in, before its part comes, and the door and GO IN say so first", () => {
    const hurt = structuredClone(toTheDoor());
    hurt.run.hp = 7;
    const r = actTold(hurt, "endTurn:enter");
    expect(r.state.run.hp).toBe(r.state.run.maxHp);
    const heals = r.events.findIndex((e) => e.e === "hp" && e.unit.unit === "player" && e.cause === "heal"), comes = r.events.findIndex((e) => e.e === "arrived");
    expect(r.events[heals]).toMatchObject({ delta: hurt.run.maxHp - 7, after: hurt.run.maxHp });
    expect(comes).toBeGreaterThan(heals);
    expect(actTold(hurt, "endTurn:press").state.run.hp).toBeLessThan(hurt.run.maxHp);
    const door = joined.content.enemies[CHAIN.door as never]!.traits!.map((t) => t.says).join(" ");
    expect(door.startsWith(`Go in, and ${HEALS_FIRST}.`)).toBe(true);
    expect(ENTER_TIP.line.toLowerCase().startsWith(`${HEALS_FIRST}.`)).toBe(true);
  });

  // The part shut in in the middle of a turn: the rest of that turn is T1's, and the next one is T2.
  it("tells T1 as a card shuts the part in, and the turn after that one is the one to prepare", () => {
    const r = playHundred(inCageWith(actTold(toTheDoor([], TWO_HUNDREDS), "endTurn:enter").state, [CHAIN.part], 0));
    expect(said(r.events).filter((x) => x.ev === "script").map((x) => x.told)).toEqual(SCRIPT[1]!.map((l) => expect.stringContaining(l.text)));
    expect(board(r.state)).toEqual([CHAIN.terminal]);
    const next = actTold(r.state, "endTurn:press").state;
    expect(board(next)).toEqual([CHAIN.terminal, CHAIN.portal]);
    expect(board(actTold(cageThese(next, []), "endTurn:press").state)).toEqual([CHAIN.terminal, CHAIN.portal, CHAIN.spider]);
  });

  // Regression (LN715): T8 is a free turn; every spider still out says Derealizing, hits nothing, and vanishes as T8 ends
  // unless it is in a cell; the fight is won with the script's flag, and a caged spider sets the kept flag.
  it("turns every spider to Derealizing at T8, and as it ends they vanish, the fight is won and the flags are set", () => {
    let s = toTheScript().state;
    // Each step ends the turn before T and starts T. The first spider is shut in as T3 ends; the rest stay out.
    for (const t of [...FIGHT_TURNS, LAST_TURN]) s = t === 4 ? shutAndEnd(s, [CHAIN.spider]).state : actTold(cageThese(s, []), "endTurn:press").state;
    expect(cageOf(s).gate).toMatchObject({ stage: "script" });
    const loose = sim(s).enc.enemies.filter((e) => e.enemy === CHAIN.spider && !cageOf(s).inCage.includes(e.uid));
    expect(loose.length).toBe(4);
    const def = joined.content.enemies[CHAIN.spider as never]!;
    for (const e of loose) expect(def.pattern.actions.find((a) => a.id === e.intent?.action)?.name).toBe("Derealizing");
    const end = actTold(s, "endTurn:press");
    expect(said(end.events).some((x) => x.ev === "derealized")).toBe(true);
    expect(end.state.screen.screen).not.toBe("encounter");
    expect(end.state.run.lastEncounter?.result).toBe("victory");
    expect(end.state.run.flags).toEqual(expect.arrayContaining([CHAIN.won, CHAIN.kept]));
  });

  it("sets no kept flag where no spider is in a cell", () => {
    let s = toTheScript().state;
    for (let t = 2; t <= LAST_TURN; t++) s = actTold(cageThese(s, []), "endTurn:press").state;
    expect(s.screen.screen).not.toBe("encounter");
    expect(s.run.flags).toContain(CHAIN.won);
    expect(s.run.flags).not.toContain(CHAIN.kept);
  });
});

// ---- A Hundred Days at the gate, and the Hard rooms' size (A4 r3, the fixer, 2026-12-21; LN746) -----------------------

/** Two of A Hundred Days beside the starter's ten. */
const TWO_HUNDREDS = ["hundred_days", "hundred_days"] as const;

/** Moves a card of A Hundred Days not yet played into his hand. */
function hundredInHand(s: GameState): GameState {
  const c = structuredClone(s);
  const p = sim(c).enc.piles;
  const isIt = (u: unknown): boolean => c.run.deck[u as never]!.card === kindId("hundred_days");
  if (p.hand.some((h) => isIt(h.uid))) return c;
  const uid = [...p.window, ...p.unseen, ...p.discard].find(isIt);
  if (uid === undefined) throw new Error("no A Hundred Days left to draw");
  p.window = p.window.filter((u) => u !== uid);
  p.unseen = p.unseen.filter((u) => u !== uid);
  p.discard = p.discard.filter((u) => u !== uid);
  p.hand = [...p.hand, { uid, paired: false }];
  return c;
}

/** Puts the things of these kinds on the board into the cage at their nerve with `bars` up, and keeps him standing. */
function inCageWith(s: GameState, kinds: readonly string[], bars: number): GameState {
  const c = cageThese(s, board(s).flatMap((e, i) => (kinds.includes(e) ? [i] : [])));
  (sim(c).enc.mech![CAGE] as unknown as CageState).bars = bars;
  return c;
}

/** Plays A Hundred Days from his hand, with the step's events. */
function playHundred(s: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const c = hundredInHand(s);
  const l = legalActions(joined, c).find((x) => x.action.t === "play" && c.run.deck[x.action.card as never]!.card === kindId("hundred_days"));
  if (l === undefined) throw new Error(`A Hundred Days is not playable: ${legalActions(joined, c).map((x) => x.key).join(", ")}`);
  return actTold(c, l.key as string);
}

describe("A Hundred Days at the gate (LN746)", () => {
  // Regression (A4 r3, the fixer; LN746, from the balance paper: one copy shut the last boss on its second turn in a
  // played run): no trait and no rule said what a hundred-day cell does to the gate's bosses and SCP-3125's room. Now
  // each says it in a trait, which its hover on the fight's page shows (client/test/fight.test.tsx "a thing's hover"),
  // and the cage's rule says it of every cell, naming no thing, since the manual quotes it before Act 2.
  it("is said in the traits of both of the Doorman's forms, SCP-3125's part and the spider entity, and in the cage's rule", () => {
    const card = joined.content.cards[kindId("hundred_days")]!.name;
    for (const k of ["gate_one", "gate_two", "gate_chains", "gate_fire", "scp_3125", "spider"] as const) {
      const traits = joined.content.enemies[foeId(k)]!.traits ?? [];
      expect(traits, k).toContainEqual(expect.objectContaining(HUNDRED_DAYS_ON[k]));
      expect(HUNDRED_DAYS_ON[k].says, k).toContain(card);
    }
    const rule = CAGE_RULES.find((r) => r.id === "cage.win")!.text;
    expect(rule).toContain(`whether the door or ${card} shut it`);
    expect(rule).toContain("Nothing gets out of a cell unless a thing says so on it");
  });

  // What his first form's trait says: a hundred-day cell is a cell, and he unlocks it the same as one the door shut.
  it("shuts the Doorman's first form whatever the bars, and he unlocks that cell and comes back changed", () => {
    const s = inCageWith(gateFight([], TWO_HUNDREDS), [ONE], 0);
    const r = playHundred(s);
    expect(said(r.events).map((x) => x.ev)).toEqual(expect.arrayContaining(["locked", "unlocked"]));
    expect(board(r.state)).toEqual([CHAIN.risen]);
    expect(cageOf(r.state).gate?.stage).toBe("two");
  });

  it("shuts his second form whatever the bars, and that cell holds: the open door stands in the empty room", () => {
    const one = playHundred(inCageWith(gateFight([], TWO_HUNDREDS), [ONE], 0)).state;
    const r = playHundred(inCageWith(one, [CHAIN.risen], 0));
    expect(board(r.state)).toEqual([CHAIN.door]);
    expect(cageOf(r.state).gate?.stage).toBe("door");
  });

  it("shuts SCP-3125's part whatever the bars, and that cell holds: its field is gone and the script begins", () => {
    const s = actTold(toTheDoor([], TWO_HUNDREDS), "endTurn:enter").state;
    expect(board(s)).toEqual([CHAIN.part]);
    const r = playHundred(inCageWith(s, [CHAIN.part], 0));
    expect(board(r.state)).toEqual([CHAIN.terminal]);
    expect(cageOf(r.state).gate?.stage).toBe("script");
  });

  it("shuts one spider in a cell of its own whatever the bars, and leaves the bars up for the next", () => {
    let s = actTold(toTheDoor([], TWO_HUNDREDS), "endTurn:enter").state;
    s = shutAndEnd(s, [CHAIN.part]).state;
    // From T2: at T3's start the first spider comes through.
    for (let t = 2; t < FIGHT_TURNS[0]!; t++) s = actTold(cageThese(s, []), "endTurn:press").state;
    expect(board(s).filter((e) => e === CHAIN.spider).length).toBe(1);
    const r = playHundred(inCageWith(s, [CHAIN.spider], 7));
    expect(board(r.state)).not.toContain(CHAIN.spider);
    expect(cageOf(r.state).cells.filter((c) => c.kinds.includes(CHAIN.spider)).map((c) => c.hundred)).toEqual([true]);
    expect(cageOf(r.state).bars).toBe(7);
  });

  // Regression (A4 r3, the fixer; LN746: "an elite of Act 2 or 3 still stands after a turn of 150 to 250 Fright"): the
  // owner's engine decks landed 157 to 432 Fright on their big turns at the gate and shut an Act 3 Hard room in 1 to 3
  // turns, where its SCP stood at 50 to 58 nerve. Read as the fight starts on Hard (on Hard only since 2026-12-22, the
  // Hard tuning): each Hard room's SCP has more nerve than such a turn lands, so not even all of it on that one thing
  // runs it in.
  it("stands each Hard room's SCP past a drawing deck's big turn of Act 3 on Hard", () => {
    for (const p of ACT_THREE_PIECES.filter((x) => x.kind === "hard")) {
      const s = encounterState(joined, { caseId: pieceCaseId(p) as CaseId, difficulty: "hard", soured: false, deck: [{ card: kindId("surprise"), upgraded: false, tier: 0 }], relics: [], flags: [], hp: 70 }, 1);
      const lead = sim(s).enc.enemies.find((e) => e.enemy === foeId(p.things[0]!))!;
      expect([p.key, lead.hp > ELITE_TURN]).toEqual([p.key, true]);
    }
  });
});

describe("whole runs of act three", () => {
  const SEEDS = seedsOf("dev", 6);
  for (const difficulty of ["regular", "hard"] as const)
    for (const [name, policy] of [
      ["greedy", greedyPolicy],
      ["random", (r: Parameters<typeof randomPolicy>[0], legal: Parameters<typeof randomPolicy>[1]) => randomPolicy(r, legal)],
    ] as const)
      it(`end on ${difficulty} for the ${name} player`, () => {
        for (const n of SEEDS) {
          const r = playRun(joined, n, difficulty, rand(n), { cap: 60_000, deep: false, policy });
          expect([n, r.result]).not.toEqual([n, "capped"]);
        }
      });
});
