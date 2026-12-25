// Whatever is his and hurts a foe, he strikes it himself, and is there for it. Regression (2026-12-25): at a turn's end men
// reeled one after another and nobody struck them, some 90 blows a run, both bosses' last ones among them; a Habit's blows on
// the second and the third man landed while he stood with his fist out at the first.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { CardId, CardUid, EncounterState, GameState, StepKey } from "@yard/core";
import { createCard, parseSpendPayload } from "@yard/core";
import { firstTurnState, saveSession } from "../../src/shared/hooks/fixtures.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { Mounted } from "./stage-harness.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

/** The fight `id` on its first turn, as `set` leaves it. */
function fight(id: string, how: NonNullable<Parameters<typeof firstTurnState>[2]>, set: (enc: EncounterState, state: GameState) => void): Mounted {
  const state = firstTurnState(noir, id, how);
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  set(state.screen.enc, state);
  const m = mount({ prune: true, painted: () => true });
  m.store.setSettings({ motion: "full" });
  m.store.load(saveSession(noir, state));
  m.run(600);
  return m;
}

/** A new `card` of his, in `pile`. */
const has = (state: GameState, enc: EncounterState, card: string, pile: "hand" | "habits"): CardUid => {
  const uid = createCard(state.run, card as CardId, 0, "run", "start");
  if (pile === "hand") enc.piles.hand.push({ uid, paired: false });
  else enc.piles.habits.push(uid);
  return uid;
};

type Struck = { readonly on: number; readonly t: number; readonly by: unknown; readonly pose: string; readonly thing: string | null; readonly far: number };

/** Plays out what has been pressed: every blow on a foe, whose it was and how far from him he stood; and his widest step from one picture to the next between them, as a share of the row he goes along. */
function strikes(m: Mounted): { readonly blows: readonly Struck[]; readonly step: number } {
  const d = m.driver()!.director;
  const from = m.cues.length;
  const blows: Struck[] = [];
  let seen = from, was: number | null = null, step = 0;
  for (let i = 0; i < 1200 && m.store.getSnapshot().busy; i++) {
    m.run(16);
    const a = m.look("augie", m.now())!;
    let hit = false;
    for (; seen < m.cues.length; seen++) {
      const { d: c, t } = m.cues[seen]!;
      if (c.cue.t !== "event" || c.cue.event.e !== "hit" || c.cue.event.target.unit !== "enemy") continue;
      hit = true;
      const v = d.rigs.get(c.cue.event.target.uid)!;
      blows.push({ on: c.cue.event.target.uid, t, by: v.took?.by, pose: a.pose, thing: a.holds?.thing ?? null, far: Math.abs(v.slot.at(m.now()) - a.x) / v.height });
    }
    if (was !== null && !hit) step = Math.max(step, Math.abs(a.x - was));
    was = a.x;
  }
  const at = [...d.rigs.values()].flatMap((r) => (r.kind === "fighter" ? [r.slot.final()] : []));
  return { blows, step: step / (Math.max(...at) - Math.min(...at)) };
}

const THREE = "the_back_room_at_dunphys";

describe("his own blows", () => {
  it("are struck by him from man to man at a turn's end, for what a keepsake does", () => {
    const m = fight(THREE, { relics: ["sap_gloves"] }, (enc) => {
      enc.player.block = 9;
      for (const e of enc.enemies) e.hp = e.maxHp = 60;
    });
    const men = m.store.getSnapshot().view!.encounter!.enemies.map((e) => e.uid);
    expect(men.length).toBeGreaterThan(1);
    endTurnEmpty(m);
    const { blows, step } = strikes(m);
    const his = blows.slice(0, men.length);
    expect(his.map((b) => [b.on, b.by])).toEqual(men.map((uid) => [uid, "augie"]));
    for (const b of his) {
      expect(["boot", "other"]).toContain(b.pose);
      expect(b.far).toBeLessThan(1);
    }
    expect(step).toBeLessThan(0.25);
  });

  it("go from man to man in a play too, and round again for a second row of them, never in one jump", () => {
    let card = 0;
    const m = fight(THREE, {}, (enc, state) => {
      for (const e of enc.enemies) e.hp = e.maxHp = 90;
      enc.player.energy = 3;
      has(state, enc, "the_big_picture", "habits");
      has(state, enc, "the_big_picture", "habits");
      card = has(state, enc, "the_big_picture", "hand");
    });
    const men = m.store.getSnapshot().view!.encounter!.enemies.map((e) => e.uid);
    expect(m.store.press(legalOf(m.store.getSnapshot().obs, "play").find((l) => l.action.card === card)!.key)).toBeNull();
    const { blows, step } = strikes(m);
    expect(blows.length).toBeGreaterThanOrEqual(2 * men.length);
    expect(new Set(blows.map((b) => b.by))).toEqual(new Set(["augie"]));
    for (const b of blows) expect(b.far).toBeLessThan(1);
    expect(step).toBeLessThan(0.25);
  });

  // Regression (2026-12-25): Throw the Book at Him asks which cards; the book was gone from his hand while he was asked, and
  // the blows came with his bare fist, he in the punch in one picture and back at his place in the next.
  it("are the rest of the play after a question: with the book he took out, and he stays until the last", () => {
    let card = 0;
    const m = fight(THREE, {}, (enc, state) => {
      for (const e of enc.enemies) e.hp = e.maxHp = 90;
      enc.player.energy = 3;
      card = has(state, enc, "throw_the_book", "hand");
      for (let i = 0; i < 3; i++) has(state, enc, "jab", "hand");
    });
    const press = (kind: Parameters<typeof legalOf>[1], own?: (l: { readonly action: object }) => boolean): void => {
      const l = legalOf(m.store.getSnapshot().obs, kind).find((x) => own?.(x) ?? true);
      expect(l === undefined ? kind : m.store.press(l.key)).toBeNull();
      m.settle();
    };
    press("play", (l) => (l.action as { readonly card?: number }).card === card);
    m.run(1000);
    expect(m.look("augie", m.now())!.holds?.thing).toBe("book");
    press("chooseCard");
    press("chooseCard");
    expect(m.store.press(legalOf(m.store.getSnapshot().obs, "doneChoosing")[0]!.key)).toBeNull();
    const { blows, step } = strikes(m);
    expect(blows.length).toBeGreaterThanOrEqual(2);
    expect(new Set(blows.map((b) => b.thing))).toEqual(new Set(["book"]));
    for (const b of blows) expect(b.far).toBeLessThan(1.2);
    expect(step).toBeLessThan(0.25);
  });

  // Regression (2026-12-25): after END TURN he stood on between two gunmen while the others had their turn, for the next blow of his.
  // And where nobody acts he turned round half of the way home, to strike the same man again.
  it.each([
    ["wine_cellar", "leave him nowhere among them: where their turn comes before his next, he goes home"],
    ["five_on_the_stairs", "nor turn him round on his way: where he could not be home before his next, he stays by the man"],
  ])("%s: %s", (room) => {
    const m = fight(room, { relics: ["sap_gloves"] }, (enc, state) => {
      enc.enemies.splice(2);
      for (const e of enc.enemies) e.hp = e.maxHp = 90;
      enc.player.block = 9;
      has(state, enc, "airtight_case", "habits");
    });
    const home = m.look("augie", m.now())!.x;
    const off = () => Math.abs(m.look("augie", m.now())!.x - home);
    endTurnEmpty(m);
    let seen = m.cues.length, struck = 0, near = Number.POSITIVE_INFINITY, theirs = false, times = 0;
    for (let i = 0; i < 1500 && m.store.getSnapshot().busy; i++) {
      m.run(16);
      near = Math.min(near, off());
      for (; seen < m.cues.length; seen++) {
        const { cue } = m.cues[seen]!.d;
        if (cue.t === "block" && cue.block === "enemyTurn") theirs = struck > 0;
        if (cue.t !== "event" || cue.event.e !== "hit" || cue.blow?.by !== "you") continue;
        if (theirs) {
          times++;
          if (room === "wine_cellar") expect(near / struck).toBeLessThan(0.1);
          else expect(near / struck).toBeGreaterThan(0.8);
        }
        struck = near = off();
        theirs = false;
      }
    }
    expect(times).toBeGreaterThan(0);
  });

  // Regression (2026-12-25): both bosses of a run sank to what they bled, and he stood 400 px off and did not stir; and the
  // last blow of a run, an answer of 8, was one of the turn's small ones.
  it.each(["his blood", "an answer to his blow"])("are what a boss sinks to as well (%s): he has gone up to him, and strikes, and the room goes dark", (what) => {
    const m = fight("the_mayors_special", {}, (enc, state) => {
      enc.enemies.splice(1);
      const boss = enc.enemies[0]!;
      boss.hp = 2;
      if (what === "his blood") boss.statuses.bleeding = 6;
      else for (const card of ["every_move_he_makes", "con_artist"]) has(state, enc, card, "habits");
    });
    const boss = m.store.getSnapshot().view!.encounter!.enemies[0]!.uid;
    const from = m.cues.length;
    const sinks = () => m.cues.slice(from).some(({ d: { cue } }) => cue.t === "event" && cue.event.e === "hp" && cue.event.unit.unit === "enemy" && cue.event.after <= 0);
    // It takes him as he acts, and he sits the first turn out.
    for (let turn = 0; turn < 3 && !sinks(); turn++) {
      m.settle();
      m.run(600);
      endTurnEmpty(m);
      for (let i = 0; i < 1200 && !sinks() && m.store.getSnapshot().busy; i++) m.run(16);
    }
    expect(sinks()).toBe(true);
    const v = m.driver()!.director.rigs.get(boss)!;
    const a = m.look("augie", m.now())!;
    expect(v.took?.by).toBe("augie");
    expect(["boot", "other"]).toContain(a.pose);
    expect(Math.abs(m.look(boss, m.now())!.x - a.x)).toBeLessThan(0.7 * v.height);
    expect(m.driver()!.director.fx.some((f) => f.kind === "veil" && f.who === boss)).toBe(true);
  });

  // Regression (2026-12-25): the Duchess goes for whoever comes in, and struck them at the picture's edge, black shapes yet on
  // their way, with their number on his own chest.
  it("wait for whoever comes in until he stands in his place and in his light", () => {
    const m = fight("the_mayors_special", { relics: ["duchess"] }, (enc, state) => {
      enc.progress.first = "through_the_gun_car" as StepKey;
      enc.piles.hand = [];
      for (let i = 0; i < 3; i++) has(state, enc, "jab", "hand");
      state.run.hp = state.run.maxHp = 900;
    });
    const d = m.driver()!.director;
    let struck = 0;
    for (let turn = 0; turn < 6 && struck === 0; turn++) {
      const ends = legalOf(m.store.getSnapshot().obs, "endTurn");
      expect(m.store.press([...ends].sort((a, b) => parseSpendPayload(b.action.payload)!.spend.length - parseSpendPayload(a.action.payload)!.spend.length)[0]!.key)).toBeNull();
      const came = new Set<number>(), was = new Map<number, number>();
      let seen = m.cues.length;
      for (let i = 0; i < 1500 && m.store.getSnapshot().busy; i++) {
        m.run(16);
        for (; seen < m.cues.length; seen++) {
          const { cue } = m.cues[seen]!.d;
          if (cue.t !== "event") continue;
          if (cue.event.e === "arrived") came.add(cue.event.enemy);
          if (cue.event.e !== "hit" || cue.blow?.by !== "you" || cue.event.target.unit !== "enemy" || !came.has(cue.event.target.uid)) continue;
          struck++;
          const { uid } = cue.event.target;
          expect(d.rigs.get(uid)!.slot.at(m.now())).toBeCloseTo(was.get(uid)!, 0);
          expect(m.look(uid, m.now())).toMatchObject({ value: 1, alpha: 1 });
        }
        for (const uid of came) if (d.rigs.has(uid)) was.set(uid, d.rigs.get(uid)!.slot.at(m.now()));
      }
      m.settle();
    }
    expect(struck).toBeGreaterThan(0);
  });

  // Regression (2026-12-25): a step worked with his Boot, which is painted as his fist, had him run to the nearest man and lay it
  // in his chest, with no sound, no number and nobody hurt; and one done to a thing he punched.
  it.each([["the_mayors_special", "through_the_gun_car"], ["ring_the_bell", "ring_the_bell"]])("are all his fist is for: what he spends on a step of %s, he does without it", (id, step) => {
    const m = fight(id, {}, (enc, state) => {
      enc.progress.first = step as StepKey;
      enc.piles.hand = [];
      for (let i = 0; i < 2; i++) has(state, enc, "jab", "hand");
    });
    const all = legalOf(m.store.getSnapshot().obs, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 2);
    expect(m.store.press(all!.key)).toBeNull();
    const poses = new Set<string>();
    for (let i = 0; i < 1200 && m.store.getSnapshot().busy; i++) {
      m.run(16);
      poses.add(m.look("augie", m.now())!.pose);
    }
    expect(m.cues.some(({ d }) => d.cue.t === "event" && d.cue.event.e === "placed" && d.cue.event.step === step)).toBe(true);
    expect([...poses].filter((p) => /^(boot|other)/.test(p))).toEqual([]);
  });

  it("land with the cue he called it with when the card's blow falls a turn later", () => {
    let card = 0;
    const m = fight(THREE, {}, (enc, state) => {
      for (const e of enc.enemies) e.hp = e.maxHp = 90;
      enc.player.energy = 3;
      card = has(state, enc, "called_shot", "hand");
    });
    expect(m.store.press(legalOf(m.store.getSnapshot().obs, "play").find((l) => l.action.card === card)!.key)).toBeNull();
    m.settle();
    endTurnEmpty(m);
    let held: string | null = null;
    const a = m.driver()!.director.rigs.get("augie")!;
    for (let i = 0; i < 1200 && m.store.getSnapshot().busy && held === null; i++) {
      m.run(16);
      const c = m.cues.findLast(({ d }) => d.cue.t === "event" && d.cue.event.e === "hit" && d.cue.event.target.unit === "enemy");
      if (c !== undefined && c.t > m.now() - 20) held = a.holds?.thing ?? "nothing";
    }
    expect(held).toBe("cue");
  });
});

// Regression (2026-12-25): strikers and special policemen went for each other by a leap in one picture, and those whose man
// stood behind them struck at the air before them, with their back to him.
describe("a blow of theirs on one of their own row", () => {
  it("is struck by one who has run to him and has turned to him", () => {
    const m = fight("both_sides_of_the_street", {}, (enc) => {
      for (const e of enc.enemies) e.hp = e.maxHp = 200;
    });
    const d = m.driver()!.director;
    endTurnEmpty(m);
    m.settle();
    m.run(600);
    // On the second turn they have picked their men.
    const ways = new Map<number, number[]>();
    let seen = m.cues.length, struck = 0;
    endTurnEmpty(m);
    for (let i = 0; i < 2000 && m.store.getSnapshot().busy; i++) {
      m.run(16);
      for (const r of d.rigs.values()) if (typeof r.who === "number") ways.set(r.who, [...(ways.get(r.who) ?? []), m.look(r.who, m.now())?.x ?? 0]);
      for (; seen < m.cues.length; seen++) {
        const { cue } = m.cues[seen]!.d;
        if (cue.t !== "event" || cue.event.e !== "hit" || cue.event.target.unit !== "enemy" || cue.blow?.by !== "actor" || typeof cue.actor !== "number") continue;
        struck++;
        const [by, on] = [cue.actor, cue.event.target.uid];
        const [a, v] = [m.look(by, m.now())!, m.look(on, m.now())!];
        const side = d.rigs.get(by)!.side * (a.mirrored === true ? -1 : 1);
        expect([by, on, Math.sign(v.x - a.x)]).toEqual([by, on, side]);
        expect(Math.abs(v.x - a.x)).toBeLessThan(d.rigs.get(on)!.height);
        const way = ways.get(by)!;
        const from = way[0]!;
        const under = way.filter((x) => Math.abs(x - from) > 0.15 * Math.abs(a.x - from) && Math.abs(x - from) < 0.85 * Math.abs(a.x - from) && Math.sign(x - from) === Math.sign(a.x - from));
        expect([by, on, under.length > 2]).toEqual([by, on, true]);
        ways.set(by, []);
      }
    }
    expect(struck).toBeGreaterThan(1);
  });
});
