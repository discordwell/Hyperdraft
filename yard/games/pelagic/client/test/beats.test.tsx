// Pelagic's cue table (beats.tsx), laid out by the shell's own replay timeline (packages/shell/src/stage/timeline.ts)
// over real steps of the client's engine from the scripted frames: a card's blow winds up before the hit it is owed; at a
// turn's end her strikers go in together and all of it lands at once, on the kin or the hunter the engine says; each strike
// of the hunt's runs down its lane before whoever stands in it takes it; and whoever goes is seen to go. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/beats.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey, Beat, FrameRecord } from "../../../../packages/shell/src/game.ts";
import { MOMENT_TAG } from "../../../../packages/shell/src/page.ts";
import { Strikes } from "../../../../packages/shell/src/stage/beats.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { frames, proposedKey } from "../facts.tsx";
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

/** A fight played on by a plain policy (a scry's first answer, a play with no foe, then one at a foe, then her fish where the fall proposes, then END TURN), while it lasts. */
function fightSteps(s0: PgState, n: number): Step[] {
  const out: Step[] = [];
  let s = s0;
  for (let i = 0; i < n && s.inner.screen.screen === "encounter"; i++) {
    const o = engine.observe(s);
    const legal = engine.legal(o);
    const pack = (t: string) => legal.filter((l) => l.action.t === "pack" && l.action.action.t === t);
    const plays = pack("play");
    const key = pack("scryPlace")[0]?.key ?? plays.find((l) => !/:e\d+$/.test(l.key))?.key ?? plays[0]?.key ?? proposedKey(o) ?? o.turn?.end.key ?? null;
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
    for (const st of walks) {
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

type Own = Extract<Beat, { readonly beat: "own" }>;
const own = (st: Step): { readonly i: number; readonly b: Own }[] => beats(st.laid).flatMap((x) => (x.b.beat === "own" ? [{ i: x.i, b: x.b }] : []));

describe("a turn's end", () => {
  const ends = walks.filter((st) => st.key.startsWith("endTurn:"));

  it("sends her strikers in together, and lands all of it at once, each on the foe the engine says and for what it says", () => {
    let clashes = 0;
    let together = 0;
    for (const st of ends) {
      const ev = eventsOf(st);
      const met = ev.flatMap((e) => (e.e === "mech" && (e.ev === "strike" || e.ev === "block") && e.about?.block !== undefined && e.about.foe !== undefined ? [`${FIG.follower(e.about.block)} on ${FIG.foe(e.about.foe as number)}`] : []));
      const lunges = own(st).filter((x) => x.b.move === "lunge");
      const lands = own(st).filter((x) => x.b.move === "land");
      expect(lands.map((x) => `${x.b.who} on ${x.b.to}`), st.key).toEqual(met);
      expect([...new Set(met.map((x) => x.split(" ")[0]))].sort(), st.key).toEqual(lunges.map((x) => x.b.who).sort());
      if (met.length === 0) continue;
      clashes++;
      if (lunges.length > 1) together++;
      expect(new Set(lunges.map((x) => x.i)).size, `${st.key}: one cue for them all`).toBe(1);
      expect(new Set(lands.map((x) => x.i)).size, `${st.key}: one cue for all that lands`).toBe(1);
      const a = st.laid[lunges[0]!.i]!;
      const b = st.laid[lands[0]!.i]!;
      expect(b.at, `${st.key}: they have come in as it lands`).toBe(a.at + a.dur);
      // The hunter's life falls as it lands, and not before.
      const hunter = st.before.screen.view === "encounter" ? st.before.screen.enemies.find((e) => lands.some((x) => x.b.to === FIG.foe(e.uid as number)) && !(mechOf(st.before)!.fall.kin.some((k) => k.uid === (e.uid as number)))) : undefined;
      if (hunter === undefined) continue;
      const hp = (c: Laid<Shape>) => c.view.encounter?.enemies.find((e) => e.uid === hunter.uid)?.hp ?? 0;
      const falls = st.laid.find((c) => c.at >= a.at && hp(c) < hunter.hp);
      expect(falls === undefined || falls.at >= b.at, st.key).toBe(true);
    }
    expect(clashes).toBeGreaterThan(20);
    expect(together).toBeGreaterThan(5);
  });

  it("runs each strike of the hunt's down its lane before whoever stands in it takes it, and lands nothing a guard or the ink stopped on Maren", () => {
    let guards = 0;
    let reached = 0;
    for (const st of ends) {
      const moves = own(st);
      for (const c of st.laid) {
        if (c.cue.t !== "event") continue;
        const e = c.cue.event;
        const mine = c.beats.flatMap((b) => (b.beat === "own" ? [b] : []));
        if (e.e === "mech" && e.ev === "guard" && e.about?.block !== undefined) {
          expect(mine).toContainEqual(expect.objectContaining({ move: "struck", who: FIG.follower(e.about.block), to: FIG.foe(e.about.foe as number), n: e.n }));
          guards++;
        }
        if (e.e === "hit" && e.target.unit === "player") {
          const past = e.amount - (e.taken ?? 0) - e.absorbed;
          expect(mine.filter((b) => b.move === "struck").map((b) => b.n), st.key).toEqual(past > 0 ? [past] : []);
          if (past > 0) reached++;
        }
      }
      for (const x of moves.filter((q) => q.b.move === "struck")) expect(moves.some((q) => q.i < x.i && q.b.move === "wind" && q.b.who === x.b.to), `${st.key}: ${x.b.to} drew back first`).toBe(true);
    }
    expect(guards + reached).toBeGreaterThan(20);
  });

  it("shows whoever goes to go, and what each eats, over every walked fight", () => {
    const faults: string[] = [];
    let gone = 0;
    let eaten = 0;
    for (const st of walks) {
      if (st.after.screen.view !== "encounter" || st.before.screen.view !== "encounter") continue;
      const b = beats(st.laid).map((x) => x.b);
      const fol = (o: PgObs) => new Set((mechOf(o)?.fall.followers ?? []).map((f) => FIG.follower(f.id)));
      const foes = (o: PgObs) => new Set(o.screen.view === "encounter" ? o.screen.enemies.map((e) => FIG.foe(e.uid as number)) : []);
      for (const [was, now] of [[fol(st.before), fol(st.after)], [foes(st.before), foes(st.after)]] as const) for (const id of was) if (!now.has(id)) {
        gone++;
        if (!b.some((x) => (x.beat === "defeat" && x.who === id) || (x.beat === "own" && (x.move === "die" || x.move === "fell") && x.who === id))) faults.push(`${st.key}: ${id} goes and is not seen to`);
      }
      const ate = eventsOf(st).reduce((n, e) => n + (e.e === "mech" && (e.ev === "eat" || e.ev === "gulp" || e.ev === "hunt-eats") ? e.n : 0), 0);
      expect(own(st).filter((x) => x.b.move === "eat").reduce((n, x) => n + (x.b.n ?? 0), 0), st.key).toBe(ate);
      eaten += ate;
    }
    expect(gone).toBeGreaterThan(5);
    expect(eaten).toBeGreaterThan(5);
    expect(faults).toEqual([]);
  });
});

describe("a card played", () => {
  it("flies once, from the hand to the floor (a follower) or the sources (a source)", () => {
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
