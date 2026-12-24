// The end of a hunt in the water (ends.ts, board/end.ts): every hunter goes down its own way and lies whole on the page,
// however fast it is told. From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/end.test.tsx

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { FIGHTS } from "../../content/keys.ts";
import { payloadText } from "../../mechanics/types.ts";
import { Water } from "../../test/helpers/water.ts";
import { cues } from "../beats.tsx";
import { boardOf } from "../board/board.ts";
import { figureOfActor } from "../board/draw.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { engine } from "../engine.tsx";
import { goesOf } from "../ends.ts";
import type { PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { DESK, modelOf } from "./told.ts";

const hunted = (hunt: string, floor: readonly string[]): PgState => ({ inner: new Water({ hunt, floor, health: 2 }).state, draft: NO_DRAFT, spending: false });

/** The hunter of a fight beaten, with its end told in so many seconds, and the water that long after. */
function beaten(hunt: string, secs: number, calm: boolean) {
  const m = modelOf(hunted(hunt, ["rockfish"]));
  const b = boardOf(m)!;
  const s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
  s.calm = calm;
  s.telling = () => true;
  s.settle();
  s.set({ ...b, playing: true, planning: false, hunter: { ...b.hunter!, hp: 0 } });
  s.play({ beat: "own", move: "fell", who: b.hunter!.fig, ms: 1000 * secs }, secs);
  if (calm) s.settle();
  else for (let at = 0; at < secs; at += 0.016) s.step(0.016);
  return { s, a: s.actor(b.hunter!.fig)!, goes: goesOf(b.hunter!.foe.enemy as string) };
}

describe("a beaten hunter", () => {
  it.each(FIGHTS.map((f) => f.key))("lies where its own way takes it, whole on the page: %s", (hunt) => {
    const slow = beaten(hunt, 1.6, false);
    const { m } = slow.s;
    expect(slow.a.gone).toBe(false);
    expect(slow.a.x - slow.a.w * 0.5).toBeGreaterThan(m.W * 0.45);
    expect(slow.a.x + slow.a.w * 0.5).toBeLessThan(m.W + 40);
    if (slow.goes === "up") expect(slow.a.y).toBeLessThan(m.H * 0.2);
    else expect(slow.a.y).toBeGreaterThan(m.food.y - slow.a.h * 0.5);
    // Told four times as fast, or with motion off, it is in the same place.
    for (const q of [beaten(hunt, 0.4, false), beaten(hunt, 0.3, true)]) expect(Math.hypot(q.a.x - slow.a.x, q.a.y - slow.a.y)).toBeLessThan(20);
  });

  // Regression (2026-12-23): each of its kin made off after its end, one after another, and Gloves' page came 1.2 s late.
  it.each(["a1-first-stragglers", "boss-1b"])("begins its end with the blow that fells it, and the page waits for that alone: %s", (hunt) => {
    const before = hunted(hunt, ["grouper", "grouper", "rockfish"]);
    const fall = mechOf(engine.observe(before))!.fall;
    const draft = { orders: fall.followers.filter((f) => f.ready).map((f) => ({ follower: f.id, kind: "s" as const })), spend: [] };
    const at: PgState = { ...before, draft };
    const r = engine.step(at, `endTurn:${payloadText(draft)}` as unknown as ActionKey);
    if (!r.ok) throw new Error(r.reason);
    const [was, now] = [engine.observe(at), engine.observe(r.state)];
    expect(now.screen.view).not.toBe("encounter");
    const { cues: laid, total } = layoutReplay<Shape>(engine.present(at), { shown: engine.shown(r.log, was, now), panels: [] }, { engine, cues, obs: now, before: was, timing: { level: "light", reach: () => 0 } }, "normal");
    const all = laid.flatMap((c) => c.beats.map((b) => ({ b, at: c.at })));
    const falls = all.filter(({ b }) => b.beat === "own" && b.move === "fell");
    expect(falls).toHaveLength(1);
    const blow = all.filter(({ b, at: t }) => b.beat === "own" && b.move === "land" && t <= falls[0]!.at).at(-1)!;
    expect(falls[0]!.at - blow.at).toBeLessThanOrEqual(1);
    expect(all.filter(({ b, at: t }) => t > falls[0]!.at && b.beat === "defeat")).toEqual([]);
    // Regression (filmed 2026-12-23, all of seven hunts): it lay there for a quarter of a second, and nothing moved till the page came.
    const { b: fell } = falls[0]!, { s, a } = beaten(hunt, (fell as { readonly ms: number }).ms / 1000, false);
    expect(total - falls[0]!.at).toBeLessThanOrEqual(1000 * (a.end!.secs + a.end!.rest) + 1);
    expect(s.board.hunter!.fig).toBe((fell as { readonly who: string }).who);
  });
});

describe("the blow that ends a hunt", () => {
  // Regression (filmed 2026-12-24): told in no time of its own, it burst on the hunter while the one that struck was half the water away.
  it("lands with the one that strikes there, as any other does", () => {
    const strikes = (told: number) => {
      const m = modelOf(hunted("boss-1", ["rockfish"]));
      const b = boardOf(m)!;
      const s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
      s.telling = () => true;
      s.settle();
      s.set({ ...b, playing: true, planning: false });
      const [who, to] = [b.fish[0]!.fig, b.hunter!.fig], from = s.actor(who)!.x;
      s.play({ beat: "own", move: "lunge", who, to, ms: 330 }, 0.33);
      // The page tells it a frame or two before the water has it there.
      for (let at = 0; at < 0.28; at += 0.016) s.step(0.016);
      s.play({ beat: "own", move: "land", who, to, n: 4, ms: 1000 * told }, told);
      return { from, x: s.actor(who)!.x, hunter: s.actor(to)! };
    };
    const [last, any] = [strikes(0), strikes(0.3)];
    expect(any.x).toBeGreaterThan(any.hunter.x - any.hunter.w);
    expect(last.x).toBeCloseTo(any.x, 0);
  });
});

describe("one that will die", () => {
  it("has its cross where its body has the eye now, and one that will live asks for none", () => {
    const m = modelOf(hunted("boss-1", ["rockfish"]));
    const b = boardOf(m)!;
    const s = new Scene(b, measureOf(layoutFor(m, DESK)!.stage, false), new Map());
    s.settle();
    const him = s.actor(b.hunter!.fig)!;
    him.dead = 0;
    expect(figureOfActor(him, s).eye).toBeUndefined();
    him.dead = 1;
    expect(figureOfActor(him, s).eye).toBe(true);
  });
});
