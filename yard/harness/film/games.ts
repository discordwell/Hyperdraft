// `pnpm yard film games [<address or built folder> ...]`: every game side by side, on one sheet each of title, fight, map,
// reward, shop and settings, to see what two games have in common (docs/yard/HOW.md, step 6). With nothing named: the
// games built in this checkout. A page's stills come from the frames it gives (`__yard.frames()`).

import { mkdirSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "../../packages/shell/gfx/browser.ts";
import { serve } from "../../packages/shell/gfx/serve.ts";

type Frame = { readonly id: string; readonly tags: readonly string[]; readonly save: unknown };
type Win = { readonly __yard?: { ready(): Promise<void>; frames?(): readonly Frame[]; loadSave(s: unknown): Promise<void>; place(t: readonly string[]): Promise<void>; settled(): Promise<void> } };

/** The sheets, and the tags a page's frame of each has: the shell's games name their map and their shop in two ways. */
const SHEETS: Readonly<Record<string, readonly string[]>> = {
  title: [],
  fight: ["page:fight"],
  map: ["page:run", "page:board"],
  reward: ["page:reward"],
  shop: ["page:fence", "page:service"],
  settings: ["drawer:settings"],
};

/** The frame that shows a page as it is found: nothing over it, no blow half way; the shop before the other services. */
export function frameFor(sheet: string, frames: readonly Frame[]): Frame | null {
  const tags = SHEETS[sheet]!;
  const plain = frames.filter((f) => f.tags.some((t) => tags.includes(t)) && (sheet === "settings" || !f.tags.some((t) => /^(?:moment|drawer|intro|names|scene|seam|staging|over)\b/.test(t))));
  return plain.find((f) => sheet === "shop" && /shop|store|fence|market/.test(`${f.id} ${f.tags.join(" ")}`)) ?? plain[0] ?? null;
}

const DIST = fileURLToPath(new URL("../../packages/shell/dist/", import.meta.url));
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const nameOf = (at: string): string => basename(at.replace(/[?#].*$/, "").replace(/(?:index\.html|\/)+$/, ""));

export async function filmGames(named: readonly string[], port = 5830): Promise<number> {
  const games = named.length > 0 ? named : readdirSync(DIST).filter((g) => !/^(?:bench|stub|probe)/.test(g)).map((g) => join(DIST, g));
  if (games.length === 0) throw new Error("no game named and none built here (pnpm yard play <game> builds one)");
  const out = join(tmpdir(), "yard-games");
  mkdirSync(out, { recursive: true });
  const browser = await launch();
  const stills = new Map<string, string>();
  const one = async (at: string, i: number): Promise<void> => {
    const host = /^https?:/.test(at) ? null : statSync(at).isDirectory() ? await serve(port + i, at) : null;
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    try {
      const url = new URL(host?.url ?? at);
      url.search = "?hooks=1&motion=off&frozen=1";
      await page.goto(url.href);
      await page.evaluate(() => Promise.race([(window as unknown as Win).__yard?.ready(), new Promise((r) => setTimeout(r, 20_000))]));
      const frames = await page.evaluate(() => (window as unknown as Win).__yard?.frames?.() ?? []);
      for (const sheet of Object.keys(SHEETS)) {
        const f = frameFor(sheet, frames);
        if (f === null && sheet !== "title") continue;
        if (f !== null)
          await page.evaluate(async ([save, tags]) => {
            const y = (window as unknown as Win).__yard!;
            await y.loadSave(save);
            await y.place(tags as readonly string[]);
            await y.settled();
          }, [f.save, f.tags] as const);
        stills.set(`${sheet} ${at}`, (await page.screenshot({ type: "jpeg", quality: 85 })).toString("base64"));
      }
    } catch (e) {
      console.error(`  ${nameOf(at)}: ${String(e).split("\n")[0]}`);
    } finally {
      await page.close();
      host?.close();
    }
  };
  try {
    const left = [...games.entries()];
    await Promise.all([0, 1, 2].map(async () => { for (let n = left.shift(); n !== undefined; n = left.shift()) await one(n[1], n[0]); }));
    const page = await browser.newPage({ viewport: { width: 1920, height: 400 } });
    for (const sheet of Object.keys(SHEETS)) {
      const tiles = games.map((g) => {
        const still = stills.get(`${sheet} ${g}`);
        return `<figure>${still === undefined ? "<p>it gives no such page</p>" : `<img src="data:image/jpeg;base64,${still}">`}<figcaption>${esc(nameOf(g))}</figcaption></figure>`;
      });
      await page.setContent(`<style>body{margin:0;background:#111;color:#ddd;font:18px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}figure{margin:0}img{width:100%;display:block}p{aspect-ratio:16/9;margin:0;display:grid;place-items:center;background:#222}figcaption{padding:4px 8px}</style>${tiles.join("")}`);
      await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
      await page.screenshot({ path: join(out, `${sheet}.jpg`), type: "jpeg", quality: 85, fullPage: true });
      console.log(join(out, `${sheet}.jpg`));
    }
  } finally {
    await browser.close();
  }
  return 0;
}
