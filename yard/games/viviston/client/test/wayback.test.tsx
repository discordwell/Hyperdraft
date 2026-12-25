// On Regular one goes back over pages, fights and shops, and each page one comes to stands finished: what it plays by itself as one
// comes there by a step (its hands come up, its numbers run, its doors swing, it is heard) it does not play again (asked for so, 2026-12-24).
// From yard/: node_modules/.bin/vitest run --config games/viviston/client/vitest.config.ts wayback

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import type * as Layer from "../her-layer.tsx";

/** What the page has played since one came to it, and what it does once it is drawn, and as it goes. */
const played = new Set<string>(), effects: (() => unknown)[] = [], goes: (() => void)[] = [];
let now = 1000, frames: ((t: number) => void)[] = [];

/** Answers to every name and every call with itself: what is drawn on a canvas is not looked at. */
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : k === "width" || k === "height" ? 10 : k === "data" ? new Uint8ClampedArray(64) : nothing), set: () => true, apply: () => nothing });
/** An element of no page. */
function el(): HTMLElement {
  let kids: unknown[] | null = null;
  const own: Record<string | symbol, unknown> = {
    dataset: {}, offsetWidth: 100, offsetHeight: 100, clientWidth: 100, width: 100, height: 100, naturalWidth: 100, naturalHeight: 100, textContent: "", innerHTML: "", isConnected: false,
    style: new Proxy({} as Record<string | symbol, unknown>, { get: (t, k) => t[k] ?? (k === "transform" || k === "translate" ? "" : () => undefined), set: (t, k, v) => { t[k] = v; return true; } }),
    animate: (_: unknown, o: number | { readonly duration?: number }) => { if ((typeof o === "number" ? o : (o.duration ?? 0)) > 0) played.add("something of it moves"); return { finished: new Promise(() => undefined), finish: () => undefined, cancel: () => undefined, play: () => undefined }; },
    getContext: () => nothing, getAnimations: () => [], closest: () => null, querySelector: () => el(), querySelectorAll: () => [el()], decode: async () => undefined, cloneNode: el, getAttribute: () => "it", complete: true, toBlob: (done: (it: null) => void) => done(null),
    getBoundingClientRect: () => ({ left: 0, top: 0, x: 0, y: 0, width: 100, height: 100, right: 100, bottom: 100 }),
  };
  return new Proxy(own, { get: (t, k) => (k === "children" ? (kids ??= [1, 2, 3, 4, 5].map(el)) : k in t ? t[k] : k === "then" || k === "fonts" ? undefined : /^(parent|first|last)/.test(String(k)) ? (t[k] = el()) : () => undefined), set: (t, k, v) => { t[k] = v; return true; } }) as never;
}
const held = vi.hoisted(() => <M extends object>(own: M): M => Object.fromEntries(Object.entries(own).map(([name, f]) => [name, !name.startsWith("jsx") ? f : (type: unknown, props: { ref?: { current: unknown } | ((at: unknown) => (() => void) | undefined) }, ...rest: unknown[]) => {
  if (typeof type === "string" && props.ref != null) { if (typeof props.ref === "object") props.ref.current = el(); else { const set = props.ref; effects.push(() => { const off = set(el()); if (typeof off === "function") goes.push(off); }); } }
  return (f as (...all: unknown[]) => unknown)(type, props, ...rest);
}])) as M);
vi.mock("react/jsx-dev-runtime", async (own) => held(await own<object>()));
vi.mock("react/jsx-runtime", async (own) => held(await own<object>()));
vi.mock("react", async (own) => ({ ...(await own<object>()), useSyncExternalStore: (_: unknown, get: () => unknown) => get(), useEffect: (f: () => unknown) => void effects.push(f), useLayoutEffect: (f: () => unknown) => void effects.push(f) }));
vi.mock("react-dom", async (own) => ({ ...(await own<object>()), createPortal: (it: unknown) => it }));
vi.mock("react-dom/client", () => ({ createRoot: () => ({ render: () => undefined, unmount: () => undefined }) }));
vi.mock("../sound/mouth.ts", async (own) => ({ ...(await own<object>()), sound: new Proxy({}, { get: (_, name) => () => void (["creeps", "blood", "open"].includes(String(name)) || played.add(`it is heard: ${String(name)}`)) }) }));
vi.mock("../move/press.ts", async (own) => ({ ...(await own<object>()), pressed: () => ({ undo: true }) }));
vi.mock("../first/first.tsx", async (own) => ({ ...(await own<object>()), pictureLies: () => undefined }));
// She stands there, and every picture is here.
const placed = (id: string): object => { const [what, n = ""] = id.split(":"), [i, many = 5] = n.split("/").map(Number) as [number, number?]; return { x: what === "rib" ? 1100 - 140 * i : 400 + (700 * (i || 0)) / many, y: 500, r: 20 }; };
const ship = { grown: () => 1, coming: () => false, place: placed, under: (x: number) => ({ x, y: 500, nx: 0, ny: -1, tone: 0 }), canvas: () => null, paint: () => null, tell: () => undefined, falls: () => 9 };
vi.mock("../her-layer.tsx", async (own) => { const real = await own<typeof Layer>(), her = () => ship; return { ...real, calm: () => false, placeOf: placed, her, useSea: () => ({ ...real, over: false, her }) }; });
vi.mock("../../look/art.ts", async (own) => { const picture = async (): Promise<object> => el(); return { ...(await own<object>()), picture, pictureFirst: picture, layer: () => [el(), nothing] }; });
// Where each hand of hers was in the first picture of the page.
const first = new Map<string, { readonly x: number; readonly y: number; readonly comes?: number }>();
vi.mock("../../look/late.ts", async (own) => ({ ...(await own<object>()), theArms: async () => ({ brings: async () => undefined, armsOn: async () => ({ there: () => true, size: () => undefined, dispose: () => undefined, draw: (all: readonly { readonly id: string; readonly palm: { readonly x: number; readonly y: number }; readonly comes?: number }[]) => {
  for (const { id, palm: { x, y }, comes = 1 } of all) { const was = first.get(id); if (was === undefined) first.set(id, { x, y, comes }); else if (Math.hypot(x - was.x, y - was.y) > 30 || Math.abs(comes - was.comes!) > 0.1) played.add("her hands go to their places"); }
} }) }) }));

const presses: ((e: object) => void)[] = []; vi.stubGlobal("window", globalThis); vi.stubGlobal("addEventListener", (_: string, f: (e: object) => void) => presses.push(f));
const { cameBy } = await import("../move/pace.ts"); vi.unstubAllGlobals();
const { find, quick } = await import("../../test/quick.ts"), { run } = await import("../../content/index.ts"), { StoreContext } = await import("../../../../packages/shell/src/app/context.tsx"), { DEFAULT_SETTINGS } = await import("../../../../packages/shell/src/game.ts");
const { fresh } = await import("../local.ts"), { numbers } = await import("../move/numbers.ts"), { Bears } = await import("../bears.ts"), game = (await import("../index.tsx")).default; const { fightsCome, restComes } = await import("../behind.ts"); await fightsCome(); await restComes();
vi.spyOn(console, "warn").mockImplementation(() => undefined);
vi.spyOn(Bears.prototype, "say").mockImplementation(({ open, swings }) => { if (swings === true) played.add("her doors swing"); if (open === true && fights) played.add("her doors stand open in a fight"); });
let fights = false;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
  vi.stubGlobal("window", globalThis); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => undefined }); vi.stubGlobal("performance", { now: () => now });
  vi.stubGlobal("innerWidth", 1440); vi.stubGlobal("innerHeight", 800); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener: () => undefined })); vi.stubGlobal("getComputedStyle", () => ({ opacity: "1" }));
  vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("removeEventListener", () => undefined); vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => undefined);
  for (const name of ["ResizeObserver", "MutationObserver"]) vi.stubGlobal(name, class { observe(): void {} disconnect(): void {} });
  vi.stubGlobal("Path2D", function () { return nothing; }); vi.stubGlobal("Image", function () { return el(); });
  vi.stubGlobal("document", Object.assign(el(), { body: el(), documentElement: el(), head: el(), hidden: false, createElement: el, getElementById: el }));
});

type Page = keyof typeof VIEWS;
const { views } = game, VIEWS = { signal: views.services["signal"], graveyard: views.services["graveyard"], quiet: views.services["quiet"], port: views.services["port"], seam: views.services["seam"], wrecks: views.reward, arm: views.reward, end: views.ending, fight: views.fight };
let jump = 0;
/** What plays on this page within three seconds after one came to it by a step, or by going back. */
async function plays(page: Page, back: boolean): Promise<readonly string[]> {
  let s = page === "fight" ? run.newRun({ seed: 3, difficulty: "regular" }) : find((_, p) => ("ask" in p ? p.ask : p.at) === page);
  if (page === "fight") for (let at = run.observe(s).page; !("at" in at && at.at === "fight"); at = run.observe(s).page) { const r = run.step(s, run.legal(s)[0]!.key); if (!r.ok) throw new Error(r.why); s = r.state; }
  const obs = (page === "fight" ? run : quick).observe(s), shell = { busy: false, revision: 0, settings: DEFAULT_SETTINGS, screen: "game", undoDepth: 0, save: null, drawer: null, back, jump: ++jump }, model = { obs, newest: obs, purse: obs, legal: new Set(obs.legal.map((l) => l.key)), local: fresh, shell, profile: null }, snap = { shell, model, offered: obs.legal };
  const none: readonly [] = [];
  const store = { undoName: () => null, nothingToUndo: () => "yet", nameOf: () => "", subscribe: () => () => undefined, getSnapshot: () => snap, send: () => undefined, game, shelf: { subscribe: () => () => undefined, runs: () => none }, endedRun: () => null };
  fights = page === "fight"; numbers.set({ ...obs, containers: obs.containers + 3 }); played.clear(); first.clear(); effects.length = goes.length = 0; frames = []; cameBy(shell);
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(VIEWS[page] as never, { box: { form: "desk", size: { w: 1665, h: 900 }, scale: 1, offset: { x: 0, y: 0 } }, model, send: () => undefined })));
  if (html.includes('data-past="false"')) played.add("not all of it is there");
  // Undo is pressed once more than there was something to undo, as one does who holds it down.
  if (back) for (const f of presses) f({ key: "z" });
  for (const f of effects.splice(0)) f();
  if (numbers.get()?.containers !== obs.containers) played.add("its numbers run");
  for (let i = 0; i < 60; i++) { now += 50; vi.advanceTimersByTime(50); for (const f of frames.splice(0)) f(now); for (let k = 0; k < 9; k++) await Promise.resolve(); }
  goes.forEach((f) => f()); await Promise.resolve();
  return [...played];
}

const [DOORS, NUMBERS, HANDS, MOVES] = ["her doors swing", "its numbers run", "her hands go to their places", "something of it moves"];
it.each<[Page, ...string[]]>([
  ["signal", DOORS, NUMBERS, MOVES], ["graveyard", DOORS, NUMBERS, MOVES], ["quiet", DOORS, NUMBERS, HANDS, MOVES], ["port", DOORS, NUMBERS, MOVES], ["seam", "not all of it is there", DOORS, NUMBERS, MOVES],
  ["wrecks", DOORS, NUMBERS, HANDS, MOVES], ["arm", DOORS, NUMBERS, HANDS, MOVES], ["end", DOORS, NUMBERS, MOVES], ["fight", "it is heard: out", "her doors stand open in a fight", DOORS, HANDS, MOVES],
])("%s: by a step it comes, and by going back it stands", async (page, ...all) => {
  // Also where it was never seen before: the page of a run that was kept, and goes on, has told nothing yet.
  expect(await plays(page, true)).toEqual([]);
  expect(new Set([...(await plays(page, false)), ...(await plays(page, false))])).toEqual(new Set(all));
  expect(await plays(page, true)).toEqual([]);
});
