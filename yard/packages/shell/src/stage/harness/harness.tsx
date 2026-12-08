// The stage on a page of its own, for looking at it and for driving it from a browser with no game built: three figures
// of two kinds (a duelist with a drawing for each pose, a blob drawn as one stand-in) on a ground of blocks drawn in
// code, and `window.__stage` to play beats and read the stage (`attack`, `fall`, `api`). Served by any Vite dev server
// rooted here; `?nowebgl` draws the fallback, `?motion=off|light|lively` the three levels.

import { useState } from "react";
import { createRoot } from "react-dom/client";
import type { ArtTable, Beat, Cue, CueTable, FigureId, GameShape, Log, Size, StageApi, StageScene, StageTable, Weight } from "../../game.ts";
import { svgUrl } from "../actors.ts";
import { BrowserClock } from "../clock.ts";
import { Stage } from "../Stage.tsx";
import { createReplayer } from "../timeline.ts";

/** A figure drawn for a pose: a head, a body and an arm, the arm out in an attack, the body bent back in a hit. */
function figure(pose: string, ink: string): string {
  const lean = pose === "hit" || pose === "recover" ? -12 : pose.startsWith("attack") ? 10 : pose === "defeat" ? -40 : 0;
  const arm = pose.startsWith("attack") ? `<rect x="60" y="70" width="70" height="14" fill="${ink}"/>` : `<rect x="56" y="70" width="14" height="70" fill="${ink}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="300" viewBox="0 0 140 300"><g transform="rotate(${lean} 60 300)"><circle cx="60" cy="34" r="26" fill="${ink}"/><rect x="34" y="62" width="52" height="130" fill="${ink}"/>${arm}<rect x="36" y="190" width="18" height="110" fill="${ink}"/><rect x="66" y="190" width="18" height="110" fill="${ink}"/></g></svg>`;
}

/** A ground of blocks for a box of any size: more of them on a wider stage. */
function blocks(size: Size): string {
  const cell = Math.max(16, Math.round(size.h / 10));
  const top = Math.round(size.h * 0.62);
  const rows: string[] = [`<rect width="${size.w}" height="${size.h}" fill="#3a4658"/>`];
  for (let y = top; y < size.h; y += cell) for (let x = (y / cell) % 2 === 0 ? 0 : -cell / 2; x < size.w; x += cell) rows.push(`<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" fill="#6b5b4a"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}" viewBox="0 0 ${size.w} ${size.h}">${rows.join("")}</svg>`;
}

const art: ArtTable = {
  picture: () => null,
  figure: (key, pose) => (key === "duelist" ? svgUrl(figure(pose, "#c8b28a")) : null),
  standIn: () => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><ellipse cx="${size.w / 2}" cy="${size.h * 0.6}" rx="${size.w * 0.45}" ry="${size.h * 0.4}" fill="#8aa0b8"/></svg>`,
};

const table: StageTable = {
  poses: (key) => (key === "duelist" ? ["idle", "attack", "hit", "recover", "defeat"] : ["idle"]),
  looks: (key) => (key === "duelist" ? { hit: "flash", defeat: "ink" } : { hit: "flash", defeat: "split" }),
  backdrop: () => ({ drawn: blocks }),
  pool: "rings",
};

/** The harness's log is beats themselves: each event carries the beat it shows. */
type HarnessShape = GameShape & { readonly event: { readonly e: "beat"; readonly b: Beat }; readonly view: number };

const cues: CueTable<HarnessShape> = {
  beats: (cue: Cue<HarnessShape["event"]>) => (cue.t === "event" ? [cue.event.b] : []),
  panels: () => [],
};

const clock = new BrowserClock();
const replay = createReplayer<HarnessShape>({ clock, engine: { fold: (v) => v + 1, differ: (a, b) => (a === b ? null : `${a} != ${b}`) }, cues, obs: () => null, motion: () => "full", strict: false });
let presented = 0;
replay.reset(presented);

const CAST: readonly { readonly id: FigureId; readonly art: string; readonly x: number; readonly faces: "left" | "right"; readonly weight: Weight; readonly height: number }[] = [
  { id: "hero", art: "duelist", x: 300, faces: "right", weight: "medium", height: 300 },
  { id: "e1", art: "blob", x: 760, faces: "left", weight: "small", height: 120 },
  { id: "e2", art: "duelist", x: 1050, faces: "left", weight: "heavy", height: 330 },
];

function sceneOf(gone: readonly FigureId[], w: number, h: number): StageScene {
  const k = w / 1200;
  return {
    rect: { x: 0, y: 0, w, h },
    backdrop: "ground",
    figures: CAST.filter((c) => !gone.includes(c.id)).map((c) => ({ id: c.id, art: c.art, faces: c.faces, feet: { x: c.x * k, y: h * 0.8 }, height: c.height * k, weight: c.weight, kind: "fighter", dark: false })),
    acting: "hero",
    bandTop: h * 0.88,
  };
}

/** Who has fallen: the scene no longer stands them. */
let gone: readonly FigureId[] = [];
let rerender = (): void => {};

const play = (beats: readonly Beat[]): void => {
  const log: Log<HarnessShape["event"]> = beats.map((b) => ({ e: "beat", b }));
  presented += log.length;
  replay.play({ shown: log, expected: presented, kind: "other", panels: [] });
};

const hooks: { api: StageApi | null; attack(who: FigureId, at: FigureId, hits?: number): void; fall(who: FigureId): void; busy(): boolean } = {
  api: null,
  attack(who, at, hits = 1) {
    const weight = CAST.find((c) => c.id === who)?.weight ?? "medium";
    const beats: Beat[] = [{ beat: "turn", who }, { beat: "attack", who, at: [at], hits, swing: "blow", weight }];
    for (let i = 0; i < hits; i++) beats.push({ beat: "hit", who: at, amount: 8, blocked: false, by: null });
    beats.push({ beat: "turn", who: "hero" });
    play(beats);
  },
  fall(who) {
    play([{ beat: "defeat", who, how: "fall", weight: CAST.find((c) => c.id === who)?.weight ?? "medium" }]);
    gone = [...gone, who];
    rerender();
  },
  busy: () => replay.busy(),
};
(globalThis as { __stage?: typeof hooks }).__stage = hooks;

function App() {
  const [size] = useState(() => ({ w: Math.min(1200, window.innerWidth), h: Math.min(600, window.innerHeight) }));
  const [, setN] = useState(0);
  rerender = () => setN((n) => n + 1);
  return (
    <div style={{ position: "relative", width: size.w, height: size.h }}>
      <Stage
        scene={sceneOf(gone, size.w, size.h)}
        table={table}
        art={art}
        tokens={{ keyline: "#1c2340", flash: "#f4f1e6", pool: "#f4f1e6", dark: "#1c1a22", rim: "#d8e4ee", shade: "#101014" }}
        clock={clock}
        replay={replay}
        motion={() => "full"}
        labels={false}
        scale={1}
        frozen={false}
        onApi={(api) => {
          hooks.api = api;
        }}
      />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
