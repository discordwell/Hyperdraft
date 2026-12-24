import * as T from "three";
import type { Job } from "./render.ts";
import type { Animal } from "./motion.ts";
import { soloActor } from "./figures.ts";
import { stage } from "./stage.ts";
import { scene, type Tableau } from "./tableaux.ts";
import { type Pictures, pool } from "./cards.ts";
import { hud } from "./hud.ts";
import { keepsake } from "./keepsakes.ts";
import { sheet } from "./sheet.ts";
import { home } from "./home.ts";
import { routeKey, run } from "./run.ts";
import { canvas } from "./water.ts";
const copies: Pictures = new Map();
function cards() {
  for (const item of pool) {
    if (!copies.has(item.id)) {
      const mini = stage(renderer, scene("card." + item.id, 768, 576));
      copies.set(item.id, mini.flatten());
      mini.dispose();
    }
  }
  return copies;
}
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: false });
function picture(job: Job): Tableau {
  const { width: w, height: h } = job;
  const [, id, pose] = job.name.split(".");
  if (job.name.startsWith("char.")) {
    return {
      camera: { w, h },
      place: "blue",
      cast: [soloActor(id as Animal, pose!, w, h)],
      distance: [],
      lights: [],
      solo: true,
    };
  }
  return scene(job.name.replace(/-\d+x\d+$/, ""), w, h);
}
const look = {
  jobs(): Job[] {
    const jobs: Job[] = [];
    for (
      const id of [
        "maren",
        "carmine",
        "rank",
        "gulper",
        "isopod",
        "lamp",
        "hollis",
        "bosun",
        "whisk",
        "broadbill",
        "glim",
        "whale",
        "agnes",
        "giant",
        "crab",
      ]
    ) {
      const poses = id === "maren"
        ? "idle attack contact hit recover defeat idle-seven"
        : id === "carmine"
        ? "idle attack contact hit"
        : ["rank", "gulper", "isopod"].includes(id)
        ? "idle attack hit leave"
        : id === "bosun"
        ? "idle idle-torn"
        : id === "agnes"
        ? "idle hide"
        : id === "giant"
        ? "idle leave"
        : "idle";
      for (const pose of poses.split(" ")) {
        jobs.push({
          name: "char." + id + "." + pose,
          folder: "final",
          width: id === "whale" ? 2048 : 1024,
          height: 1024,
          transparent: true,
        });
      }
    }
    for (const key of ["blue.fight", "sparks.fight", "bottom.fight", "bottom.boss"]) {
      jobs.push({ name: "bg." + key, folder: "final", width: 1920, height: 1080 });
    }
    for (const { id } of pool) jobs.push({ name: "card." + id, folder: "final", width: 768, height: 576 });
    jobs.push({ name: "relic.bottle", folder: "final", width: 512, height: 512, transparent: true });
    for (const id of ["fight.blue", "fight.sparks", "fight.bottom", "fight.boss", "run.blue", "home"]) {
      for (
        const [width, height] of [
          [2560, 1440],
          [1024, 768],
          ...id === "fight.blue" ? [[1920, 1080] as const] : [],
        ] as const
      ) {
        jobs.push({
          name: id + "-" + width + "x" + height,
          width,
          height,
          folder: "screens",
          mask: true,
          time: width === 1920,
        });
      }
    }
    for (const name of ["intro.1", "a2.open", "parts.sheet"]) {
      jobs.push({ name, width: 1920, height: 1080, folder: name === "parts.sheet" ? "parts" : "scenes" });
    }
    return jobs;
  },
  async draw(job: Job, mode: "picture" | "mask") {
    const { width: w, height: h } = job;
    if (job.name === "parts.sheet") {
      const out = canvas(w, h);
      sheet(out, cards());
      document.body.replaceChildren(out.canvas);
      return;
    }
    if (job.name === "relic.bottle") {
      const out = canvas(w, h);
      keepsake(out, "Bottle", w / 2, h / 2, 492);
      document.body.replaceChildren(out.canvas);
      return;
    }
    const tab = picture(job);
    const live = stage(renderer, tab, mode === "mask");
    if (mode === "picture" && job.name.startsWith("run.")) run(live.ground);
    const out = live.flatten();
    live.dispose();
    if (mode === "picture") {
      if (job.name.startsWith("home")) home(out.getContext("2d")!);

      if (job.name.startsWith("run.")) routeKey(out.getContext("2d")!);
      if (tab.card) copies.set(tab.card, out);
      if (tab.fight) hud(out.getContext("2d")!, tab.place, live.actors, cards());
    }
    document.body.replaceChildren(out);
  },
  async time(job: Job, frames: number) {
    const art = cards(), tab = picture(job);
    const live = stage(renderer, tab);
    const ui = canvas(job.width, job.height);
    hud(ui, tab.place, live.actors, art);
    live.planes.push(ui.canvas);
    for (const p of live.planes) p.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    renderer.domElement.style.top = live.top + "px";
    renderer.domElement.style.height = renderer.domElement.height + "px";
    document.body.replaceChildren(...live.planes);
    const gl = renderer.getContext(), pixel = new Uint8Array(4);
    const wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    wait();
    const start = performance.now();
    for (let i = 1; i <= frames; i++) {
      live.frame(i / 60);
      wait();
    }
    const ms = (performance.now() - start) / frames;
    live.dispose();
    return ms;
  },
};
(window as unknown as { __look: typeof look }).__look = look;
