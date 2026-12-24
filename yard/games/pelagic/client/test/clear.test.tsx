// Nothing of a hunt lies under the run's four signs: no hunter, boss or kin on a desk, and no face on a phone, as it waits
// and as its turn is played. Each is drawn as the page draws it, but its corners are asked where they are instead of painted.
// The same by a browser's own pixels, with pictures: clear.browser.ts.

import * as T from "three";
import { describe, expect, it, vi } from "vitest";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { FIGHTS } from "../../content/keys.ts";
import { payloadText } from "../../mechanics/types.ts";
import { cues } from "../beats.tsx";
import type { Board } from "../board/board.ts";
import { boardOf } from "../board/board.ts";
import { cast3d, eyeMark } from "../board/cast.ts";
import { figuresNow } from "../board/draw.ts";
import type { Measure } from "../board/measure.ts";
import { measureOf } from "../board/measure.ts";
import { Scene } from "../board/scene.ts";
import { eyeAt } from "../board/size.ts";
import { tallOf } from "../board/stand.ts";
import { engine } from "../engine.tsx";
import type { FallPayload, Model, PgState, Shape } from "../shape.tsx";
import { FIG, mechOf } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { BOXES, turnsOf } from "./every-hunt.ts";
import { modelOf } from "./told.ts";

const drawn = vi.hoisted(() => {
  // What sets the tests up has the real glass already.
  vi.resetModules();
  return { with: (_: unknown): void => {} };
});
vi.mock("../board/glass.ts", () => ({
  glass: () => ({ canvas: {}, was: null, renderer: { autoClear: false, setClearColor() {}, compile() {}, clear() {}, clearDepth() {}, render: (x: unknown) => drawn.with(x) } }),
  learn() {}, learnt: () => true, isWhole: () => true, discard() {}, sized() {}, putBy() {}, widen() {},
}));

type Cast = ReturnType<typeof cast3d>;
/** How far over the foot of the signs' row, within it, the highest of each of the hunt comes in this frame, in px; on a phone the top of its eye. */
function over(s: Scene, m: Measure, cast: Cast): readonly { readonly id: string; readonly px: number }[] {
  const all: { id: string; px: number }[] = [];
  const list = figuresNow(s).map((x) => ({ ...x, eye: true }));
  const unit = 5 / m.H, v = new T.Vector3();
  const [left, foot] = [(m.roof.x - m.W / 2) * unit, (m.H / 2 - m.roof.y) * unit];
  let i = 0;
  drawn.with = (g) => {
    // The mark of a blow is drawn after whoever has it.
    if (!(g instanceof T.Group)) return;
    const { id } = list[i++]!;
    if (id === FIG.hero || s.actor(id as never)?.side === "hers" || m.phone) return;
    let top = -Infinity;
    g.updateMatrixWorld(true);
    g.traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return;
      const at = node.geometry.getAttribute("position");
      for (let n = 0; n < at.count; n += 2) if (v.fromBufferAttribute(at, n).applyMatrix4(node.matrixWorld).x > left) top = Math.max(top, v.y);
    });
    all.push({ id, px: ((top - foot) / unit) * m.k });
  };
  cast.draw(list, m);
  if (m.phone) for (const x of list) {
    const eye = cast.marks().get(eyeMark(x.id)), r = (eyeAt(x.art)?.r ?? 0) * x.h;
    if (eye !== undefined && s.actor(x.id as never)?.side === "hunt" && eye.x + r > m.roof.x) all.push({ id: x.id, px: (m.roof.y - eye.y + r) * m.k });
  }
  [s.tip, s.marks] = [cast.tip(), cast.marks()];
  return all;
}

/** Each frame of a turn: it waits, then END TURN is played. */
function frames(state: PgState, form: "desk" | "phone", cast: Cast, look: (s: Scene, m: Measure, when: string) => void): void {
  const m = modelOf(state);
  const b = boardOf(m)!;
  const u = measureOf(layoutFor(m, BOXES[form])!.stage, form === "phone", tallOf(b.hunter));
  const s = new Scene(b, u, new Map());
  Object.assign(s, { fore: cast.fore, box: cast.box, spot: cast.spot, slice: cast.slice });
  s.settle();
  for (let i = 0; i < 20; i++) { s.step(0.25); look(s, u, "as it waits"); }
  // The fullest hand is paid down to what she may keep, as the page would ask.
  const { hand } = mechOf(engine.observe(state))!.fall;
  const draft: FallPayload = { orders: [], spend: hand.map((c) => c.card as number).slice(0, Math.max(0, hand.length - 8)) };
  const before: PgState = { ...state, draft, spending: draft.spend.length > 0 };
  const r = engine.step(before, `endTurn:${payloadText(draft)}` as unknown as ActionKey);
  if (!r.ok) throw new Error(r.reason);
  const [was, after] = [engine.observe(before), engine.observe(r.state)];
  const { cues: laid, total } = layoutReplay<Shape>(engine.present(before), { shown: engine.shown(r.log, was, after), panels: [] }, { engine, cues, obs: after, before: was, timing: { level: "lively", reach: () => 0 } }, "normal");
  const shown = (view: Model["view"]): Board | null => boardOf({ ...m, obs: after, shown: was, view, shell: { ...m.shell, replayKind: "own" } });
  s.telling = () => true;
  s.set(shown(engine.present(before))!);
  for (let at = 0, next = 0; at <= total; at += 40) {
    for (; next < laid.length && laid[next]!.at <= at; next++) {
      const q = shown(laid[next]!.view);
      if (q !== null) s.set(q);
      for (const beat of laid[next]!.beats) s.play(beat, laid[next]!.dur / 1000);
    }
    s.step(0.04);
    look(s, u, "in END TURN");
  }
}

describe("the run's four signs", () => {
  it.each(["desk", "phone"] as const)("have nothing of any hunt under them, on its first turn, its third and its fifth, on a %s", (form) => {
    const under = new Map<string, number>();
    for (const { key } of FIGHTS) {
      const cast = cast3d("blue", false);
      const turns = turnsOf(key);
      for (const i of [0, 2, 4]) if (turns[i] !== undefined) frames({ ...turns[i], draft: NO_DRAFT }, form, cast, (s, m, when) => {
        for (const { id, px } of over(s, m, cast)) {
          const what = `${key} turn ${i + 1}, ${id} ${when}`;
          if (px > 1) under.set(what, Math.max(under.get(what) ?? 0, Math.round(px)));
        }
      });
    }
    expect([...under].map(([what, px]) => `${what}: ${px} px`)).toEqual([]);
  }, 300_000);
});
