import { describe, expect, it } from "vitest";
import type { CardUid, GameState, RngKey } from "../../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, encounterKey, initialRun, rngKeys, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat, Cue, StageFigure } from "../../../../packages/shell/src/game.ts";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { STUMBLE_MS, TEARS_MS, weightOf } from "../blow.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { withSound } from "../heard.ts";
import { game } from "../../content/index.ts";
import { EXAMPLE, card, fight } from "../../content/keys.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import type { TrainRun } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { Bearing } from "../rail/bearing.ts";
import { wheelsOf } from "../reach.ts";
import { Stumbles } from "../rail/stumble.ts";
import type { LtEvent, LtState } from "../shape.tsx";

const still = { dx: 0, dy: 0, turn: 0, breathes: true, value: 1 } as const;
const figure = (id: string, art: string, faces: StageFigure["faces"] = "left"): StageFigure => ({ id, art: `enemy/${art}`, faces, feet: { x: 1000, y: 700 }, height: 200, weight: "medium", kind: "fighter", dark: false });
const light = (who: string, blocked = false): Extract<Beat, { readonly beat: "hit" }> => ({ beat: "hit", who, amount: 4, blocked, by: null, ...weightOf(4) });

const DEV = seedsOf("dev", 1)[0]!;
const FIRST: readonly number[] = [11, 12, 1, 6, 7, 13, 2, 3, 4, 8, 5, 9, 10];

function tripHammerFight(): LtState {
  const shuffle = (n: number): RngKey => rngKeys.shuffle(encounterKey(fight("a1_gap"), null), n);
  const deck = EXAMPLE.deck.map((k, i) => ({ card: card(i === 10 || i === 11 ? "trip_hammer" : k), upgraded: false, tier: 0 }));
  const run = initialRun(game, { seed: seed(DEV), difficulty: "regular", deck, hp: EXAMPLE.hp, forced: { [shuffle(1)]: { forced: "order", uids: FIRST as CardUid[] } } });
  const train = run.mech?.[TRAIN] as unknown as TrainRun;
  run.mech = { ...run.mech, [TRAIN]: { ...train, flatcars: EXAMPLE.flatcars } };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight("a1_gap"), soured: false, street: null });
  return engine.pack!.enter!(state);
}

function coupledTripHammerFight(): LtState {
  const s = tripHammerFight();
  const hammers = Object.values(s.inner.run.deck).filter((c) => c.card === card("trip_hammer")).map((c) => c.uid);
  const inner = edit(s.inner, (es, train) => {
    for (const [i, uid] of hammers.entries()) {
      for (const p of ["hand", "unseen", "window", "discard"] as const) (es.enc.piles[p] as unknown[]).splice(0, es.enc.piles[p].length, ...(es.enc.piles[p] as readonly unknown[]).filter((x) => (typeof x === "object" ? (x as { readonly uid: number }).uid : x) !== uid));
      es.enc.piles.exhausted.push(uid);
      train.cars[String(i + 1) as never] = uid;
      train.order.push(uid);
    }
    for (const enemy of es.enc.enemies) enemy.intent = { ...enemy.intent!, action: "gandy_dancer_2" as never };
  }, game);
  return { ...s, inner };
}

function film(art: string, id = "e1"): readonly { readonly t: number; readonly dx: number; readonly dy: number; readonly turn: number; readonly tall?: number }[] {
  const f = figure(id, art);
  const bearing = new Bearing();
  bearing.struck(light(id), f, 0);
  return Array.from({ length: 41 }, (_, i) => {
    const t = i * 30;
    const c = bearing.carry(f, still, t, [f]);
    return { t, dx: c.dx, dy: c.dy, turn: c.turn, tall: c.tall ?? 1 };
  });
}

describe("a scratch's visible stumble", () => {
  it("puts every gait at least 20 px back, keeps 8 px at 400 ms, and comes home by 850 ms", () => {
    for (const art of ["milk_train", "gandy_dancer", "outrider", "heeler", "repo_man", "vulture"]) {
      const seen = film(art);
      const peak = seen.reduce((a, b) => (b.dx > a.dx ? b : a));
      expect(peak.dx, art).toBeGreaterThan(20);
      expect(seen[14]!.dx, `${art} at 420 ms`).toBeGreaterThan(8);
      expect(seen[28]!.dx, `${art} at 840 ms`).toBeLessThan(8);
      expect(peak.t, art).toBeGreaterThanOrEqual(120);
      expect(peak.t, art).toBeLessThanOrEqual(240);
    }
  });

  it("answers as six different bodies", () => {
    const machine = film("milk_train")[4]!;
    const man = film("gandy_dancer")[4]!;
    const dog = film("heeler")[4]!;
    expect(machine.tall).toBeLessThan(1);
    expect(Math.abs(man.turn)).toBeGreaterThan(0.0001);
    expect(Math.abs(dog.turn)).toBeGreaterThan(0.0001);
    expect(Math.abs(dog.dy)).toBeGreaterThan(0.01);
    expect(film("vulture")[3]!.dy).toBeGreaterThan(20);
  });

  it("keeps summed body turns inside each gait's soft bound", () => {
    const limits: readonly [string, number, boolean][] = [
      ["milk_train", 1.61, false],
      ["gandy_dancer", 10.01, false],
      ["outrider", 10.01, false],
      ["heeler", 10.01, false],
      ["vulture", 12.01, false],
      ["riverboat_queen", 2.51, true],
    ];
    for (const [art, limit, water] of limits) {
      const f = figure("e1", art);
      const s = new Stumbles();
      const gait = art === "riverboat_queen" || art === "milk_train" ? "wheels" : art === "gandy_dancer" ? "trolley" : art === "outrider" ? "hooves" : art === "heeler" ? "paws" : "air";
      for (const at of [0, 220, 440]) s.hit(f.id, gait, 200, 0.59618, at, water);
      for (let t = 0; t <= 1000; t += 30) {
        const turn = s.at(f.id, t, 0, gait, 200, 1, water).turn * (180 / Math.PI);
        expect(Math.abs(turn), `${art} at ${t}`).toBeLessThan(limit);
      }
    }
  });

  it("keeps an upright body on the row when two turns cancel", () => {
    const s = new Stumbles();
    s.hit("man", "trolley", 200, 0.37, 0);
    s.hit("man", "trolley", 200, 0.37, 220);
    const seen = Array.from({ length: 41 }, (_, i) => ({ t: i * 30, c: s.at("man", i * 30, 0, "trolley", 200, 1) }))
      .filter(({ c }) => Math.abs(c.turn) < 0.2 * Math.PI / 180);
    expect(seen.length).toBeGreaterThan(0);
    expect(Math.min(...seen.map(({ c }) => Math.abs(c.dy)))).toBeLessThan(1);
  });

  it("soft-bounds a train of bird drops", () => {
    const s = new Stumbles();
    for (let i = 0; i < 6; i += 1) s.hit("bird", "air", 200, 0.37, i * 220);
    const dy = Array.from({ length: 81 }, (_, i) => s.at("bird", i * 30, 0, "air", 200, 1).dy);
    expect(Math.max(...dy)).toBeLessThan(36);
    expect(Math.min(...dy)).toBeGreaterThan(-18);
  });

  it("puts the tossed-up bird above its old row and makes the middle rider duck", () => {
    const bird = new Stumbles();
    bird.hit("bird", "air", 200, 0.601, 0);
    expect(bird.at("bird", 60, 0, "air", 200, 1).dy).toBeLessThan(-12);
    const rider = new Stumbles();
    rider.hit("rider", "hooves", 200, 0.601, 0);
    expect(rider.at("rider", 120, 0, "hooves", 200, 1).turn).toBeLessThan(-6 * Math.PI / 180);
  });

  it("adds three hits at 0, 220 and 440 ms, with a soft ceiling", () => {
    const f = figure("e1", "heeler");
    const bearing = new Bearing();
    for (const t of [0, 220, 440]) bearing.struck(light(f.id), f, t);
    const at = (t: number): number => bearing.carry(f, still, t, [f]).dx;
    expect(at(180)).toBeGreaterThan(20);
    expect(at(390)).toBeGreaterThan(at(180));
    expect(at(600)).toBeGreaterThan(at(390));
    for (let t = 0; t <= 1200; t += 16) expect(at(t)).toBeLessThan(40);
    expect(at(600)).not.toBeCloseTo(40, 4);
  });

  it("lets six close hits build without sticking at the ceiling", () => {
    const f = figure("e1", "heeler");
    const bearing = new Bearing();
    for (let i = 0; i < 6; i += 1) bearing.struck(light(f.id), f, i * 120);
    const seen = Array.from({ length: 100 }, (_, i) => bearing.carry(f, still, i * 16, [f]).dx);
    expect(Math.max(...seen)).toBeLessThan(40);
    expect(seen.at(-1)).toBeLessThan(4);
    expect(Math.max(...seen.slice(30, 60)) - Math.min(...seen.slice(30, 60))).toBeGreaterThan(1);
  });

  it("does not shrink on the tenth turn, and two alike vary in depth, distance or timing", () => {
    const first = new Stumbles();
    first.hit("e1", "paws", 200, 0.13, 0);
    const tenth = new Stumbles();
    for (let i = 0; i < 10; i++) tenth.hit("e1", "paws", 200, 0.13, i === 9 ? 0 : -2000 - i);
    expect(tenth.at("e1", 180, 180, "paws", 200, 1).dx).toBeCloseTo(first.at("e1", 180, 180, "paws", 200, 1).dx, 6);

    const maxima = [0.13, 0.99].map((salt) => {
      const s = new Stumbles();
      s.hit("e", "paws", 200, salt, 0);
      let max = { dx: 0, t: 0 };
      for (let t = 0; t <= 500; t += 5) {
        const dx = s.at("e", t, t, "paws", 200, 1).dx;
        if (dx > max.dx) max = { dx, t };
      }
      return max;
    });
    expect(Math.abs(maxima[0]!.dx - maxima[1]!.dx) >= 5 || Math.abs(maxima[0]!.t - maxima[1]!.t) >= 60).toBe(true);
  });

  it("keeps the feet on their row, sends right-facing foes right, and leaves a striker in place", () => {
    const dog = figure("e1", "heeler", "right");
    const bearing = new Bearing();
    bearing.struck(light(dog.id), dog, 0);
    const c = bearing.carry(dog, still, 150, [dog]);
    expect(c.dx).toBeGreaterThan(0);
    expect(Number.isFinite(c.dy)).toBe(true);
    bearing.strikes(dog.id, 150);
    const after = bearing.carry(dog, { ...still, dx: 17 }, 260, [dog]);
    expect(after.dx).toBeCloseTo(17, 5);
    expect(Math.abs(after.dy)).toBeLessThan(1);
  });

  it("keeps a machine's front wheel and a handcar man's boots on their rows", () => {
    const machine = figure("e1", "milk_train");
    const bearing = new Bearing();
    bearing.struck(light(machine.id), machine, 0);
    const front = -wheelsOf(machine.art).before * machine.height;
    for (let t = 0; t <= 600; t += 30) {
      const c = bearing.carry(machine, still, t, [machine]);
      expect(c.dy + Math.sin(c.turn) * front, `machine at ${t}`).toBeLessThan(1);
      expect(c.dy + Math.sin(c.turn) * front, `machine at ${t}`).toBeGreaterThan(-1);
    }
    const man = figure("e2", "gandy_dancer");
    bearing.struck(light(man.id), man, 0);
    for (let t = 0; t <= 600; t += 30) expect(Math.abs(bearing.carry(man, still, t, [man]).dy), `man at ${t}`).toBeLessThan(12);
  });

  it("keeps the fence sleeper's two ends over the row without bending the post", () => {
    const fence = figure("e1", "fence");
    const bearing = new Bearing();
    bearing.struck(light(fence.id), fence, 0);
    for (let t = 0; t <= 600; t += 30) {
      const c = bearing.carry(fence, still, t, [fence]);
      const halfSleeper = 0.88 * fence.height;
      const ends = [c.dy + Math.sin(c.turn) * halfSleeper, c.dy - Math.sin(c.turn) * halfSleeper];
      expect(Math.max(...ends), `fence at ${t}`).toBeLessThanOrEqual(1);
      expect(Math.max(...ends), `fence at ${t}`).toBeGreaterThanOrEqual(-1);
      expect(Math.abs(c.turn), `fence lean at ${t}`).toBeLessThanOrEqual(2 * Math.PI / 180 + 1e-6);
      expect(c.tall ?? 1, `fence height at ${t}`).toBe(1);
    }
  });

  it("does not stumble on a held scratch", () => {
    const f = figure("e1", "heeler");
    const bearing = new Bearing();
    bearing.struck(light(f.id, true), f, 0);
    for (let t = 0; t <= 600; t += 30) expect(bearing.carry(f, still, t, [f]).dx).toBe(0);
  });

  it("lets a hard hit take over without a frame-sized step", () => {
    const f = figure("e1", "heeler");
    const bearing = new Bearing();
    bearing.struck(light(f.id), f, 0);
    const before = bearing.carry(f, still, 160, [f]).dx;
    bearing.struck({ ...light(f.id), amount: 9, ...weightOf(9) }, f, 160);
    const after = bearing.carry(f, still, 176, [f]).dx;
    expect(Math.abs(after - before)).toBeLessThan(6);
  });
});

describe("the delayed spring sounds and handcar timing", () => {
  const cue = { t: "event", event: { e: "hit" }, within: [] } as never;
  const at = (enemy: string, hp = 80) => ({ view: null, before: { inner: { run: { hp }, screen: { view: "encounter", turn: 1, enemies: [{ uid: 1, enemy, hp }] } } }, obs: null }) as never;
  const sounds = (enemy: string, hp = 80, amount = 4): readonly Extract<Beat, { readonly beat: "sound" }>[] => withSound(cue, at(enemy, hp), [{ ...light("e1"), amount, ...weightOf(amount) }]).filter((b): b is Extract<Beat, { readonly beat: "sound" }> => b.beat === "sound");

  it("clanks for a handcar at the same delayed time, not for a dog", () => {
    const clank = sounds("gandy_dancer").find((b) => b.sound === "train.couple");
    expect(clank).toMatchObject({ after: STUMBLE_MS.handcar });
    expect(sounds("heeler").some((b) => b.sound === "train.couple")).toBe(false);
  });

  it("uses the machine's softer delayed spring knock", () => {
    const knock = sounds("milk_train").find((b) => b.sound === "train.springs");
    expect(knock).toMatchObject({ after: STUMBLE_MS.machine });
    expect(knock?.gain).toBe(-5);
  });

  it("keeps a held wound, clank and spring knock in the same delayed contact", () => {
    const heldCue = { t: "event", event: { e: "hit", target: { unit: "enemy", uid: 1 }, amount: 4, attack: true, absorbed: 1, taken: 3 }, within: [] } as never;
    const heldSounds = (enemy: string): readonly Extract<Beat, { readonly beat: "sound" }>[] => withSound(heldCue, at(enemy), [light("e1")]).filter((b): b is Extract<Beat, { readonly beat: "sound" }> => b.beat === "sound");
    const clank = heldSounds("gandy_dancer").find((b) => b.sound === "train.couple");
    const spring = heldSounds("milk_train").find((b) => b.sound === "train.springs");
    expect(clank?.after).toBe(TEARS_MS + STUMBLE_MS.handcar);
    expect(spring?.after).toBe(TEARS_MS + STUMBLE_MS.machine);
  });

  it("varies three nearby handcar clanks deterministically", () => {
    const rates = [80, 76, 72].map((hp) => sounds("gandy_dancer", hp).find((b) => b.sound === "train.couple")?.rate);
    expect(new Set(rates).size).toBeGreaterThan(1);
    for (let health = 1; health <= 60; health += 1) {
      for (let amount = 1; amount <= 5; amount += 1) {
        const now = sounds("gandy_dancer", health, amount).find((b) => b.sound === "train.couple")?.rate;
        const after = sounds("gandy_dancer", health - amount, amount).find((b) => b.sound === "train.couple")?.rate;
        expect(now, `${health}/${amount}`).not.toBe(after);
      }
    }
    const all = Array.from({ length: 60 }, (_, i) => sounds("gandy_dancer", i + 1).find((b) => b.sound === "train.couple")?.rate);
    expect(new Set(all)).toEqual(new Set([0.92, 0.97, 1.03]));
  });

  it("gives two real Trip Hammer hits in one END TURN different clanks", () => {
    const s = coupledTripHammerFight();
    const before = engine.observe(s);
    const r = engine.step(s, "endTurn:" as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    const shown = engine.shown(r.log, before, after);
    const at = { view: engine.present(s), obs: after, before, level: "light" as const, log: shown } as never;
    const clanks = cuesOf<LtEvent>(shown as never).flatMap((cue) => {
      if (cue.t !== "event" || cue.event.e !== "hit" || cue.within[0]?.block !== "turnStart") return [];
      return withSound(cue as Cue<LtEvent>, at, cues.beats(cue as Cue<LtEvent>, at))
        .filter((b): b is Extract<Beat, { readonly beat: "sound" }> => b.beat === "sound" && b.sound === "train.couple" && b.after === STUMBLE_MS.handcar)
        .map((sound) => ({ cue, sound }));
    });
    expect(clanks.map(({ cue, sound }) => [cue.within.map((b) => `${b.block}:${b.label}`), sound.rate])).toEqual([
      [["turnStart:Turn 2", "car:1"], 0.97],
      [["turnStart:Turn 2", "car:2"], 1.03],
    ]);
  });
});
