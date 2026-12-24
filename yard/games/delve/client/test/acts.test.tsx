// Every card's blow is seen (BRIEF 5.99, 2026-12-22): Wren goes where a card acts and does what it says, and no card of the
// pool comes in with nothing of its own. The Works here are the engine's, laid out by the shell's replay, and her acts
// are played on them as the stage plays them (skin/actor.ts).

import { describe, expect, it } from "vitest";
import type { Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { cues } from "../beats.tsx";
import { engine } from "../engine.tsx";
import { paceOf } from "../plays.ts";
import { planOf, type ActBeat, type Plan } from "../plan.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { DelveState } from "../shape.tsx";
import { HERO, HERO_OUT, KEY } from "../shape.tsx";
import { ACTS, SETS, moveOf } from "../skin/acts.ts";
import { Actor, type Ground } from "../skin/actor.ts";
import { INK, ramp } from "../skin.tsx";
import { modelOf } from "../skin/cast.ts";
import { MOTIONS, poseAt } from "../skin/motions.ts";
import { Model, type Raster } from "../skin/voxels.ts";
import { REST, wren, type Body } from "../skin/wren.ts";
import { firstFight } from "./first-fight.tsx";

const pool = Object.keys(game.content.cards);

describe("the table of acts", () => {
  it("has an act for every card of the pool, and none for a card the pool does not have", () => {
    expect(pool.filter((id) => !Object.hasOwn(ACTS, id)), "cards with no act in client/skin/acts.ts: give each a motion, what is in her hands, where she stands and what comes of it").toEqual([]);
    expect(Object.keys(ACTS).filter((id) => !pool.includes(id)), "acts of no card").toEqual([]);
  });

  it("does no two cards alike, and uses every motion", () => {
    const seen = new Map<string, string>();
    const alike: string[] = [];
    for (const id of pool) {
      const act = JSON.stringify(ACTS[id]);
      const twin = seen.get(act);
      if (twin !== undefined) alike.push(`${id} is ${twin}`);
      seen.set(act, id);
    }
    expect(alike).toEqual([]);
    const used = new Set(pool.map((id) => moveOf(id).motion));
    used.add(moveOf("delve_pick", true).motion);
    expect(Object.keys(MOTIONS).filter((m) => !used.has(m as keyof typeof MOTIONS))).toEqual([]);
  });

  it("has an act of its own for the fire of each card that works only once the row has fired", () => {
    const later = pool.filter((id) => cardData(game, id)?.ops.some((op) => op.op === "roll" || ("after" in op && op.after === true)));
    expect(later.length).toBeGreaterThan(0);
    expect(Object.keys(SETS).sort()).toEqual(later.sort());
  });

  it("tells every motion from every other where its blow lands", () => {
    const at = Object.entries(MOTIONS).map(([name, m]) => [name, poseAt(m, .5), poseAt(m, .3)] as const);
    const near: string[] = [];
    for (const [i, [a, hitA, upA]] of at.entries()) for (const [b, hitB, upB] of at.slice(i + 1)) {
      const far = (x: typeof hitA, y: typeof hitA) => Math.hypot(x.hx - y.hx, x.hy - y.hy, (x.ta - y.ta) / 6, x.lean - y.lean, x.y - y.y, x.gx - y.gx, x.gy - y.gy);
      if (far(hitA, hitB) + far(upA, upB) < 10) near.push(`${a} and ${b}`);
    }
    expect(near).toEqual([]);
  });
});

/** The stage's own places at his window, 1728 by 934: Wren, four blocks and two wolves. */
const wolves: Readonly<Record<string, { x: number; near: number; tall: number; wide: number }>> = { a: { x: 800, near: 720, tall: 190, wide: 240 }, b: { x: 1090, near: 1010, tall: 190, wide: 240 } };
function ground(of: (id: FigureId) => keyof typeof wolves): Ground {
  return { home: 225, tall: 300, cell: 9, spots: [136, 254, 372, 490], foe: (id) => wolves[of(id)] ?? null, foes: () => Object.values(wolves) };
}

type Seen = { readonly t: number; readonly dur: number; readonly beats: readonly Beat[] };
/** A Work of `cards` laid from block 0, as the replay delivers it. */
function work(cards: readonly string[], from: DelveState = firstFight(2734)): readonly Seen[] {
  let s = from;
  for (const card of cards) {
    const o = engine.observe(s), enc = o.inner.screen;
    if (enc.view !== "encounter") throw new Error("no fight");
    const uid = enc.hand.find((h) => h.name === card && !s.row.some((l) => l.uid === (h.uid as unknown as number)))?.uid;
    const key = o.legal.map((l) => l.key).find((k) => k.startsWith(`lay:${uid}@`));
    if (uid === undefined || key === undefined) throw new Error(`no ${card} to lay`);
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    s = r.state;
  }
  const before = engine.observe(s), r = engine.step(s, KEY.work);
  if (!r.ok) throw new Error(r.reason);
  const after = engine.observe(r.state);
  const laid = layoutReplay(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return laid.cues.map((c) => ({ t: c.at, dur: c.dur, beats: c.beats }));
}

const isWren = (who: string) => who === HERO || who === HERO_OUT;

/** Her acts over a Work, as stage.ts gives them their beats; `at` is called at every 4 ms. */
function play(seen: readonly Seen[], at: (t: number, actor: Actor) => void): Actor {
  const first = seen.flatMap((c) => c.beats.flatMap((b) => (planOf(b)?.on ?? [])))[0];
  const actor = new Actor(ground((id) => (id === first ? "a" : "b")));
  let i = 0;
  for (let t = 0; t < seen.at(-1)!.t + 3000; t += 4) {
    for (; i < seen.length && seen[i]!.t <= t; i++) {
      const c = seen[i]!, act = c.beats.find((b): b is ActBeat => planOf(b) !== null);
      if (act !== undefined) actor.begin(act.pose, act.plan, c.t, c.beats.some((b) => b.beat === "attack" && b.who === HERO && b.hits > 0) ? c.t + c.dur : null);
      else if (c.beats.some((b) => b.beat === "hit" && !isWren(b.who))) actor.landed(c.t, c.dur);
      // As the stage does (skin/stage.ts `cue`): a foe she struck may strike back.
      if (c.beats.some((b) => b.beat === "hit" && isWren(b.who))) actor.struck(c.t, true);
    }
    at(t, actor);
  }
  return actor;
}
const actsOf = (seen: readonly Seen[]) => seen.flatMap((c) => c.beats.flatMap((b) => (planOf(b) === null ? [] : [{ ...c, act: b as ActBeat }])));

describe("Wren in her row", () => {
  it("lands each blow on the frame its number shows, beside the foe it lands on, and is home at the end", () => {
    const seen = work(["Brace", "Pick", "Pick"]);
    expect(actsOf(seen).map((a) => a.act.pose)).toEqual(["delve_brace", "delve_pick", "delve_pick"]);
    const blows = seen.filter((c) => c.beats.some((b) => b.beat === "hit" && !isWren(b.who)));
    expect(blows.length).toBe(2);
    let landed = 0;
    const actor = play(seen, (t, a) => {
      for (const b of blows) {
        if (t < b.t || t - 4 >= b.t) continue;
        landed++;
        expect(a.act(b.t)?.at).toBe(.5);
        expect(a.act(b.t - 30)?.at).toBeLessThan(.5);
        // Within the reach of what she holds.
        expect(Math.abs(a.x(b.t) - wolves["a"]!.near)).toBeLessThan(26 * 9);
      }
    });
    expect(landed).toBe(2);
    const end = seen.at(-1)!.t + 3000;
    expect(actor.busy(end)).toBe(false);
    expect(actor.moving(end)).toBe(false);
    expect(actor.x(end)).toBe(225);
    expect(actor.body(end)).toEqual(REST);
  });

  it("goes on from where she stands and how she stands when the next act cuts in, and never jumps", () => {
    let was: { readonly x: number; readonly hy: number } | null = null, farthest = 0;
    play(work(["Brace", "Pick", "Drystone Wall", "Pick"]), (t, a) => {
      const now = { x: a.x(t), hy: a.body(t).hy };
      if (was !== null) {
        farthest = Math.max(farthest, Math.abs(now.x - was.x));
        expect(Math.abs(now.hy - was.hy), `her hand at ${t}`).toBeLessThan(6);
      }
      was = now;
    });
    // 4 ms of her fastest stride, in the stage's pixels.
    expect(farthest).toBeGreaterThan(2);
    expect(farthest).toBeLessThan(40);
  });

  // Found on the joined game, 2026-12-22: Burst the Vein's hits, which come once the whole row has fired, were read as
  // the blows of the last card to fire, so a lamp held up struck every foe for ten.
  it("strikes a blow that comes after the row in the act of the card that deals it", () => {
    const s = structuredClone(firstFight(2734)), { run, screen } = s.inner;
    if (screen.screen !== "encounter") throw new Error("no fight");
    const brace = screen.enc.piles.hand.map((h) => run.deck[h.uid]!).find((c) => (c.card as string) === "delve_brace")!;
    Object.assign(brace, { card: "delve_burst" });
    Object.assign(screen.enc.mech![COURSE]!, { beyond: 3 });
    const acts = actsOf(work(["Burst the Vein", "Pick"], s)).map(({ act }) => [act.pose, act.plan.sets === true, act.plan.blows.length > 0]);
    expect(acts).toEqual([["delve_burst", true, false], ["delve_pick", false, true], ["delve_burst", false, true]]);
  });

  it("gives each act of a long row less of a way in than one of a short row", () => {
    const paces = Array.from({ length: 14 }, (_, i) => paceOf(i + 1));
    expect(paces.every((p, i) => i === 0 || p <= paces[i - 1]!)).toBe(true);
    expect(paces[0]).toBe(1);
    const lead = (cards: readonly string[]) => actsOf(work(cards)).at(-1)!.act.plan.lead;
    expect(lead(["Brace", "Drystone Wall", "Lampstone", "Pick"])).toBeLessThan(lead(["Brace", "Pick"]));
  });

  it("swings a card that fires again, again, where she stands", () => {
    const plan = (nth: number): Plan => ({ spot: 1, lead: 170, on: ["w"], blows: ["w"], digs: 0, metal: null, nth, stood: false, then: null });
    const actor = new Actor(ground(() => "a"));
    actor.begin("delve_pick", plan(1), 0, 300);
    actor.landed(300, 280);
    const there = actor.x(320), down = actor.body(320).hy;
    actor.begin("delve_pick", plan(2), 330, 500);
    expect(Math.abs(actor.x(420) - there)).toBeLessThan(9);
    expect(actor.body(430).hy).toBeGreaterThan(down + 5);
    expect(actor.act(500)?.at).toBe(.5);
  });

  it("leans on her pick through the foes' turn after Is That All?, till a blow gets to her or her next turn", () => {
    const lay = (then: (a: Actor) => void) => {
      const actor = new Actor(ground(() => "a")), one = { spot: 1, lead: 270, on: [], blows: [], digs: 0, metal: null, nth: 1, stood: false, then: null } as const;
      actor.begin("delve_isthatall", one, 0, null);
      then(actor);
      return actor;
    };
    const leans = lay((a) => a.yawns(2000));
    expect(leans.busy(1500)).toBe(false);
    expect([leans.stance(1500), leans.stance(3000)]).toEqual([leans.stance(1900), leans.stance(1900)]);
    expect(leans.stance(1500)).not.toEqual(REST);
    expect(leans.hands(1500).lead).toMatchObject({ kind: "pick", size: 1.75 });
    for (const up of [lay((a) => a.straightens(2000)), lay((a) => a.rest(2000))]) {
      expect(up.poses(1999)).toBe(true);
      expect(up.stance(2600)).toBe(REST);
    }
  });

  // Regression (2026-12-22, seen at the Den Mother): she was over her and away as the snap came, which bit at nobody.
  it("stays by a foe that strikes back at her until that has landed, and then goes on", () => {
    const at = (answered: boolean) => {
      const actor = new Actor(ground(() => "a"));
      actor.begin("delve_pick", { spot: 1, lead: 300, on: ["w"], blows: ["w"], digs: 0, metal: null, nth: 1, stood: false, then: null, ...(answered ? { answered } : {}) }, 0, 300);
      actor.landed(300, 280);
      const there = actor.x(300), waits = actor.x(700);
      actor.struck(900, true);
      return { stays: Math.abs(waits - there) < 1, home: actor.x(2400), over: !actor.busy(2400) };
    };
    expect(at(true)).toEqual({ stays: true, home: 225, over: true });
    expect(at(false)).toEqual({ stays: false, home: 225, over: true });
  });

  // Regression (2026-12-22, seen at the Standing Stones): she ran past the Stone she had struck, to where the next had stood.
  it("goes on to where her next foe stands once the ring has turned, not to where it stood as her blow landed", () => {
    const way = (told: number) => {
      let next: keyof typeof wolves = "b";
      const on = () => ground((id) => (id === "w" ? "a" : next)), actor = new Actor(on());
      actor.begin("delve_pick", { spot: 1, lead: 300, on: ["w"], blows: ["w"], answered: true, digs: 0, metal: null, nth: 1, stood: false, then: { card: "delve_pick", spot: 2, digs: false, sets: false, on: "v" } }, 0, 300);
      actor.landed(300, 240);
      const there = actor.x(300);
      actor.answered(540);
      next = "a";
      actor.aim(on(), told);
      return Array.from({ length: 40 }, (_, i) => Math.round(Math.abs(actor.x(told + i * 20) - there)));
    };
    expect(way(560)).toEqual(Array(40).fill(0));
    // A slow page is told a moment after she has set off: she turns back.
    expect(way(690).at(-1)).toBe(0);
  });

  it("goes home when a replay ends early, whatever was still to come", () => {
    const actor = new Actor(ground(() => "a"));
    actor.begin("delve_pick", { spot: 1, lead: 300, on: ["w"], blows: ["w", "w"], digs: 0, metal: null, nth: 1, stood: false, then: null }, 0, 300);
    actor.landed(300, 280);
    actor.rest(400);
    expect(actor.busy(2000)).toBe(false);
    expect(actor.x(2000)).toBe(225);
  });
});

describe("her body in motion", () => {
  // The act is stood by her own place, which her idle picture shares: a body at rest that stood otherwise would jump as
  // each act began and ended.
  it("stands at rest where her idle picture has her", () => {
    const m = new Model();
    wren(m, REST, { lead: { kind: "pick" }, off: null });
    const idle = modelOf("hero", "idle").stand(true), rest = m.stand(true);
    expect(Math.abs(idle.y - rest.y)).toBeLessThanOrEqual(1);
    expect(Math.abs((idle.raster.h - idle.y) - (rest.raster.h - rest.y))).toBeLessThanOrEqual(3);
    expect(Math.abs(idle.x - rest.x)).toBeLessThanOrEqual(4);
  });
});

// The first stranger who played Delve! took Wren for a man (2026-12-23): a dark block stood under her nose, her scarf
// covered her chin and her hair was one box. She is drawn twice, standing and in motion, and is read as herself in both.
describe("Wren is read as a young woman who digs", () => {
  const body = (p: Partial<Body>) => {
    const m = new Model();
    wren(m, { ...REST, ...p }, { lead: { kind: "pick" }, off: null });
    return m.stand(true).raster;
  };
  const drawn: readonly (readonly [string, Raster])[] = [
    ...["idle", "attack", "hit", "recover"].map((p) => [p, modelOf("hero", p).stand(true).raster] as const),
    ["in motion", body({})],
  ];
  const cells = (r: Raster, ink: string) => {
    const inks = new Set(ramp(ink));
    return r.pixels.flatMap((p, i) => (inks.has(p) ? [{ x: i % r.w, y: Math.floor(i / r.w) }] : []));
  };

  it.each(drawn)("has a small mouth on her bare face, and her chin under it (%s)", (_, r) => {
    const skin = new Set(ramp(INK.skin)), lips = new Set(ramp(INK.lips)), mouth = cells(r, INK.lips);
    expect(mouth.length).toBeGreaterThan(0);
    expect(mouth.length).toBeLessThanOrEqual(4);
    for (const { x, y } of mouth) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
      const beside = r.pixels[(y + dy) * r.w + x + dx]!;
      expect(skin.has(beside) || lips.has(beside), `beside her mouth at ${x + dx} ${y + dy}`).toBe(true);
    }
    const [red, green] = [1, 3].map((at) => parseInt(INK.lips.slice(at, at + 2), 16));
    expect(red, "a warm red-brown, and no hair's brown").toBeGreaterThan(green! * 1.6);
  });

  it.each(drawn)("has a braid that hangs beside her face to below her chin (%s)", (_, r) => {
    const mouth = cells(r, INK.lips), chin = Math.max(...mouth.map((c) => c.y)) + 1, cheek = Math.min(...mouth.map((c) => c.x));
    const hangs = cells(r, INK.braid).filter((c) => c.y > chin && c.x < cheek);
    expect(Math.max(...hangs.map((c) => c.y)) - chin).toBeGreaterThanOrEqual(3);
    expect(hangs.length).toBeGreaterThanOrEqual(12);
  });

  it("swings her braid with her scarf", () => {
    const tip = (r: Raster) => Math.max(...cells(r, INK.braid).map((c) => c.y)) - Math.max(...cells(r, INK.lips).map((c) => c.y));
    expect(tip(body({ s1: REST.s1 - 60, s2: REST.s2 - 60 }))).toBeLessThan(tip(body({})) - 2);
  });
});
