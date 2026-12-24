import { writeFileSync } from "node:fs";
import * as T from "three";
import { describe, it, vi } from "vitest";
import type { ActionKey, DesignBox } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { FIGHTS } from "../../content/keys.ts";
import { payloadText } from "../../mechanics/types.ts";
import { Water } from "../../test/helpers/water.ts";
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
import { cornerRoom } from "../frame.ts";
import type { FallPayload, Model, PgState, Shape } from "../shape.tsx";
import { mechOf } from "../shape.tsx";
import { layoutFor } from "../table.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { modelOf } from "./told.ts";

const seen = vi.hoisted(() => { vi.resetModules(); return { render: (_: unknown): void => {} }; });
vi.mock("../board/glass.ts", () => ({
  glass: () => ({ canvas: {}, was: null, renderer: { autoClear: false, setClearColor() {}, compile() {}, clear() {}, clearDepth() {}, render: (x: unknown) => seen.render(x) } }),
  learn() {}, learnt: () => true, isWhole: () => true, discard() {}, sized() {}, putBy() {}, widen() {},
}));

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error("no box");
  return b.box;
};
const BOXES = { desk: boxOf(1728, 934, "desk"), phone: boxOf(844, 390, "phone") } as const;
const v = new T.Vector3();
type Row = { over: number; at: number; who: string; what: string; x: number; y: number };

function look(s: Scene, m: Measure, phone: boolean, cast: ReturnType<typeof cast3d>, W: number, tell: (id: string, over: number, x: number, y: number, top: number, how: string) => void): void {
  const { foot, wide } = cornerRoom(phone);
  const unit = 5 / m.H;
  const list = figuresNow(s).map((x) => (x.id.startsWith("e") ? { ...x, eye: true } : x));
  let i = 0;
  seen.render = (g) => {
    // A mark of a blow is drawn right after whoever has it.
    if (g instanceof T.Mesh) return;
    const x = list[i++];
    if (x === undefined) return;
    if (x.id === "hero" || x.id.startsWith("f")) return;
    let [low, at, ay, top] = [Infinity, 0, 0, Infinity];
    (g as T.Object3D).updateMatrixWorld(true);
    (g as T.Object3D).traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return;
      const p = node.geometry.getAttribute("position");
      for (let k = 0; k < p.count; k += 2) {
        v.fromBufferAttribute(p, k).applyMatrix4(node.matrixWorld);
        const px = (v.x / unit + m.W / 2) * m.k, py = (m.H / 2 - v.y / unit) * m.k;
        top = Math.min(top, py);
        if (px > W - wide && px < W && py < low) [low, at, ay] = [py, px, py];
      }
    });
    const a = s.actor(x.id as never);
    const push = m.H / 2 - (g as T.Object3D).position.y / unit - x.y;
    if (push > 0.5) tell(`${x.id} PUSH`, push * m.k, x.x * m.k, x.y * m.k, 0, `c${x.motion.coil.toFixed(2)} s${x.motion.strike.toFixed(2)} r${x.motion.recoil.toFixed(2)} n${x.motion.n?.toFixed(2)} h${Math.round(x.h)} rot ${x.rot.toFixed(2)}${a?.end != null ? " END" : ""}`);
    tell(x.id, foot - low, at, ay, top, `rot ${x.rot.toFixed(2)} c${x.motion.coil.toFixed(2)} s${x.motion.strike.toFixed(2)} r${x.motion.recoil.toFixed(2)} k${x.motion.sink.toFixed(2)} l${x.motion.leave.toFixed(2)} h${Math.round(x.h)} dx${a === undefined ? "?" : Math.round(x.x - m.hunter.x)} dy${a === undefined ? "?" : Math.round(x.y - m.hunter.y)}${a?.end != null ? " END" : ""}`);
  };
  cast.draw(list, m);
  for (const x of list) {
    const eye = cast.marks().get(eyeMark(x.id)), r = (eyeAt(x.art)?.r ?? 0) * x.h;
    if (!x.id.startsWith("e") || eye === undefined || eye.x + r < m.roof.x) continue;
    tell(`${x.id} FACE`, foot - (eye.y - r) * m.k, eye.x * m.k, eye.y * m.k, 0, "");
  }
}

describe("clear", () => {
  it("measures", () => {
    const out: string[] = [];
    const only = process.env["ONLY"]?.split(",");
    for (const form of ["desk", "phone"] as const) for (const { key } of FIGHTS) {
      if (only !== undefined && !only.includes(key)) continue;
      const box = BOXES[form], phone = form === "phone";
      let state: PgState = { inner: new Water({ hunt: key, floor: ["rockfish", "krill", "goatfish"], food: 4, first: "set", health: 160 }).state, draft: NO_DRAFT, spending: false };
      const worst = new Map<string, Row>();
      const cast = cast3d("blue", false);
      for (let turn = 1; turn <= 5; turn++) {
        const m = modelOf(state);
        const was = boardOf(m);
        if (was === null) break;
        const u = measureOf(layoutFor(m, box)!.stage, phone, tallOf(was.hunter));
        const say = (what: string) => (id: string, over: number, x: number, y: number, top: number, how: string): void => {
          const name = `${id === was.hunter?.fig ? "HUNTER" : id.endsWith("FACE") ? "face" : id.endsWith("PUSH") ? "push" : "kin"} ${what}`;
          const had = worst.get(name);
          if (had === undefined || had.over < over) worst.set(name, { over, at: 0, who: id, what: `t${turn} top ${Math.round(top)} ${how}`, x, y });
        };
        const s = new Scene(was, u, new Map());
        s.fore = cast.fore; s.box = cast.box; s.spot = cast.spot; s.slice = cast.slice;
        s.settle();
        for (let i = 0; i < 40; i++) { s.step(0.1); look(s, u, phone, cast, box.size.w, say("idle")); s.tip = cast.tip(); s.marks = cast.marks(); }
        const fall = mechOf(engine.observe(state))!.fall;
        const draft: FallPayload = { orders: [], spend: fall.hand.map((c) => c.card as number).slice(0, Math.max(0, fall.hand.length - 8)) };
        const before: PgState = { ...state, draft, spending: draft.spend.length > 0 };
        const ending = `endTurn:${payloadText(draft)}` as unknown as ActionKey;
        const r = engine.step(before, ending);
        if (!r.ok) throw new Error(r.reason);
        const [was_, after] = [engine.observe(before), engine.observe(r.state)];
        const { cues: laid, total } = layoutReplay<Shape>(engine.present(before), { shown: engine.shown(r.log, was_, after), panels: [] }, { engine, cues, obs: after, before: was_, timing: { level: "lively", reach: () => 0 } }, "normal");
        let on = true;
        s.telling = () => on;
        const shown = (view: Model["view"]): Board | null => boardOf({ ...m, obs: after, shown: was_, view, shell: { ...m.shell, replayKind: "own" } });
        const b0 = shown(engine.present(before));
        if (b0 === null) break;
        s.set(b0);
        let next = 0;
        for (let at = 0; at <= total; at += 33) {
          for (; next < laid.length && laid[next]!.at <= at; next++) {
            const q = shown(laid[next]!.view);
            if (q !== null) s.set(q);
            for (const b of laid[next]!.beats) { s.play(b, laid[next]!.dur / 1000); }
          }
          s.step(0.033);
          look(s, u, phone, cast, box.size.w, say("turn"));
          s.tip = cast.tip(); s.marks = cast.marks();
        }
        on = false;
        const nowB = after.screen.view === "encounter" ? { ...r.state, draft: NO_DRAFT } : null;
        if (nowB === null) break;
        const inner = structuredClone(nowB.inner) as PgState["inner"];
        (inner as { run: { hp: number; maxHp: number } }).run.hp = (inner as { run: { maxHp: number } }).run.maxHp;
        state = { ...nowB, inner } as PgState;
      }
      for (const [name, w] of [...worst].sort()) out.push(`${form} ${key} ${name}: ${Math.round(w.over)} (${Math.round(w.x)},${Math.round(w.y)}) ${w.who} ${w.what}`);
      console.log(out.slice(-worst.size).join("\n"));
      writeFileSync(process.env["OUT"] ?? "/tmp/clear/base.txt", out.join("\n") + "\n");
    }
  }, 3_000_000);
});
