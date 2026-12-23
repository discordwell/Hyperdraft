// tmp-runs.ts <build folder> <out> <scale> <frames> <what...>: what = title | fight[:highball][@foeIndexToShow] ; every 1/30 s one picture
import { mkdirSync, writeFileSync } from "node:fs";
import { Camera, FRAME, VIEWS, openBrowser, serve } from "./tmp-film/camera.ts";
import { fightAt } from "./tmp-film/states.ts";
const [build, out, scale, frames, ...what] = process.argv.slice(2);
(VIEWS as any).desk = { w: 1728, h: 934, scale: Number(scale) };
const { url, stop } = await serve(build!);
const b = await openBrowser(false);
mkdirSync(out!, { recursive: true });
for (const w of what) {
  const [name, ...more] = w.split(":");
  const phone = more.includes("phone");
  const cam = await Camera.open(b, url, phone ? "phone" : "desk", { seed: 1 });
  try {
    if (name === "title") { for (let i = 0; i < 180; i++) await cam.tick(1000 / 60, i % 10 === 9 ? "whole" : "none"); }
    else if (name!.startsWith("frame=")) {
      await cam.through(async (y: any, id: any) => { await y.ready(); const f = y.frames().find((x: any) => x.id === id); await y.loadSave(f.save); await y.place(f.tags); await y.settled(); }, name!.slice(6) as any);
      await cam.key("Shift");
      for (let i = 0; i < 180; i++) await cam.tick(1000 / 60, i % 10 === 9 ? "whole" : "none");
    } else {
      const s = fightAt({ fight: name as any, hand: ["brace", "brace", "headbutt"], cars: ["brace", "brace"] });
      await cam.through(async (y: any, st: any) => { await y.ready(); await y.loadSave({ inner: st, seam: [] }); await y.place([]); await y.settled(); }, s as any);
      await cam.key("Shift");
      for (let i = 0; i < 240; i++) await cam.tick(1000 / 60, i % 10 === 9 ? "whole" : "none");
      const box = (sel: string) => cam.ask((q: string) => { const r = document.querySelector(q)!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel);
      const press = async (sel: string) => { const p = await box(sel); await cam.moveTo(p); await cam.tick(); await cam.down(); await cam.tick(); await cam.up(); };
      if (more.includes("highball")) { await press('[data-control="highball"]'); }
      if (more.includes("end")) { await press('[data-control="end-turn"]'); }
    }
    for (let i = 0; i < Number(frames); i++) {
      await cam.tick(FRAME / 2, "none"); await cam.tick(FRAME / 2);
      writeFileSync(`${out}/${w.replace(/:/g, "-")}-${String(i).padStart(3, "0")}.png`, await cam.picture());
    }
    console.log(w, "ok", cam.errors.slice(0, 3).join(" | "));
  } catch (e) { console.log(w, "FAILED", String(e).slice(0, 400)); }
  await cam.close();
}
await b.close(); stop(); process.exit(0);
