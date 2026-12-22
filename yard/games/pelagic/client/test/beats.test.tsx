// Pelagic's cue table (beats.tsx), laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts)
// over real steps of the client's engine from the scripted frames: each figure steps in to strike and its victim reacts
// (an attack on a cue before the hit it is owed, so the replay holds that cue while the figure winds up; ask
// T7-template-beats), the followers striking at a turn's end one after another, a strike a follower guards landing on the
// follower, and nothing popping in or out: a follower joins from Maren's side, a kin arrives from the foes', a follower
// that dies goes under. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/beats.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, Beat, FrameRecord } from "../../../../packages/shell/src/game.ts";
import { MOMENT_TAG } from "../../../../packages/shell/src/page.ts";
import { Strikes } from "../../../../packages/shell/src/stage/beats.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { frames } from "../facts.tsx";
import type { PgObs, PgState, Shape } from "../shape.tsx";
import { FIG, ZONE, mechOf } from "../shape.tsx";

type Step = { readonly key: string; readonly before: PgObs; readonly after: PgObs; readonly laid: readonly Laid<Shape>[]; readonly state: PgState };

const all = frames.scripted();
const frame = (id: string): FrameRecord => {
  const f = all.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};

/** One step by key, its replay laid out at light motion, at Normal, as the page plays it. */
function stepLaid(s: PgState, key: string): Step {
  const before = engine.observe(s);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  const shown = engine.shown(r.log, before, after);
  const laid = layoutReplay<Shape>(engine.present(s), { shown, panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
  return { key, before, after, laid, state: r.state };
}

/** A fight played on by a plain policy (a scry's first answer, a play with no foe, then one at a foe, then END TURN), while it lasts. */
function fightSteps(s0: PgState, n: number): Step[] {
  const out: Step[] = [];
  let s = s0;
  for (let i = 0; i < n && s.inner.screen.screen === "encounter"; i++) {
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const pack = (t: string) => legal.filter((l) => l.action.t === "pack" && l.action.action.t === t);
    const plays = pack("play");
    const key = pack("scryPlace")[0]?.key ?? plays.find((l) => !/:e\d+$/.test(l.key))?.key ?? plays[0]?.key ?? o.turn?.end.key ?? null;
    if (key === null) break;
    const st = stepLaid(s, key);
    out.push(st);
    s = st.state;
  }
  return out;
}

/** Every beat of a replay with the place of its cue, in the order laid. */
const beats = (laid: readonly Laid<Shape>[]): { readonly i: number; readonly b: Beat }[] => laid.flatMap((c, i) => c.beats.map((b) => ({ i, b })));
const momentKey = (f: FrameRecord): string => f.tags.find((t) => t.startsWith(`${MOMENT_TAG}:`))!.slice(MOMENT_TAG.length + 1);
const eventsOf = (st: Step) => st.laid.flatMap((c) => (c.cue.t === "event" ? [c.cue.event] : []));

/** The fights the walks play: the first turn of every case the frames hold, and the turn's end with followers striking. */
const walks: Step[] = all.filter((f) => /^encounter-[a-z0-9_]+$/.test(f.id)).flatMap((f) => fightSteps(f.save as PgState, 60));

describe("an attack", () => {
  it("is set on a cue before the hit it is owed, and every hit it is owed lands, over every walked fight", () => {
    const faults: string[] = [];
    let attacks = 0;
    for (const st of [...walks, stepLaid(frame("fight-strike-light").save as PgState, momentKey(frame("fight-strike-light")))]) {
      const strikes = new Strikes();
      const owed = new Map<string, { at: number; hits: number; landed: number }>();
      for (const { i, b } of beats(st.laid)) {
        if (b.beat === "attack") {
          strikes.attack(b);
          if (b.hits > 0) {
            attacks++;
            owed.set(b.who, { at: i, hits: b.hits, landed: 0 });
          }
        }
        if (b.beat !== "hit") continue;
        const by = strikes.hit(b.who);
        if (by === null) continue;
        const a = owed.get(by.who)!;
        a.landed++;
        if (a.landed === 1 && i <= a.at) faults.push(`${st.key}: ${by.who}'s attack is on the cue of its first hit on ${b.who}`);
      }
      for (const [who, a] of owed) if (a.landed !== a.hits) faults.push(`${st.key}: ${who}'s attack is owed ${a.hits} hits and lands ${a.landed}`);
    }
    expect(attacks).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it("winds up: the replay holds its cue until its first hit lands", () => {
    const f = frame("encounter-boss_1-blow-light");
    const st = stepLaid(f.save as PgState, momentKey(f));
    const attack = st.laid.find((c) => c.beats.some((b) => b.beat === "attack" && b.who === FIG.hero))!;
    const hit = st.laid.find((c) => c.seq > attack.seq && c.beats.some((b) => b.beat === "hit"))!;
    expect(attack.dur).toBeGreaterThan(0);
    expect(attack.at + attack.dur).toBe(hit.at);
  });
});

describe("the followers striking at a turn's end", () => {
  it("each wind up on a cue of their own, one after another, and bite the foe their strike lands on", () => {
    const f = frame("fight-strike-light");
    const st = stepLaid(f.save as PgState, momentKey(f));
    const ev = eventsOf(st);
    const struck = ev.flatMap((e) => (e.e === "mech" && (e.ev === "strike" || e.ev === "block") && e.about?.block !== undefined ? [FIG.follower(e.about.block)] : []));
    expect(struck.length).toBeGreaterThan(0);
    const attacks = beats(st.laid).filter((x) => x.b.beat === "attack" && x.b.who.startsWith("f"));
    expect(attacks.map((x) => (x.b as { who: string }).who)).toEqual(struck);
    expect(new Set(attacks.map((x) => x.i)).size).toBe(attacks.length);
    for (const x of attacks) expect((x.b as { swing: string }).swing).toBe("bite");
  });
});

describe("a strike a follower guards", () => {
  it("lands on the follower with what it took, and nothing of it on Maren", () => {
    const guarded = walks.filter((st) => eventsOf(st).some((e) => e.e === "mech" && e.ev === "guard"));
    expect(guarded.length).toBeGreaterThan(0);
    for (const st of guarded) {
      const laid = st.laid;
      for (const c of laid) {
        if (c.cue.t !== "event") continue;
        const e = c.cue.event;
        if (e.e === "mech" && e.ev === "guard" && e.about?.block !== undefined) {
          expect(c.beats).toContainEqual(expect.objectContaining({ beat: "hit", who: FIG.follower(e.about.block), amount: e.n }));
          // The foe's attack aims at the follower that took it.
          const act = laid.find((x) => x.cue.t === "block" && x.cue.edge === "start" && x.cue.block.block === "enemyAct" && x.cue.block.children.includes(e))!;
          expect(act.beats.find((b) => b.beat === "attack")).toMatchObject({ at: expect.arrayContaining([FIG.follower(e.about.block)]) });
        }
        if (e.e === "hit" && e.target.unit === "player" && (e.taken ?? 0) >= e.amount && e.absorbed === 0) expect(c.beats.filter((b) => b.beat === "hit")).toEqual([]);
      }
    }
  });
});

describe("tapping", () => {
  it("is seen as it happens: whoever the step leaves tapped lies over last, each follower that struck, ate or tended lies over and stands up, over every walked fight", () => {
    const faults: string[] = [];
    let kin = 0;
    let followers = 0;
    for (const st of walks) {
      const last = new Map<string, boolean>();
      const over = new Set<string>();
      for (const { b } of beats(st.laid)) {
        if (b.beat !== "turned") continue;
        last.set(b.who, b.over);
        if (b.over) over.add(b.who);
      }
      const was = mechOf(st.before)?.fall ?? null;
      const now = mechOf(st.after)?.fall ?? null;
      if (was === null || now === null) continue;
      // The stage at the step's end, by its beats from where it stood, is what the module says is tapped.
      for (const k of now.kin) {
        const stood = was.kin.find((x) => x.uid === k.uid)?.tapped ?? false;
        if ((last.get(FIG.foe(k.uid)) ?? stood) !== k.tapped) faults.push(`${st.key}: ${k.name} ${k.uid} is ${k.tapped ? "" : "un"}tapped and its beats leave it otherwise`);
        if (last.get(FIG.foe(k.uid)) === true) kin++;
      }
      for (const f of now.followers) if ((last.get(FIG.follower(f.id)) ?? false) !== f.tapped) faults.push(`${st.key}: follower ${f.id} is left lying over`);
      const order = st.key.startsWith("endTurn:") ? st.key.slice("endTurn:".length).split(";")[0]!.split(",") : [];
      for (const x of order) {
        const m = /^(\d+):[set]$/.exec(x);
        if (m === null || !now.followers.some((f) => f.id === Number(m[1]))) continue;
        if (!over.has(FIG.follower(Number(m[1])))) faults.push(`${st.key}: follower ${m[1]} acted and never lay over`);
        else followers++;
      }
    }
    expect(faults).toEqual([]);
    expect(Math.min(kin, followers)).toBeGreaterThan(0);
  });
});

describe("nothing pops in or out", () => {
  it("a follower joins from Maren's side, a kin arrives from the foes', and each that goes falls, over every walked fight", () => {
    const faults: string[] = [];
    let joined = 0;
    for (const st of walks) {
      if (st.after.screen.view !== "encounter" || st.before.screen.view !== "encounter") continue;
      const b = beats(st.laid).map((x) => x.b);
      const fol = (o: PgObs) => new Set((mechOf(o)?.fall.followers ?? []).map((f) => FIG.follower(f.id)));
      const foes = (o: PgObs) => new Set(o.screen.view === "encounter" ? o.screen.enemies.map((e) => FIG.foe(e.uid as number)) : []);
      for (const [was, now, side] of [[fol(st.before), fol(st.after), "left"], [foes(st.before), foes(st.after), "right"]] as const) {
        for (const id of now) {
          if (was.has(id)) continue;
          if (side === "left") joined++;
          if (!b.some((x) => x.beat === "arrive" && x.who === id && x.from === side)) faults.push(`${st.key}: ${id} comes in with no arrival from the ${side}`);
        }
        for (const id of was) if (!now.has(id) && !b.some((x) => x.beat === "defeat" && x.who === id)) faults.push(`${st.key}: ${id} goes with no defeat`);
      }
    }
    expect(joined).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });

  it("a card played flies once, from the hand to the floor (a follower) or the sources (a source)", () => {
    const played = walks.filter((st) => /^play:\d+$/.test(st.key) && st.before.screen.view === "encounter");
    const zones = new Set<string>();
    for (const st of played) {
      const uid = Number(st.key.slice("play:".length));
      const flights = beats(st.laid).filter((x) => x.b.beat === "card" && x.b.uid === uid).map((x) => x.b as { from: string; to: string });
      expect(flights.length, st.key).toBe(1);
      expect(flights[0]!.from).toBe(ZONE.hand);
      zones.add(flights[0]!.to);
    }
    expect([...zones]).toEqual(expect.arrayContaining([ZONE.floor, ZONE.sources]));
  });
});
