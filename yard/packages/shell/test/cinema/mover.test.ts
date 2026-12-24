// A figure in a move of its own, as the 3D stage draws it (cinema/scene.tsx `mover`): it lands on the one it strikes as
// the blow lands, and it is never somewhere else from one frame to the next, whatever ends its move.

import { BoxGeometry, Group, Mesh, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import type { Cast as Figure } from "../../src/cinema/scene.tsx";
import { mover } from "../../src/cinema/scene.tsx";
import type { Log } from "../../src/game.ts";
import type { Act } from "../../src/stage/director.ts";
import { HOME_MS } from "../../src/stage/director.ts";
import { FOES, goes, heroOf, landings, play } from "../stage/acts-fixture.ts";
import type { FxEvent } from "../stage/fixture.ts";
import type { Mounted } from "../stage/stage-harness.ts";
import { mount } from "../stage/stage-harness.ts";

/** A figure that hops onto whom it strikes and back, by its root. */
function hopper(name = "hop"): Figure {
  const root = new Group();
  return {
    root,
    plays: (n) => (n === name ? "goes" : false),
    animate(_time, _attack, _hit, act) {
      if (!act?.to) return;
      const out = act.at < 0.5 ? act.at * 2 : 2 - act.at * 2;
      root.position.set(act.to.across * out, (act.to.up + act.to.tall) * out + Math.sin(out * Math.PI) * 0.4, 0);
      root.rotation.z = -out * 2;
    },
  };
}

/** Where a figure is drawn, in px of the stage at 1440 wide, on every frame of a play. */
function drawn(m: Mounted, log: Log<FxEvent>, figure: Figure = hopper(), frame = 8): { readonly t: number; readonly x: number; readonly up: number }[] {
  const moves = mover(figure);
  const out: { t: number; x: number; up: number }[] = [];
  const draw = () => {
    const d = m.driver.director, r = heroOf(m), t = m.now(), act = d.actAt(r, t);
    moves.animate(t / 1000, 0, 0, act && moves.plays(act.name) ? act : null, d.awayAt(r, t));
    moves.bob.updateMatrixWorld(true);
    const at = figure.root.getWorldPosition(new Vector3());
    out.push({ t, x: at.x * r.height + r.lunge.at(t), up: at.y * r.height });
  };
  m.play(log);
  draw();
  for (let i = 0; i < 2000 && (m.replayer.busy() || m.driver.director.moving(m.now())); i++) {
    m.run(frame, frame);
    draw();
  }
  return out;
}
const at = (p: readonly { readonly t: number }[], t: number) => p.findIndex((x) => x.t >= t);
/** The furthest a figure went in one frame. */
const step = (p: readonly { readonly x: number; readonly up: number }[]) => Math.max(...p.slice(1).map((q, i) => Math.hypot(q.x - p[i]!.x, q.up - p[i]!.up)));

describe("a figure that moves", () => {
  it("lands on the head of the one it strikes on the frame its blow lands, and is home as the page rests", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const path = drawn(m, play(["e2"], { hold: 400 }), hopper(), 1);
    const on = path[at(path, landings(m)[0]!)]!;
    expect(on.x).toBeCloseTo(1020 - 400, 0);
    expect(on.up).toBeCloseTo(590 - 560 + 340, 0);
    expect(path.at(-1)).toMatchObject({ x: 0, up: 0 });
  });

  it("is brought home, never dropped there, when a hit cuts its move", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const path = drawn(m, play(["e2", "e2"], { hold: 400, between: [{ e: "hurt", who: "hero", amount: 3 }] }));
    const cut = m.cues.find((c) => c.d.beats.some((b) => b.beat === "hit" && b.who === "hero"))!.t;
    const i = at(path, cut);
    expect(path[i]!.x).toBeGreaterThan(500);
    // The whole way home over its time, at no more than an eased glide's pace.
    expect(step(path.slice(i - 1))).toBeLessThan((Math.hypot(620, 370) * 1.6 * 8) / HOME_MS);
    expect(path[at(path, cut + HOME_MS)]).toMatchObject({ x: expect.closeTo(0, 0), up: expect.closeTo(0, 0) });
    // The blow still to come lands without it: it does not leave its place again.
    for (const p of path.slice(at(path, cut + HOME_MS))) expect(Math.abs(p.x)).toBeLessThan(1);
  });

  it("goes on from where it is when another move cuts in, and is on its foe as that one's blow lands", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const path = drawn(m, [...play(["e3"], { hold: 400 }), ...play(["e1"], { hold: 300 })]);
    const [, second] = landings(m);
    expect(step(path)).toBeLessThan(75);
    expect(path[at(path, second!)]!.x).toBeCloseTo(860 - 400, 0);
  });

  it("is a still of its middle with motion off, and home at once", () => {
    const m = mount(FOES, { env: { plays: goes }, motion: "reduced" });
    const path = drawn(m, play(["e1", "e3"]));
    const [first, second] = landings(m);
    expect(new Set(path.map((p) => Math.round(p.x)))).toEqual(new Set([0, 860 - 400, 1180 - 400]));
    expect(path[at(path, first!)]!.x).toBeCloseTo(860 - 400, 6);
    expect(path[at(path, second!)]!.x).toBeCloseTo(1180 - 400, 6);
    expect(path.at(-1)!.x).toBe(0);
  });
});

describe("a figure the shell carries", () => {
  it("stands where it stood when its root was set as it was built, under the shell's own bob", () => {
    const root = new Group();
    root.position.set(0.25, 3, -1);
    const moves = mover({ root, animate: () => {} });
    moves.animate(0, 0, 0, null, 0);
    expect(root.position.toArray()).toEqual([0.25, 0, -1]);
    expect(root.parent).toBe(moves.bob);
  });

  it("is left to itself where it comes home by itself: its own way home is not drawn twice", () => {
    let x = 0;
    const root = new Group();
    const moves = mover({ root, plays: () => true, animate: () => [x, 0] });
    const act: Act = { name: "spin", began: 5, at: 0.4, to: null, blows: { landed: 0, of: 0, next: 0 } };
    x = 1;
    expect(moves.animate(0, 0, 0, act, 0)).toEqual([1, 0]);
    x = 0.97;
    expect(moves.animate(0, 0, 0, null, 0.99)).toEqual([0.97, 0]);
    x = 0.5;
    expect(moves.animate(0, 0, 0, null, 0.5)).toEqual([0.5, 0]);
  });

  it("stands whole in its place as a move ends that it was in when it was built and does not have", () => {
    const root = new Group();
    const moves = mover({ root, animate: () => {} });
    const act: Act = { name: "surfaces", began: 5, at: 0, to: null, blows: { landed: 0, of: 0, next: 0 } };
    moves.animate(0, 0, 0, act, 0);
    moves.animate(0, 0, 0, null, 0);
    moves.animate(0, 0, 0, null, 0.8);
    expect([...root.position.toArray(), ...root.scale.toArray()]).toEqual([0, 0, 0, 1, 1, 1]);
  });

  // Regression (2026-12-23): where a page stood still for the whole of a move, the way home from it was divided by the
  // none left of the one before, and the figure was drawn nowhere until it was over.
  it("stands in its place after a move that began and ended between two frames", () => {
    const m = mount(FOES, { env: { plays: goes } });
    const moves = mover(hopper());
    const draw = () => {
      const d = m.driver.director, r = heroOf(m), act = d.actAt(r, m.now()), away = d.awayAt(r, m.now());
      return { act, away, at: moves.animate(m.now() / 1000, 0, 0, act, away) };
    };
    // One is seen to begin, and is over and home by the next frame.
    m.play(play(["e2"]));
    while (draw().act === null) m.run(8, 8);
    while (m.replayer.busy() || m.driver.director.moving(m.now())) m.run(8, 8);
    expect(draw()).toMatchObject({ act: null, away: 0, at: [0, 0] });
    // The next is not seen at all: the frame after it finds the figure on its way home.
    m.play(play(["e1"]));
    const missed = () => ({ act: m.driver.director.actAt(heroOf(m), m.now()), away: m.driver.director.awayAt(heroOf(m), m.now()) });
    while (missed().act === null) m.run(8, 8);
    while (missed().act !== null) m.run(8, 8);
    const seen = draw();
    expect(seen.away).toBeGreaterThan(0);
    expect(seen.at.map((x) => x + 0)).toEqual([0, 0]);
  });
});

// Regression (2026-12-24): a hand built with her and out of sight above her made her measure three times her height, and the
// light of a blow from afar stood before her, at the fingertips of whoever struck.
describe("how high a figure is", () => {
  it("is what is seen of it, and not what is built with it and kept out of sight", () => {
    const root = new Group(), body = new Mesh(new BoxGeometry(0.4, 1, 0.4)), later = new Mesh(new BoxGeometry(1, 1, 1));
    later.position.y = 3;
    later.visible = false;
    root.add(body, later);
    expect(mover({ root, animate: () => {} }).body).toEqual({ low: -0.5, high: 0.5 });
  });
});
