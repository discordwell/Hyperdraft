// node games/last-train/tools/tmp-film/mine.ts --build <dir> --out <dir> [--view phone] [--speed fast] [--every 2] [--from f] [--to f] [--full a,b] moment...
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { View } from "./camera.ts";
import { VIEWS, openBrowser, serve } from "./camera.ts";
import { MOMENTS as THEIRS } from "./moments.ts";
import { MINE } from "./onward.ts";
import { LOOK } from "./look.ts";
import { take } from "./take.ts";

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { build: { type: "string" }, url: { type: "string" }, out: { type: "string", default: "/tmp/onward" }, view: { type: "string" }, speed: { type: "string" }, every: { type: "string", default: "2" }, across: { type: "string" }, from: { type: "string", default: "0" }, to: { type: "string", default: "9999" }, tail: { type: "string", default: "6" }, motion: { type: "string" } } });
const MOMENTS = [...LOOK, ...MINE, ...THEIRS];
const browser = await openBrowser(false);
const served = o.build === undefined ? null : await serve(o.build);
const url = served?.url ?? o.url!;
for (const id of positionals) {
  const m = MOMENTS.find((x) => x.id === id);
  if (m === undefined) { console.log(`no moment ${id}`); continue; }
  const began = Date.now();
  try {
    const view = (o.view ?? m.view ?? "desk") as View;
    const speed = (o.speed ?? m.speed ?? "normal") as "normal" | "fast";
    const dir = join(o.out, `${m.id}${o.motion ? "-" + o.motion : ""}${view === "phone" && m.view !== "phone" ? "-phone" : ""}${speed === "fast" && m.speed !== "fast" ? "-fast" : ""}`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const shots: Buffer[] = [];
    const t = await take(browser, m, { url, view, speed, ...(o.motion ? { kept: { "yard.last-train.settings": JSON.stringify({ motion: o.motion, speed }) } } : {}) } as any, { add: async (b) => void shots.push(b) });
    shots.forEach((b, i) => writeFileSync(join(dir, `f${String(i).padStart(4, "0")}.jpg`), b));
    const sounds = t.frames.map(() => [] as string[]);
    t.frames.forEach((f, i) => { for (const { sound, outcome, start } of f.heard) { const ms = start === null ? f.at : start.at - t.began; const on = start === null ? i : Math.max(0, Math.min(sounds.length - 1, Math.floor(ms / (1000 / 30) + 1e-6))); sounds[on]!.push(start === null ? `${sound} (${outcome})` : `${sound} ${start.db.toFixed(0)}dB`); } });
    const [from, to, every] = [Number(o.from), Math.min(shots.length - 1, Number(o.to)), Number(o.every)];
    const picked = t.frames.flatMap((f, i) => (i < from || i > to ? [] : (i - from) % every === 0 || f.did !== null || sounds[i]!.length > 0 ? [i] : []));
    const across = Number(o.across ?? (view === "phone" ? 5 : 5)), wide = Math.floor(1960 / across) - 8, shape = VIEWS[view].h / VIEWS[view].w;
    const per = across * Math.floor(1900 / (wide * shape + 44));
    const pages = Math.ceil(picked.length / per);
    for (let p = 0; p < pages; p++) {
      const page = await (await browser.newContext({ viewport: { width: 1960, height: 400 } })).newPage();
      const cells = picked.slice(p * per, (p + 1) * per).map((i) => { const f = t.frames[i]!; return `<figure><img src="data:image/jpeg;base64,${shots[i]!.toString("base64")}"><figcaption><i>${i}</i> ${Math.round(f.at)}ms ${f.busy ? "" : "rest "}${f.did === null ? "" : `<b class=hand>${f.did}</b> `}${sounds[i]!.map((s) => `<b class=sound>${s}</b>`).join(" ")}</figcaption></figure>`; });
      await page.setContent(`<style>body{margin:0;padding:6px;background:#17171a;color:#eee;font:13px/1.2 system-ui,Arial,sans-serif}main{display:grid;grid-template-columns:repeat(${across},${wide}px);gap:6px}figure{margin:0}img{display:block;width:${wide}px;height:${Math.round(wide * shape)}px}figcaption{min-height:30px;padding-top:2px}i{font-style:normal;color:#9a9}b{border-radius:3px;padding:0 3px}.hand{background:#a22}.sound{background:#246}</style><main>${cells.join("")}</main>`);
      writeFileSync(join(dir, `sheet${p === 0 ? "" : `-${p + 1}`}.jpg`), await page.screenshot({ fullPage: true, type: "jpeg", quality: 82 }));
      await page.context().close();
    }
    writeFileSync(join(dir, "told.txt"), t.frames.map((f, i) => `${i} ${Math.round(f.at)} ${f.busy ? "busy" : "rest"} ${f.did ?? ""} ${sounds[i]!.join(", ")}`).join("\n"));
    console.log(`${m.id}: ${shots.length} frames, ${pages} sheets, ${Math.round((Date.now() - began) / 1000)} s${t.errors.length > 0 ? `; TROUBLE ${t.errors.slice(0, 3).join(" | ")}` : ""}${t.waited.length > 0 ? `; waited ${t.waited[0]}` : ""}`);
  } catch (e) { console.log(`${id}: NOT FILMED: ${(e as Error).message.slice(0, 600)}`); }
}
await browser.close();
served?.stop();
