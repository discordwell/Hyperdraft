// The style sheets of the later pages come with their script (`late-css.ts`), so nothing that the title or the chart is drawn with may be dressed by one of them: it would stand there bare on a slow line, and jump as they come
// (asked for so, 2026-12-24: no page is ever shown half).
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts sheets

import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { DEFAULT_SETTINGS } from "../../../../packages/shell/src/game.ts";
import type { Observation } from "../../rules/observe.ts";
import { engine } from "../engine.ts";
import { fresh } from "../local.ts";
import type { Late } from "../late-css.ts";

// Her body, her cranes and the layers behind the page are the window's own.
vi.mock("../ship.ts", async () => ({ KINDS: (await import("../../ship/kinds.ts")).MODELS, body: { high: 0.37, rise: () => 0 } }));
vi.mock("../her-layer.tsx", async (own) => ({ ...(await own<object>()), Her: () => null, calm: () => true, useSea: () => ({ under: () => ({ sheet: null }) }) }));
vi.mock("react-dom", async (own) => ({ ...(await own<object>()), createPortal: (what: unknown) => what }));
vi.mock("../cost.ts", () => ({ useCost: () => null, useReckoning: () => undefined }));
vi.mock("../water.tsx", () => ({ Water: () => null }));
vi.mock("../greets.tsx", () => ({ Greets: () => null }));
vi.mock("../at-work.tsx", () => ({ AtWork: () => null, Stars: () => null, useLeaves: () => ({ pressed: null, leaves: null, go: () => undefined }) }));
const came = vi.hoisted(() => ({ late: null as Record<string, string> | null }));
vi.mock("../sheets.ts", () => ({ putOn: () => false, comeOn: (late: Record<string, string>) => { came.late = late; } }));

for (const [name, is] of Object.entries({ innerWidth: 1665, innerHeight: 900, devicePixelRatio: 1 })) vi.stubGlobal(name, is);
const { ChartPage } = await import("../chart.tsx"), { Title } = await import("../title.tsx");
await import("../late-css.ts");
const late = came.late as Late;

function drawn(Of: ComponentType<never>, screen: "title" | "run", obs: Observation | null, form: "desk" | "phone"): string {
  const shell = { busy: false, revision: 0, settings: DEFAULT_SETTINGS, screen, undoDepth: 0, save: { kind: "none" } }, legal = obs?.legal ?? [], snap = { shell, offered: legal };
  const store = { nameOf: () => undefined, undoName: () => null, nothingToUndo: () => null, recordNotice: null, lastStep: () => null, pageVariantName: () => null, lastDifficulty: "regular", subscribe: () => () => undefined, getSnapshot: () => snap, game: { engine, words: { terms: {}, keywords: {} } } };
  const Any = Of as ComponentType<Record<string, unknown>>, size = form === "desk" ? { w: 1665, h: 900 } : { w: 844, h: 390 };
  const model = { obs, newest: obs, purse: obs ?? { blood: 1, bloodMax: 1, containers: 0, lights: 0, day: 1 }, legal: new Set(legal.map((l) => l.key)), local: fresh, shell, profile: engine.profiles.fresh };
  return renderToStaticMarkup(<StoreContext.Provider value={store as never}><Any box={{ form, size, scale: 1, offset: { x: 0, y: 0 } }} model={model} send={() => undefined} /></StoreContext.Provider>);
}
const begun = (seed: number): Observation => engine.observe(engine.newRun({ seed, difficulty: seed % 2 === 0 ? "hard" : "regular", variant: null } as never, engine.profiles.fresh));

/** What stands between commas that no bracket is round. */
function parts(all: string): readonly string[] {
  const out = [""]; let deep = 0;
  for (const c of all) { if (c === "(") deep++; else if (c === ")") deep--; if (c === "," && deep === 0) out.push(""); else out[out.length - 1] += c; }
  return out.map((one) => one.trim());
}
/** Each choice of an `:is` by itself. */
function choices(selector: string): readonly string[] {
  const at = selector.search(/:(?:is|where)\(/); if (at < 0) return [selector];
  const from = selector.indexOf("(", at) + 1; let to = from; for (let deep = 1; deep > 0; to++) deep += selector[to] === "(" ? 1 : selector[to] === ")" ? -1 : 0;
  return parts(selector.slice(from, to - 1)).flatMap((one) => choices(selector.slice(0, at) + one + selector.slice(to)));
}
/** The selectors of a sheet, each by itself. */
const selectors = (sheet: string): readonly string[] => [...sheet.replace(/\/\*[^]*?\*\//g, "").replace(/@keyframes [\w-]+ \{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "").replace(/@media[^{]*\{/g, "").matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap(([, on]) => parts(on!).flatMap(choices));
/** What is on a page, each with what it lies in. */
type El = { readonly tag: string; readonly has: string; readonly up: El | null };
function elements(page: string): readonly El[] {
  const all: El[] = []; let up = null as El | null;
  for (const [, ends, tag, has, shut] of page.matchAll(/<(\/?)([\w-]+)((?:\s[\w-]+(?:="[^"]*")?)*)\s*(\/?)>/g)) if (ends) up = up?.up ?? null; else { const el: El = { tag: tag!, has: has!, up }; all.push(el); if (!shut) up = el; }
  return all;
}
/** One thing by its own name, classes and attributes. */
function is(one: string): (el: El) => boolean {
  const tag = /^[\w-]+/.exec(one)?.[0], has = [...[...one.matchAll(/\.([\w-]+)/g)].map(([, c]) => new RegExp(`class="(?:[^"]* )?${c}[" ]`)), ...[...one.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)].map(([, a, v]) => new RegExp(` ${a}="${v ?? ""}`))];
  return (el) => (tag === undefined || el.tag === tag) && has.every((x) => x.test(el.has));
}
/** Whether a selector is about anything there. What is neither a name nor a place counts as met, so rather too much is found than too little. */
function finds(selector: string, all: readonly El[]): boolean {
  let bare = selector; const inside: string[] = [];
  for (let was = ""; was !== bare; ) { was = bare; bare = bare.replace(/:([\w-]+)\(([^()]*)\)/g, (_, what: string, holds: string) => { if (what === "has") inside.push(holds); return ""; }); }
  if (!inside.every((holds) => parts(holds).some((one) => finds(one.replace(/^[>+~ ]+/, ""), all)))) return false;
  const chain = bare.replace(/::?[\w-]+/g, "").trim().split(/\s*([>+~]|\s)\s*/), last = is(chain.at(-1)!);
  const holds = (el: El, i: number): boolean => i < 1 || (() => { const by = chain[i]!, one = is(chain[i - 1]!); if (/[+~]/.test(by)) return all.some((x) => x !== el && x.up === el.up && one(x) && holds(x, i - 2)); for (let up = el.up; up !== null; up = by === ">" ? null : up.up) if (one(up) && holds(up, i - 2)) return true; return false; })();
  return all.some((el) => last(el) && holds(el, chain.length - 2));
}

describe("a sheet that comes late", () => {
  it("dresses nothing of the title or the chart", () => {
    const pages = (["desk", "phone"] as const).flatMap((form) => [drawn(Title as never, "title", null, form), ...[1, 2, 3].map((seed) => drawn(ChartPage as never, "run", begun(seed), form))]);
    expect(pages.every((page) => page.includes('class="hf'))).toBe(true);
    const all = Object.entries(late).flatMap(([name, sheet]) => selectors(sheet).map((one) => [name, one] as const)), /* the layers under the page are laid by the rule of their own place, `#hf-under > div`, which weighs more than any class */ there = pages.map((page) => elements(page).filter((el) => el.up?.has.includes('id="hf-under"') !== true));
    expect(all.length).toBeGreaterThan(400);
    expect(there.every((page) => finds(".hf button", page) && !finds(".hf-foot .lk-end", page))).toBe(true);
    expect(all.filter(([, one]) => there.some((page) => finds(one, page))).map((x) => x.join(": "))).toEqual([]);
  });
});
