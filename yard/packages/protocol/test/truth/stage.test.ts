// Staging on the screen (rules 175, 183, 184; encounter v2 2.6, A4,
// 2026-12-04). The owner: "the characters will need to change their positions
// relative to what they're doing"; a person mentioned should have "slight
// animation ... while still being clear that they're not interactable with";
// "it might make sense to simply start the confrontation afterwards"; "often
// this might mean changing the background". One staged case: the landlady in
// the doorway says the opening line, Augie works two steps open together,
// the second beat turns the camera round and Augie speaks, and a Biter waits
// at the window until its wave's turn.

import { describe, expect, it } from "vitest";
import type { CaseDef, GameEvent, GameState, Line, Place } from "@yard/core";
import { observe, personId, stepKey, wayId } from "@yard/core";
import { BITER, POST, act, caseOf, enc, encounterOf, flat, gameWith, noir, play, rand, randomAction, screen, skill, start, starter } from "./helpers.ts";

const LANDLADY = personId("landlady");
const opening: Line = { who: { by: "person", person: LANDLADY }, says: "Two of them went up an hour ago." };
const room: Place = { plate: "bg/case/somebodys_been_in_her_room", mirror: false, ways: [{ id: wayId("window"), at: 0.86 }] };
const reverse: Place = { ...room, mirror: true };
const atWindow = { x: 0.84, lift: 0.2 };

const base = caseOf("truth_staged", {
  enemies: [POST],
  steps: [
    { key: "who_sent_you", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }] },
    { key: "the_board", goals: [{ goal: "symbols", accepts: ["lens"], count: 2 }] },
    { key: "the_stairs", goals: [{ goal: "symbols", accepts: ["key"], count: 3 }] },
  ],
});
const staged: CaseDef = {
  ...base,
  place: room,
  opening,
  people: [{ who: LANDLADY, at: 0.04 }],
  // Rule 184: the second Biter waits at the window until its turn; rule 179 tells it the turn before.
  waves: [{ enemies: [{ enemy: BITER, cast: null, ownStep: null }], turn: 3, waits: atWindow, via: wayId("window") }],
  beats: [
    { steps: [{ ...base.beats[0].steps[0], at: 0.4, pose: "lips" }, { ...base.beats[1]!.steps[0], at: 0.36, pose: "lens" }] },
    { steps: [{ ...base.beats[2]!.steps[0], at: { x: 0.12, lift: 0.1 }, pose: "force", faces: "left" }], place: reverse, people: [], line: { who: { by: "augie" }, says: "Down we go." } },
  ],
};

const lips = skill("truth_lips", ["lips"], []);
const lens = skill("truth_lens", ["lens"], []);
const blank = skill("truth_book", ["book"], []);
const g = gameWith({ cases: [staged], cards: [lips, lens, blank] });

/** Cards 1 to 5 are drawn on turn 1, 6 to 10 on turn 2. */
const opened = (): GameState => start(g, { case: "truth_staged", deck: ["truth_lens", "truth_book", "truth_book", "truth_book", "truth_book", "truth_lips", "truth_lens", "truth_book", "truth_book", "truth_book"] });

const endTurn = (s: GameState, spend: number[]) => act(g, s, { t: "endTurn", spend: spend.map((n) => n as never), optionalFirst: false });
const events = (r: { events: Parameters<typeof flat>[0] }, kind: GameEvent["e"]) => flat(r.events).filter((e) => e.e === kind);

describe("rule 175: the opening line", () => {
  it("is on the first screen, over the picture and the people, and goes at your first action", () => {
    const s = opened();
    const v = screen(g, s);
    expect(v.turn).toBe(1);
    expect(v.stage.line).toEqual({ who: { by: "person", person: LANDLADY }, name: "The landlady", says: "Two of them went up an hour ago." });
    expect(v.stage.place).toEqual(room);
    expect(v.stage.people).toEqual([{ who: LANDLADY, name: "The landlady", at: 0.04 }]);
    expect(screen(g, play(g, s, 2)).stage.line).toBeNull();
  });
});

describe("encounter v2 2.6: Augie stands where the step is", () => {
  it("starts at the open beat's first step, and goes to the step he puts symbols on", () => {
    const s = opened();
    expect(screen(g, s).stage.augie).toEqual({ step: stepKey("who_sent_you"), at: 0.4, pose: "lips", faces: "right" });
    const r = endTurn(s, [1]);
    expect(events(r, "stepWorked")).toEqual([{ e: "stepWorked", step: stepKey("the_board") }]);
    expect(screen(g, r.state).stage.augie).toEqual({ step: stepKey("the_board"), at: 0.36, pose: "lens", faces: "right" });
  });

  it("a beat that opens moves him to its first step, turns the camera round, sends the landlady off and says its line, which stays until your next action", () => {
    const s = endTurn(opened(), [1]).state;
    // Turn 2: the lips and the second lens fill the beat's two steps.
    const r = endTurn(s, [6, 7]);
    expect(events(r, "beatOpened")).toEqual([
      { e: "beatOpened", beat: 1, augie: stepKey("the_stairs"), place: reverse, people: [], line: { who: { by: "augie" }, says: "Down we go." } },
    ]);
    const v = screen(g, r.state);
    expect(v.beats.map((b) => b.state)).toEqual(["done", "open"]);
    expect(v.stage.augie).toEqual({ step: stepKey("the_stairs"), at: { x: 0.12, lift: 0.1 }, pose: "force", faces: "left" });
    expect(v.stage.place.mirror).toBe(true);
    expect(v.stage.people).toEqual([]);
    expect(v.stage.line).toEqual({ who: { by: "augie" }, name: "Augie", says: "Down we go." });
    expect(screen(g, play(g, r.state, enc(r.state).piles.hand[0]!.uid)).stage.line).toBeNull();
  });
});

// Screen look 3, defect 4 (2026-12-05): a boss beat is a symbol step and the Defeat together; once the symbols filled,
// the Defeat took none, so Augie stayed at the step long done for 8 to 12 turns (reading the shelves with his back to
// the Ragman, kicking at air beside the Peacoat), and the Defeat's spot and pose were never drawn.
describe("encounter v2 2.6: with only the fight left, Augie stands at the Defeat", () => {
  const fight = caseOf("truth_fight", {
    enemies: [POST],
    steps: [
      { key: "who_paid_him", goals: [{ goal: "symbols", accepts: ["lips"], count: 1 }] },
      { key: "defeat_him", goals: [{ goal: "defeat", enemy: POST }] },
    ],
    beats: [[0, 1]],
  });
  const def: CaseDef = { ...fight, beats: [{ steps: [{ ...fight.beats[0].steps[0], at: 0.24, pose: "lips" }, { ...fight.beats[0].steps[1]!, at: 0.36, pose: "boot" }] }] };
  const gf = gameWith({ cases: [def], cards: [lips, blank] });

  it("turns to the Defeat's spot and pose as the step he worked fills, and the screen hears it", () => {
    const s = start(gf, { case: "truth_fight", deck: ["truth_lips", "truth_book", "truth_book", "truth_book", "truth_book"] });
    expect(screen(gf, s).stage.augie).toEqual({ step: stepKey("who_paid_him"), at: 0.24, pose: "lips", faces: "right" });
    const r = act(gf, s, { t: "endTurn", spend: [1 as never], optionalFirst: false });
    expect(flat(r.events).filter((e) => e.e === "stepWorked")).toEqual([{ e: "stepWorked", step: stepKey("defeat_him") }]);
    expect(screen(gf, r.state).stage.augie).toEqual({ step: stepKey("defeat_him"), at: 0.36, pose: "boot", faces: "right" });
  });

  it("in every Act 1 case, over random play: whenever the open beat has only Defeat steps left, Augie stands at one of them", () => {
    const r = rand(4);
    let met = 0;
    for (const c of Object.values(noir.content.cases).filter((x) => x.act === 1)) {
      for (let seed = 1; seed <= 4; seed++) {
        let s = encounterOf(noir, starter(noir, c.id), seed);
        for (let k = 0; k < 60 && s.screen.screen === "encounter"; k++) {
          const o = observe(noir, s);
          if (o.screen.view !== "encounter") break;
          const open = o.screen.beats.find((b) => b.state === "open");
          const left = open?.steps.filter((st) => !st.filled) ?? [];
          if (left.length > 0 && left.every((st) => st.goals.every((gl) => gl.goal === "defeat"))) {
            met++;
            expect(left.map((st) => st.key), `${c.id}: Augie at ${o.screen.stage.augie.step}`).toContain(o.screen.stage.augie.step);
          }
          // Attacks at the enemies, so the fights reach their Defeats.
          const plays = o.legal.filter((l) => l.action.t === "play" && l.action.target !== null);
          s = act(noir, s, (plays.length > 0 && r.next() < 0.7 ? plays[Math.floor(r.next() * plays.length)]! : randomAction(r, o.legal)).action).state;
        }
      }
    }
    expect(met).toBeGreaterThan(20);
  }, 120_000);
});

describe("rule 184: a waiting figure", () => {
  it("stands at the window, lit only while its wave's tell shows, and walks in from there when its wave comes", () => {
    let s = opened();
    expect(screen(g, s).stage.waiting).toEqual([{ wave: 0, enemy: BITER, name: "Bite", cast: null, at: atWindow, due: false }]);
    s = endTurn(s, []).state;
    const v = screen(g, s);
    expect(v.stage.waiting.map((w) => w.due)).toEqual([true]);
    expect(v.scene.tell).toMatchObject({ wave: 0, at: atWindow, arrivals: [{ enemy: BITER, count: 1 }] });
    const r = endTurn(s, []);
    expect(events(r, "waveIn")).toEqual([{ e: "waveIn", wave: 0, why: "turn", from: atWindow }]);
    expect(screen(g, r.state).stage.waiting).toEqual([]);
  });

  it("no legal action names a person or a waiting figure: a Jab's only target is the enemy on the board", () => {
    const s = start(g, { case: "truth_staged", deck: ["jab", "truth_book", "truth_book", "truth_book", "truth_book"] });
    const o = observe(g, s);
    const v = screen(g, s);
    expect(v.stage.people).toHaveLength(1);
    expect(v.stage.waiting).toHaveLength(1);
    const targets = o.legal.flatMap((l) => (l.action.t === "play" && l.action.target !== null ? [l.action.target] : []));
    expect(targets).toEqual(v.enemies.map((e) => e.uid));
    expect(v.enemies.map((e) => e.enemy)).toEqual([POST]);
  });
});

describe("audit 5.6 test 3: a bystander cannot be targeted, in any Act 1 case", () => {
  it("over random play from each case's first turn, every legal action's target is an enemy on the board, never a person or a waiting figure", () => {
    const r = rand(184);
    let checked = 0;
    for (const def of Object.values(noir.content.cases).filter((c) => c.act === 1)) {
      let s = encounterOf(noir, starter(noir, def.id), 1);
      for (let k = 0; k < 12 && s.screen.screen === "encounter"; k++) {
        const o = observe(noir, s);
        if (o.screen.view !== "encounter") break;
        const onBoard = o.screen.enemies.map((e) => e.uid);
        for (const l of o.legal) {
          if (l.action.t !== "play" || l.action.target === null) continue;
          expect(onBoard, def.id).toContain(l.action.target);
          checked++;
        }
        // A waiting figure is of a wave still to come, so it is never one of the enemies on the board.
        for (const w of o.screen.stage.waiting) expect(enc(s).waves[w.wave]!.came, def.id).toBe(0);
        s = act(noir, s, randomAction(r, o.legal).action).state;
      }
    }
    expect(checked).toBeGreaterThan(100);
  });
});
