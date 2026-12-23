// The stage on a page of its own, for looking at what rides the train: a train of any carriages, alight, with cows, on the
// real stage at the real size, on a clock a script steps (shots.ts). `window.__look` drives it. Cards stand over the
// carriages as the fight's do, so what they hide is seen to be hidden.

import { useState } from "react";
import { createRoot } from "react-dom/client";
import type { Beat, Cue, CueTable, DesignBox, GameShape, StageScene } from "../../../../../packages/shell/src/game.ts";
import { BrowserClock } from "../../../../../packages/shell/src/stage/clock.ts";
import { Stage } from "../../../../../packages/shell/src/stage/Stage.tsx";
import { createReplayer } from "../../../../../packages/shell/src/stage/timeline.ts";
import { art, aspectOf, stage } from "../../art.tsx";
import { trainLayout } from "../../layout.tsx";
import { phoneTrainLayout } from "../../phone/fight.tsx";
import { backdropOf, figuresOf } from "../../scene.tsx";
import type { LayoutInput } from "../../shape.tsx";
import { ART, FIG } from "../../shape.tsx";
import { nightLine } from "../../skin.tsx";
import type { Aboard } from "../parts.ts";

type Spec = {
  readonly act: 1 | 2 | 3;
  readonly form: "desk" | "phone";
  /** Each carriage's card kind, front to back; null for a bare flatcar. */
  readonly cars: readonly (string | null)[];
  /** By the carriage's number from 1. */
  readonly alight?: Readonly<Record<number, number>>;
  readonly cows?: Readonly<Record<number, number>>;
  readonly cab?: number;
  readonly foes?: LayoutInput["foes"];
  readonly heat?: number;
  readonly motion?: "reduced" | "full" | "lively";
  readonly chips?: boolean;
};

type LookShape = GameShape & { readonly event: { readonly e: "beats"; readonly beats: readonly Beat[]; readonly then?: Partial<Spec> }; readonly view: number };
const cues: CueTable<LookShape> = { beats: (c: Cue<LookShape["event"]>) => (c.t === "event" ? c.event.beats : []), panels: () => [] };

const clock = new BrowserClock();
let spec: Spec = { act: 1, form: "desk", cars: ["hot_box", "steam_hammer", "brace"] };
let rerender = (): void => {};
const replay = createReplayer<LookShape>({ clock, engine: { fold: (v) => v + 1, differ: () => null }, cues, obs: () => null, motion: () => spec.motion ?? "full", strict: false });
replay.reset(0);
// A cue's change of the train is drawn from the cue on, as the page folds an event.
replay.subscribe((d) => {
  if (d.cue.t === "event" && d.cue.event.then !== undefined) {
    spec = { ...spec, ...d.cue.event.then };
    rerender();
  }
});

function sceneAt(s: Spec, w: number, h: number): { readonly scene: StageScene; readonly chips: readonly { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly kind: string }[] } {
  const box = { size: { w, h }, form: s.form } as unknown as DesignBox;
  const cars = Object.fromEntries(s.cars.map((k, i) => [String(i + 1), k === null ? ART.empty : ART.car(k)]));
  const input: LayoutInput = { flatcars: s.cars.length, cars, foes: s.foes ?? [] };
  const l = (s.form === "phone" ? phoneTrainLayout : trainLayout)(box, input, aspectOf);
  const aboard: Aboard = {
    loads: s.cars.flatMap((k, i) => (k === null || ((s.alight?.[i + 1] ?? 0) === 0 && (s.cows?.[i + 1] ?? 0) === 0) ? [] : [{ card: 100 + i, who: FIG.car(i + 1), alight: s.alight?.[i + 1] ?? 0, cows: s.cows?.[i + 1] ?? 0 }])),
    cab: s.cab ?? 0,
  };
  const scenery = { page: "fight", act: s.act, rail: l.rail, engine: l.engine.box.w, flatcars: s.cars.length, heat: s.heat ?? 0, block: 0, fight: 1, aboard: JSON.stringify(aboard) };
  return {
    scene: { rect: l.stage, backdrop: backdropOf(s.act), figures: figuresOf(l, input.foes), acting: null, bandTop: l.bandTop, scenery } as unknown as StageScene,
    chips: s.chips === false ? [] : l.cars.flatMap((c, i) => (s.cars[i] == null ? [] : [{ ...c.chip, kind: s.cars[i]! }])),
  };
}

const look = {
  clock,
  ready: null as (() => Promise<unknown>) | null,
  set(s: Partial<Spec>): void {
    spec = { ...spec, ...s };
    rerender();
  },
  /** Plays beats one after another, each with the train as it is from then on. */
  play(steps: readonly { readonly beats: readonly Beat[]; readonly then?: Partial<Spec> }[]): void {
    replay.play({ shown: steps.map((s) => ({ e: "beats" as const, ...s })), expected: replay.view() + steps.length, kind: "other", panels: [] } as never);
  },
  busy: () => replay.busy(),
  spec: () => spec,
};
(globalThis as { __look?: typeof look }).__look = look;

function App() {
  const [size] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  const [, setN] = useState(0);
  rerender = () => setN((n) => n + 1);
  const { scene, chips } = sceneAt(spec, size.w, size.h);
  const t = nightLine.tokens;
  return (
    <div style={{ position: "relative", width: size.w, height: size.h, background: t.ground, overflow: "hidden" }}>
      <Stage scene={scene} table={stage} art={art} tokens={t.stage as never} clock={clock} replay={replay as never} motion={() => spec.motion ?? "full"} labels={false} scale={1} form={spec.form as never} frozen={false} onPresent={() => {}} onApi={(api) => void (look.ready = api === null ? null : () => api.ready() as Promise<unknown>)} />
      {chips.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: c.x, top: c.y, width: c.w, height: c.h, boxSizing: "border-box", borderRadius: 4, border: `2px solid ${t.card.frame}`, background: `${t.card.fill} center / cover url(${art.picture(`card/${c.kind}`) ?? ""})` }} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: scene.bandTop ?? size.h, bottom: 0, background: t.ground, borderTop: `1px solid ${t.line}` }} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
