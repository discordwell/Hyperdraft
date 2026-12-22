// Pictures of the pages, each opened from a saved run that stands on it, three at a time:
//   node games/broadside/test/see.ts title,gift,map:2,won,hard,boss,find,gas,garage,pick,deck,end:won,end:lost [--form desk|phone|both] [--act 2] [--url http://127.0.0.1:8123/] [--out /tmp/see]
// A page's name may end in `@x,y` (point there first) or `@x,y!` (press there first). Prints what a page complained of,
// what is cut off at the window's edge, and on a phone what is too small for a finger.

/// <reference lib="dom" />
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { engine } from "../client/engine.ts";
import { run } from "../content/index.ts";
import { stateAt } from "../players/at.ts";
import type { Ask, RunState } from "../rules/types.ts";

const { positionals, values } = parseArgs({ allowPositionals: true, options: { form: { type: "string", default: "desk" }, act: { type: "string", default: "1" }, url: { type: "string", default: "http://127.0.0.1:8123/" }, out: { type: "string", default: "/tmp/see" }, wait: { type: "string", default: "900" }, move: { type: "boolean", default: false } } });
const act = Number(values.act);

/** The stops on some way to this one, itself last. */
function wayTo(s: RunState, id: string): string[] {
  const before = s.chart.stops.find((x) => x.next.includes(id));
  return before === undefined ? [id] : [...wayTo(s, before.id), id];
}
const offer = (from: string, more: object): Ask => ({ ask: "offer", from, gold: 0, gained: null, cards: null, pass: null, artifacts: null, mended: ["fight", "hard", "boss"].includes(from) ? 10 : 0, ...more }) as Ask;
const held = (ids: readonly string[]) => ids.map((id) => ({ id, counts: {} }));

function stand(name: string): RunState | null {
  const [what = "", which = ""] = name.split(":");
  if ((what === "title" || what === "settings") && which === "") return null;
  if (what === "gift") return run.newRun({ seed: 3, difficulty: "regular" });
  const at = { ...stateAt(`chart:${act}`, { seed: 5 }), artifacts: held(["dice", "rack", "spyglass", "awning"]) };
  const row = at.chart.stops.filter((x) => x.row === (Number(which) || 3));
  const way = wayTo(at, (row[0] ?? at.chart.stops[0])!.id);
  const on: RunState = { ...at, path: way };
  const cards = [{ id: "tar", level: 0 }, { id: "prow", level: 1 }, { id: "twin", level: 0 }];
  const pass = { gold: 8, hull: 2 };
  switch (what) {
    case "map": return which === "0" ? { ...on, path: [] } : on;
    case "won": return { ...on, asks: [offer("fight", { gold: 15, cards, pass })] };
    case "hard": return { ...on, asks: [offer("hard", { gold: 31, gained: "finger", cards, pass })] };
    case "boss": return { ...on, asks: [offer("boss", { gold: 104, cards, pass, artifacts: ["furnace", "press", "overload"] })] };
    case "find": return { ...on, asks: [offer("find", { artifacts: ["decals"] })] };
    case "gas": case "garage": {
      const stop = at.chart.stops.find((x) => x.kind === (what === "gas" ? "shop" : "dock"))!;
      const r = run.step({ ...on, path: wayTo(at, stop.id).slice(0, -1) }, `sail:${stop.id}`);
      if (!r.ok) throw new Error(r.why);
      return r.state;
    }
    case "pick": return { ...on, asks: [{ ask: "pick", why: (which === "" || which === "two" ? "upgrade" : which) as "upgrade", left: which === "two" ? 2 : 1, price: which === "remove" ? 60 : 0, back: which !== "two", rest: null }] };
    case "deck": case "kept": case "title": case "settings": case "rules": return on;
    case "end": { const e = stateAt(which === "won" ? "won" : `lost`, { seed: 5 }); return { ...e, act: which === "won" ? 3 : act, artifacts: on.artifacts, tally: { ...e.tally, sunkBy: which === "won" ? null : "sunday", turns: 41, hullLost: 96, goldEarned: 230, won: { fight: 4, hard: 1, boss: which === "won" ? 3 : 0 }, stops: { ...e.tally.stops, fight: 4, hard: 1, shop: 1 } } }; }
    case "over": return stateAt("fight:sunday", { seed: 5 });
    default: return stateAt(name, { seed: 5 });
  }
}
/** A run that is over opens only as one that was won: the page it opens is its last either way. */
const saveOf = (state: RunState): string => JSON.stringify({ ...(state.place.at === "end" ? { won: true } : {}), v: 2, game: "broadside", schema: engine.schema, contentHash: engine.contentHash(null), variant: null, state, profile: { ...engine.profiles.fresh, on: "regular", rows: { regular: { now: 2, best: 4 }, hard: { now: 0, best: 1 } } }, kept: null, rec: null, undo: null });

const root = join(homedir(), ".cache/ms-playwright");
const shell = existsSync(root) ? readdirSync(root).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse().flatMap((d) => readdirSync(join(root, d)).map((e) => join(root, d, e, "chrome-headless-shell"))).find(existsSync) : undefined;
const { chromium } = createRequire(join(import.meta.dirname, "../../../packages/shell/package.json"))("@playwright/test");
const browser = await chromium.launch({ ...(shell === undefined ? {} : { executablePath: shell }), args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
mkdirSync(values.out, { recursive: true });

/** What a player would find cut off, or too small to touch. */
const faults = (finger: boolean): string[] => {
  const out: string[] = [];
  for (const el of document.querySelectorAll<HTMLElement>("#root button, #root h1, #root p, #root [data-card], #root [data-stop]")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || getComputedStyle(el).visibility === "hidden" || el.closest("[data-aside], .bs-unseen") !== null) continue;
    const name = `${el.tagName.toLowerCase()}.${el.className} ${el.dataset["control"] ?? el.dataset["card"] ?? ""} "${(el.textContent ?? "").slice(0, 24)}"`;
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push(`cut off: ${name} ${[r.left, r.top, r.right, r.bottom].map(Math.round).join(" ")}`);
    if (finger && el.tagName === "BUTTON" && (r.width < 43.5 || r.height < 43.5)) out.push(`small: ${name} ${Math.round(r.width)}x${Math.round(r.height)}`);
    if (el.tagName !== "BUTTON" && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) out.push(`runs over: ${name}`);
  }
  return out;
};

async function see(name: string, form: "desk" | "phone"): Promise<void> {
  const [page = "", then] = name.split("@");
  const phone = form === "phone";
  const context = await browser.newContext(phone ? { viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1728, height: 934 } });
  const tab = await context.newPage();
  const said: string[] = [];
  tab.on("pageerror", (e: Error) => said.push(String(e)));
  tab.on("console", (m: { type(): string; text(): string }) => m.type() === "error" && said.push(m.text()));
  const state = stand(page);
  if (state !== null) await tab.addInitScript((s: string) => localStorage.setItem("yard.broadside.save", s), saveOf(state));
  await tab.goto(`${values.url}${values.move ? "" : "?still"}`);
  const press = async (sel: string): Promise<void> => { await tab.waitForSelector(sel, { timeout: 20000 }); await tab.evaluate((q: string) => document.querySelector<HTMLElement>(q)?.click(), sel); };
  if (state !== null && page !== "title:saved") await press('[data-control="continue"]');
  if (page === "deck" || page === "kept") await press(`[data-control="${page === "deck" ? "deck" : phone ? "artifacts" : "deck"}"]`);
  if (page === "kept" && !phone) await press('[data-control="tab-artifacts"]');
  if (page.startsWith("settings") || page === "rules") await press(`[data-control="${page === "rules" ? "rules" : "settings"}"]`);
  if (page.startsWith("over")) await press('[data-control="chart"], [data-control="map"]');
  await tab.waitForFunction(() => document.querySelector<HTMLElement>("canvas[data-place]")?.dataset["drawn"] !== "no", undefined, { timeout: 30000 }).catch(() => said.push("the place was not drawn in 30 s"));
  await tab.waitForTimeout(Number(values.wait));
  if (then !== undefined) {
    const [x = 0, y = 0] = then.replace("!", "").split(",").map(Number);
    if (then.endsWith("!")) await (phone ? tab.touchscreen.tap(x, y) : tab.mouse.click(x, y));
    else await tab.mouse.move(x, y, { steps: 3 });
    await tab.waitForTimeout(900);
  }
  const file = join(values.out, `${name.replace(/[^a-z0-9]+/gi, "-")}${act > 1 ? `-${act}` : ""}${phone ? "-phone" : ""}.png`);
  await tab.screenshot({ path: file });
  console.log([file, ...said, ...(await tab.evaluate(faults, phone))].join("\n   "));
  await context.close();
}

const forms = values.form === "both" ? (["desk", "phone"] as const) : [values.form as "desk" | "phone"];
const all = (positionals[0] ?? "title").split(/,(?=[a-z])/).flatMap((name) => forms.map((form) => [name, form] as const));
await Promise.all([0, 1, 2].map(async () => { for (let next = all.shift(); next !== undefined; next = all.shift()) await see(...next).catch((e: unknown) => console.log(`${next?.join(" ")}: ${String(e).slice(0, 300)}`)); }));
await browser.close();
