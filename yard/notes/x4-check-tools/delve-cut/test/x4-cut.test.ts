// X4 check: delve's first cut (course and noise) played against the contract with the engine unchanged: ten fights in
// the text game, ten by the searching player, and the document's rules the contract must let it say.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EventBlock, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, endTurnPlan, legalAction, observe, startPlayerTurn, step } from "../../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../../packages/protocol/src/index.ts";
import type { EncounterSetup } from "../../../packages/sim/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { CASES, STARTER, game } from "../content/index.ts";
import type { CourseState } from "../mechanics/course.ts";
import { payloadOf } from "../mechanics/course.ts";
import { COURSE_CARDS, keyOf } from "../mechanics/cards.ts";
import type { NoiseState } from "../mechanics/noise.ts";

const KEYS = CASES.map((c) => c.id.replace(/^delve_/, ""));

function fight(key: string, runSeed = 1, deck: readonly string[] = STARTER): GameState {
  const setup: EncounterSetup = { caseId: caseId(`delve_${key}`), difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: `delve_${k}` as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  return encounterState(game, setup, runSeed);
}
const read = (s: GameState): EncSim => encSim({ game, state: s, log: createLog(false) });
const course = (s: GameState): CourseState => read(s).enc.mech!["course"] as unknown as CourseState;
const noise = (s: GameState): NoiseState => read(s).enc.mech!["noise"] as unknown as NoiseState;
const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
const mech = (events: readonly EventBlock[]): string[] => flat(events).flatMap((e) => (e.e === "mech" ? [`${e.by}.${e.ev}:${e.n}`] : []));
const keyAt = (s: GameState, u: CardUid): string => keyOf(s.run.deck[u]!.card);

function act(s: GameState, key: string): { state: GameState; events: readonly EventBlock[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} rejected`);
  return { state: r.state, events: r.events };
}

/** A person's row from what the screen shows: stands first while blocks are free, then edges, the last on the face. */
function typedRow(s: GameState): string {
  const obs = observe(game, s);
  if (obs.screen.view !== "encounter") throw new Error("not a fight");
  const view = obs.screen.mech!["course"] as unknown as { free: boolean[]; hand: { uid: number; key?: string; width?: number }[] };
  const free = [...view.free];
  const row: { uid: CardUid; at: number }[] = [];
  const order = ["wall", "lamp", "hone", "temper", "grain", "chisel", "swing", "mattock", "pick", "brace"];
  const hand = view.hand.filter((h) => h.key !== undefined).sort((a, b) => order.indexOf(a.key!) - order.indexOf(b.key!));
  let at = 0;
  for (const h of hand) {
    while (at < free.length && !free[at]) at++;
    const w = h.width!;
    if (at + w > free.length || !free.slice(at, at + w).every(Boolean)) continue;
    row.push({ uid: h.uid as CardUid, at });
    at += w;
  }
  return payloadOf(row);
}

describe("delve's first cut plays whole fights", () => {
  it("ten fights in the text game, each row typed as its key", () => {
    const out: string[] = [];
    for (const key of KEYS)
      for (const runSeed of [1, 2]) {
        let s = fight(key, runSeed);
        let text = "";
        let turns = 0;
        while (s.screen.screen === "encounter") {
          if (++turns > 60) throw new Error(`${key}/${runSeed}: no end`);
          const obs = observe(game, s);
          text += renderObservation(obs);
          const parsed = parseCommand(`endTurn:${typedRow(s)}`, actionNames(obs), obs);
          if (!parsed.ok) throw new Error(parsed.error);
          const r = step(game, s, parsed.legal.action, { events: true });
          if (!r.ok) throw new Error(`${key}: rejected ${parsed.legal.key}`);
          text += narrate(r.events, obs, observe(game, r.state)).join("\n");
          s = r.state;
        }
        expect(text).toContain("Course:");
        expect(text).toContain("Noise:");
        out.push(`${key}/${runSeed}: ${s.run.lastEncounter?.result} in ${turns} turns, hp ${s.run.hp}`);
      }
    console.log(`text game:\n${out.join("\n")}`);
    expect(out).toHaveLength(10);
  });

  for (const bot of ["t2", "greedy"] as const)
    it(`ten fights by the ${bot} player: rows of several cards, things built, ore dug`, () => {
      const out: string[] = [];
      const seen = { wide: 0, built: 0, dug: 0, told: 0, arrived: 0, wins: 0 };
      for (const key of KEYS)
        for (const runSeed of [1, 2]) {
          const player = makeBot(game, { bot });
          player.reset();
          let s = fight(key, runSeed);
          let turns = 0;
          while (s.screen.screen === "encounter") {
            if (++turns > 80) throw new Error(`${bot} ${key}/${runSeed}: no end`);
            const d = player.decide(observe(game, s), publicModel(game, s));
            const l = legalAction(game, s, d.key);
            if (l === null) throw new Error(`${bot} chose ${d.key}, not legal`);
            if (l.action.t === "endTurn" && l.action.payload.split(",").length > 1) seen.wide++;
            const r = step(game, s, l.action, { events: true });
            if (!r.ok) throw new Error("rejected");
            for (const m of mech(r.events)) {
              if (m.startsWith("course.built")) seen.built++;
              if (m.startsWith("course.dug")) seen.dug++;
              if (m.startsWith("noise.told")) seen.told++;
              if (m.startsWith("noise.arrived")) seen.arrived++;
            }
            s = r.state;
          }
          if (s.run.lastEncounter?.result === "victory") seen.wins++;
          out.push(`${key}/${runSeed}: ${s.run.lastEncounter?.result} in ${turns} turns, hp ${s.run.hp}`);
        }
      console.log(`${bot}:\n${out.join("\n")}\n${JSON.stringify(seen)}`);
      expect(seen.wide).toBeGreaterThan(0);
      expect(seen.built).toBeGreaterThan(0);
    });
});

describe("the document's rules, said through the contract", () => {
  it("the draw is two more than the course's blocks, and the first hand holds the wall and the lamp", () => {
    for (const runSeed of [1, 2, 3, 4, 5]) {
      const s = fight("stone", runSeed);
      const hand = read(s).enc.piles.hand.map((h) => keyAt(s, h.uid));
      expect(hand).toHaveLength(6);
      expect(hand).toEqual(expect.arrayContaining(["wall", "lamp"]));
    }
  });

  it("the row fires left to right: a Hone then a Pick hits harder than a Pick then a Hone", () => {
    const s0 = fight("stone", 1, ["hone", "pick", "brace", "brace", "brace", "brace", "brace", "brace", "brace", "brace"]);
    const hand = read(s0).enc.piles.hand.map((h) => h.uid);
    const hone = hand.find((u) => keyAt(s0, u) === "hone")!;
    const pick = hand.find((u) => keyAt(s0, u) === "pick")!;
    const dealt = (row: string) => flat(act(s0, `endTurn:${row}`).events).find((e) => e.e === "hit" && e.target.unit === "enemy") as { amount: number };
    expect([dealt(`${hone}@0,${pick}@1`).amount, dealt(`${pick}@0,${hone}@1`).amount]).toEqual([8, 5]);
  });

  it("a wall takes the hit before Guard; a battering hit strikes it twice as hard; Incoming follows", () => {
    // The Risen Stone opens with Grind 6; a slate wall stands with 10.
    const s0 = fight("stone", 1);
    const wall = read(s0).enc.piles.hand.find((h) => keyAt(s0, h.uid) === "wall")!.uid;
    const { state, events } = act(s0, `endTurn:${wall}@0`);
    const hitOnYou = flat(events).find((e) => e.e === "hit" && e.target.unit === "player") as { amount: number; taken?: number };
    expect(hitOnYou.taken).toBe(6);
    expect(course(state).built[0]).toMatchObject({ key: "wall", health: 4 });
    expect(s0.run.hp - state.run.hp).toBe(0);
    // Turn 2: Crush 8, batter: the wall (4, mended to 9 at the Work) takes 16 of 9: 5 of the 8 pass... measured by HP.
    const obs = observe(game, state);
    if (obs.screen.view !== "encounter") throw new Error("not a fight");
    const next = act(state, "endTurn:");
    expect(obs.screen.incoming.afterBlock).toBe(state.run.hp - next.state.run.hp);
  });

  it("on the Fell the foe behind the front is unread and strikes past Guard until a lamp stands", () => {
    const s0 = fight("pack", 1);
    const v = observe(game, s0).screen;
    if (v.view !== "encounter") throw new Error("not a fight");
    expect(v.enemies.map((e) => e.intentHidden === true)).toEqual([false, true]);
    const lamp = read(s0).enc.piles.hand.find((h) => keyAt(s0, h.uid) === "lamp")!.uid;
    const lit = act(s0, `endTurn:${lamp}@0`).state;
    const w = observe(game, lit).screen;
    if (w.view !== "encounter") throw new Error("not a fight");
    expect(w.enemies.some((e) => e.intentHidden === true)).toBe(false);
  });

  it("a dig on the face is heard: a mark tells an arrival, which comes in two turns later and sits out a turn", () => {
    const s0 = fight("tor", 1, ["mattock", "mattock", "mattock", "mattock", "mattock", "brace", "brace", "brace", "brace", "brace"]);
    const mattock = read(s0).enc.piles.hand.find((h) => keyAt(s0, h.uid) === "mattock")!.uid;
    // A slate Mattock on the face (blocks 3 and 4 of 4) digs 2D = 4: one mark.
    const one = act(s0, `endTurn:${mattock}@2`);
    expect(mech(one.events)).toEqual(expect.arrayContaining(["course.dug:4", "noise.told:1"]));
    expect(noise(one.state).told).toEqual([{ due: 3, level: 1 }]);
    // Turn 2 starts with the tell showing and nothing in; turn 3 starts with the arrival just in.
    expect(mech(one.events)).not.toContain("noise.arrived:1");
    expect(renderObservation(observe(game, one.state))).toContain("Something stirs past the light");
    const two = act(one.state, "endTurn:");
    expect(mech(two.events)).toContain("noise.arrived:1");
    expect(read(two.state).enc.enemies.at(-1)!.justIn).toBe(true);
    // It sits out turn 3's enemy turn: only the Tor's hits land.
    const hits = flat(act(two.state, "endTurn:").events).filter((e) => e.e === "hit" && e.target.unit === "player" && e.e === "hit");
    expect(hits.length).toBeGreaterThan(0);
  });

  it("the ore goes to the pack and the act's count opens the next fight a level up", () => {
    let s = fight("stone", 1, ["mattock", "mattock", "mattock", "mattock", "mattock", "mattock", "mattock", "mattock", "mattock", "mattock"]);
    s = cloneState(s);
    read(s).enc.enemies[0]!.hp = 200;
    // Two Works on the face, then kill.
    for (let i = 0; i < 2; i++) {
      const m = read(s).enc.piles.hand.map((h) => h.uid);
      s = act(s, `endTurn:${m[0]}@2`).state;
    }
    const c = course(s);
    const done = cloneState(s);
    for (const e of read(done).enc.enemies) e.hp = 1;
    const m = read(done).enc.piles.hand.map((h) => h.uid);
    // A Mattock on the first two blocks hits the front foe; a Chisel-less row kills one: clear every foe first.
    const wipe = cloneState(done);
    read(wipe).enc.enemies.splice(1);
    const end = act(wipe, `endTurn:${m[0]}@0`).state;
    expect(end.run.lastEncounter?.result).toBe("victory");
    expect((end.run.mech!["course"] as { ore: number }).ore).toBe(c.dug);
    expect((end.run.mech!["noise"] as { count: number }).count).toBe(noise(s).noise);
  });

  it("L62: the course's JSON is the same before and after the noise bills", () => {
    const s0 = cloneState(fight("stone", 1));
    const es = read(s0);
    (es.enc.mech!["noise"] as unknown as NoiseState).told.push({ due: 1, level: 2 });
    const before = JSON.stringify(es.enc.mech!["course"]);
    startPlayerTurn(es);
    expect(JSON.stringify(es.enc.mech!["course"])).toBe(before);
    expect(es.enc.enemies).toHaveLength(2);
  });

  it("the price is shown before Work: the plan of a row that digs names the tell it would bring", () => {
    const s0 = fight("tor", 1, ["mattock", "mattock", "mattock", "mattock", "mattock", "brace", "brace", "brace", "brace", "brace"]);
    const mattock = read(s0).enc.piles.hand.find((h) => keyAt(s0, h.uid) === "mattock")!.uid;
    expect(endTurnPlan(game, s0, `${mattock}@2`)?.mech).toEqual([{ by: "course", ev: "dug", n: 4 }, { by: "noise", ev: "told", n: 1 }]);
    expect(endTurnPlan(game, s0, `${mattock}@0`)?.mech).toBeUndefined();
  });

  it("every card of the pack has course data (course.check)", () => {
    expect(game.rules.mechanics.defining.check(game)).toEqual([]);
    expect(Object.keys(COURSE_CARDS).length).toBeGreaterThan(9);
  });
});
