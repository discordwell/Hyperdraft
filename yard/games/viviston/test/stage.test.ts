// The board on a canvas that draws nothing: what it takes in and lets go of, whatever the window did meanwhile.

import { afterAll, afterEach, beforeAll, expect, test, vi } from "vitest";
import { Store } from "../../../packages/shell/src/app/store.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { namespaceOf } from "../../../packages/shell/src/game.ts";
import { createReplayer } from "../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../packages/shell/test/fixture/replayer.ts";
import type { Fought, Model, Shape } from "../client/engine.ts";
import { FIGHT, engine, fightKeys } from "../client/engine.ts";
import type { Arms, Reach, Spot } from "../client/fight/arms-types.ts";
import { C, TAKES } from "../client/fight/ink.ts";
import { gape } from "../client/fight/gape.ts";
import { beside } from "../client/fight/marks.ts";
import { rules } from "../client/fight/rules.ts";
import { caughtIn, type Ev, type Fight, type Move, moveOf } from "../client/fight/seam.ts";
import { TAKE_BACK } from "../rules/fight-door.ts";
import { counts } from "../client/fight/left.ts";
import { hush, line } from "../client/fight/teach.ts";
import type { Hull } from "../client/fight/hulls-types.ts";
import { isGreat, mouthOf, shipOf } from "../look/ships.ts";
import type { Goes, Living, Shown, Stage } from "../client/fight/stage.ts";
import { runAt } from "../client/lesson/table.ts";
import { skins } from "../client/theme.ts";
import { PARTS } from "../content/cards.ts";
import { KINDS } from "../content/foes.ts";
import { GROUPS } from "../content/groups.ts";
import { does } from "../client/fight/foretell.ts";
import { Givers } from "../client/fight/given.ts";
import { beats, gathered, lasts } from "../client/fight/play.ts";
import { door as makeDoor } from "../fight/door.ts";
import { Fight as Engine, RULES, step } from "../fight/engine.ts";
import type { Act, State } from "../fight/types.ts";
import { ROPES } from "../client/fight/chains.ts";
import { frontOf, postOf, standsAt } from "../look/bays.ts";
import { bayAt, cargoIn } from "../rules/cubicles.ts";
import type { Observation } from "../rules/observe.ts";
import { FLANK, SITS } from "../look/flank.ts";
import { ICONS } from "../look/icons.ts";
import { footOf } from "../client/fight/gates.ts";
import type { Mark } from "../client/ship.ts";
import { herBack } from "../look/art.ts";
import { fights, footAt, rowIn } from "../look/stand.ts";
import { BOOK, K, ask, board, end } from "./board.ts";

const door = makeDoor(BOOK);
/** What the page is given to do: just what the game gives it, never more (2026-12-23: these tests knew acts that the game kept to itself). */
const keys = (_: typeof K, s: State, _all = true): string[] => door.legal(s).map((a) => a.key);

// The pictures come through React, which the rules' tests do not have.
vi.mock("../client/art.ts", () => ({ painted: () => null }));

/** Answers to every name and every call with itself. */
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" ? 10 : nothing), set: () => true, apply: () => nothing });
type Written = { readonly s: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number; /** How large its letters are, in pixels of the window. */ readonly px: number };
/** What the top canvas has on it since it was last cleared. */
let written: Written[] = [];
/** The filled discs on it, each with how much had been written before it: a picture that may lie on a number. */
let discs: { readonly x: number; readonly y: number; readonly r: number; readonly after: number }[] = [];
/** The colours of the plates on it. */
let plates: string[] = [];
/** The circles drawn on it. */
let rings: { readonly x: number; readonly y: number; readonly r: number; readonly wide: number; readonly color: string }[] = [];
/** The cubicles on it that are lit as what is about to be filled, by their middles, and how high. */
let opened: (Spot & { readonly h: number })[] = [];
/** The paths that were filled on it since it was last cleared: the icons. */
let drawn = new Set<string>();
/** A canvas that keeps only what is written on it, and where. */
function paper(canvas: { readonly className: string }): unknown {
  let at = { k: 1, x: 0, y: 0 }, kept: { at: typeof at; own: Record<string, unknown> }[] = [], own: Record<string, unknown> = { font: "10px", textAlign: "center", globalAlpha: 1 }, disc: { x: number; y: number; r: number } | null = null, box: (Spot & { readonly h: number }) | null = null;
  const px = (): number => parseFloat(/([\d.]+)px/.exec(String(own["font"]))?.[1] ?? "10"), wide = (s: string): number => s.length * px() * 0.52;
  const does: Record<string, unknown> = {
    save: () => void kept.push({ at, own: { ...own } }), restore: () => { const was = kept.pop(); if (was !== undefined) ({ at, own } = was); },
    setTransform: (k: number) => { at = { k, x: 0, y: 0 }; kept = []; }, translate: (x: number, y: number) => { at = { ...at, x: at.x + x * at.k, y: at.y + y * at.k }; }, scale: (k: number) => { at = { ...at, k: at.k * k }; },
    clearRect: () => { if (canvas.className === "hff-top") { written = []; opened = []; discs = []; rings = []; plates = []; drawn = new Set(); } }, fillRect: () => { if (own["globalCompositeOperation"] === "destination-in" && Number(/([\d.]+)\)$/.exec(String(own["fillStyle"]))?.[1]) <= 0.3) (does["clearRect"] as () => void)(); }, beginPath: () => { disc = box = null; }, arc: (x: number, y: number, r: number) => { disc = { x: at.x + x * at.k, y: at.y + y * at.k, r: r * at.k }; }, stroke: (path?: unknown) => { if (typeof path !== "object" && disc !== null && canvas.className === "hff-top") rings.push({ ...disc, wide: Number(own["lineWidth"]) * at.k, color: String(own["strokeStyle"]) }); }, fill: (path?: unknown) => { if (typeof path !== "object" && box !== null && canvas.className === "hff-top" && own["fillStyle"] === TAKES.bright) opened.push(box); if (typeof path === "object" && canvas.className === "hff-top") drawn.add((path as { readonly d: string }).d); /* a path of its own is not the circle drawn last */ if (typeof path !== "object" && disc !== null && disc.r > 11 && canvas.className === "hff-top") discs.push({ ...disc, after: written.length }); }, measureText: (s: string) => ({ width: wide(String(s)) }),
    roundRect: (x: number, y: number, w: number, h: number) => { box = { x: at.x + (x + w / 2) * at.k, y: at.y + (y + h / 2) * at.k, h: h * at.k }; if (canvas.className === "hff-top" && own["fillStyle"] === "rgba(13,23,25,.92)" && [C.good, "#ff9384"].includes(String(own["strokeStyle"]))) plates.push(String(own["strokeStyle"])); },
    fillText: (s: string, x: number, y: number) => { const w = wide(String(s)), left = own["textAlign"] === "left" ? 0 : own["textAlign"] === "right" ? w : w / 2; if (canvas.className === "hff-top" && Number(own["globalAlpha"]) > 0.3) written.push({ s: String(s), x: at.x + (x - left) * at.k, y: at.y + (y - 0.36 * px()) * at.k, w: w * at.k, h: 0.72 * px() * at.k, px: px() * at.k }); },
  };
  return new Proxy({}, { get: (_, k) => does[k as string] ?? own[k as string] ?? nothing, set: (_, k, to) => { own[k as string] = to; return true; } });
}
/** Pairs that lie on one another by more than a tenth of the smaller, and what a picture covers. */
const clashes = (): string[] => [...discs.flatMap((d) => written.slice(0, d.after).flatMap((a) => (Math.hypot(Math.max(a.x - d.x, 0, d.x - a.x - a.w), Math.max(a.y - d.y, 0, d.y - a.y - a.h)) < d.r * 0.85 ? [`a picture on "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`] : []))), ...written.flatMap((a, i) => written.slice(0, i).flatMap((b) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 && w * h > 0.1 * Math.min(a.w * a.h, b.w * b.h) ? [`"${b.s}" and "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`] : [];
}))];
let frame: ((t: number) => void) | null = null, Made: typeof Stage, makeArms: typeof import("../client/fight/arms.ts").makeArms;
beforeAll(async () => {
  vi.stubGlobal("document", { hidden: false, images: [], documentElement: { dataset: {} }, head: { append: () => undefined }, createElement: () => { const it = { className: "", width: 0, height: 0, style: {}, remove: () => undefined, addEventListener: () => undefined, getContext: (kind: string) => (kind === "2d" ? (own ??= paper(it)) : null) }; let own: unknown; return it; } });
  vi.stubGlobal("Image", class { complete = false; decode(): Promise<void> { return new Promise(() => undefined); } });
  vi.stubGlobal("Path2D", class { d: string; constructor(d = "") { this.d = d; } });
  vi.stubGlobal("devicePixelRatio", 1);
  vi.stubGlobal("location", { search: "?pace=0&her=old" });
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => { frame = f; return 1; });
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  ({ Stage: Made } = await import("../client/fight/stage.ts"));
  ({ makeArms } = await import("../client/fight/arms.ts"));
}, 60_000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** The acts the board has asked for, and what stands in the yellow note. */
let done: string[] = [], noted: string | null = null;
/** The title of the card that lies open. */
let card: string | null = null, words = "";
/** What it stands beside, and what it may not lie on. */
let asks: { readonly at: Spot & { readonly r: number }; readonly clear: readonly (Spot & { readonly r: number })[] } | null = null;
const lit: number[] = [];
/** The containers painted on her back, and where: none, unless a test puts some there. Null: it is still to be put on her. */
let cargo = new Map<string, Spot | null>();
/** What the bar over the page was told last. */
let bar: { readonly now: Living; readonly goes: Goes } | null = null;
/** Whether her body is still being made. */
let coming = false;
/** Whether her hands are seen whole and each has its own place on a ship, and what her arms were told last then. */
let whole = false, reached: readonly Reach[] = [];
/** How far beside its place she still is while she comes into the picture. */
let astray = 0;
/** A board of the page's size, before it is shown anything. */
/** Whether her hands rest on her back, and how bright each of her ribs was lit last. */
/** Whether it is known where her back is. */
let backed = false;
/** Whether she lies where the new look paints her: her ribs, and the line of her back. */
let painted = false;
const near = (line: readonly (readonly [number, number])[], x: number): number => line.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a))[1];
const lying = (w: number, h: number): { readonly place: (id: string) => Mark | null; readonly under: (x: number) => Spot } => {
  const at = fights({ form: "desk", size: { w, h } } as Parameters<typeof fights>[0]), long = at.w, k = long / FLANK.w, ox = at.x - long / 2 + SITS.x * long, oy = at.y - (FLANK.h * k) / 2 + SITS.y * long, { back, wounds, bays } = FLANK, seen = (p: Spot, r = 30): Mark => ({ x: ox + p.x * k, y: oy + p.y * k, r: r * k });
  return { place: (id) => { const [what, which = ""] = id.split(":"), [i, many] = which.split("/").map(Number) as [number, number]; if (what === "rib" || what === "bleeds") return seen(wounds[i]!); if (what === "front") return seen(frontOf(bays!, i)); if (what === "blows") { const [left, right] = postOf(bays!, wounds[i]!.x), top = near(back, wounds[i]!.x) + 32, foot = wounds[i]!.y - wounds[i]!.high / 2 - 3; return { ...seen({ x: (left + right) / 2, y: (top + foot) / 2 }), wide: (right - left + 12) * k, high: (foot - top) * k } as Mark; } if (what !== "arm" && what !== "under") return null; const x = footAt(i, many) * FLANK.w; return seen({ x, y: near(back, x) + (what === "arm" ? 0 : 0.2 * FLANK.w) }, 26); }, under: (x) => ({ x, y: oy + (near(back, (x - ox) / k) + 6) * k }) };
};
/** Where the wrist of a hand on a ship is drawn, if that is not where the hand is. */
let heel: ((id: string) => Spot | null) | null = null;
/** How far a place is from a hand as it is drawn, from its arm and from its palm; without it none is drawn. */
let off: NonNullable<Arms["off"]> | null = null;
let rests = false, stacks = false, glows: Readonly<Record<string, number>> = {};
// One test that failed with the new look on left it on for the next ten, and they failed for it (2026-12-23).
afterEach(() => { rests = stacks = whole = backed = painted = coming = false; astray = 0; glows = {}; heel = off = null; cargo = new Map(); hush(false); });
function up(w = 1728, h = 934, phone = false, calm = true): Stage {
  const k = w / 1728, lay = lying(w, h);
  const stage = new Made({ dataset: {}, style: {}, append: () => undefined, replaceChildren: () => undefined, querySelector: () => null, querySelectorAll: () => [] } as unknown as HTMLElement, {
    rules, calm, say: () => undefined, act: (key: string) => void done.push(key), note: (what: { readonly text: string } | null) => { noted = what?.text ?? null; return true; }, tell: (what: ({ readonly told: { readonly title: string } } & NonNullable<typeof asks>) | null) => { card = what?.told.title ?? null; const { words: says = "", now = "", next = "" } = (what?.told ?? {}) as { words?: string; now?: string; next?: string }; words = [says, now, next].join(" "); asks = what; }, city: null, living: (now: Living, goes: Goes) => { if (lit.at(-1) !== now.lights) lit.push(now.lights); bar = { now, goes }; },
    her: { place: (id: string) => (cargo.get(id) ?? (painted || rests ? lay.place(id) : id.startsWith("rib:") ? { x: (1100 - 140 * +id.slice(4) + astray) * k, y: 0.58 * h, r: 40 * k } : null)), coming: () => coming, under: (x: number) => (painted || rests ? { ...lay.under(x), nx: 0, ny: -1, tone: 0 } : backed ? { x, y: 0.53 * h, nx: 0, ny: -1, tone: 0 } : null), canvas: () => null, grasps: whole, get stacks() { return stacks; }, arms: (host: HTMLElement) => (whole ? { ...makeArms(host, () => null), off: (id: string, at: Spot) => off?.(id, at) ?? null, ...(off === null ? {} : { ends: (id: string) => { const r = reached.find((q) => q.id === id); return r === undefined ? null : { foot: r.root, elbow: r.root, hand: r.palm }; } }), ...(heel === null ? {} : { heel, along: (id: string, far: number) => { const q = heel?.(id); return q == null ? null : { x: q.x - 0.4 * far, y: q.y + 0.9 * far }; } }), draw: (arms: readonly Reach[]) => { reached = arms; } } : makeArms(host, () => null)), get rests() { return rests; }, tell: (what: { readonly lights?: typeof glows }) => { glows = what.lights ?? glows; }, boxes: () => [...cargo.keys()].filter((id) => id.startsWith("box:")), paint: (id: string) => (cargo.has(id) ? `paint of ${id}` : null), lifted: () => undefined },
  } as unknown as ConstructorParameters<typeof Stage>[1]);
  stage.size(w, h, phone ? 34 : painted || rests ? 54 * k : 54, phone);
  return stage;
}
/** It opens when everybody can be drawn. */
const opens = (stage: Stage): Promise<void> => vi.waitFor(() => expect(stage.busy).toBe(false));

test("a turn of which no picture was drawn leaves the board at its end, and it goes on", async () => {
  const stage = up();
  const before = board({ hand: ["palm"], foes: ["picket"], wounds: { 2: 5 } }), done = step(K, before, "end"), at = (s: typeof before): Fight => s as unknown as Fight;
  const page = (s: typeof before, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)), ...more });
  const played = { n: 1, key: "end", events: done.events as readonly Ev[] };
  stage.show(page(before, {}));
  await opens(stage);
  frame?.(16);
  stage.show(page(before, { next: at(done.state), played, clock: () => 0, legal: new Set() }));
  expect(stage.busy).toBe(true);
  // The window was hidden: the whole turn passes, and the page goes on, before the next picture.
  stage.show(page(done.state, { played }));
  frame?.(4000);
  expect(stage.busy).toBe(false);
  expect(stage.view?.blood).toBe(done.state.blood);
  expect(stage.view?.turn).toBe(done.state.turn);
  stage.dispose();
});

test("the ships of a new fight wait until the doors over her back have begun to fall, and no longer than that; whoever takes something up has them at once", async () => {
  for (const [falls, takes] of [[true, false], [false, true], [false, false]] as const) {
    const s = board({ hand: ["palm"], foes: ["picket"], turn: 1 }), stage = up(1728, 934, false, false), seen = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot>; o: { her: { falls?: () => number } } }, see = s as unknown as Fight; let clock = 0, since = 0;
    seen.o.her.falls = () => since; const draw = (ms: number): void => { for (let i = 0; i < ms / 16; i++) frame?.((clock += 16)); }, far = (): number => { const { x, y } = seen.p("f1"), to = seen.home.get("f1")!; return Math.hypot(x - to.x, y - to.y); };
    stage.show({ see, next: see, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); draw(1500); expect(far(), "it waits").toBeGreaterThan(200);
    if (falls) since = 0.4; if (takes) stage.down(seen.p("a0")); draw(1600); if (falls || takes) expect(far(), "it is there").toBeLessThan(60); else expect(far()).toBeGreaterThan(200);
    if (!falls && !takes) { draw(12000); expect(far(), "where no door falls it comes all the same").toBeLessThan(60); } stage.dispose();
  }
});

// "Drag the hand onto the ship" stood there for three seconds with no hand and no other ship (2026-12-24).
test("a fight says that its hands and its ships are here only once she is, and they are in their places", async () => {
  const s = board({ hand: ["palm"], foes: ["picket"], turn: 1 }), stage = up(1728, 934, false, false), seen = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot> }, see = s as unknown as Fight; let clock = 0, early = 0;
  expect(stage.here, "nothing is shown yet").toBe(false); coming = true; stage.show({ see, next: see, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage);
  for (let i = 0; i < 60; i++) frame?.((clock += 16)); expect(stage.here, "she herself is still coming").toBe(false); coming = false;
  for (let i = 0; i < 1000 && !stage.here; i++) { frame?.((clock += 16)); const { x, y } = seen.p("f1"), to = seen.home.get("f1")!; if (stage.here && Math.hypot(x - to.x, y - to.y) > 60) early++; }
  expect([stage.here, early]).toEqual([true, 0]); stage.dispose();
});

// Pressed while her doors still stood open, "End the turn" let blows fall on them from ships that were not there yet (2026-12-23).
test("what is pressed in a new fight waits until her doors are shut and the ships are in their places, and in one that goes on it waits for nothing", async () => {
  for (const turn of [1, 2]) {
    const see = board({ hand: ["palm"], foes: ["picket"], turn }) as unknown as Fight, stage = up(1728, 934, false, false), seen = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot>; o: { her: { falls?: () => number } } }; let clock = 0, since = turn === 1 ? 0 : Infinity;
    seen.o.her.falls = () => since; const draw = (ms: number): void => { for (let i = 0; i < ms / 16; i++) frame?.((clock += 16)); };
    stage.show({ see, next: see, played: null, clock: () => null, legal: new Set() }); if (turn === 2) { expect(stage.awaits).toBe(false); stage.dispose(); continue; }
    expect(stage.awaits, "before anything is drawn").toBe(true); await opens(stage); draw(1500); expect(stage.awaits, "the doors stand open").toBe(true);
    since = 0.4; draw(200); expect(stage.awaits, "they fall, and the ships fly in").toBe(true); draw(1600); expect(stage.awaits, "the ships are there before the last door").toBe(true);
    since = 1.4; draw(32); expect(stage.awaits).toBe(false); const { x, y } = seen.p("f1"), to = seen.home.get("f1")!; expect(Math.hypot(x - to.x, y - to.y)).toBeLessThan(20);
    stage.dispose();
  }
});

// Seen twice in walks through the page (2026-12-24): "Cannot set properties of undefined (setting 'threw')". The page shows the fight before an act that is held back, and offered what can be
// done after it: a throw of what no hand there had yet taken. And a turn that was held for long came without a picture.
test("while the first act of a fight waits for the ships, all that the board offers can be done in the fight it shows; and then the act is seen, however long it waited", async () => {
  for (const key of ["grab:a0:c0", "end"]) {
    const s = board({ hand: ["longNose", "palm"], deck: ["palm", "palm", "palm", "palm", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", rib: 1, n: 6 }] }], crates: 3, turn: 1 }), stage = up(1728, 934, false, false), clock = Object.assign(new ManualClock(), { frozen: () => false }); let falls = 0;
    (stage as unknown as { o: { her: { falls?: () => number } } }).o.her.falls = () => falls;
    const store = new Store<Shape>({ clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer, game: {
      id: "viviston", ns: namespaceOf("viviston"), engine, skin: skins, words: {}, forms: ["desk"], hooks: null, views: { route: () => ({ view: "fight" }), over: () => null, waits: () => stage.awaits },
      slice: { init: () => null, model: (i: { readonly obs: unknown; readonly shown: unknown; readonly legal: readonly { readonly key: string }[]; readonly local: unknown }) => ({ obs: i.shown ?? i.obs, newest: i.obs, legal: new Set(i.legal.map((l) => l.key)), local: i.local }), update: (local: unknown) => local, onStep: (step: { readonly shown: readonly unknown[] }) => ({ n: 1, step: step.shown[0] }) },
      cues: { panels: () => [], beats: ({ event }: { readonly event?: Fought }) => (event?.e === "fought" && lasts(event.events as readonly Ev[]) > 0 ? [{ beat: "hold", ms: lasts(event.events as readonly Ev[]) }] : []) },
    } as unknown as GameClient<Shape> });
    store.loadFixture(runAt(s));
    const shows = (): Shown => { const model = store.getSnapshot().model, { obs, newest } = model, played = model.local as unknown as Model["local"]["played"], at = (o: Observation | null): Fight => (o?.page as unknown as { readonly fight: Fight }).fight; return { see: at(obs), next: at(newest), played: played === null ? null : { n: played.n, key: played.step.key, events: played.step.events as readonly Ev[] }, clock: () => { const t = store.replayer.progress(); return t === null ? null : t.t / t.factor; }, legal: fightKeys(model), act: 1 }; };
    const seen: boolean[] = [], draw = (ms: number): void => { for (let i = 0; i < ms / 50; i++) { clock.advance(50); frame?.(clock.now()); seen.push(stage.busy); } };
    stage.show(shows()); store.subscribe(() => stage.show(shows())); await opens(stage); draw(500);
    expect(store.send({ kind: "act", key: `${FIGHT}${key}` as never })).toBeNull(); draw(4000);
    expect([stage.awaits, stage.view?.turn, stage.view?.arms[0]?.on], "it is held").toEqual([true, 1, null]);
    const { see, legal } = shows(); expect(legal.size).toBeGreaterThan(0); for (const k of legal) expect(() => rules.tries(see, k), k).not.toThrow();
    seen.length = 0; falls = 9; draw(6000);
    expect([stage.awaits, stage.busy, stage.view?.turn, stage.view?.arms[0]?.on], "it is done").toEqual(key === "end" ? [false, false, 2, null] : [false, false, 1, "c0"]); if (key === "end") expect(seen.filter(Boolean).length, "the turn is played").toBeGreaterThan(5);
    stage.dispose();
  }
});

// With her doors open an arm stood in the air over an open bay, between two of her posts (2026-12-23).
test("while her back is open an arm that has something over her stands on the post nearest to where that hangs, and stays there", async () => {
  painted = rests = true; const { under } = lying(1728, 934), posts = [420, 560, 700, 840, 980, 1120].map((x) => x + 7);
  herBack.at = (x) => under(x).y; herBack.belly = (x) => under(x).y + 200;
  try {
    for (const hand of [["palm:3"], ["palm:3", "palm:3", "palm:3", "palm:3", "palm:3"]]) for (const holds of hand.keys()) {
      const s = board({ hand, foes: [{ kind: "picket", hull: 90, acts: [] }], things: [{ kind: "wreck", n: 6, of: "picket", in: `a${holds}` }] }) as unknown as Fight, id = `a${holds}`, stage = up(), seen = stage as unknown as { p(id: string): Spot; roots: ReadonlyMap<string, number>; home: ReadonlyMap<string, Spot> };
      let t = 0; const root = (ms: number): number => { for (const end = t + ms; t < end; ) frame?.((t += 16)); return seen.roots.get(id) as number; };
      herBack.posts = () => []; stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set() }); await opens(stage); root(1000);
      herBack.posts = () => posts; const stands = root(1500), hangs = seen.home.get(s.things[0]!.id)!.x, nearest = posts.toSorted((a, b) => Math.abs(a - hangs) - Math.abs(b - hangs))[0] as number;
      expect(stands, `${id} of ${hand.length}`).toBeCloseTo(nearest, 0); expect(Math.abs(root(500) - stands)).toBeLessThan(1); stage.dispose();
    }
  } finally { herBack.at = herBack.belly = () => null; herBack.posts = () => []; }
});

test("the turn that wins the fight ends with the last break, though the page after it is no fight", async () => {
  // The board got nothing to go by then, and the last ship, a boss too, broke like any other (2026-12-23).
  for (const [rank, why] of [["fight", "last"], ["boss", "boss"]] as const) {
    const stage = up(), told: Ev[] = [], s = { ...board({ hand: ["palm:9"], foes: [{ kind: "picket", hull: 3, acts: [] }], on: { a0: "f1" }, turn: 2 }), rank }, done = step(K, s, "end"), see = s as unknown as Fight; let t = 0;
    expect((done.events as readonly Ev[]).some((e) => e.t === "won")).toBe(true);
    stage.show({ see, next: see, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); frame?.(16);
    (stage as unknown as { o: { say: (e: Ev) => void } }).o.say = (e) => void told.push(e);
    stage.show({ see, next: null, played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => (t < 6000 ? t : null), legal: new Set() });
    for (; t < 6000; t += 16) frame?.(1000 + t);
    expect(told.flatMap((e) => (e.t === "break" ? [e.why] : []))).toEqual([why]);
    // And that is the last picture of it: until the page changed the ship stood there again, whole (2026-12-24).
    frame?.(7016); expect(stage.busy).toBe(false); expect(stage.view?.foes.map((f) => f.id)).toEqual([]); stage.dispose();
  }
});

test("a ship that fires twice, nobody knows where, has two marks at two places", async () => {
  const stage = up();
  const blind = { t: "shot", rib: null, n: 9, always: true } as Act, s = board({ hand: ["palm"], foes: [{ kind: "seenAndNotHeard", acts: [blind, { ...blind }] }], turn: 2 }), foe = s.foes[0]!;
  expect(foe.acts.filter((a) => a.t === "shot" && a.rib === null)).toHaveLength(2);
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
  await opens(stage);
  frame?.(16);
  const marks = foe.acts.flatMap((a, i) => (a.t === "shot" ? [stage.spot({ key: "", verb: "grab", who: "a0", to: `x${foe.id}.${i}` } as never)] : []));
  expect(marks.every((m) => m !== null)).toBe(true);
  expect(Math.abs(marks[0]!.x - marks[1]!.x)).toBeGreaterThan(40);
});

test("nothing that is read lies on anything else that is read, however many shots come at once and whatever is held there", async () => {
  // On the page as it is played these two are icons, and only `?her=old` still writes them: they are not weighed against each other. On a phone this weighed words that no phone writes any more, so it is a desk only (2026-12-24).
  const w = 1728, h = 934; let many = 0; const found = (): string[] => clashes().filter((c) => !/^"can't be grabbed" and "gone (?:in \d+ turns|this turn)"/.test(c));
  for (let seed = 1; seed <= 9; seed++) {
    const stage = up(w, h), seen = stage as unknown as { incoming: ReadonlyMap<string, Spot>; p(id: string): Spot };
    const foes = [["monitor", "duellist", "cutter"], ["hospital", "oyster", "bailiff"], ["ram", "lighter", "monitor"], ["blockship", "duellist", "monitor"]][seed % 4]!;
    const shots = (i: number): Act[] => [0, 1].map((n) => ({ t: "shot", n: 4 + 4 * i + n, rib: (seed + i * (1 + (seed % 3)) + n * (seed % 4)) % 5 }) as Act);
    let s = board({ people: seed % 2 === 0 ? ["sunny"] : [], hand: ["palm:6", "palm:6", "greatArm", "sling:5", "seam:5", "palm:9"], deck: ["palm", "sling", "palm", "seam", "palm", "palm", "palm", "palm"], crates: 8, foes: foes.map((kind, i) => ({ kind, acts: shots(i), ...(i === seed % 3 ? { caught: true as const } : {}) })), wounds: { [seed % 5]: 6, [(seed + (seed % 2 === 0 ? 1 : 2)) % 5]: 4 }, blood: 70, seed, places: seed % 2 === 0 ? ["davit", "plain", "shyOne", "plain", "crane"] : ["plain", "plain", "plain", "nightWatch", "plain"] });
    let dice = seed * 7919, clock = 0;
    const roll = (n: number): number => { dice = (Math.imul(dice, 1103515245) + 12345) >>> 0; return (dice >>> 8) % n; };
    for (let act = 0; act < 12 && s.over === null; act++) {
      stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
      if (act === 0) await opens(stage);
      for (let i = 0; i < 4; i++) frame?.((clock += 400));
      if (seen.incoming.size > 2) many++;
      expect(found(), `${w}x${h}, fight ${seed}, act ${act}`).toEqual([]);
      // The same while something is brought to where it can go.
      const pulls = keys(K, s).flatMap((key) => moveOf(key) ?? []).filter((m) => m.to !== null), pull = pulls[roll(Math.max(1, pulls.length))], from = pull === undefined ? null : seen.p(pull.who), to = pull === undefined ? null : stage.spot(pull);
      if (from !== null && to !== null) {
        stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to);
        for (let i = 0; i < 4; i++) frame?.((clock += 400));
        expect(found(), `${w}x${h}, fight ${seed}, act ${act}, ${pull?.key} dragged`).toEqual([]);
        stage.cancel();
      }
      const can = keys(K, s), key = roll(9) === 0 ? "end" : can[roll(can.length)]!;
      s = step(K, s, key).state;
    }
    stage.dispose();
  }
  expect(many).toBeGreaterThan(50);
});

test("while her body is still being made none of her hands is there, and then they are", async () => {
  const stage = up(), s = board({ hand: ["palm:7"], foes: ["picket"], wounds: { 2: 5 } }), has = (what: string): boolean => written.some((q) => q.s === what);
  coming = true;
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
  await new Promise((done) => setTimeout(done, 20));
  for (let i = 1; i < 40; i++) frame?.(i * 200);
  expect(has(String(s.foes[0]!.hull))).toBe(true);
  expect(has("7") || has("5")).toBe(false);
  expect(stage.busy).toBe(true);
  coming = false;
  for (let i = 40; i < 50; i++) frame?.(i * 200);
  expect(has("7") && has("5")).toBe(true);
  expect(stage.busy).toBe(false);
  stage.dispose();
});

// 2026-12-23: on a slow machine eight ships stood there for seconds without what they strike with.
test("while her body is still being made the ships have their weapons all the same", async () => {
  const { Strikes } = await import("../client/fight/strikes.ts"), draws = vi.spyOn(Strikes.prototype, "draw"), stage = up(), s = board({ hand: ["palm"], foes: ["ram"], turn: 2 });
  coming = true;
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
  await new Promise((done) => setTimeout(done, 20));
  for (let i = 1; i < 40; i++) frame?.(i * 200);
  coming = false;
  expect(written.some((q) => q.s === String(s.foes[0]!.hull))).toBe(true);
  expect(draws).toHaveBeenCalled();
  draws.mockRestore(); stage.dispose();
});

// 2026-12-23: the card of a hand lay over the next one, and said only its name and its grip again.
test("the card of what is pointed at lies on no other hand, no struck rib and no number of a ship; and where all is said under the hand there is none", async () => {
  for (const [w, h, phone, wide, high] of [[1728, 934, false, 300, 130], [1440, 900, false, 300, 130], [844, 390, true, 210, 84]] as const) {
    const s = board({ hand: ["palm", "seam", "greatArm", "sling", "seam"], foes: ["bailiff", "ram", "limpet"], turn: 2, wounds: { 1: 4 } }), stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; mark(f: object): Spot; rib(n: number): Spot; z: number; home: ReadonlyMap<string, Spot> };
    await lies(stage, s);
    for (const id of [...s.arms.map((a) => a.id), ...s.foes.map((f) => f.id)]) {
      stage.move(seen.home.get(id)!); frame?.(200); frame?.(216);
      const plain = ["a0", "a2"].includes(id); expect(card === null, `${w}: a card for ${id}`).toBe(plain); if (plain) continue;
      const { at, clear } = asks!, q = stage.beside(at, wide, high, clear, null, true), over = (p: Spot, r: number): boolean => Math.hypot(Math.max(q.x - p.x, 0, p.x - q.x - wide), Math.max(q.y - p.y, 0, p.y - q.y - high)) < r;
      expect(s.arms.filter((a) => a.id !== id && over(seen.p(a.id), 24 * seen.z)).map((a) => a.id), `${w}: ${id} over hands`).toEqual([]);
      expect([0, 1, 2, 3, 4].filter((rib) => (rib === 1 || id[0] === "f" || s.foes.some((f) => f.acts.some((a) => a.rib === rib))) && over(seen.rib(rib), 20 * seen.z)), `${w}: ${id} over ribs`).toEqual([]);
      expect(s.foes.filter((f) => over(seen.mark(f), 14 * seen.z)).map((f) => f.id), `${w}: ${id} over numbers`).toEqual([]);
      expect(over(at, at.r + 260 * seen.z), `${w}: ${id} far from its card`).toBe(true);
    }
    stage.dispose();
  }
});

test("the hand pointed at comes up, only the two beside it move, and a tenth of a second after the pointer has left all are back", async () => {
  const s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: ["picket"], turn: 2 }), stage = up(1728, 934, false, false), seen = stage as unknown as { p(id: string): Spot; place(id: string): Spot; home: ReadonlyMap<string, Spot> };
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage);
  let t = 0; const runs = (ms: number): void => { for (let i = 0; i < ms; i += 20) frame?.((t += 20)); }, off = (): number[] => s.arms.map((a) => { const p = seen.p(a.id), q = seen.place(a.id); return Math.round(Math.hypot(p.x - q.x, p.y - q.y)); });
  runs(4000); const row = s.arms.map((a) => a.id).toSorted((a, b) => seen.home.get(a)!.x - seen.home.get(b)!.x), order = row.map((id) => s.arms.findIndex((a) => a.id === id));
  stage.move(seen.home.get(row[1]!)!); runs(120);
  const now = off(), by = order.map((i) => now[i]!);
  expect(by[1]).toBeGreaterThan(40); expect(by[0]).toBeGreaterThan(8); expect(by[2]).toBeGreaterThan(8); expect(by.slice(3)).toEqual([0, 0]);
  stage.leave(); runs(100);
  expect(Math.max(...off())).toBeLessThan(2);
  stage.dispose();
});

// 2026-12-22: of two red arrows one did nothing, and only a number that was not there said so.
test("a shot that somebody aboard makes harmless says so at its number, and one that wounds does not", async () => {
  for (const people of [["warden"], []]) {
    const stage = up();
    await lies(stage, board({ hand: ["palm"], foes: [{ kind: "picket", acts: [{ t: "shot", rib: 2, n: 9 }] }], people, turn: 2 }));
    expect(written.filter((q) => q.s === "does nothing").length, String(people)).toBe(people.length);
    stage.dispose();
  }
});

test("a turn that brings fewer hands than she has places says who took them, for that turn", async () => {
  const stage = up(), before = board({ hand: ["palm:2", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm", "palm"], foes: ["picket", "monitor"], people: ["bernadette"] });
  const at = (s: typeof before): Fight => s as unknown as Fight, page = (s: typeof before, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)), ...more });
  const ends = (s: typeof before, n: number): typeof before => { const it = step(K, s, "end"), played = { n, key: "end", events: it.events as readonly Ev[] }; stage.show(page(s, { next: at(it.state), played, clock: () => 0, legal: new Set() })); stage.show(page(it.state, { played })); for (let i = 0; i < 9; i++) frame?.((clock += 60)); return it.state; };
  let clock = 0;
  // Nobody aboard takes a hand of hers today (2026-12-23), so the state says that somebody does.
  const held = { ...step(K, before, "grab:a0:f1").state, more: -1, moreBy: "qbernadette" };
  stage.show(page(held, {}));
  await opens(stage);
  frame?.(16);
  const next = ends(held, 1), says = (): string => written.map((q) => q.s).join(" ");
  expect(says()).toContain("One hand fewer Bernadette");
  ends(next, 2);
  expect(says()).not.toContain("fewer");
  stage.dispose();
});

test("an act taken back leaves the board at the fight before it, also when the act before that one was a whole turn", async () => {
  const stage = up(), at = (s: object): Fight => s as unknown as Fight, page = (s: ReturnType<typeof board>, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)), ...more });
  const first = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), turn = step(K, first, "end"), second = turn.state, grab = keys(K, second).find((k) => k.startsWith("grab:")) as string, third = step(K, second, grab);
  const ended = { n: 1, key: "end", events: turn.events as readonly Ev[] }, grabbed = { n: 2, key: grab, events: third.events as readonly Ev[] };
  stage.show(page(first, {}));
  await opens(stage);
  stage.show(page(first, { next: at(second), played: ended, clock: () => 0, legal: new Set() }));
  frame?.(16);
  stage.show(page(second, { played: ended }));
  frame?.(32);
  stage.show(page(third.state, { played: grabbed }));
  frame?.(48);
  // Undo: the fight as it was, and the act played last is the turn again.
  stage.show(page(second, { played: ended }));
  for (let i = 4; i < 90; i++) frame?.(i * 16);
  expect(stage.busy).toBe(false);
  expect((stage as unknown as { view: Fight }).view.arms.every((a) => a.on === null)).toBe(true);
  // And the same act, done again, is played like any other; so it is after all has been taken back.
  stage.show(page(third.state, { played: grabbed }));
  expect((stage as unknown as { view: Fight }).view.arms.some((a) => a.on !== null)).toBe(true);
  stage.show(page(first, {}));
  frame?.(1600);
  expect(stage.busy).toBe(false);
  stage.show(page(first, { next: at(second), played: ended, clock: () => 0, legal: new Set() }));
  expect(stage.busy).toBe(true);
  stage.dispose();
});

// 2026-12-24: after a look at an earlier turn from the list of the way back the last act was played once more, and the board stood before it for a moment.
test("a turn looked at on the way back stands there at once, and so does the fight itself again: its last act is not played a second time", async () => {
  const stage = up(1728, 934, false, false), at = (s: object): Fight => s as unknown as Fight, page = (s: ReturnType<typeof board>, played: Shown["played"]): Shown => ({ see: at(s), next: at(s), played, clock: () => null, legal: new Set(keys(K, s, true)) }), view = (): Fight => (stage as unknown as { view: Fight }).view;
  let looks = 0; (stage as unknown as { o: { jumps: () => number } }).o.jumps = () => looks;
  const first = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), turn = step(K, first, "end"), ended = { n: 1, key: "end", events: turn.events as readonly Ev[] };
  stage.show(page(first, null));
  await opens(stage);
  stage.show(page(turn.state, ended));
  for (let i = 1; i < 90; i++) frame?.(i * 16);
  looks++; stage.show(page(first, null)); frame?.(1500);
  expect([view().turn, stage.busy]).toEqual([first.turn, false]);
  looks++; stage.show(page(turn.state, ended)); frame?.(1516);
  expect([view().turn, stage.busy]).toEqual([turn.state.turn, false]);
  stage.dispose();
});

// 2026-12-22: Undo, Undo, and a drag while that still ran: no hand could be taken up any more.
// Asked for so by the lead, 2026-12-23.
test("what Sunny has bet stands by the end of the turn: until when it must be won, and that it is lost", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [turn, says] of [[1, /Sunny's bet: win by turn 3/], [3, /Sunny's bet: win by turn 3/], [4, /Bet lost\. Sunny takes a container if you don't win by turn 6/], [7, /Bet lost\. Sunny takes a container$/]] as const) {
    const stage = up(w, h, phone), all = (): string => rules.stands(s as unknown as Fight)[0]?.says ?? "", s = board({ hand: ["palm", "palm"], deck: ["palm", "palm", "palm", "palm"], foes: ["picket"], turn, people: ["sunny"] });
    await lies(stage, s);
    expect(all()).toMatch(says);
    for (const word of all().split(" ")) expect(written.map((q) => q.s).join(" ").replaceAll("\u00a0", " ")).toContain(word);
    expect(clashes()).toEqual([]);
    expect(rules.stands({ ...s, people: [] } as unknown as Fight)).toEqual([]);
    stage.dispose();
  }
});
// Asked for so by the lead, 2026-12-23: the question is which turns, so the board says how many are left.
test("how many turns Ifeoma still keeps quiet stands by the end of the turn", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone);
    let s = board({ hand: ["palm", "palm"], deck: ["palm", "palm", "palm", "palm"], foes: ["picket"], people: ["ifeoma"], on: { a0: "f1" } });
    for (const says of [/2 quiet turns left/, /1 quiet turn left/, /no quiet turns left/]) {
      await lies(stage, s);
      const said = rules.stands(s as unknown as Fight)[0]?.says ?? "";
      expect(said).toMatch(says);
      for (const word of said.split(" ")) expect(written.map((q) => q.s).join(" ").replaceAll("\u00a0", " ")).toContain(word);
      expect(clashes()).toEqual([]);
      s = end(s);
    }
    stage.dispose();
  }
});

test("a turn that never begins to play holds the board for a moment and not for good", async () => {
  const stage = up(), at = (s: object): Fight => s as unknown as Fight, first = board({ hand: ["palm", "palm"], foes: ["greaser"] }), turn = step(K, first, "end");
  stage.show({ see: at(first), next: at(first), played: null, clock: () => null, legal: new Set(keys(K, first, true)) });
  await opens(stage);
  stage.show({ see: at(turn.state), next: at(turn.state), played: { n: 1, key: "end", events: turn.events as readonly Ev[] }, clock: () => null, legal: new Set(keys(K, turn.state, true)) });
  frame?.(16);
  expect(stage.busy).toBe(true);
  for (let i = 2; i < 400; i++) frame?.(i * 16);
  expect(stage.busy).toBe(false);
  expect((stage as unknown as { view: Fight }).view.turn).toBe(turn.state.turn);
  stage.dispose();
});

test("what can stand before a rib is taken anywhere in its column, and a drop that does nothing says why", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const caught of [true, false]) {
    const stage = up(w, h, phone), s = board({ hand: ["palm:9", "palm"], foes: [{ kind: "boom", ...(caught ? { caught: true as const } : { pull: 40 }) }, { kind: "boom", acts: [{ t: "shot", n: 8, rib: 3 }] }], on: { a0: "f1" }, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    let clock = 0;
    const draw = (): void => { for (let i = 0; i < 8; i++) frame?.((clock += 60)); }, seen = stage as unknown as { p(id: string): Spot; incoming: ReadonlyMap<string, Spot> };
    draw();
    const rib = stage.rib(3), above = stage.spot({ key: "", verb: "put", who: "f1", to: "r3" }) as Spot;
    // The mark on her belly, the end of the shot, half way up, and the place itself.
    for (const to of [rib, seen.incoming.get("xf2.0") as Spot, { x: rib.x + 20 * (w / 1728), y: (rib.y + above.y) / 2 }, above]) {
      done = []; noted = null;
      const from = { ...seen.p("f1") };
      stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move({ ...to }); stage.up({ ...to });
      draw();
      expect(done, `${w}x${h} at ${Math.round(to.y)}`).toEqual(caught ? ["put:f1:3"] : []);
      if (!caught) expect(noted).toMatch(/^Catch it first/);
    }
    // An empty hand over a rib with no wound, too.
    done = []; noted = null;
    const from = { ...seen.p("a1") }; stage.down(from); stage.move({ x: from.x, y: from.y - 30 }); stage.move({ ...rib }); stage.up({ ...rib });
    draw();
    expect(done).toEqual([]);
    expect(noted).toBe("There is nothing to hold here.");
    stage.dispose();
  }
});

test("whom a ship is going for is marked, and two wrecks that drift side by side each keep their own line", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone), s = board({ hand: ["palm:3", "palm:2"], foes: [{ kind: "lightsOutAtNine", acts: [{ t: "snuff", id: "a0" }] }], on: { a0: "f1" }, turn: 3, things: [{ kind: "wreck", of: "boom" }, { kind: "wreck", of: "picket" }] });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    for (let i = 1; i < 12; i++) frame?.(i * 60);
    expect(written.filter((q) => q.s.startsWith("gone in")).length).toBe(2);
    expect(clashes(), `${w}x${h}`).toEqual([]);
    expect([...((stage as unknown as { about(v: Fight, id: string): ReadonlySet<string> | null }).about(s as unknown as Fight, "f1") ?? [])]).toContain("a0");
    stage.dispose();
  }
});

test("with a hand out that throws hands, the middle of a ship still means to hold it, and a throw has its own place beside it", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const foes of [["picket"], ["boom", "picket", "monitor"]]) {
    const stage = up(w, h, phone), s = board({ hand: ["giveAHand", "palm", "palm"], foes, turn: 3 }), legal = keys(K, s);
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(legal) });
    await opens(stage);
    let clock = 0;
    const draw = (): void => { for (let i = 0; i < 4; i++) frame?.((clock += 60)); }, at = (id: string): Spot => ({ ...(stage as unknown as { p(id: string): Spot }).p(id) });
    draw();
    for (let i = 1; i <= foes.length; i++) {
      const bring = (to: Spot): readonly string[] => { done = []; const from = at("a1"); stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move({ ...to }); draw(); expect(clashes(), `${w}x${h}, ship ${i} of ${foes.length}`).toEqual([]); stage.up({ ...to }); draw(); return done; };
      expect(legal).toContain(`throw:a1:f${i}`);
      expect(bring(at(`f${i}`))).toEqual([`grab:a1:f${i}`]);
      const from = at("a1"); stage.down(from); stage.move({ x: from.x + 20, y: from.y - 20 });
      const side = { ...(stage.spot(moveOf(`throw:a1:f${i}`) as Move) as Spot) }; stage.cancel();
      expect(side.x).toBeGreaterThan(0); expect(side.x).toBeLessThan(w);
      expect(bring(side)).toEqual([`throw:a1:f${i}`]);
    }
    stage.dispose();
  }
});

test("a hand that cannot take hold of a ship is not thrown at it from its middle either, and the middle says why", async () => {
  const stage = up(), s = board({ hand: ["giveAHand", "palm"], foes: ["blockship", "ram"], turn: 3 }), legal = keys(K, s);
  expect(legal).toContain("throw:a1:f2"); expect(legal).not.toContain("grab:a1:f2");
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(legal) });
  await opens(stage);
  let clock = 0;
  const draw = (): void => { for (let i = 0; i < 4; i++) frame?.((clock += 60)); }, at = (id: string): Spot => ({ ...(stage as unknown as { p(id: string): Spot }).p(id) });
  draw(); done = []; noted = null;
  const from = at("a1"), to = at("f2"); stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to); draw(); stage.up(to); draw();
  expect(done).toEqual([]);
  expect(noted).toMatch(/^No hand can grab it while the Barrier is there/);
  stage.dispose();
});

test("a container in one hand is taken up also where the palm of another lies half over it", async () => {
  const stage = up(), s = board({ hand: ["palm:3", "palm:3"], foes: ["boom"], crates: 1, on: { a0: "c0", a1: "f1" }, turn: 3 });
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
  await opens(stage);
  frame?.(60);
  const { home } = stage as unknown as { home: Map<string, Spot> }, c = home.get("c0") as Spot;
  home.set("a1", { x: c.x + 24, y: c.y + 12 });
  expect(stage.under(c)).toBe("c0");
  expect(stage.under({ x: c.x + 24, y: c.y + 12 })).toBe("a1");
  // The palm that holds it is still the palm.
  expect(stage.under(home.get("a0") as Spot)).toBe("a0");
  stage.dispose();
});

test("a hand that takes shots takes the shot, though its number lies on a container", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone), s = board({ hand: ["letterbox", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 4 }] }], crates: 9, turn: 3 }), legal = keys(K, s);
    expect(legal).toContain("grab:a0:xf1.0");
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(legal) });
    await opens(stage);
    let clock = 0;
    const draw = (): void => { for (let i = 0; i < 4; i++) frame?.((clock += 60)); }, seen = stage as unknown as { home: Map<string, Spot>; incoming: ReadonlyMap<string, Spot> };
    draw();
    const shot = { ...(seen.incoming.get("xf1.0") as Spot) }, from = { ...(seen.home.get("a0") as Spot) };
    // Every place near its number, a container's own middle among them.
    for (const [dx, dy] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]] as const) {
      done = [];
      stage.down(from); stage.move({ x: (from.x + shot.x) / 2, y: (from.y + shot.y) / 2 }); draw();
      const to = { x: shot.x + dx * (w / 1728), y: shot.y + dy * (w / 1728) };
      seen.home.set("c0", to);
      stage.move(to); stage.up(to); draw();
      expect(done, `${w}x${h}, ${dx} ${dy}`).toEqual(["grab:a0:xf1.0"]);
    }
    // Any other hand takes the container there.
    const palm = { ...(seen.home.get("a1") as Spot) }, box = { ...(seen.home.get("c8") as Spot) };
    done = [];
    stage.down(palm); stage.move({ x: (palm.x + box.x) / 2, y: (palm.y + box.y) / 2 }); draw(); stage.move(box); stage.up(box); draw();
    expect(done, `${w}x${h}, the palm`).toEqual(["grab:a1:c8"]);
    stage.dispose();
  }
});

// The number of the blow hung over her back, where the container stood, and the rib under the hand was brighter than the one that is struck (2026-12-23).
test("where her hands rest, a blow has its number on its rib, or in the frame of its bay once the container would be gone from there, and of all ribs that one is the brightest", async () => {
  rests = true;
  const stage = up(), s = step(K, board({ hand: ["palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 4 }] }], crates: 6 }), "grab:a0:c5").state;
  await lies(stage, s);
  const seen = stage as unknown as { incoming: ReadonlyMap<string, Spot>; p(id: string): Spot; frontOf(rib: number): Spot }, from = { ...seen.p("c5") }, front = (rib: number): Spot => ({ x: stage.rib(rib).x, y: from.y });
  let clock = 500; const over = (at: Spot): void => { stage.move(at); for (let i = 0; i < 4; i++) frame?.((clock += 60)); };
  const onItsRib = (where: string): void => { const at = seen.incoming.get("xf1.0") as Spot, rib = stage.rib(4); expect([Math.abs(at.x - rib.x) < 40, at.y > from.y + 40, at.y < rib.y], `${where}: ${at.x},${at.y}`).toEqual([true, true, true]); };
  const inItsFrame = (where: string): void => { const at = seen.incoming.get("xf1.0") as Spot, bay = seen.frontOf(4); expect([Math.abs(at.x - bay.x) < 60, Math.abs(at.y - bay.y) < 8], `${where}: ${at.x},${at.y}`).toEqual([true, true]); };
  expect(s.things.find((x) => x.id === "c5")?.rib).toBe(4);
  onItsRib("before it is taken up");
  stage.down(from);
  for (const rib of [3, 2, 0]) {
    over({ x: front(rib).x, y: from.y - 60 }); over(front(rib));
    inItsFrame(`over rib ${rib}`);
    const { "rib:4": struck = 0, ...others } = glows;
    expect(Object.keys(others), `over rib ${rib}`).toContain(`rib:${rib}`);
    expect(struck, `over rib ${rib}`).toBeGreaterThan(Math.max(...Object.values(others)));
  }
  over({ x: from.x, y: from.y - 230 }); inItsFrame("in the air");
  over(from); onItsRib("brought back");
  stage.dispose(); rests = false;
});

// A ship set down takes no time to play, and what plays its hands' answer was only called while something plays: nothing was seen (2026-12-24).
test("a ship that is set down where a hand gives something for it has that said over it at once", async () => {
  rests = painted = true;
  const stage = up(), at = (s: object): Fight => s as unknown as Fight, before = step(K, board({ hand: ["breastbone", "greatArm"], foes: ["bailiff"] }), "grab:a0:f1").state, held = step(K, before, "grab:a1:f1").state, done = step(K, held, "put:f1:2");
  await lies(stage, held);
  const says = rules.seats?.(at(done.state), "f1").find((q) => q.rib === 2)?.gives[0]?.says ?? "none";
  expect(says).toMatch(/^Pull \d+ to \d+$/); expect(written.some((q) => q.s === says)).toBe(false);
  stage.show({ see: at(done.state), next: at(done.state), played: { n: 1, key: "put:f1:2", events: done.events as readonly Ev[] }, clock: () => null, legal: new Set() });
  written.length = 0; for (let i = 70; i < 74; i++) frame?.(i * 16);
  expect(written.some((q) => q.s === says)).toBe(true);
  stage.dispose(); rests = painted = false;
});

test("while something is dragged every mark stays where it was when the drag began", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (let seed = 0; seed < 4; seed++) {
    const stage = up(w, h, phone), s = board({ hand: ["letterbox", "palm:3", "palm:4", "palm"], foes: ["boom", "picket", "monitor"].map((kind, i) => ({ kind, acts: [{ t: "shot", n: 5 + i, rib: (seed + i) % 5 }] })), wounds: { [seed]: 6, [(seed + 2) % 5]: 8 }, crates: 6, on: { a1: "f1" }, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    let clock = 0;
    const seen = stage as unknown as { incoming: ReadonlyMap<string, Spot>; anchors: ReadonlyMap<string, Spot>; p(id: string): Spot }, draw = (): void => { for (let i = 0; i < 4; i++) frame?.((clock += 60)); };
    const marks = (): Map<string, string> => new Map([...seen.incoming, ...seen.anchors].map(([id, q]) => [id, `${Math.round(q.x)},${Math.round(q.y)}`]));
    draw();
    const was = marks();
    expect(was.size).toBeGreaterThan(3);
    for (const who of ["a0", "a2", "c5"]) {
      const from = { ...seen.p(who) };
      stage.down(from);
      for (const key of keys(K, s)) { const m = moveOf(key); if (m === null || m.who !== who || m.to === null) continue; const to = stage.spot(m); if (to === null) continue; stage.move({ ...to }); draw(); for (const [id, at] of marks()) if (was.has(id)) expect(`${id} ${at}`, `${w}x${h}, seed ${seed}, ${key}`).toBe(`${id} ${was.get(id)}`); }
      stage.cancel(); stage.move(from); draw();
    }
    stage.dispose();
  }
});

test("a hand that does something as it takes hold is on what it took while that plays", async () => {
  // It went back under her, the number fell off the ship by itself, and only then was the hand there (seen on film, 2026-12-24).
  for (const [foes, key] of [[["capstan", "chain"], "grab:a0:f2"], [["bailiff"], "grab:a0:f1"]] as const) {
    const stage = up(), before = board({ hand: ["greatArm+metal", "palm"], foes: [...foes] }), done = step(K, before, key), at = (s: object): Fight => s as unknown as Fight, to = key.split(":")[2]!; let t = 0;
    stage.show({ see: at(before), next: at(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) }); await opens(stage); frame?.(16);
    stage.show({ see: at(before), next: at(done.state), played: { n: 1, key, events: done.events as readonly Ev[] }, clock: () => t, legal: new Set() });
    for (let i = 2; i < 6; i++) { t += 16; frame?.(i * 16); }
    expect(stage.busy, key).toBe(true);
    expect((stage as unknown as { view: Fight }).view.arms[0]?.on, key).toBe(to);
    stage.dispose();
  }
});

test("a ship that asks for so many hands at once says how many, and how many are on it, and no hand struck out", async () => {
  rests = painted = whole = true;
  for (const phone of [false, true]) for (const [on, said] of [[{}, "3"], [{ a0: "f1", a1: "f1" }, "2/3"]] as const) {
    const s = board({ hand: ["palm", "palm", "palm"], foes: ["blockship", "monitor"], on, turn: 3 }), stage = phone ? up(844, 390, true) : up(); await lies(stage, s);
    const signs = (stage as unknown as { icons: readonly { readonly id: string; readonly says: string }[] }).icons.filter((q) => q.id === "f1").map((q) => q.says);
    expect(signs).toContain("It takes three hands at once to haul it away, whatever their grip."); expect(signs.join(" ")).not.toMatch(/Can't be caught/);
    expect(written.map((q) => q.s)).toContain(said);
    stage.dispose();
  }
});

test("a light that goes out is told while the turn still plays", async () => {
  lit.length = 0;
  const stage = up(), before = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [] }], turn: 12, lights: 9 }), done = step(K, before, "end"), at = (s: object): Fight => s as unknown as Fight;
  const dark = (done.events as readonly Ev[]).find((e) => e.t === "dark");
  expect(dark?.left).toBe(8);
  stage.show({ see: at(before), next: at(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) });
  await opens(stage);
  frame?.(16);
  let t = 0;
  stage.show({ see: at(before), next: at(done.state), played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => t, legal: new Set() });
  frame?.(32);
  for (let i = 3; i < 400 && lit.at(-1) === 9; i++) { t += 16; frame?.(i * 16); }
  expect(lit).toEqual([9, 8]);
  expect(stage.busy).toBe(true);
  stage.dispose();
});

test("blows on a ship are one number that grows, until it gets something back: a throw of 5 after a pane had healed said 17", async () => {
  const s = board({ hand: ["palm"], foes: ["glasshouse"] }), stage = up(); let clock = 64;
  await lies(stage, s);
  const says = (...all: readonly number[]): readonly string[] => { for (const n of all) stage.counts("f1", n); frame?.((clock += 40)); return written.map((q) => q.s).filter((q) => /^[−+]\d+$/.test(q)); };
  expect(says(-7, -5)).toContain("−12");
  const then = says(12, -5);
  expect(then).toContain("−5"); expect(then).not.toContain("−17");
  stage.dispose();
});

test("four hands on one wound, and it is hit again: what it comes to is one number, and each number has its own place", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const n of [1, 2, 3, 4]) for (const rib of [0, 2, 4]) {
    const stage = up(w, h, phone), on = Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, `w${rib}`]));
    const s = board({ hand: ["palm:3", "palm:2", "palm:1", "palm:4", "palm"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib }] }, { kind: "monitor", acts: [{ t: "shot", n: 9, rib }] }], wounds: { [rib]: 9, [(rib + 1) % 5]: 4 }, on, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    for (let i = 1; i < 12; i++) frame?.(i * 60);
    expect(atRibs(stage)[rib]).toEqual([`${step(K, s, "end").state.wounds[rib]!.n}`]);
    expect(clashes(), `${w}x${h}, ${n} hands on rib ${rib}`).toEqual([]);
    stage.dispose();
  }
});

test("a hand never misses a ship because that has moved: it is taken where it was, where it goes, along all of its hull and from close by", async () => {
  // A player (2026-12-23), every turn: a ship sinks as it is caught, and the next hand was let go of where it had just been. "There is nothing to hold here."
  type S = ReturnType<typeof board>;
  const s = board({ hand: ["palm:9", "palm:3", "palm:3"], foes: ["picket", "picket"], turn: 2 }), caught = step(K, s, "grab:a0:f1").state;
  const page = (stage: Stage, see: S): void => stage.show({ see: see as unknown as Fight, next: see as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, see, true)) });
  type Seen = { p(id: string): Spot; radius(id: string): number; home: ReadonlyMap<string, Spot>; keel(f: unknown): Spot };
  /** `up`: whether the second hand is up already as the ship is caught, or is taken up while it sinks, or once it lies still; `to`: where it is let go of. */
  const lets = async (up_: "before" | "while" | "after", to: (at: { readonly was: Spot; readonly now: Spot; readonly other: Spot; readonly bow: Spot }) => Spot): Promise<{ done: readonly string[]; moved: number; noted: string | null }> => {
    const stage = up(1728, 934, false, false), seen = stage as unknown as Seen; let clock = 0; const draw = (n: number): void => { for (let i = 0; i < n; i++) frame?.((clock += 16)); }, take = (): void => { const from = { ...seen.p("a1") }; stage.down(from); stage.move({ x: from.x, y: from.y - 60 }); };
    page(stage, s); await opens(stage); draw(200); const was = { ...seen.p("f1") }, other = { ...seen.p("f2") }; if (up_ === "before") take();
    page(stage, caught); draw(up_ === "after" ? 200 : 6); if (up_ !== "before") take(); const held = { ...seen.p("f1") }, bow = { ...seen.keel(stage.view?.foes[0]) };
    const at = to({ was, now: { ...seen.p("f1") }, other, bow }); done = []; noted = null; stage.move({ x: at.x + 30, y: at.y + 60 }); draw(20); stage.move({ ...at }); draw(60); const p = seen.p("f1"), moved = Math.hypot(p.x - held.x, p.y - held.y); stage.up({ ...at }); draw(2); stage.dispose(); return { done, moved, noted };
  };
  try {
  for (const lies of [true, false]) for (const up_ of ["before", "while", "after"] as const) {
    whole = backed = rests = lies; const when = `${lies ? "resting on her back" : "hanging"}, ${up_}`;
    const old = await lets(up_, /* a little over its middle, where one takes hold of what hangs there */ ({ was }) => ({ x: was.x, y: was.y - 40 }));
    expect(old.done, `${when}, where it was`).toEqual(["grab:a1:f1"]);
    // Nothing that could take it moves away while it is up: caught, it only leaves off drawing back for its blow.
    expect(old.moved, when).toBeLessThan(40);
    expect((await lets(up_, ({ now }) => now)).done, `${when}, where it is`).toEqual(["grab:a1:f1"]);
    expect((await lets(up_, ({ now, bow }) => ({ x: now.x + bow.x, y: now.y + bow.y }))).done, `${when}, at its bow`).toEqual(["grab:a1:f1"]);
    expect((await lets(up_, ({ now, bow }) => ({ x: now.x + 1.5 * bow.x - 60, y: now.y + 1.5 * bow.y }))).done, `${when}, beside its bow`).toEqual(["grab:a1:f1"]);
    expect((await lets(up_, ({ was, other }) => ({ x: was.x + (other.x - was.x) * 0.72, y: other.y }))).done, `${when}, nearer to the other`).toEqual(["grab:a1:f2"]);
  }
  const far = await lets("after", () => ({ x: 1690, y: 300 }));
  expect(far.done).toEqual([]);
  expect(far.noted).toBe("There is nothing to hold here.");
  } finally { whole = backed = rests = false; }
});

test("each hand on a ship has a place of its own along the hull, none is larger than half of it, and all numbers are read", async () => {
  whole = true;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const kind of ["clerk", "porter", "picket", "wipeYourFeet"]) for (const n of [1, 2, 3, 4]) {
    const stage = up(w, h, phone), acts: Act[] = [{ t: "shot", n: 9, rib: 2 }], foes = [{ kind: "monitor", acts }, { kind, acts }, { kind: "duellist", acts }];
    const s = board({ hand: ["palm:3", "palm:2", "palm:1", "palm:4", "palm"], foes, on: Object.fromEntries(Array.from({ length: n }, (_, i) => [`a${i}`, "f2"])), turn: 3 }), ship = s.foes[1]!.id, seen = stage as unknown as { radius(id: string): number; p(id: string): Spot };
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    for (let i = 1; i < 12; i++) frame?.(i * 60);
    const when = `${w}x${h}, ${n} hands on ${kind}`, long = 2.1 * seen.radius(ship), hold = reached.flatMap((r) => (r.on?.is === "ship" ? [r.on] : []));
    expect(hold.length, when).toBe(n);
    // From the thumb to the last finger a hand is a good four times as broad as half its palm.
    for (const r of reached) if (r.on !== null) expect(r.size * 4.35, when).toBeLessThan(0.51 * long);
    for (const [i, a] of hold.entries()) for (const b of hold.slice(0, i)) expect(Math.hypot(a.x - b.x, a.y - b.y), when).toBeGreaterThan(0.13 * long);
    expect(hold.filter((q) => q.hull === "under").length, when).toBe(Math.max(0, n - 3));
    expect(clashes(), when).toEqual([]);
    // Pressed in its middle it is the ship that is taken, and on a number the hand that the number belongs to.
    for (const id of [ship, ...s.arms.flatMap((a) => (a.on === ship ? [a.id] : []))]) { const at = { ...seen.p(id) }; stage.down(at); expect(stage.under(at), when).toBe(id); stage.cancel(); }
    stage.dispose();
  }
  whole = false;
});

test("a ship that draws back before its blow, and a hand on it, are taken where they are drawn", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone), s = board({ hand: ["palm:3", "palm"], foes: [{ kind: "monitor" }, { kind: "picket", acts: [{ t: "shot", n: 9, rib: 2 }] }], on: { a0: "f2" }, turn: 3 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    for (let i = 1; i < 40; i++) frame?.(i * 60);
    const seen = stage as unknown as { p(id: string): Spot; place(id: string): Spot; radius(id: string): number; z: number };
    // Just inside the reach of each, on the side that it has drawn back to.
    for (const [id, r] of [["a0", 38 * seen.z], ["f2", seen.radius("f2") + 10 * seen.z]] as const) {
      const p = seen.p(id), q = seen.place(id), back = Math.hypot(p.x - q.x, p.y - q.y), at = { x: p.x + ((p.x - q.x) / back) * 0.95 * r, y: p.y + ((p.y - q.y) / back) * 0.95 * r };
      expect(back, `${w}x${h}, ${id}`).toBeGreaterThan(5);
      stage.down(at); expect(stage.under(at), `${w}x${h}, ${id}`).toBe(id); stage.cancel();
    }
    stage.dispose();
  }
});

test("a note stands on no number while there is a place without one", () => {
  const page = { x: 8, y: 40, right: 836, low: 382 }, at = { x: 382, y: 222, r: 34 };
  // Over the thing it is about hangs a shot's number, and to the sides are large shapes.
  const numbers = [{ x: 382, y: 190, r: 14 }], p = beside(at, 187, 28, numbers, [{ x: 420, y: 120, r: 90 }, { x: 230, y: 230, r: 60 }], 8, page);
  expect(p.clear).toBe(true);
  // Among nothing but numbers it says that there is no place.
  expect(beside(at, 187, 28, Array.from({ length: 400 }, (_, i) => ({ x: (i % 20) * 44, y: Math.floor(i / 20) * 20, r: 14 })), [], 8, page).clear).toBe(false);
  for (const q of numbers) expect(Math.hypot(Math.max(p.x - q.x, 0, q.x - p.x - 187), Math.max(p.y - q.y, 0, q.y - p.y - 28))).toBeGreaterThanOrEqual(q.r);
});

/** The board as it lies, opened and drawn. */
async function lies(stage: Stage, s: object): Promise<void> {
  const at = s as unknown as Fight;
  stage.show({ see: at, next: at, played: null, clock: () => null, legal: new Set(keys(K, s as Parameters<typeof keys>[1], true)) });
  await opens(stage);
  for (let i = 1; i < 5; i++) frame?.(i * 16);
}

test("the turn a light is due has a sign at the ship and a number in the bar, though the ship is caught, until it breaks", async () => {
  const at = (turn: number, on: Readonly<Record<string, string>> = {}, grip = 30) => board({ hand: [`palm:${grip}`], foes: ["monitor"], turn, lights: 13, on }), stage = up();
  let s = at(1);
  const due = Number(KINDS["monitor"]!.n["every"]);
  for (let turn = 1; turn <= due; turn++) {
    await lies(stage, s);
    expect(written.some((q) => q.s.startsWith("Puts out")), `turn ${turn}`).toBe(turn === due);
    expect(bar).toMatchObject({ now: { lights: 13 }, goes: turn === due ? { lights: 12 } : {} });
    if (turn < due) s = step(K, s, "end").state;
  }
  for (const [grip, goes] of [[30, true], [90, false]] as const) {
    await lies(stage, at(due, { a0: "f1" }, grip));
    expect([grip, written.some((q) => q.s.startsWith("Puts out")), bar?.goes.lights]).toEqual([grip, goes, goes ? 12 : undefined]);
  }
  stage.dispose();
});

test("whatever a ship will do when the turn ends is on the board: a number, a ring on what it is for, or its sign", () => {
  const seen = new Set<string>();
  for (const kind of Object.keys(KINDS)) for (const hand of [["palm", "greatArm", "palm"], ["palm:20", "palm:20", "palm:20"]]) {
    let s = board({ hand, deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: [kind, "picket"], crates: 4, wounds: { 1: 4 }, blood: 70, lights: 30 });
    for (let turn = 1; turn <= 8 && s.over === null; turn++) {
      for (const key of [`grab:${s.arms[0]?.id}:f2`, `grab:${s.arms[1]?.id}:c0`, `grab:${s.arms[2]?.id}:w1`]) if (keys(K, s).includes(key)) s = step(K, s, key).state;
      const f = s as unknown as Fight, end = rules.ends(f);
      for (const foe of f.foes) for (const act of foe.acts) {
        if (["none", "load"].includes(act.t) || (act.in ?? 0) > 0 || !does(foe, act, end, caughtIn(rules, f))) continue;
        // One without a text only marks that the blows beside it begin or are over: those are seen.
        if (KINDS[foe.kind]?.does?.[act.t]?.text === "" && foe.acts.some((a) => a.t === "shot")) continue;
        const number = act.t === "graze" || (act.rib !== undefined && act.n !== undefined), ring = act.id !== undefined || end.events.some((e) => e.t === "seize" && e.by === foe.id);
        // What a chain hauls in is seen by its own number: how many lengths will be out stands beside how many are.
        const own = act.t === "haul" && end.state.foes.find((q) => q.id === foe.id)?.hull !== foe.hull;
        seen.add(act.t);
        expect(number || ring || own || rules.notice(f, { ...foe, acts: [act] }, end) !== null, `${kind}, turn ${turn}: ${JSON.stringify(act)}`).toBe(true);
      }
      s = step(K, s, "end").state;
    }
  }
  for (const t of ["shot", "graze", "light", "lift", "nurse", "tidy", "snuff", "seize", "leave"]) expect([...seen]).toContain(t);
});

test("what is hers now is what is paid if it is over when the turn ends: not the wreck that drifts, nor the thing a price leaves out", async () => {
  const s = board({ hand: ["palm:9", "palm:9"], foes: [{ kind: "picket", hull: 90, acts: [] }], crates: 3, things: [{ kind: "wreck", of: "boom", n: 9 }], on: { a0: "c2", a1: "k1" }, turn: 2 }), f = s as unknown as Fight, of = (people: readonly string[], on: Readonly<Record<string, string>>): readonly string[] => { const it = board({ hand: ["palm:9", "palm:9"], foes: [{ kind: "picket", hull: 90, acts: [] }], crates: 3, things: [{ kind: "wreck", of: "boom", n: 9 }], on, turn: 2, people }); return rules.keeps(rules.paid(it as unknown as Fight)); };
  const wreck = f.things.find((q) => q.kind === "wreck")?.id as string;
  expect(of([], { a1: wreck })).toEqual(["c0", "c1", "c2", wreck]);
  expect(of([], {})).toEqual(["c0", "c1", "c2"]);
  // Fatoumata: the smallest thing in her hands does not pay.
  expect(of(["fatoumata"], { a0: "c2", a1: wreck })).toHaveLength(3);
  const stage = up(), with_ = board({ hand: ["palm:9", "palm:9"], foes: [{ kind: "picket", hull: 90, acts: [] }], crates: 3, things: [{ kind: "wreck", of: "boom", n: 9 }], on: { a0: "c2", a1: wreck }, turn: 2, people: ["fatoumata"] });
  await lies(stage, with_);
  frame?.(200);
  expect(written.filter((q) => q.s === "not paid")).toHaveLength(1);
  stage.dispose();
});

test("a container that is thrown is gone from the bar with the throw, and while it is aimed the bar says so", async () => {
  const s = board({ hand: ["palm:9"], foes: [{ kind: "picket", hull: 90, acts: [] }], crates: 3, on: { a0: "c2" }, turn: 2 }), stage = up(), key = keys(K, s).find((k) => k.startsWith("throw:c2:")) as string;
  await lies(stage, s);
  expect(bar?.now.containers).toBe(3);
  const spots = stage as unknown as { p(id: string): Spot }; stage.down({ ...spots.p("c2") }); stage.move({ ...spots.p("f1") }); frame?.(100); frame?.(116);
  expect(bar).toMatchObject({ now: { containers: 3 }, goes: { containers: 2 } });
  stage.cancel();
  await lies(stage, step(K, s, key).state);
  expect(bar?.now.containers).toBe(2);
  expect(bar?.goes.containers).toBeUndefined();
  stage.dispose();
});

test("a caught ship says from when it can be thrown, until it can", () => {
  let s = board({ hand: ["palm:30"], foes: [{ kind: "picket", hull: 200, acts: [] }, { kind: "boom", hull: 200, acts: [] }], turn: 2 });
  const says = (): boolean => rules.tell(s as unknown as Fight, "f1")?.now?.includes("It can be thrown from the next turn on.") === true, can = (): boolean => keys(K, s).some((k) => k.startsWith("throw:f1:"));
  expect([says(), can()]).toEqual([false, false]);
  s = step(K, s, "grab:a0:f1").state;
  expect([says(), can()]).toEqual([true, false]);
  s = step(K, s, "end").state;
  expect([says(), can()]).toEqual([false, true]);
});

test("a hand is as bright while a ship is pointed at as it was before", async () => {
  const s = board({ hand: ["palm:3", "palm:4"], foes: ["picket"], turn: 2 }), stage = up();
  await lies(stage, s);
  const names = (): number => written.filter((q) => q.s === "3" || q.s === "4").length, seen = stage as unknown as { p(id: string): Spot }, before = names();
  stage.move({ ...seen.p("f1") });
  frame?.(200); frame?.(216);
  expect(names()).toBe(before);
  stage.dispose();
});

test("who is left is told when its moment comes in the turn, over nothing that is read, and goes with Undo", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [1280, 720, false], [844, 390, true]] as const) for (const more of [1, 2]) {
    const s = board({ hand: ["palm:9", "palm"], foes: [{ kind: "usualChannels", hull: 3 }, ...Array.from({ length: more }, () => ({ kind: "clerk", hull: 12 }))].map((f) => ({ ...f, acts: [] })), wounds: { 2: 6 }, crates: 4, on: { a0: "f1" }, turn: 3 }), stage = up(w, h, phone);
    Object.assign(s.foes[0] as object, { max: 60 });
    const after = step(K, s, "end"), at = (q: object): Fight => q as unknown as Fight, says = more === 1 ? "One left." : "Two left.";
    stage.show({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    let clock = 0, t: number | null = 0;
    const draw = (): void => { for (let i = 0; i < 4; i++) frame?.((clock += 40)); }, there = (): boolean => written.some((x) => x.s.replaceAll("\u00a0", " ") === says);
    draw();
    stage.show({ see: at(s), next: at(after.state), played: { n: 1, key: "end", events: after.events as readonly Ev[] }, clock: () => t, legal: new Set() });
    draw();
    expect(there(), "before its moment").toBe(false);
    t = 2900; draw(); t = null;
    stage.show({ see: at(after.state), next: at(after.state), played: { n: 1, key: "end", events: after.events as readonly Ev[] }, clock: () => t, legal: new Set(keys(K, after.state, true)) });
    draw();
    expect(there(), `${w}`).toBe(true);
    expect(clashes(), `${w}`).toEqual([]);
    stage.show({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    draw();
    expect(there(), "after Undo").toBe(false);
    stage.dispose();
  }
});

test("what is thrown high hangs beside the ship it comes down on, whole in the window, and says when", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    let s = board({ hand: ["bigLoudOne:9", "palm"], foes: ["boom", "picket"].map((kind) => ({ kind, hull: 90, acts: [] })), crates: 3, on: { a0: "c2" }, turn: 3 });
    const key = keys(K, s).find((k) => k === "throw:c2:f2") as string, stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot };
    // In a run saved before 23 December 2026 one can be on its way for a turn more.
    s = step(K, s, key).state;
    s = { ...s, things: s.things.map((q) => (q.id === "c2" ? { ...q, air: 1 } : q)) };
    expect(typeof s.things.find((q) => q.id === "c2")?.land).toBe("string");
    for (const when of ["lands next turn", "lands this turn"]) {
      await lies(stage, s);
      const p = seen.p("c2"), f = seen.p("f2");
      expect(p.x > 40 && p.x < w - 20 && p.y > (phone ? 34 : 54) && Math.hypot(p.x - f.x, p.y - f.y) < 330 * (w / 1728) * (phone ? 1.42 : 1), `${w}: ${p.x},${p.y} beside ${f.x},${f.y}`).toBe(true);
      expect(written.some((q) => q.s === when), when).toBe(true);
      expect(clashes(), when).toEqual([]);
      s = step(K, s, "end").state;
    }
    stage.dispose();
  }
});

test("when no ship stands any more the end of the turn is the end of the fight, and says so; the last time it is the way in", () => {
  const at = (foes: readonly string[], more: object = {}): Fight => ({ ...board({ hand: ["palm"], foes: foes.map((kind) => ({ kind, acts: [] })), turn: 3 }), ...more }) as unknown as Fight;
  expect(rules.over(at(["picket"]))).toBeNull();
  expect(rules.over(at([]))).toBe("take");
  // The Barrier does not have to be moved.
  expect(rules.over(at(["blockship"]))).toBe("take");
  expect(rules.over(at([], { act: 3, rank: "boss" }))).toBe("in");
  expect(rules.over(at([], { act: 2, rank: "boss" }))).toBe("take");
  // She bleeds to death with a ship still there: then it says that. With none left her wounds do not take the last of her (2026-12-22).
  for (const [foes, over] of [[[], "in"], [["picket"], "lost"]] as const) expect(rules.over({ ...board({ hand: ["palm"], foes: foes.map((kind) => ({ kind, acts: [] })), blood: 5, wounds: { 1: 9 }, turn: 3 }), act: 3, rank: "boss" } as unknown as Fight)).toBe(over);
});

test("a fight that begins while her containers are still being put on her ties every one of them to a rack of hers, and hides none", async () => {
  const at = (i: number): Spot => ({ x: 1000 - 75 * Math.floor(i / 2), y: 520 - 52 * (i % 2) });
  // Three are there from her last picture, six come with the next.
  cargo = new Map(Array.from({ length: 9 }, (_, i) => [`box:${i}`, i < 3 ? at(i) : null]));
  const s = board({ hand: ["palm"], foes: ["picket"], crates: 9 }), stage = up(), seen = stage as unknown as { berths: ReadonlyMap<string, string>; o: { her: { lifted(gone: readonly string[]): void } } }, hidden: (readonly string[])[] = [];
  seen.o.her.lifted = (gone) => void hidden.push(gone);
  await lies(stage, s);
  for (let i = 0; i < 9; i++) cargo.set(`box:${i}`, at(i));
  for (let i = 1; i < 4; i++) frame?.(500 + i * 16);
  expect(new Set(seen.berths.values()).size).toBe(9);
  expect(hidden.flat()).toEqual([]);
  stage.dispose();
  cargo = new Map();
});

test("the container a hand is dropped on is the one it takes, wherever in the stacks it lies, and its rib shows before", async () => {
  // Two rows from her head to her tail, closer together than her ribs are.
  cargo = new Map(Array.from({ length: 9 }, (_, i) => [`box:${i}`, { x: 1000 - 75 * Math.floor(i / 2), y: 520 - 52 * (i % 2) }]));
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates: 9, turn: 2 });
  for (const [box, at] of cargo as Map<string, Spot>) {
    done = [];
    const stage = up(), seen = stage as unknown as { p(id: string): Spot; berths: ReadonlyMap<string, string>; paint(id: string): string | null; outlook: { then: Fight } | null; pill: string | null };
    await lies(stage, s);
    stage.down({ ...seen.p("a0") }); stage.move({ x: at.x + 60, y: at.y + 200 }); stage.move({ x: at.x + 6, y: at.y - 5 });
    frame?.(400); frame?.(416);
    const rib = seen.outlook?.then.things.find((q) => q.home === null)?.rib;
    expect([typeof rib, seen.pill], box).toEqual(["number", null]);
    stage.up({ x: at.x + 6, y: at.y - 5 });
    const id = done[0]?.split(":")[2] ?? "";
    expect([done.length, seen.berths.get(id), seen.paint(id)], box).toEqual([1, box, `paint of ${box}`]);
    expect(step(K, s, done[0] as string).state.things.find((q) => q.id === id)?.rib).toBe(rib);
    stage.dispose();
  }
  cargo = new Map();
});

test("a container is gripped itself, wherever it stands: its place is empty while it is out, the hand it is brought to takes it or else the nearest free one, and put back it stands as before", async () => {
  cargo = new Map(Array.from({ length: 9 }, (_, i) => [`box:${i}`, { x: 1000 - 75 * Math.floor(i / 2), y: 520 - 52 * (i % 2) }]));
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], crates: 9, turn: 2 });
  for (const [box, at] of cargo as Map<string, Spot>) for (const to of ["a0", "a1", "the sky", "its place"]) {
    done = []; let lifted: readonly string[] = [];
    const stage = up(), seen = stage as unknown as { p(id: string): Spot; berths: ReadonlyMap<string, string>; o: { her: { lifted: (gone: readonly string[]) => void } } }; seen.o.her.lifted = (gone) => { lifted = gone; }; await lies(stage, s);
    const hand = to[0] === "a" ? { ...seen.p(to) } : to === "its place" ? at : { x: at.x + 40, y: at.y - 300 };
    stage.down({ ...at }); stage.move({ x: at.x + 60, y: at.y - 160 }); frame?.(400); frame?.(416); expect(lifted, `${box} is out`).toEqual([box]);
    stage.move({ ...hand }); frame?.(432); stage.up({ ...hand }); const [, who, id = ""] = done[0]?.split(":") ?? [];
    if (to === "its place") { expect(done, `${box} is put back`).toEqual([]); for (let i = 0; i < 90; i++) frame?.(450 + 16 * i); expect(lifted, `${box} stands there again`).toEqual([]); }
    else expect([done.length, seen.berths.get(id), to[0] === "a" ? who : "a hand"], `${box} to ${to}`).toEqual([1, box, to[0] === "a" ? to : "a hand"]);
    stage.dispose();
  }
  cargo = new Map();
});

test("in her open bays a hand takes any container out of its own cubicle, and one that the fight stowed stands in the cubicle it got there", async () => {
  stacks = true; const { bays } = FLANK, all = cargoIn(16, 0, 9), stood = (n: number): Spot => { const { x, y } = standsAt(bays!, n); return { x, y }; };
  cargo = new Map([...all.slice(0, 9).map((n, i) => [`box:${i}`, stood(n)] as const), ...all.map((n) => [`cubicle:${n}`, stood(n)] as const)]);
  const s: State = { ...board({ hand: ["palm", "palm"], foes: ["picket"], crates: 9, turn: 2 }), cubicles: all }; s.things.forEach((q, i) => { q.rack = all[i]!; q.home = bayAt(all[i]!); });
  // The third stands in an empty cubicle now, and a wreck is stowed in the one that was its own.
  const empty = all[9]!, third = s.things[2]!; third.rack = empty; third.home = bayAt(empty); s.things.push({ ...third, id: "k1", kind: "wreck", of: "picket", rack: all[2]!, home: bayAt(all[2]!) });
  const stage = up(), seen = stage as unknown as { p(id: string): Spot; o: { her: { lifted: (gone: readonly string[]) => void } } }; let lifted: readonly string[] = []; seen.o.her.lifted = (gone) => { lifted = gone; }; await lies(stage, s);
  for (const q of s.things) { expect(seen.p(q.id), q.id).toMatchObject(stood(q.rack!)); expect(keys(K, s, true), q.id).toContain(`grab:a0:${q.id}`); }
  expect(lifted, "her own picture of the third is not drawn").toEqual(["box:2"]);
  stage.dispose(); stacks = false; cargo = new Map();
});

test("a container that held a blow is dented back in its cubicle too and says what it is worth now, a whole one says nothing, and what else is stowed there says its number", async () => {
  // Reported on 2026-12-24: back in its bay it looked like the others, was thrown for 7 and did 3.
  stacks = rests = painted = true; const { bays } = FLANK, all = cargoIn(16, 0, 4), stood = (n: number): Spot => { const { x, y } = standsAt(bays!, n); return { x, y }; };
  cargo = new Map([...all.slice(0, 4).map((n, i) => [`box:${i}`, stood(n)] as const), ...all.map((n) => [`cubicle:${n}`, stood(n)] as const)]);
  const hold = (worth: readonly number[]): State => { const s: State = { ...board({ hand: ["palm"], foes: ["picket"], crates: 4, turn: 2 }), cubicles: all }; s.things.forEach((q, i) => { q.rack = all[i]!; q.home = bayAt(all[i]!); q.n = worth[i]!; }); s.things.push({ ...s.things[0]!, id: "k1", kind: "wreck", of: "picket", n: 4, rack: all[4]!, home: bayAt(all[4]!) }); return s; };
  const stage = up(), her = (stage as unknown as { o: { her: { tell: (what: { readonly dented?: Readonly<Record<string, readonly { readonly deep: number }[]>> }) => void } } }).o.her, was = her.tell; let bent: Readonly<Record<string, readonly { readonly deep: number }[]>> = {}; her.tell = (what) => { bent = what.dented ?? bent; was(what); };
  const says = (i: number): readonly string[] => written.filter((q) => Math.hypot(q.x + q.w / 2 - stood(all[i]!).x, q.y + q.h / 2 - stood(all[i]!).y) < 4).map((q) => q.s);
  await lies(stage, hold([3, 7, 5, 9])); expect(Object.keys(bent)).toEqual(["box:0", "box:2"]); expect(bent["box:0"]![0]!.deep, "the more it lost, the deeper").toBeGreaterThan(bent["box:2"]![0]!.deep);
  expect([0, 1, 2, 3, 4].map(says)).toEqual([["3"], [], ["5"], ["9"], ["4"]]);
  // In the next fight they are whole again.
  await lies(stage, hold([7, 7, 7, 7])); expect(bent).toEqual({});
  await lies(stage, hold([2, 7, 7, 7])); expect(Object.keys(bent)).toEqual(["box:0"]); stage.dispose(); expect(bent, "she is not dented on the next page").toEqual({});
});

test("of a full hold every container comes out, each from its own cubicle: the one under the pointer, and the one a hand is brought to", async () => {
  // Reported on 2026-12-23: of nine only three came, for the game named one to a bay, and these tests were given all of them.
  stacks = true; const { bays } = FLANK, all = cargoIn(16, 0, 16), stood = (n: number): Spot => { const { x, y } = standsAt(bays!, n); return { x, y }; };
  cargo = new Map(all.flatMap((n, i) => [[`box:${i}`, stood(n)], [`cubicle:${n}`, stood(n)]] as [string, Spot][]));
  const s: State = { ...board({ hand: ["palm", "palm"], foes: ["picket"], crates: 16, turn: 2 }), cubicles: all }; s.things.forEach((q, i) => { q.rack = all[i]!; q.home = bayAt(all[i]!); });
  for (const q of s.things) for (const by of ["pointer", "hand"]) {
    done = []; const stage = up(), seen = stage as unknown as { p(id: string): Spot }; await lies(stage, s);
    const box = stood(q.rack!), a = { ...seen.p("a0") }, [from, to] = by === "hand" ? [a, box] : [box, a];
    stage.down({ ...from }); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); frame?.(400); stage.move({ ...to }); frame?.(416); stage.up({ ...to });
    expect(done, `${q.id} in cubicle ${q.rack}, by ${by}`).toEqual([`grab:a0:${q.id}`]);
    stage.dispose();
  }
  stacks = false; cargo = new Map();
});

test("a gun that loads says what it will fire and when, caught or not, and one that breaks this turn neither that nor what it scrapes", async () => {
  const at = async (more: object): Promise<string[]> => {
    const s = board({ hand: ["palm:3", "palm:9"], foes: [{ kind: "tick", acts: [{ t: "load", n: 16, in: 1 }, { t: "graze", n: 1, always: true }], ...more }], on: { a1: "f1" }, turn: 3 }), stage = up();
    await lies(stage, s);
    const all = written.map((q) => q.s);
    expect(clashes()).toEqual([]);
    stage.dispose();
    return all.filter((q) => ["16", "next turn", "burns 1", "✕"].includes(q)).sort();
  };
  expect(await at({ hull: 40 })).toEqual(["16", "next turn", "burns 1"].sort());
  expect(await at({ hull: 40, pull: 30 })).toEqual(["16", "next turn", "burns 1"].sort());
  expect(await at({ hull: 5 })).toEqual(["✕"]);
});

test("what a gun will fire next turn has one place at its ship, whatever holds the ship and whatever is dragged past it", async () => {
  // It looked for a free place in every picture, and hopped about the ship (asked for so, 2026-12-23).
  const gun = { kind: "tick", hull: 30, acts: [{ t: "load", n: 16, in: 1 }, { t: "graze", n: 1, always: true }] as Act[] }, other = { kind: "bailiff", hull: 30, acts: [{ t: "shot", n: 9, rib: 2 }] as Act[] };
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const row of [[other, gun, other], [other, gun, other, other, other]]) {
    const at: Spot[] = [];
    for (const on of [{}, { a0: "f2" }, { a0: "f2", a1: "f2" }, { a0: "f2", a1: "f2", a2: "f2" }]) {
      const s = board({ hand: ["palm:1", "palm:2", "palm:1", "palm:3"], foes: row, on, turn: 3 }), stage = up(w, h, phone, false), seen = stage as unknown as { p(id: string): Spot };
      await lies(stage, s);
      let t = 20_000;
      const look = (): void => { for (let i = 0; i < 20; i++) frame?.((t += 50)); const q = written.find((x) => x.s === "next turn") as Written, f = seen.p("f2"); at.push({ x: q.x - f.x, y: q.y - f.y }); };
      look(); const from = seen.p("a3"), to = seen.p("f1");
      stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to); look(); stage.cancel(); look();
      stage.dispose();
    }
    for (const k of ["x", "y"] as const) expect(Math.max(...at.map((q) => q[k])) - Math.min(...at.map((q) => q[k])), `${w}, ${row.length} ships, ${k}`).toBeLessThan(4);
  }
});

test("a container that does not hold is gone in the picture in which it is struck, and the rest of the blow is in her soon after", async () => {
  // It stood there whole with a 0 on it for a quarter of a second (asked for so, 2026-12-23).
  for (const calm of [false, true]) {
    const s = board({ hand: ["palm:3"], foes: [{ kind: "monitor", hull: 40, acts: [{ t: "shot", n: 12, rib: 1, blunt: false }] }], crates: 3, on: { a0: "c0" }, turn: 2 }), box = s.things.find((q) => q.id === "c0")!; Object.assign(box, { rib: 1, home: null });
    const r = step(K, s, "end"), stage = up(1728, 934, false, calm), see = (q: State): Fight => q as unknown as Fight, played = { n: 1, key: "end", events: r.events as readonly Ev[] };
    expect((r.events as readonly Ev[]).filter((e) => ["block", "gone", "wound"].includes(e.t)).map((e) => [e.t, e.n])).toEqual([["block", box.n], ["gone", undefined], ["wound", 12 - box.n]]);
    let t = 0, struck = Infinity, open = Infinity, at = { x: 0, y: 0 };
    stage.show({ see: see(s), next: see(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); frame?.(16);
    stage.show({ see: see(s), next: see(r.state), played, clock: () => t, legal: new Set() });
    for (; t <= lasts(played.events); t += 16) {
      frame?.(16 + t); const there = stage.view?.things.some((q) => q.id === "c0") === true;
      if (written.some((q) => q.s === `−${box.n}`)) struck = Math.min(struck, t); if ((stage.view?.wounds[1]?.n ?? 0) > 0) open = Math.min(open, t);
      expect(there, `${calm} ${t}`).toBe(struck === Infinity); if (there) at = (stage as unknown as { p(id: string): Spot }).p("c0");
      expect(written.filter((q) => q.s === "0" && Math.hypot(q.x - at.x, q.y - at.y) < 160)).toEqual([]);
    }
    expect(open - struck).toBeGreaterThan(60); expect(open - struck).toBeLessThan(180);
    stage.dispose();
  }
});

test("what a throw takes off a ship is read for 0.7 seconds also when the turn is over sooner, and one of 22 throws it back further than one of 1, but not out of the picture", async () => {
  // The number of a small throw was gone in 0.4 seconds, with its turn (asked for so, 2026-12-23).
  const hit = async (n: number, calm: boolean): Promise<{ readonly read: number; readonly tall: number; readonly far: number; readonly top: number }> => {
    const s = board({ hand: ["palm:9"], foes: [{ kind: "picket", hull: 90, acts: [] }], crates: 3, on: { a0: "c2" }, turn: 2 }); Object.assign(s.things.find((q) => q.id === "c2")!, { n });
    const key = keys(K, s).find((k) => k.startsWith("throw:c2:")) as string, r = step(K, s, key), stage = up(1728, 934, false, calm), see = (q: State): Fight => q as unknown as Fight, played = { n: 1, key, events: r.events as readonly Ev[] }, ends = lasts(played.events), place = stage as unknown as { p(id: string): Spot };
    let t = 0, over = false; const seen: number[] = [], tall: number[] = [], way: Spot[] = [];
    stage.show({ see: see(s), next: see(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); frame?.(16); const from = { ...place.p("f1") };
    stage.show({ see: see(s), next: see(r.state), played, clock: () => t, legal: new Set() });
    for (; t <= ends + 1500; t += 16) {
      if (t > ends && !over) { over = true; stage.show({ see: see(r.state), next: see(r.state), played: null, clock: () => null, legal: new Set(keys(K, r.state, true)) }); }
      frame?.(16 + t); const it = written.find((q) => q.s === `−${n}`); if (it !== undefined) { seen.push(t); tall.push(it.h); } way.push({ ...place.p("f1") });
    }
    stage.dispose(); return { read: seen.at(-1)! - seen[0]!, tall: Math.min(...tall), far: Math.max(...way.map((q) => Math.hypot(q.x - from.x, q.y - from.y))), top: Math.min(...way.map((q) => q.y)) };
  };
  for (const calm of [false, true]) {
    const small = await hit(1, calm), great = await hit(22, calm);
    for (const it of [small, great]) expect(it.read, `${calm}`).toBeGreaterThanOrEqual(700);
    expect(great.tall / small.tall).toBeGreaterThan(1.5);
    if (calm) expect([small.far, great.far].map(Math.round)).toEqual([0, 0]); else { expect(great.far).toBeGreaterThan(2.5 * small.far); expect(great.top).toBeGreaterThan(54); }
  }
});

test("a ship that was caught before the drag shows no shot in it, and one that the drag catches shows it pale", async () => {
  for (const on of [{ a0: "f1" }, {}]) {
    const s = board({ hand: ["palm:9", "palm:2"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", n: 13, rib: 2 }] }], on, turn: 3 }), stage = up(), seen = stage as unknown as { p(id: string): Spot; incoming: ReadonlyMap<string, Spot> };
    await lies(stage, s);
    stage.down({ ...seen.p(on.a0 === undefined ? "a0" : "a1") }); stage.move({ x: seen.p("f1").x + 20, y: seen.p("f1").y + 200 }); stage.move({ ...seen.p("f1") });
    frame?.(400); frame?.(416);
    expect(rules.caught(s as unknown as Fight, s.foes[0] as never)).toBe(on.a0 !== undefined);
    expect(seen.incoming.has("xf1.0")).toBe(on.a0 === undefined);
    stage.dispose();
  }
});

test("why nothing came of a drop is read first: the card of the same ship does not lie over it", async () => {
  const s = board({ hand: ["palm:2", "palm"], foes: [{ kind: "picket", hull: 90, acts: [] }, { kind: "tagalong", hull: 20, acts: [] }], turn: 3 }), stage = up(), seen = stage as unknown as { p(id: string): Spot };
  await lies(stage, s);
  const f = seen.p("f2");
  stage.move({ ...f }); frame?.(400); frame?.(416);
  expect(card).toBe("Lurker");
  stage.down({ ...seen.p("a0") }); stage.move({ x: f.x, y: f.y + 200 }); stage.move({ ...f }); stage.up({ ...f });
  // The hand of whoever plays moves on over the same ship.
  stage.move({ x: f.x + 12, y: f.y + 9 });
  frame?.(500); frame?.(516);
  expect(noted).toBe("Out of reach until the Raider is caught.");
  expect(card).toBeNull();
  // Read, it makes room.
  for (let i = 1; i < 30; i++) frame?.(516 + 400 * i);
  expect([noted, card]).toEqual([null, "Lurker"]);
  stage.dispose();
});

test("a ship that will tear itself out of our hands says so while it is still caught, and one that slips from them says how much is left", async () => {
  for (const [hull, says] of [[30, /Tears loose as the turn ends\./], [50, /Free next turn: 10 of 11/]] as const) {
    const s = board({ hand: ["palm:6", "palm:6"], foes: ["usualChannels"], on: { a0: "f1", a1: "f1" }, turn: 3 }), stage = up(); s.foes[0]!.hull = hull;
    await lies(stage, s);
    const next = step(K, s, "end").state, all = written.map((q) => q.s).join(" ").replaceAll("\u00a0", " ");
    expect(next.arms.some((a) => a.on === "f1"), `hull ${hull}`).toBe(hull === 50);
    expect(all).toMatch(says); expect(/Tears loose/.test(all) && /Free next/.test(all)).toBe(false);
    stage.dispose();
  }
});

test("two ships that are caught and come free next turn say so at once, and the end of the turn says how many hands come", async () => {
  // Every hand holds on: the turn that broke a player's run (2026-12-22).
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["greatArm:7", "palm:3", "palm:3", "palm:3"], deck: ["palm", "palm"], foes: [{ kind: "wrecker", acts: [{ t: "shot", n: 8, rib: 1 }] }, { kind: "tagalong", acts: [{ t: "shot", n: 8, rib: 1 }] }, { kind: "tagalong", acts: [{ t: "shot", n: 8, rib: 1 }] }], crates: 4, wounds: { 2: 6 }, on: { a0: "f1", a1: "f2", a2: "f2", a3: "w2" }, turn: 1 }), stage = up(w, h, phone);
    await lies(stage, s);
    const all = (): string => written.map((q) => q.s).join(" ").replaceAll("\u00a0", " "), next = step(K, s, "end").state;
    expect(next.foes.filter((f) => rules.caught(next as unknown as Fight, f as never)), "both are free then").toEqual([]);
    expect(all()).toMatch(/Free next turn: 6 of 7/); expect(all()).toMatch(/Free next turn: 4 of 5/);
    expect(all()).toMatch(/No new hand next turn: all are holding on\./);
    expect(clashes()).toEqual([]);
    // Let one go, and one comes: a small hand stands there and not a sentence.
    const freed = step(K, s, "drop:a3").state;
    await lies(stage, freed);
    expect(rules.next(freed as unknown as Fight)?.hands).toEqual([1, 1]);
    expect(all()).toMatch(/(^| )Next turn( |$)/); expect(all()).not.toMatch(/No new hand/);
    stage.dispose();
  }
});

// The board stopped for good, for a finger as for a mouse, and the page had to be opened anew (found with a finger on a phone, 2026-12-24).
test("a caught ship that comes free next turn can be taken up itself, and the board goes on", async () => {
  rests = whole = true;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["greatArm:7", "palm:3"], deck: ["palm", "palm"], foes: [{ kind: "wrecker", acts: [{ t: "shot", n: 8, rib: 1 }] }], crates: 4, on: { a0: "f1" }, turn: 1 }), stage = up(w, h, phone);
    await lies(stage, s);
    expect(rules.next(s as unknown as Fight)?.free.has("f1"), "it is free next turn").toBe(true);
    const seam = stage as unknown as { p(id: string): Spot; readonly grab: { readonly id: string } | null }, at = seam.p("f1");
    stage.finger = phone; stage.down({ x: at.x, y: at.y }); stage.move({ x: at.x + 30, y: at.y + 60 });
    expect(seam.grab?.id).toBe("f1");
    for (let i = 0; i < 3; i++) await lies(stage, s);
    stage.dispose();
  }
});

// On a phone the icons of a small ship cover all of the hand that holds it, and it could neither be moved nor let go of (2026-12-24).
test("while her hands still change places after a turn, or one comes home, a press takes the hand that is seen there", async () => {
  rests = whole = true;
  type Seam = { drawn: ReadonlyMap<string, { readonly palm: Spot }>; under(at: Spot): string | null; readonly home: ReadonlyMap<string, Spot> };
  const at = (x: State): Fight => x as unknown as Fight;
  for (const [w, h, phone] of [[844, 390, true], [1728, 934, false]] as const) for (const hand of [["palm:3", "palm:4", "palm:5", "greatArm", "palm:2", "palm:6"], ["palm:3", "greatArm"]]) for (const key of ["end", "drop:a1"]) {
    const s = board({ hand, deck: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 4, on: { a1: "f1" }, turn: 1 }), stage = up(w, h, phone, false), seam = stage as unknown as Seam, done = step(K, s, key), next = at(done.state);
    let now = 0, t: number | null = 0; const draws = (n: number): void => { for (let i = 0; i < n; i++) frame?.(now += 16); }, played = { n: 1, key, events: done.events as readonly Ev[] };
    stage.show({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s)) }); await opens(stage); draws(120);
    stage.show({ see: at(s), next, played, clock: () => t, legal: new Set() }); for (; t < 4000; t += 16) draws(1);
    t = null; stage.show({ see: next, next, played, clock: () => t, legal: new Set(keys(K, done.state)) });
    let moved = 0; const wrong = new Set<string>();
    for (let i = 0; i < 60; i++) { draws(1); expect(stage.busy).toBe(false); for (const { id, on } of next.arms) { const palm = seam.drawn.get(id)?.palm, to = seam.home.get(id); if (on !== null || palm === undefined || to === undefined) continue; moved = Math.max(moved, Math.abs(palm.x - to.x)); const is = seam.under(palm); if (is !== id) wrong.add(`${i * 16} ms: ${id} is seen, ${is} is taken`); } }
    expect(moved, `${key} at ${w}: nothing moved`).toBeGreaterThan(40);
    expect([...wrong], `${key} at ${w}`).toEqual([]);
    stage.dispose();
  }
});

// "I pulled at a hand; nothing moved, I had the ship under it. At the wrist it came." And: "I wanted one to let go, and found no way." (a stranger, 2026-12-24)
/** The hands as they were told to be drawn last: each as wide as its palm from the fingers to the wrist, and its arm from there to where it leaves her. */
const shape: NonNullable<Arms["off"]> = (id, at) => {
  const r = reached.find((q) => q.id === id); if (r === undefined) return null;
  const { tip, wrist } = ends(r), far = (a: Spot, b: Spot): number => { const x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((at.x - a.x) * x + (at.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(at.x - a.x - t * x, at.y - a.y - t * y); };
  return { hand: Math.max(0, far(tip, wrist) - 0.9 * r.size), arm: Math.max(0, far(wrist, r.root) - 0.3 * r.size), palm: Math.hypot(at.x - r.palm.x, at.y - r.palm.y) };
};
/** Its fingers point to what it holds. */
function ends(r: Reach): { readonly tip: Spot; readonly wrist: Spot } { const long = Math.hypot(r.palm.x - r.root.x, r.palm.y - r.root.y) || 1, x = (r.palm.x - r.root.x) / long, y = (r.palm.y - r.root.y) / long; return { tip: { x: r.palm.x + 1.7 * r.size * x, y: r.palm.y + 1.7 * r.size * y }, wrist: { x: r.palm.x - 1.4 * r.size * x, y: r.palm.y - 1.4 * r.size * y } }; }
type Pulls = { p(id: string): Spot; legalFor(id: string): readonly Move[]; radius(id: string): number; under(at: Spot): string | null; readonly grab: { readonly by: string; readonly id: string } | null; readonly outlook: { readonly key: string | null } | null };

test("a press at the fingers, the middle, the wrist or the arm of a hand on a ship takes that hand, whatever hand it is, and the ship only where no hand is", async () => {
  rests = whole = true; off = shape; let kinds = 0;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const card of ["palm", ...Object.keys(PARTS)]) {
    let s: State; try { s = board({ hand: [card, "palm:3"], deck: ["palm"], foes: [{ kind: "picket", acts: [] }, { kind: "cutter", acts: [] }], crates: 4, on: { a0: "f1", a1: "f1" }, turn: 3 }); } catch { continue; }
    if (s.arms.some((a) => a.on !== "f1")) continue;
    const stage = up(w, h, phone), seam = stage as unknown as Pulls; stage.finger = phone; await lies(stage, s);
    for (const r of reached.filter((q) => q.on?.is === "ship")) {
      const { tip, wrist } = ends(r), arm = { x: (wrist.x + r.root.x) / 2, y: (wrist.y + r.root.y) / 2 };
      for (const [what, at] of [["fingers", tip], ["middle", r.palm], ["wrist", wrist], ["arm", arm]] as const) {
        // Another one may lie on it there, and then that one is as near.
        const least = Math.min(...reached.filter((q) => q.id !== r.id && q.on !== null).map((q) => { const d = shape(q.id, at)!; return what === "arm" ? d.arm : d.hand; })); if (least <= 0) continue;
        // In the ring of a ship that can be taken somewhere it is the ship that is meant, and the hand below that.
        const { x: sx, y: sy } = seam.p("f1"), held = seam.legalFor("f1").some((m) => m.verb === "put" || m.verb === "throw") && Math.hypot(at.x - sx, at.y - sy) < seam.radius("f1") + 5; if (held) { expect(seam.under(at), `${card} at ${w}: the ${what} of ${r.id} in the ring`).toBe("f1"); continue; }
        expect(seam.under(at), `${card} at ${w}: the ${what} of ${r.id}`).toBe(r.id);
        /* some never let go */ if (seam.legalFor(r.id).length === 0) continue;
        stage.down(at); expect(seam.grab?.by, `${card} at ${w}: pulled at the ${what} of ${r.id}`).toBe(r.id); expect(seam.grab?.id).toBe(r.id); stage.cancel();
      }
    }
    const { x, y } = seam.p("f1"), bare = Array.from({ length: 24 }, (_, i) => ({ x: x + 0.9 * seam.radius("f1") * Math.cos((i * Math.PI) / 12), y: y + 0.9 * seam.radius("f1") * Math.sin((i * Math.PI) / 12) })).filter((q) => reached.every((r) => r.on === null || Math.min(shape(r.id, q)!.hand, shape(r.id, q)!.arm) > 40 * (w / 1728)));
    expect(bare.length, `${card} at ${w}: there is nowhere to take the ship`).toBeGreaterThan(0); for (const q of bare) expect(seam.under(q), `${card} at ${w}`).toBe("f1");
    kinds++; stage.dispose();
  }
  expect(kinds).toBeGreaterThan(80);
});

test("a hand pulled off its ship lets go in the empty dark; near the ship it holds on, and one that was put there this turn is free again", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const caught of [false, true]) {
    const s = board({ hand: ["palm:3", "palm:4"], deck: ["palm"], foes: [{ kind: "picket", acts: [], ...(caught ? { caught } : {}) }], crates: 4, on: { a0: "f1" }, turn: 3 }), stage = up(w, h, phone), seam = stage as unknown as Pulls; stage.finger = phone; await lies(stage, s);
    const its = reached.find((q) => q.id === "a0")!, ship = seam.p("f1"), out = seam.radius("f1"), low = ends(its).wrist, along = Array.from({ length: 20 }, (_, i) => ({ x: low.x + ((its.root.x - low.x) * i) / 20, y: low.y + ((its.root.y - low.y) * i) / 20 })), from = !caught ? seam.p("a0") : /* below the ring of a caught one, at its arm */ along.find((q) => Math.hypot(q.x - ship.x, q.y - ship.y) > out + 12)!, pull = (to: Spot): string | undefined => { const had = done.length; stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to); frame?.(9000); stage.up(to); /* and back at the ship */ for (let i = 1; i < 40; i++) frame?.(9000 + 50 * i); return done.slice(had)[0]; };
    for (const [x, y] of [[-1, 0], [1, 0]] as const) expect(pull({ x: ship.x + x * (out + 110 * (w / 1728)), y: ship.y + y * out }), `${w}, caught ${caught}`).toBe("drop:a0");
    expect(pull({ x: ship.x, y: ship.y - 0.8 * out }), "still inside its ring").toBeUndefined();
    stage.dispose();
  }
});

// It went on pointing back at the ship it had left, over the next one its arm was bent round, and it spun as it took hold there (2026-12-24). Pulled at itself the ship sends no hand there: see "a ship pulled at itself in the turn it was caught".
test("a hand that is pulled from one ship to another has nothing on the way, and its fingers are up", async () => {
  rests = whole = true; off = shape;
  const was = board({ hand: ["palm:3"], foes: [{ kind: "picket", acts: [] }, { kind: "wrecker", hull: 60, acts: [] }], turn: 3 }), s = step(K, was, "grab:a0:f1").state, stage = up(1728, 934, false), seam = stage as unknown as Pulls; await lies(stage, s);
  const at = s as unknown as Fight; stage.show({ see: at, next: at, played: null, clock: () => null, legal: new Set(keys(K, s, true)), since: { from: was as unknown as Fight, acts: ["grab:a0:f1"] } }); let now = 9000; const goes = (): void => { frame?.((now += 16)); }; for (let i = 0; i < 90; i++) goes();
  const to = { ...seam.p("f2") }, its = (): Reach => reached.find((q) => q.id === "a0")!, from = { ...seam.p("a0") }; expect(its().on).not.toBeNull(); expect(seam.under(from)).toBe("a0"); stage.down(from); expect(seam.grab?.id).toBe("a0"); let seen = 0;
  for (let i = 1; i <= 40; i++) { const far = Math.min(1, i / 30), q = { x: from.x + (to.x - from.x) * far, y: from.y + (to.y - from.y) * far }; stage.move(q); goes(); if (Math.hypot(q.x - to.x, q.y - to.y) > seam.radius("f2")) continue; seen++; expect(its().on, `${i}`).toBeNull(); expect(its().passes, `${i}`).toBeGreaterThan(0.95); if (far === 1) expect(Math.hypot(seam.p("a0").x - to.x, seam.p("a0").y - to.y), `${i}: it stands at the ship it is brought to`).toBeLessThan(seam.radius("f2")); }
  expect(seen).toBeGreaterThan(5); stage.up(to); stage.dispose();
});

// A hand that was led round her head had two arms for some pictures, and one of them ended in nothing (2026-12-24). It keeps the one it has until it takes hold; then that comes from her back, and the hand does not go behind her first.
test("a hand led up to a ship has another arm once: as its wrist passes her back, or, led round her head, as it takes hold; and it is seen all the way", async () => {
  try { for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const round of [false, true]) {
    rests = whole = true; off = shape; const { under } = lying(w, h), along = (x: number): boolean => x > 0.2 * w && x < 0.8 * w; herBack.at = (x) => (along(x) ? under(x).y : null); herBack.belly = (x) => (along(x) ? under(x).y + 0.12 * w : null);
    const s = board({ hand: ["palm:3", "palm:4"], foes: [{ kind: "picket", acts: [] }], turn: 3 }), stage = up(w, h, phone, false), seam = stage as unknown as Pulls; stage.finger = phone; await lies(stage, s); let now = 9000; const says = `${w}, ${round ? "round her head" : "past her"}`;
    const from = { ...seam.p("a0") }, ship = { ...seam.p("f1") }, way = round ? [from, { x: 0.96 * w, y: from.y }, { x: 0.96 * w, y: ship.y }, ship] : [from, { x: from.x, y: ship.y }, ship], sides: number[] = [], its = (): Reach => reached.find((q) => q.id === "a0")!;
    const goes = (): Reach => { frame?.((now += 16)); const q = its(); expect(q, says).toBeDefined(); expect(q.comes ?? 1, `${says}: it is seen`).toBe(1); sides.push(q.out!.y); return q; }, changes = (): number => sides.filter((q, i) => i > 0 && q !== sides[i - 1]).length;
    stage.down(from); for (let k = 1; k < way.length; k++) for (let i = 1; i <= 40; i++) { const [a, b] = [way[k - 1]!, way[k]!], had = sides.at(-1), q = { x: a.x + ((b.x - a.x) * i) / 40, y: a.y + ((b.y - a.y) * i) / 40 }; stage.move(q); const r = goes(); if (had !== undefined && had !== r.out!.y) expect(Math.abs(r.root.x - r.palm.x), `${says}: right under its wrist`).toBeLessThan(1.5 * r.size); }
    expect(changes(), `${says}: while it is led`).toBe(round ? 0 : 1); expect(sides.at(-1), says).toBe(round ? 1 : -1);
    done.length = 0; stage.up(ship); expect(done).toEqual(["grab:a0:f1"]); const held = step(K, s, "grab:a0:f1").state as unknown as Fight; stage.show({ see: held, next: held, played: null, clock: () => null, legal: new Set(keys(K, held as never, true)), since: { from: s as unknown as Fight, acts: ["grab:a0:f1"] } });
    for (let i = 0; i < 60; i++) goes(); expect(its().on, says).not.toBeNull(); expect(changes(), `${says}: once in all`).toBe(1); expect(sides.at(-1), says).toBe(-1); stage.dispose();
  } } finally { herBack.at = herBack.belly = () => null; }
});

// Found on film as the arms were made whole (2026-12-24): on a phone the hand that was pointed at rose towards her, and that was taken for the way past her: it stood there with its fingers up and its arm bent back.
test("a hand that is pointed at rises and hangs as it did, at the desk and on a phone", async () => {
  try { for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    rests = whole = true; off = shape; const { under } = lying(w, h); herBack.at = (x) => under(x).y; herBack.belly = (x) => under(x).y + 0.12 * w;
    const s = board({ hand: ["palm:3", "greatArm"], foes: [{ kind: "picket", acts: [] }], turn: 3 }), stage = up(w, h, phone, false), seam = stage as unknown as Pulls; await lies(stage, s); let now = 9000;
    for (const id of ["a0", "a1"]) { const home = { ...seam.p(id) }; stage.move(home); for (let i = 0; i < 30; i++) frame?.((now += 16)); expect(seam.p(id).y, `${w}, ${id}: it rises`).toBeLessThan(home.y - 1); expect(reached.find((q) => q.id === id)!.passes, `${w}, ${id}`).toBeLessThan(0.05); }
    stage.dispose();
  } } finally { herBack.at = herBack.belly = () => null; }
});

// "I pulled a hand off the Raider to take the Lurker with it. The Raider stayed as it was, and then it came loose" (a stranger, 2026-12-24).
test("a hand pulled off a caught ship shows that ship loose while it is in the air, over the dark and over one that will not have it, and what that puts out of reach; back on it all is as before", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [1440, 780, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm:4", "palm:5"], deck: ["palm"], foes: [{ kind: "picket", hull: 90, pull: 8, acts: [{ t: "shot", n: 9, rib: 1 }] }, { kind: "tagalong", hull: 9, acts: [] }], crates: 4, on: { a0: "f1", a1: "f1" }, turn: 3 }), stage = up(w, h, phone), seam = stage as unknown as Pulls & { incoming: ReadonlyMap<string, Spot>; icons: readonly { readonly id: string; readonly icon?: string; readonly says: string }[] }; stage.finger = phone; await lies(stage, s);
    const its = reached.find((q) => q.id === "a0")!, ship = seam.p("f1"), out = seam.radius("f1"), low = ends(its).wrist, from = Array.from({ length: 20 }, (_, i) => ({ x: low.x + ((its.root.x - low.x) * i) / 20, y: low.y + ((its.root.y - low.y) * i) / 20 })).find((q) => Math.hypot(q.x - ship.x, q.y - ship.y) > out + 12)!; let now = 9000;
    const seen = (to: Spot | null): object => {
      if (to !== null) { stage.move({ x: (seam.p("a0").x + to.x) / 2, y: (seam.p("a0").y + to.y) / 2 }); stage.move(to); } for (let i = 0; i < 20; i++) frame?.((now += 16));
      return { sum: ["9/8", "9→5/8"].filter((q) => written.some((x) => x.s === q)), blow: seam.incoming.has("xf1.0"), away: seam.icons.some((q) => q.id === "f2" && q.icon === "far") };
    };
    const held = { sum: ["9/8"], blow: false, away: false }, loose = { sum: ["9→5/8"], blow: true, away: true };
    expect(seen(null), `${w}: held`).toEqual(held); stage.down(from);
    expect(seen({ x: ship.x - out - 110 * (w / 1728), y: ship.y + out }), `${w}: over the dark`).toEqual(loose);
    expect(seen(seam.p("f2")), `${w}: over the Lurker`).toEqual(loose);
    expect(seen({ x: ship.x, y: ship.y + 0.5 * out }), `${w}: back on it`).toEqual(held);
    const had = done.length; stage.up({ x: ship.x, y: ship.y + 0.5 * out }); expect(done.slice(had), `${w}`).toEqual([]); expect(seen(null), `${w}: let go of there`).toEqual(held); stage.dispose();
  }
});

/** The board with a ship in her hands since the turn before, so that it can be thrown. */
const tamed = (o: Parameters<typeof board>[0]): State => { const s = board(o); return { ...s, foes: s.foes.map((f) => (s.arms.some((a) => a.on === f.id) ? { ...f, tame: true } : f)) }; };
type Led = Pulls & { readonly mouse: Spot; readonly outlook: { readonly key: string | null; readonly then: Fight } | null; z: number; view: Fight; hullAt(at: Spot, within: number): { readonly id: string } | null; over(): { readonly key: string } | null };
/** Every place just below the ring of f1 that answers as this hand, in one line across its arm. */
const across = (seam: Led, id: string, deep: number): readonly Spot[] => { const { x, y } = seam.p("f1"), out = seam.radius("f1") + 4 * seam.z + deep, its = reached.find((q) => q.id === id)!, at = Array.from({ length: 721 }, (_, i) => ({ x: x + (i - 360) * 0.5, y: y + Math.sqrt(Math.max(0, out * out - Math.min(out, Math.abs((i - 360) * 0.5)) ** 2)) })); expect(its).toBeDefined(); return at.filter((q) => seam.under(q) === id); };

// "Pulling a tired hand from a caught ship to another ship throws the ship instead of moving the hand" (reported 2026-12-24). What is pulled is what goes there, and it is seen from the first pixels of the pull.
test("a caught ship pulled in its ring is thrown at another, and the hand on it pulled by its arm takes hold there; the arm is as broad as a finger, and the first pixels say which of the two it is", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const hands of [["palm:5"], ["palm:3", "palm:2"], ["greatArm:7"]] as const) {
    const s = tamed({ hand: [...hands, "palm:4"], deck: ["palm", "palm"], foes: ["muster", "muster", "muster", "muster"], crates: 4, on: Object.fromEntries(hands.map((_, i) => [`a${i}`, "f1"])), turn: 2 }), stage = up(w, h, phone), seam = stage as unknown as Led; stage.finger = phone; await lies(stage, s);
    const say = `${w}, ${hands.join()}`, ship = { ...seam.p("f1") }, to = { ...seam.p("f2") }; let now = 9000; const draws = (n = 3): void => { for (let i = 0; i < n; i++) frame?.((now += 16)); }, limp = (id: string): number => reached.find((q) => q.id === id)!.limp;
    const pull = (from: Spot): { readonly first: string; readonly key: string | undefined; readonly loose: boolean } => {
      const had = done.length; stage.down(from); stage.move({ x: from.x + 9, y: from.y + 9 }); draws(); const first = seam.grab!.id, loose = !rules.caught(seam.outlook!.then, seam.outlook!.then.foes[0]!); expect(limp("a0"), `${say}: it would go back, and is not spent`).toBeLessThan(0.1);
      stage.move({ x: (from.x + to.x) / 2, y: to.y + 60 }); draws(); stage.move(to); draws(40); expect(limp("a0"), `${say}: there it takes hold, and is not spent`).toBeLessThan(0.1); stage.up(to); draws(90); return { first, key: done.slice(had)[0], loose };
    };
    // By a finger alone on it, over all of its breadth; beside another arm each has its half.
    if (phone && hands.length === 1) for (const deep of [2, 12, 30]) { const all = across(seam, "a0", deep); expect(all.at(-1)!.x - all[0]!.x, `${say}: so broad ${deep} below the ring`).toBeGreaterThanOrEqual(44); }
    /* it breathes, and its place goes with it */ for (const part of [0.1, 0.5, 0.9]) { const arm = across(seam, "a0", 2), from = arm[Math.floor(part * arm.length)]!; expect(from, `${say}: right below the ring`).toBeDefined(); expect(pull(from), `${say}: by its arm at ${Math.round(from.x - ship.x)}`).toEqual({ first: "a0", key: "move:a0:f2", loose: true }); }
    const out = seam.radius("f1"); for (const [x, y] of [[0, 0], [-0.7, 0], [0, 0.95]] as const) expect(pull({ x: ship.x + x * out, y: ship.y + y * out }), `${say}: in its ring at ${x},${y}`).toEqual({ first: "f1", key: "throw:f1:f2", loose: false });
    stage.dispose();
  }
});

test("a hand that has had its act is pulled off a caught ship by its arm as well: brought to another ship it says why it can't go there, and nothing is thrown", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const b = tamed({ hand: ["palm:5", "palm:4"], deck: ["palm"], foes: ["muster", "muster"], crates: 4, on: { a0: "f1", a1: "f1" }, turn: 2 }), s = { ...b, arms: b.arms.map((a) => (a.id === "a0" ? { ...a, acted: true } : a)) }, stage = up(w, h, phone), seam = stage as unknown as Led; stage.finger = phone; await lies(stage, s); expect(keys(K, s)).toContain("throw:f1:f2");
    const from = across(seam, "a0", 4)[0]!, to = { ...seam.p("f2") }, had = done.length; stage.down(from); expect(seam.grab?.id).toBe("a0"); stage.move({ x: (from.x + to.x) / 2, y: from.y }); stage.move(to); frame?.(9000); frame?.(9016); expect(written.map((q) => q.s).join(" "), `${w}`).toMatch(/has had its act/); stage.up(to); expect(done.slice(had), `${w}`).toEqual([]); stage.dispose();
  }
});

// "Sent a hand to the tether instead of throwing, twice" (reported 2026-12-24): the act that caught it was taken back, and the hand did another.
test("a ship pulled at itself in the turn it was caught sends its hand to no other ship and to no tether, wherever it is brought", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const was = board({ hand: ["palm:9", "palm:4"], deck: ["palm"], foes: ["muster", "properDistance", "cable", "muster"], crates: 4, turn: 2 }), s = step(K, was, "grab:a0:f1").state, at = s as unknown as Fight, stage = up(w, h, phone), seam = stage as unknown as Led; stage.finger = phone;
    stage.show({ see: at, next: at, played: null, clock: () => null, legal: new Set(keys(K, s, true)), since: { from: was as unknown as Fight, acts: ["grab:a0:f1"] } }); await opens(stage); for (let i = 1; i < 60; i++) frame?.(i * 16);
    expect(rules.caught(at, at.foes[0]!)).toBe(true); expect(seam.legalFor("a0").map((m) => m.key), "the hand itself can go there").toContain(`${TAKE_BACK}a0:grab:a0:f3`);
    let now = 2000; const cable = seam.view.foes.find((f) => f.kind === "cable")!; for (const to of ["f2", cable.id, "f4"]) for (const [x, y] of [[0, 0], [0.6, 0]] as const) {
      const p = seam.p("f1"), from = { x: p.x + x * seam.radius("f1"), y: p.y + y * seam.radius("f1") }, had = done.length; stage.down(from); expect(seam.grab?.id).toBe("f1"); const end = { ...seam.p(to) }; stage.move({ x: (from.x + end.x) / 2, y: (from.y + end.y) / 2 }); frame?.((now += 16)); stage.move(end); written.length = 0; frame?.((now += 16)); const refused = written.map((q) => q.s).join(" "); stage.up(end); expect(done.slice(had).filter((k) => /grab|move|strike/.test(k)), `${w}: brought to ${to}`).toEqual([]); if (to === "f4") expect(refused, `${w}: it says why it is not thrown there`).toMatch(/Caught this turn/); stage.cancel(); for (let i = 0; i < 40; i++) frame?.((now += 16));
    }
    stage.dispose();
  }
});

// "A hand off its hull cannot go back on it, and nothing says so before one lets go" (reported 2026-12-24): a hand that is let go of is done for this turn, off every ship.
test("a hand pulled off a ship hangs as a spent one does where letting go would leave it so, and nowhere else", async () => {
  rests = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const kind of ["muster", "everythingInItsPlace"]) {
    const s = tamed({ hand: ["palm:5", "palm:4"], deck: ["palm"], foes: kind === "muster" ? [kind, "muster"] : [kind, "station", "station"], crates: 4, on: { a0: "f1" }, turn: 2 }), stage = up(w, h, phone), seam = stage as unknown as Led; stage.finger = phone; await lies(stage, s);
    const its = reached.find((q) => q.id === "a0")!, { wrist } = ends(its), from = seam.under(wrist) === "a0" ? wrist : across(seam, "a0", 4)[0]!, seat = { x: its.root.x - 160 * (w / 1728) }, other = { ...seam.p("f2") }; let now = 9000; const limp = (to: Spot): number => { stage.move(to); for (let i = 0; i < 40; i++) frame?.((now += 16)); const q = reached.find((r) => r.id === "a0")!; if (q.limp > 0.9) { expect(q.on, "it holds nothing").toBeNull(); expect(q.shut, "and is open").toBeLessThan(0.1); } return q.limp; };
    stage.down(from); expect(limp({ x: from.x + 4, y: from.y + 8 }), `${w}, ${kind}: at first`).toBeLessThan(0.1);
    const dark = [0.42, 0.45, 0.48, 0.51, 0.54].flatMap((y) => [seat.x, 0.93 * w, 0.06 * w].map((x) => ({ x, y: y * h }))).find((q) => { limp(q); return seam.outlook?.key === "drop:a0"; }); expect(dark, `${w}, ${kind}: somewhere it lets go`).toBeDefined(); expect(limp(dark!), `${w}, ${kind}: there it is spent`).toBeGreaterThan(0.9); expect(seam.outlook!.then.arms.find((a) => a.id === "a0")!.limp).toBe(true);
    expect(limp(other), `${w}, ${kind}: over what it can hold`).toBeLessThan(0.1); expect(seam.outlook?.key).toBe("move:a0:f2");
    // A wall is far broader than its ring: all along it the hand is still on it.
    if (kind !== "muster") {
      const p = seam.p("f1"), on = Array.from({ length: 200 }, (_, i) => ({ x: ((i % 20) + 0.5) * (w / 20), y: (Math.floor(i / 20) + 0.5) * (h * 0.045) })).filter((q) => Math.hypot(q.x - p.x, q.y - p.y) > seam.radius("f1") + 40 * (w / 1728) && seam.under(q) === "f1" && seam.hullAt(q, 90)?.id === "f1"); expect(on.length, `${w}: beside the ring`).toBeGreaterThan(0);
      for (const q of [on[0]!, on.at(-1)!]) { expect(limp(q), `${w}: along the wall`).toBeLessThan(0.1); expect(seam.over()).toBeNull(); }
      const had = done.length; stage.up(on.at(-1)!); expect(done.slice(had), `${w}: let go of on the wall it holds as before`).toEqual([]);
    }
    stage.cancel(); stage.dispose();
  }
});

// "I'm having trouble positioning the enemy ships so that they catch shots properly!" and "we should show highlights of the acceptable positions" (asked for so, 2026-12-24). It was the pointer that decided, and the hand on its middle that came.
test("a caught ship goes to the bay its middle is over, wherever it is taken hold of; each bay that takes it is framed, a blow's number stands in the frame, and it stands there before it is let go of", async () => {
  rests = painted = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const what of ["bailiff", "boom", "crate", "wreck"] as const) {
    const ship = what === "bailiff" || what === "boom", s = board({ hand: ["palm:6", "palm:6", "palm:3"], foes: [{ kind: ship ? what : "boom", ...(ship ? { caught: true as const } : {}), acts: [] }, { kind: "picket", acts: [{ t: "shot", n: 7, rib: 1 }, { t: "shot", n: 9, rib: 3 }] }], crates: 4, turn: 3, ...(ship ? { on: { a0: "f1", a1: "f1" } } : { things: [{ kind: what, ...(what === "wreck" ? { of: "picket" } : {}), n: 7, in: "a0" }] }) });
    const id = ship ? "f1" : s.things.find((q) => q.home === null)!.id, stage = up(w, h, phone), seam = stage as unknown as Pulls & { home: ReadonlyMap<string, Spot>; view: Fight; incoming: ReadonlyMap<string, Spot>; frontOf(rib: number): Spot; framed: ReadonlySet<number>; keel(f: unknown): Spot }; stage.finger = phone; await lies(stage, s); for (let i = 5; i < 60; i++) frame?.(i * 16);
    const row = rowIn({ w, h }), k = w / 1728; let now = 1000; const draws = (n: number): void => { for (let i = 0; i < n; i++) frame?.((now += 16)); }; draws(40);
    const keel = ship ? seam.keel(seam.view.foes[0]) : { x: 0, y: 0 }, r = 0.8 * seam.radius("f1"), holds: readonly Spot[] = ship ? [{ x: 0, y: 0 }, { x: -r, y: 0 }, { x: r, y: 0 }, { x: 0.95 * keel.x, y: 0.95 * keel.y }, { x: -0.95 * keel.x, y: -0.95 * keel.y }] : [{ x: 0, y: 0 }, { x: -20 * k, y: 0 }, { x: 20 * k, y: 0 }];
    for (const at of holds) for (let rib = 0; rib < 5; rib++) {
      const say = `${w}, ${what} taken at ${Math.round(at.x)},${Math.round(at.y)} for bay ${rib}`, p = { ...seam.p(id) }, from = { x: p.x + at.x, y: p.y + at.y }, to = seam.frontOf(rib); if (from.y < 40 * k || from.x < 0) continue;
      /* its hook and its tail too, outside its ring (by both of them nothing happened, 2026-12-24) */ expect(seam.under(from), say).toBe(id);
      /* pointed at it shows them already: a wreck stayed in the hand beside a bay that was hit (asked for so, 2026-12-24) */ if (!phone) { stage.move(from); draws(2); expect([...seam.framed].sort(), `${say}, pointed at`).toEqual([1, 3]); }
      const had = done.length; stage.down(from); draws(1); expect([...seam.framed].sort(), say).toEqual([0, 1, 2, 3, 4]);
      for (const [hit, n] of [[1, "7"], [3, "9"]] as const) { const f = seam.frontOf(hit); expect(written.some((q) => q.s === n && Math.abs(q.x + q.w / 2 - f.x) < 60 * k && Math.abs(q.y + q.h / 2 - row.y) < 8 * k), `${say}: ${n} is in its frame`).toBe(true); }
      // Its middle a third of a bay beside the middle of that one, and a little over the row.
      const pitch = Math.abs(seam.frontOf(1).x - seam.frontOf(0).x), over = { x: to.x + (rib % 2 === 0 ? 1 : -1) * pitch / 3 + at.x, y: to.y - 30 * k + at.y }; stage.move({ x: (from.x + over.x) / 2, y: from.y + 5 }); draws(2); stage.move(over); draws(30);
      expect(seam.outlook?.key, say).toBe(`put:${id}:${rib}`); expect((seam.view.foes.find((f) => f.id === id) ?? seam.view.things.find((q) => q.id === id))?.rib, say).toBe(rib); const stands = seam.p(id); expect(Math.hypot(stands.x - to.x, stands.y - to.y), `${say}: it stands there`).toBeLessThan(12 * k);
      expect([...seam.framed], say).not.toContain(rib); stage.up(over); expect(done.slice(had), say).toEqual([`put:${id}:${rib}`]); draws(60);
    }
    stage.dispose();
  }
});

// Whoever took it by its middle took the hand off it, for only a caught ship was taken so (2026-12-24).
test("a ship that is not caught is taken by its middle, too, where its hand brings it before a bay: to the one by her head by a Dead Ahead, and it strikes from there", async () => {
  rests = painted = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [card, bays] of [["deadAhead", [0]], ["dogLead", [0, 1, 2, 3, 4]], ["palm", []]] as const) {
    const s = board({ hand: [card, "palm:3"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 3 }] }], crates: 4, turn: 3, on: { a0: "f1" } }), stage = up(w, h, phone), seam = stage as unknown as Pulls & { frontOf(rib: number): Spot; framed: ReadonlySet<number> }; stage.finger = phone; await lies(stage, s);
    let now = 1000; const draws = (n: number): void => { for (let i = 0; i < n; i++) frame?.((now += 16)); }; draws(60); const from = { ...seam.p("f1") }, say = `${w}, ${card}`;
    expect(seam.under(from), say).toBe(bays.length > 0 ? "f1" : "a0"); if (bays.length === 0) { stage.dispose(); continue; }
    const to = seam.frontOf(0), had = done.length; stage.down(from); draws(1); expect([...seam.framed].sort(), say).toEqual([...bays]);
    stage.move({ x: (from.x + to.x) / 2, y: from.y + 5 }); draws(2); stage.move(to); draws(30); stage.up(to); expect(done.slice(had), say).toEqual(["put:f1:0"]);
    expect(rules.ends(step(K, s, "put:f1:0").state as unknown as Fight).events.some((e) => e.t === "wound" && e.by === "f1" && e.rib === 3), say).toBe(true); stage.dispose();
  }
});

// "How many new hands come: '5' fell to 0 as I placed mine" (a stranger, 2026-12-24): it was not seen what became fewer.
test("the row by the end of the turn has as many hands lit as come with it, dark ones for those that stay, and pointing at it says so", async () => {
  rests = painted = true; const full = ["palm:4", "palm:3", "palm:4", "palm:2", "palm:3"], deck = Array.from({ length: 9 }, () => "palm");
  const boards: readonly (readonly [string, Parameters<typeof board>[0], readonly string[]])[] = [
    ["none holds", { hand: full, deck, foes: ["picket"], crates: 4 }, ["grab:a0:f1", "grab:a1:f1", "grab:a2:f1", "grab:a3:f1", "grab:a4:f1"]],
    ["one of two places", { hand: ["greatArm", "palm:3", "palm:2"], deck, foes: ["picket"], crates: 4, turn: 2 }, ["grab:a0:f1", "grab:a1:f1"]],
    ["nobody knows how many", { hand: ["palm:3"], deck: [...deck, "greatArm", "greatArm"], foes: ["picket"], turn: 2 }, ["grab:a0:f1"]],
    ["one that slips makes room", { hand: ["palm:1", "palm:3"], deck, foes: ["picket"], turn: 2 }, ["grab:a0:f1", "grab:a1:f1"]],
    ["one that stows something stays", { hand: full, deck, foes: ["picket"], crates: 4, turn: 2, things: [{ kind: "crate", n: 8, in: "a0" }] }, ["stow"]],
    // They were counted as if they took one each: the row had seventeen for her eight places, shrank, and on a phone what Ifeoma says lay on its number (found on the page, 2026-12-24).
    ["hands in tow take none", { hand: ["inTow:9", "palm:9", "palm:9", "palm:9", "palm:9", "greatArm:9"], deck: [...deck, ...deck], foes: [{ kind: "picket", hull: 90, acts: [] }], people: ["ifeoma"], on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1", a4: "f1", a5: "f1" }, turn: 2 }, ["put:f1:4"]],
  ];
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [what, o, acts] of boards) {
    let s = board(o); const stage = up(w, h, phone), seen = stage as unknown as { lit: readonly number[]; pile(deck: boolean): Spot; icons: readonly { readonly id: string; readonly title?: string; readonly says: string }[] }; stage.finger = phone;
    for (const act of [null, ...acts]) {
      if (act !== null) s = step(K, s, act === "stow" ? keys(K, s).find((k) => k.startsWith("stow:")) as string : act).state; await lies(stage, s);
      const end = step(K, s, "end"), came = (end.events as readonly Ev[]).flatMap((e) => (e.t === "draw" ? [e.arm] : [])), stay = end.state.arms.filter((a) => !came.includes(a.id)).reduce((n, a) => n + new Engine(K, end.state).placesOf(a), 0), [least, most] = rules.next(s as unknown as Fight)!.hands, at = `${w}, ${what}: ${act}`;
      expect([came.length >= least, came.length <= most], at).toEqual([true, true]); expect(seen.lit.filter((n) => n === 1).length, at).toBe(least); expect(seen.lit.filter((n) => n === 0).length, at).toBe(stay); expect(seen.lit.length, at).toBe(most + stay);
      const p = seen.pile(true), says = seen.icons.find((q) => q.id === "d"); expect(stage.under(p) ?? (stage as unknown as { signAt(v: Fight, at: Spot): string | null }).signAt(s as unknown as Fight, p), at).toBe("d"); expect(says?.title, at).toBe(`${most === 0 ? "No" : least === most ? most : `${least} to ${most}`} new ${most === 1 ? "hand" : "hands"} next turn`); expect(says?.says, at).toContain("still to come: ");
      expect(written.filter((q) => q.s === (least === most ? `${most}` : `${least}–${most}`) && Math.abs(q.y + q.h / 2 - p.y) < q.h && Math.abs(q.x - p.x) < 0.08 * w).length, at).toBe(1); expect(clashes().filter((q) => Number(/ at (\d+),/.exec(q)?.[1]) > 0.75 * w), at).toEqual([]);
    }
    // While one of her hands still sets down what she took in, as a fight begins, the row and its number say the same.
    const lent = board({ hand: full, deck, foes: ["picket"], crates: 4 }); await lies(stage, lent); const its = (stage as unknown as { due: Map<string, number> }).due; its.set("a0", Infinity); for (let i = 5; i < 60; i++) frame?.(i * 16); expect(seen.lit, `${w}`).toEqual([1, 1, 1, 1, 1]);
    stage.dispose();
  }
});

// "A hand had stowed a container the turn before; I thought it was done. It lay on the deck with a small 1" (a stranger, 2026-12-24).
test("a hand that stowed lies over its bay while it has had its act, and from the next turn on it hangs among the free ones, answers there and says that it can act", async () => {
  try { for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    rests = painted = true; { const { under } = lying(w, h); herBack.at = (x) => under(x).y; herBack.belly = (x) => under(x).y + 0.12 * w; } const { bays } = FLANK, k = w / 1728, stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot>; overBay(a: object | undefined): { readonly palm: Spot } | null }; stage.finger = phone;
    let s = board({ hand: ["palm:4", "palm:3", "palm:3"], deck: Array.from({ length: 9 }, () => "palm"), foes: ["picket"], crates: 4, turn: 2, things: [{ kind: "crate", n: 8, in: "a0" }] }), what = keys(K, s).find((q) => q.startsWith("stow:"))!; const id = s.arms[0]!.on!, bay = Number(what.split(":")[2]);
    cargo = new Map([[`cubicle:${bay}`, { x: standsAt(bays!, bay).x * k, y: standsAt(bays!, bay).y * k }]]);
    const tell = (it: string): string => { const { words: says, now = "" } = rules.tell(s as unknown as Fight, it)!; return `${says} ${now}`.trim(); }, a0 = (): { readonly grip: number } => s.arms.find((a) => a.id === "a0")!, place = (): Spot => seen.home.get("a0")!;
    await lies(stage, s); expect(tell(id), "what is held").toContain("It can be thrown, or stowed in a free cubicle.");
    s = step(K, s, what).state; await lies(stage, s); const lay = place(); expect(seen.overBay(a0())?.palm, "it lies there").toMatchObject({ x: lay.x, y: lay.y }); expect(tell("a0")).toBe("It has had its act. It stays, and can act again next turn."); expect(tell(id), "another hand may take it").toBe("A hand can take it.");
    s = step(K, s, "end").state; await lies(stage, s); const row = s.arms.map((a) => seen.home.get(a.id)!), hangs = place(); expect(keys(K, s, true).some((q) => q.startsWith("grab:a0:")), "it can act").toBe(true);
    expect(seen.overBay(a0()), `${w}`).toBe(null); expect(row.every((p) => Math.abs(p.y - hangs.y) < 60 * k), `${w}: in one row, ${row.map((p) => Math.round(p.y))}`).toBe(true); expect(hangs.y, `${w}: under her`).toBeGreaterThan(lay.y + 100 * k);
    expect(stage.under(seen.p("a0")), `${w}`).toBe("a0"); expect(tell("a0")).toBe("It can act again. It stayed after stowing, so no new hand came for it."); stage.dispose();
  } } finally { herBack.at = herBack.belly = () => null; }
});

// On a phone the 3 of a hand lay on the 18 of the blow, at 13 of 52 kinds of ship with three hands on them (found on the page, 2026-12-24): the blow was not among what a grip keeps clear of.
test("on a phone the grip of no hand on a ship lies on what that ship strikes with, and it keeps its place while the ship rocks", async () => {
  const wrong: string[] = []; let blows = 0; rests = painted = whole = true;
  try {
    for (const kind of Object.keys(KINDS)) {
      const s = board({ hand: ["palm:3", "palm:4", "palm:2"], deck: ["palm"], foes: [kind], crates: 4, turn: 3, on: { a0: "f1", a1: "f1", a2: "f1" } }), stage = up(844, 390, true), seen = stage as unknown as { p(id: string): Spot; onWrist(a: object): Spot | null; arms: { along?: (id: string, far: number) => Spot }; icons: readonly { readonly id: string; readonly icon?: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]; incoming: ReadonlyMap<string, Spot> };
      // As the painted arms have it: beside the wrist, and from there down to her.
      heel = (id) => { const q = seen.p(id); return { x: q.x + 15, y: q.y + sway }; }; seen.arms.along = (id, far) => { const q = seen.p(id); return { x: q.x - 0.2 * far, y: q.y + 8 + far + sway }; }; let sway = 0;
      await lies(stage, s); for (let i = 5; i < 9; i++) frame?.(i * 16);
      const at = s.arms.map((a) => seen.onWrist(a)!), signs = [...seen.incoming].filter(([id]) => /^xf1\.[a-z]+$/.test(id)); blows += signs.length;
      for (const [id, q] of signs) for (const [i, g] of at.entries()) if (Math.abs(g.x - q.x) < 14 && Math.abs(g.y - q.y) < 10) wrong.push(`${kind}: the grip of a${i} at ${Math.round(g.x)},${Math.round(g.y)} on ${id} at ${Math.round(q.x)},${Math.round(q.y)}`);
      let was = at; for (let i = 9; i < 40; i++) { const had = sway; sway = 4 * Math.sin(i / 3); frame?.(i * 16); const now = s.arms.map((a) => seen.onWrist(a)!); now.forEach((q, n) => { if (Math.hypot(q.x - was[n]!.x, q.y - sway - was[n]!.y + had) > 8) wrong.push(`${kind}: the grip of a${n} hops from ${Math.round(was[n]!.x)},${Math.round(was[n]!.y)} to ${Math.round(q.x)},${Math.round(q.y)}`); }); was = now; }
      stage.dispose();
    }
  } finally { rests = painted = whole = false; heel = null; }
  expect(blows).toBeGreaterThan(20); expect(wrong).toEqual([]);
});

// "I pointed at nine places: the same sign, or nothing" (a stranger at the first boss, 2026-12-24), and a throw that came late was nowhere spoken of.
test("wherever a ship is pointed at, at its middle, its hull, its ring, its name or any icon, it says all that it asks for", async () => {
  rests = painted = true; /* no line is said meanwhile, that would be known to the next test */ hush(true); const missing: string[] = []; let names = 0;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const kind of Object.keys(KINDS)) for (const turn of [1, 3]) {
    const s = board({ hand: ["palm", "palm"], deck: ["palm", "palm"], foes: [kind], crates: 4, turn }), stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; mark(f: object): Spot; catchAt(f: object): Spot; titled: Map<string, { x: number; y: number; w: number; h: number }>; icons: readonly { readonly id: string; readonly icon?: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number }[]; view: Fight | null }; let now = 80; /* the great one of an act has its name beside it */ Object.assign(stage, { great: () => !phone && KINDS[kind]?.frees !== undefined });
    const draw = (): void => { for (let i = 0; i < 4; i++) frame?.((now += 16)); }; await lies(stage, s); const f = seen.view?.foes[0]; if (f === undefined) { stage.dispose(); continue; }
    const all = rules.tell(s as unknown as Fight, f.id)!.words.split(/(?<=[.!?])\s+/), at = (what: string, p: Spot): void => { stage.move(p); draw(); if (!all.every((q) => words.includes(q))) missing.push(`${w} ${kind} ${turn}: ${what} says "${words.trim().slice(0, 60)}"`); stage.move({ x: 2, y: h / 2 }); draw(); }, mid = (q: { x: number; y: number; w: number; h: number }): Spot => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 });
    at("its middle", seen.p(f.id)); at("its hull", seen.mark(f)); if (rules.pull(s as unknown as Fight, f) !== null) at("its ring", seen.catchAt(f)); const name = seen.titled.get(f.id); if (name !== undefined) { names++; at("its name", mid(name)); }
    for (const q of seen.icons.filter((i) => i.id === f.id)) at(`its ${q.icon ?? "number"}`, mid(q)); stage.dispose();
  }
  expect(missing).toEqual([]); expect(names).toBe(Object.values(KINDS).filter((k) => k.frees !== undefined).length);
}, 120_000);

// "I put a Palm on it; it hung limp with a dotted line. Missing: whether it will hold, squeeze or take a place next turn" (a stranger at the Harrow, 2026-12-24).
test("a hand that a ship puts off stands open at its place on that ship, and what stands at the hull then is what comes of it", async () => {
  rests = painted = whole = true; off = shape;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const more of [[], ["grab:a1:f1"], ["grab:a1:w2", "grab:a2:f1"]]) {
    const all = ["grab:a0:f1", ...more], was = board({ hand: ["palm:4", "palm:3", "greatArm"], deck: ["palm", "palm"], foes: ["usualChannels"], crates: 4, turn: 1, wounds: { 2: 5 } }), s = all.reduce((q, key) => step(K, q, key).state, was), stage = up(w, h, phone), seam = stage as unknown as Pulls & { home: ReadonlyMap<string, Spot>; icons: readonly { readonly id: string; readonly says: string }[] }; stage.finger = phone; await lies(stage, s);
    const at = s as unknown as Fight; stage.show({ see: at, next: at, played: null, clock: () => null, legal: new Set(keys(K, s, true)), since: { from: was as unknown as Fight, acts: all } }); for (let i = 5; i < 99; i++) frame?.(i * 16);
    const waits = s.arms.filter((a) => a.waits !== null), what = `${w}: ${all}`; expect(waits.length, what).toBe(Math.min(2, all.length));
    for (const a of waits) {
      const it = reached.find((q) => q.id === a.id)!, to = moveOf(a.waits!)!.to!, p = seam.p(to), far = (q: Spot): number => Math.hypot(q.x - p.x, q.y - p.y);
      expect([it.on?.is, (it.shut ?? 0) < 0.5], `${what}: ${a.id}`).toEqual([to === "f1" ? "ship" : "wound", true]); expect(far(it.palm), `${what}: ${a.id} is at ${to}`).toBeLessThan(far(it.root));
      expect(rules.tell(s as unknown as Fight, a.id)?.now, what).toBe(`${to === "f1" ? "Holds it next turn." : "Holds it shut next turn."} The Harrow puts off your first two grabs or throws of each turn.`);
    }
    // Then nobody does anything more, twice.
    const now = rules.ends(s as unknown as Fight).state.foes[0]!.hull, next = step(K, s, "end").state, then = step(K, next, "end").state.foes[0]!.hull; expect(then, what).toBeLessThan(now);
    expect(written.map((q) => q.s).filter((q) => /^→\d+$/.test(q) && [now, then].includes(Number(q.slice(1)))), what).toEqual([...(now === 50 ? [] : [`→${now}`]), `→${then}`]);
    expect(clashes(), what).toEqual([]);
    // It is pulled off again like any other, and is free.
    const had = done.length, from = seam.p("a0"), dark = { x: 0.1 * w, y: 0.35 * h }; stage.down(from); stage.move({ x: (from.x + dark.x) / 2, y: dark.y }); stage.move(dark); frame?.(9000); stage.up(dark); expect(done.slice(had), what).toEqual([`${TAKE_BACK}a0`]);
    stage.dispose();
  }
});

test("the ring says what the hands on a ship come to next turn with one that waits, and that is what they have then", async () => {
  rests = painted = whole = true;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [hand, keysOf, now] of [[["palm:6", "palm:3"], ["grab:a0:f1"], 0], [["palm:6", "palm:7"], ["grab:a0:f1", "grab:a1:f1"], 0], [["palm:4", "palm:3", "palm:5"], ["grab:a0:f1", "grab:a1:f1", "grab:a2:f1"], 5]] as const) {
    const s = keysOf.reduce((q, key) => step(K, q, key).state, board({ hand, deck: ["palm"], foes: [{ kind: "usualChannels", hull: 50, acts: [] }], crates: 4, turn: 3 })), next = step(K, s, "end").state as unknown as Fight, then = rules.gripOn(next, "f1"), stage = up(w, h, phone), its = stage as unknown as { icons: readonly { readonly id: string; readonly says: string }[] }; await lies(stage, s);
    expect(written.map((q) => q.s), `${w}: ${keysOf}`).toContain(`${now || ""}→${then}/11`); expect(its.icons.some((q) => q.id === "f1" && q.says.startsWith("Caught next turn")), `${w}: ${keysOf}`).toBe(rules.caught(next, next.foes[0]!)); expect(clashes(), `${w}: ${keysOf}`).toEqual([]); stage.dispose();
  }
});

// "16 and 2 stood on each other and read 162" (a stranger, 2026-12-24): on every third board with six hands on one ship.
test("the numbers of up to eight hands on one ship, small or great, never lie on each other or on what is read there: all of them stand or none, that stays while her arms sway, and pointed at they come out", async () => {
  rests = painted = whole = true; let all = 0, none = 0, sway = 0; const wrong: string[] = [];
  for (const [w, h, phone] of [[1728, 934, false], [1440, 780, false], [1280, 692, false], [844, 390, true]] as const) for (const kind of ["lighter", "picket", "wrecker", "handsToYourself", "usualChannels"]) for (const n of [2, 3, 4, 6, 8]) {
    const grips = Array.from({ length: n }, (_, i) => (i % 3 === 0 ? 16 + i : 2 + i)), s = board({ hand: grips.map((g) => `palm:${g}`), deck: ["palm"], foes: [{ kind, hull: 400, acts: [] }], crates: 4, turn: 3, on: Object.fromEntries(grips.map((_, i) => [`a${i}`, "f1"])) }), stage = up(w, h, phone, false), z = w / 1728, at = `${w}, ${n} on ${kind}`;
    const seen = stage as unknown as { p(id: string): Spot; onWrist(a: object): Spot | null; arms: { along?: (id: string, far: number) => Spot } };
    heel = (id) => { const q = seen.p(id); return { x: q.x - 14 * z, y: q.y + 26 * z + sway }; }; seen.arms.along = (id, far) => { const q = seen.p(id); return { x: q.x + 0.1 * far, y: q.y + 26 * z + far + sway }; };
    await lies(stage, s); let now = 9000; const goes = (k: number): void => { for (let i = 0; i < k; i++) { now += 32; sway = 3 * z * Math.sin(now / 500); frame?.(now); } };
    const told = (): readonly number[] => s.arms.flatMap((a, i) => { const p = seen.onWrist(a); return p !== null && written.some((q) => q.s === `${grips[i]}` && Math.hypot(q.x + q.w / 2 - p.x, q.y + q.h / 2 - p.y) < 3) ? [i] : []; }), looks = (what: string): void => { for (const q of clashes()) wrong.push(`${at}, ${what}: ${q}`); };
    goes(60); const had = told(); looks("at rest"); if (had.length !== 0 && had.length !== n) wrong.push(`${at}: ${had.length} of them stand`); if (had.length === n) all++; else none++;
    const sum = grips.reduce((a, b) => a + b, 0); if (had.length === 0 && rules.pull(s as unknown as Fight, s.foes[0] as never) !== null && !written.some((q) => q.s.startsWith(`${sum}`) && q.s.includes("/"))) wrong.push(`${at}: nothing says ${sum}`);
    for (let i = 0; i < 12; i++) { goes(8); if (told().length !== had.length) wrong.push(`${at}: they come and go, ${told().length} after ${had.length}`); looks("later"); }
    if (had.length === 0 && !phone) { const p = seen.p("f1"); stage.move({ x: p.x, y: p.y }); goes(20); if (told().length === 0) wrong.push(`${at}: pointed at none comes out`); looks("pointed at"); stage.move({ x: 2, y: h - 2 }); goes(20); if (told().length !== 0) wrong.push(`${at}: they stay behind the pointer`); }
    stage.dispose();
  }
  heel = null; expect(wrong).toEqual([]); expect([all > 20, none > 20]).toEqual([true, true]);
}, 400_000);

// As the Harrow opened its mouth, 6, 4 and 3 stood on her back for a picture: each was where its wrist had been in the picture before (2026-12-24).
test("the number of a hand on a ship stands at its wrist as it is drawn now, however far the hand has gone since the last picture", async () => {
  rests = painted = whole = true; heel = (id) => { const r = reached.find((q) => q.id === id); return r === undefined ? null : { x: r.palm.x - 10, y: r.palm.y + 40 }; };
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const stage = up(w, h, phone, false), seam = stage as unknown as { pos: Map<string, { x: number; y: number }> }; await lies(stage, board({ hand: ["palm:17", "palm:23"], foes: [{ kind: "usualChannels", hull: 50, acts: [] }], on: { a0: "f1", a1: "f1" }, turn: 2 })); let now = 9000; frame?.(now);
    for (const down of [0.12, -0.12]) for (const [id, n] of [["a0", "17"], ["a1", "23"]] as const) {
      const from = reached.find((q) => q.id === id)!.palm.y; seam.pos.get(id)!.y += down * h; frame?.((now += 16)); const at = heel(id)!, q = written.find((x) => x.s === n)!;
      expect(Math.abs(reached.find((x) => x.id === id)!.palm.y - from), "it has gone far").toBeGreaterThan(0.06 * h); const /* at the wrist, or between it and the palm where another number is */ p = reached.find((x) => x.id === id)!.palm; expect(Math.min(...[0, 0.5, 1].map((far) => Math.hypot(q.x + q.w / 2 - at.x - far * (p.x - at.x), q.y + q.h / 2 - at.y - far * (p.y - at.y)))), `${w}: ${id}`).toBeLessThan(0.02 * h);
      for (let i = 0; i < 60; i++) frame?.((now += 16));
    }
    stage.dispose();
  }
});

test("where no free hand can do anything the hands that hold loosen, all of them and in the same way; else only the one under the pointer does", async () => {
  rests = whole = true; off = shape;
  const loosens = async (o: Parameters<typeof board>[0], at: ((s: Pulls) => Spot) | null, change: (s: State) => void = () => undefined): Promise<ReadonlySet<string>> => {
    const s = board(o), stage = up(1728, 934, false, false), out = new Set<string>(); change(s); await lies(stage, s); let now = 20000; const draws = (n: number): void => { for (let i = 0; i < n; i++) { frame?.((now += 16)); for (const r of reached) if (r.loose === true) out.add(r.id); } };
    draws(60); out.clear(); if (at !== null) stage.move(at(stage as unknown as Pulls)); draws(500); stage.dispose(); return out;
  };
  const all = { hand: ["palm:5", "palm:5", "palm:5"], foes: [{ kind: "picket", hull: 90, pull: 30, acts: [] }, { kind: "cutter", hull: 90, pull: 30, acts: [] }], crates: 4, on: { a0: "f1", a1: "f1", a2: "f2" }, turn: 3 } as const;
  expect([...(await loosens(all, null))].sort()).toEqual(["a0", "a1", "a2"]);
  const free = { ...all, hand: [...all.hand, "palm:4"] }; expect([...(await loosens(free, null))]).toEqual([]);
  expect([...(await loosens(free, (q) => q.p("a2")))]).toEqual(["a2"]);
  // Those that were put there this turn have had their say.
  expect([...(await loosens(all, null, (s) => { for (const a of s.arms) a.acted = true; }))]).toEqual([]);
});

test("a finger that taps an icon takes nothing up, and one that pulls from there takes up what lies under it", async () => {
  rests = whole = true;
  const s = board({ hand: ["palm:3", "palm:3"], deck: ["palm", "palm"], foes: [{ kind: "tagalong", acts: [{ t: "shot", n: 8, rib: 1 }] }], crates: 4, on: { a0: "f1" }, turn: 1 }), stage = up(844, 390, true);
  await lies(stage, s);
  const seam = stage as unknown as { p(id: string): Spot; under(at: Spot): string | null; iconAt(at: Spot): unknown; readonly grab: { readonly by: string } | null };
  // What of the hand on the ship lies under an icon, or so near to one that a finger means the icon.
  const hand = seam.p("a0"), spots = Array.from({ length: 21 * 21 }, (_, i) => ({ x: hand.x - 40 + 4 * (i % 21), y: hand.y - 40 + 4 * Math.floor(i / 21) })), at = spots.find((q) => seam.iconAt(q) !== undefined && seam.under(q) === "a0");
  if (at === undefined) throw new Error("no icon lies on the hand"); const under = seam.under(at);
  stage.finger = true; stage.down(at); expect(seam.grab, "a tap").toBeNull(); stage.up(at); expect(seam.grab, "a tap").toBeNull();
  stage.down(at); stage.move({ x: at.x + 5, y: at.y + 5 }); expect(seam.grab, "it trembles").toBeNull(); stage.move({ x: at.x + 20, y: at.y + 60 }); expect(seam.grab?.by).toBe(under);
  stage.cancel(); stage.dispose();
});

test("without the long ship its windows are dark, and when nothing can come of them any more they are gone", async () => {
  const last = (more: object): Fight => ({ ...board({ hand: ["palm:3", "palm:3"], foes: [{ kind: "station", acts: [{ t: "shot", n: 13, rib: 1 }] }, { kind: "station", acts: [{ t: "load", in: 1 }] }], turn: 6, city: 5, ...more }), act: 3, rank: "boss" }) as unknown as Fight;
  // Also when the wounds of that turn are more than her blood: they hung there, and nobody knew that it was over (2026-12-22).
  for (const [f, over, there] of [[last({}), "in", false], [last({ blood: 5, wounds: { 1: 9 } }), "in", false]] as const) {
    const stage = up();
    await lies(stage, f as never);
    frame?.(300); frame?.(316);
    expect(rules.over(f)).toBe(over);
    expect(written.some((q) => q.s === "Shutter")).toBe(there);
    expect(written.some((q) => /warm/.test(q.s))).toBe(false);
    const seen = stage as unknown as { p(id: string): Spot; legalFor(id: string): readonly Move[] };
    expect(stage.under(seen.p("f1")) === "f1").toBe(there);
    expect(seen.legalFor("a0").some((m) => m.to === "f1")).toBe(there);
    expect(written.some((q) => q.s === "→0")).toBe(!there ? false : true);
    stage.dispose();
  }
});

test("what drifts stays where it was when the wreck beside it is taken", async () => {
  const s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", acts: [] }], things: [{ kind: "wreck", of: "picket" }, { kind: "wreck", of: "limpet" }], turn: 3 }), stage = up(), seen = stage as unknown as { home: ReadonlyMap<string, Spot> }, [a, b] = s.things.map((q) => q.id) as [string, string];
  await lies(stage, s);
  const was = seen.home.get(b);
  await lies(stage, step(K, s, `grab:a0:${a}`).state);
  expect(seen.home.get(b)).toEqual(was);
  stage.dispose();
});

test("a sixth hand in the middle of a turn moves no other, on a desktop's page", async () => {
  // A player reached for the Palm and it had moved aside (2026-12-22).
  const stage = up(), seen = stage as unknown as { home: ReadonlyMap<string, Spot> }, of = (n: number) => board({ hand: Array.from({ length: n }, () => "palm"), foes: ["picket"], turn: 2 });
  await lies(stage, of(5));
  const was = [0, 1, 2, 3, 4].map((i) => seen.home.get(`slota${i}`));
  await lies(stage, of(6));
  expect([0, 1, 2, 3, 4].map((i) => seen.home.get(`slota${i}`))).toEqual(was);
  expect(clashes()).toEqual([]);
  stage.dispose();
});

test("a thing a ship is going for is ringed while the ship gets there, and not when it breaks first", async () => {
  // A player read the ring of a doomed Snatcher as a threat (2026-12-22).
  for (const [hull, goes] of [[60, true], [2, false]] as const) {
    const s = board({ hand: ["palm:3"], foes: [{ kind: "bailiff", hull, pull: 9 }], things: [{ kind: "crate", n: 7, rib: 2, stands: true }], on: { a0: "f1" }, turn: 2 }), id = s.things[0]!.id;
    s.foes[0]!.acts = [{ t: "seize", id }];
    const stage = up(), seen = stage as unknown as { p(id: string): Spot };
    await lies(stage, s);
    const p = seen.p(id);
    expect(does(s.foes[0] as never, s.foes[0]!.acts[0] as never, rules.ends(s as unknown as Fight), () => false), `hull ${hull}`).toBe(goes);
    expect(rings.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 2 && q.color === C.hurt), `hull ${hull}`).toBe(goes);
    stage.dispose();
  }
});

test("a ship that goes off unbroken has no number behind its hull; one that breaks before it can has its cross", async () => {
  // "30 →30" stood at a Snatcher that left with a container (2026-12-23).
  for (const [hull, behind] of [[30, []], [2, ["✕"]]] as const) {
    const s = board({ hand: ["palm:3"], foes: [{ kind: "bailiff", hull, pull: 9 }], things: [{ kind: "crate", n: 7 }], on: { a0: "f1" }, turn: 2 }), taken = s.things.pop()!;
    s.foes[0]!.has = [taken as never]; s.foes[0]!.acts = [{ t: "leave" }];
    const stage = up();
    await lies(stage, s);
    expect(rules.ends(s as unknown as Fight).state.foes, `hull ${hull}`).toEqual([]);
    const own = written.find((q) => q.s === String(hull))!;
    expect(written.filter((q) => q.s === "✕" || /^→\d+$/.test(q.s)).filter((q) => Math.abs(q.y + q.h / 2 - own.y - own.h / 2) < 6 && Math.abs(q.x - own.x) < 90).map((q) => q.s), `hull ${hull}`).toEqual(behind);
    stage.dispose();
  }
});

test("a ship before a rib takes the shot at its ring; the number stands on no other ship, and no name lies on its count", async () => {
  // A player read the 5 that hits the held Snatcher as the Raider's own shot (2026-12-22).
  for (const rib of [0, 1, 2, 3, 4]) {
    const s = board({ hand: ["palm:4", "palm:4"], foes: [{ kind: "greaser", acts: [{ t: "shot", n: 25, rib }] }, { kind: "picket", acts: [] }, { kind: "bailiff", hull: 20, acts: [] }], on: { a0: "f3", a1: "f3" }, turn: 2 });
    s.foes[2]!.rib = rib; Object.assign(s.foes[2] as object, { stands: true });
    const stage = up(), seen = stage as unknown as { incoming: ReadonlyMap<string, Spot>; p(id: string): Spot; radius(id: string): number };
    await lies(stage, s);
    const rest = seen.incoming.get("xf1.0") as Spot, picket = seen.p("f2");
    expect(Math.hypot(rest.x - picket.x, rest.y - picket.y), `rib ${rib}`).toBeGreaterThan(seen.radius("f2"));
    expect(clashes(), `rib ${rib}`).toEqual([]);
    stage.dispose();
  }
});

test("two ships before neighbouring ribs can both be read, on a phone too", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const rib of [0, 1, 2, 3]) {
    const s = board({ hand: ["palm:4", "palm:4", "palm:5", "palm:6"], foes: [{ kind: "hospital", acts: [] }, { kind: "oyster", acts: [], hull: 24 }, { kind: "bailiff", acts: [], hull: 30 }], on: { a0: "f2", a1: "f2", a2: "f3", a3: "f3" }, turn: 2 });
    s.foes[1]!.rib = rib + 1; s.foes[2]!.rib = rib; for (const f of s.foes.slice(1)) Object.assign(f as object, { stands: true });
    const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; radius(id: string): number };
    await lies(stage, s);
    const [a, b] = [seen.p("f2"), seen.p("f3")];
    expect(clashes(), `${w}, rib ${rib}`).toEqual([]);
    expect(Math.hypot(a.x - b.x, a.y - b.y) / (seen.radius("f2") + seen.radius("f3")), `${w}, rib ${rib}`).toBeGreaterThan(0.9);
    stage.dispose();
  }
});

test("two containers that are lifted as one are two in the corner and in the bar, and two come home", async () => {
  // A player was afraid for one the whole fight long (2026-12-22).
  const before = board({ hand: ["palm", "palm"], foes: ["picket"], people: ["keepDry"], crates: 5 }), key = keys(K, before).find((k) => /^grab:a0:c/.test(k)) as string, s = step(K, before, key).state, stage = up();
  expect(s.things).toHaveLength(4);
  await lies(stage, s);
  expect(bar?.now.containers).toBe(5);
  expect(bar?.goes.containers).toBeUndefined();
  const corner = written.find((q) => q.s === "Yours now") as Written;
  expect(written.filter((q) => q.s === "5" && q.x < 140 && Math.abs(q.y - corner.y) < 70)).toHaveLength(1);
  stage.dispose();
});

test("when the biggest ship breaks and others stay, she counts them; not when the fight is over", async () => {
  // A player's boss broke and its Clerk stayed, and nothing said so (2026-12-22).
  const ends = (s: ReturnType<typeof board>): ReturnType<typeof counts> => { const it = step(K, s, "end"); return counts({ events: it.events as readonly Ev[], before: s as unknown as Fight, after: it.state as unknown as Fight }); };
  const row = (foes: readonly { kind: string; hull: number }[]) => board({ hand: ["palm:9"], foes: foes.map((f) => ({ ...f, acts: [] })), on: { a0: "f1" }, turn: 3 });
  const last = (s: ReturnType<typeof board>, max: number) => { Object.assign(s.foes[0] as object, { max }); return s; };
  expect(ends(last(row([{ kind: "usualChannels", hull: 3 }, { kind: "clerk", hull: 12 }]), 60))?.says).toBe("One left.");
  expect(ends(last(row([{ kind: "usualChannels", hull: 3 }, { kind: "clerk", hull: 12 }, { kind: "clerk", hull: 12 }]), 60))?.says).toBe("Two left.");
  expect(ends(last(row([{ kind: "clerk", hull: 3 }, { kind: "picket", hull: 36 }]), 12))).toBeNull();
  expect(ends(last(row([{ kind: "picket", hull: 3 }]), 36))).toBeNull();
});

test("a wreck in one hand does not hang under a ship that another hand holds: no column of numbers", async () => {
  // A player read 5, 13, 5 one under another and could not tell whose was whose (2026-12-22).
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [holds, takes] of [["a1", "a0"], ["a0", "a1"], ["a2", "a0"], ["a1", "a3"]] as const) {
    const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot };
    let s = board({ hand: ["palm:5", "palm:5", "palm:5", "palm:5"], foes: [{ kind: "clerk", hull: 7, pull: 3, acts: [] }], things: [{ kind: "wreck", of: "usualChannels", n: 13, in: holds }], turn: 4 });
    const id = s.things[0]!.id, look = async (): Promise<void> => { await lies(stage, s); for (let i = 0; i < 6; i++) frame?.(400 + 400 * i); };
    await look(); s = step(K, s, `grab:${takes}:f1`).state; await look();
    const [ship, wreck, one, two] = [seen.p("f1"), seen.p(id), seen.p(takes), seen.p(holds)];
    expect(Math.abs(wreck.x - ship.x), `${w}, ${holds} and ${takes}`).toBeGreaterThan(stage.radius("f1"));
    expect(Math.abs(one.x - two.x), `${w}, ${holds} and ${takes}`).toBeGreaterThan(phone ? 30 : 80);
    stage.dispose();
  }
});

test("where the page has no board after the last act, nobody is counted in a fight that is won", async () => {
  // "Two left." was said over a fight that was won (seen 2026-12-22 in the built game).
  const stage = up(), s = board({ hand: ["palm:9", "palm:9"], foes: [{ kind: "picket", hull: 3, acts: [] }, { kind: "clerk", hull: 3, acts: [] }], on: { a0: "f1", a1: "f2" }, turn: 3 }), it = step(K, s, "end");
  expect(it.state.over).toBe("won");
  Object.assign(s.foes[0] as object, { max: 60 });
  await lies(stage, s);
  stage.show({ see: s as unknown as Fight, next: null, played: { n: 1, key: "end", events: it.events as readonly Ev[] }, clock: () => 0, legal: new Set() });
  frame?.(900); frame?.(5000);
  expect(written.some((q) => / left\.$/.test(q.s))).toBe(false);
  stage.dispose();
});

test("a caught ship leaves nothing on the board or its card of an act it will not do, whoever caught it", async () => {
  // A player (2026-12-22): a Cutter in Bernadette's hold still had its red line to the strongest hand, and "Cuts the strongest hand".
  type S = ReturnType<typeof board>;
  const stage = up(), quiet = new Set<string>(), loud = new Set<string>(), at = (s: S): Fight => s as unknown as Fight;
  let clock = 0;
  const shows = async (s: S): Promise<unknown> => {
    stage.show({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    await opens(stage);
    for (let i = 0; i < 8; i++) frame?.((clock += 500));
    return { words: written.map((q) => q.s).sort(), red: rings.filter((q) => q.color === C.hurt).map((q) => `${Math.round(q.x)},${Math.round(q.y)}`).sort(), cards: ["f1", "f2"].map((id) => rules.tell(at(s), id)) };
  };
  /** The same without what a caught ship does not do; what only waits or loads is left. */
  const waits = (a: Act): boolean => (a.in ?? 0) > 0 || a.t === "load" || a.t === "none", bare = (s: S): S => ({ ...s, foes: s.foes.map((f) => ({ ...f, acts: f.acts.filter((a) => (f.id === "f1" ? a.always === true || waits(a) : a.if !== "f1")) })) });
  for (const kind of Object.keys(KINDS)) for (const by of ["grip", "bernadette"]) for (const turn of [2, 3, 4, 5]) {
    const pull = KINDS[kind]!.pull, held = by === "grip" ? pull + 3 : Math.max(1, Math.ceil(pull / 3));
    const free = board({ hand: [`palm:${held}`, "palm:4", "palm"], foes: [{ kind, hull: 400 }, { kind: "picket", hull: 400 }], crates: 3, things: [{ kind: "crate", rib: 1, stands: true }], people: by === "grip" ? [] : ["bernadette"], turn, wounds: { 2: 3 }, on: { a1: "f2" } });
    if (kind === "bosun") free.foes[1]!.acts = [{ t: "shot", n: 13, rib: 2 }, { t: "shot", n: 13, rib: 4, if: "f1" }];
    if (!keys(K, free).includes("grab:a0:f1")) continue;
    const s = step(K, free, "grab:a0:f1").state;
    if (kind === "bailiff" && turn === 5) for (const q of [free, s]) q.foes[0]!.acts = [{ t: "seize", id: q.things[0]!.id }];
    const gone = s.foes.flatMap((f) => f.acts.filter((a) => !bare(s).foes.some((q) => q.acts.includes(a))).map((a) => (a.if === undefined ? a.t : "second shot")));
    if (gone.length === 0 || !rules.caught(at(s), s.foes[0] as never)) continue;
    const name = `${kind}, by ${by}, turn ${turn}: ${gone.join()}`;
    // The Oyster is open to a hit while it means to shoot, caught or not: without its shot it would be another ship.
    if (kind === "oyster") { const { words, cards } = (await shows(s)) as { words: string[]; cards: { now: string }[] }, n = String(s.foes[0]!.acts.find((a) => a.t === "shot")?.n); expect(words, name).not.toContain(n); expect(cards[0]!.now, name).not.toMatch(/Strikes/); continue; }
    // The turn itself goes the same way without them, so nothing may speak of them.
    expect(step(K, s, "end").events, name).toEqual(step(K, bare(s), "end").events);
    const shown = await shows(s);
    expect(shown, name).toEqual(await shows(bare(s)));
    expect((shown as { words: string[] }).words, name).not.toContain("Caught.");
    if (gone.some((t) => !loud.has(t)) && JSON.stringify(await shows(free)) !== JSON.stringify(await shows(bare(free)))) for (const t of gone) loud.add(t);
    for (const t of gone) quiet.add(t);
  }
  stage.dispose();
  for (const t of ["shot", "second shot", "snip", "press", "snuff", "needles", "queue", "seize", "lift", "stick", "nurse", "call"]) { expect([...quiet], t).toContain(t); expect([...loud], t).toContain(t); }
}, 240_000);

// Two hands under an Override made a Scavenger strike four times: four marks lay on one ship, the last of them under the head of a phone, and its card said the same sentence four times (2026-12-24).
test("all that a caught ship is made to fire at one other is one number there and one sentence, their sum", async () => {
  const s = board({ hand: ["captainsChair:12", "palm:3"], foes: [{ kind: "picket", hull: 90, pull: 9, acts: [] }, { kind: "bailiff", hull: 60, acts: [] }], on: { a0: "f1", a1: "f1" }, turn: 3 }), stage = up();
  s.foes[0]!.acts = [{ t: "shot", n: 3, rib: 2 }, { t: "shot", n: 4, rib: 3 }];
  await lies(stage, s);
  expect((step(K, s, "end").events as unknown as readonly Ev[]).filter((e) => e.t === "gun").map((e) => [e.to, e.n])).toEqual([["f2", 3], ["f2", 4], ["f2", 3], ["f2", 4]]);
  expect(written.filter((q) => ["3", "4", "14"].includes(q.s) && Math.hypot(q.x + q.w / 2 - (stage as unknown as { p(id: string): Spot }).p("f2").x, q.y + q.h / 2 - (stage as unknown as { p(id: string): Spot }).p("f2").y) < 200).map((q) => q.s)).toEqual(["14"]);
  const card = rules.tell(s as unknown as Fight, "f1")?.now ?? ""; expect(card.match(/Strikes [^.]*\./g)).toEqual([`Strikes ${rules.who("bailiff")} for 14.`]);
  stage.dispose();
});
test("a shot that a hand makes a caught ship fire at another has its line's number there, and the card says it", async () => {
  // A player (2026-12-22): the Captain's Chair took 10 from a ship, and only its sum had it.
  const at = (hand: string, hulls: readonly [number, number]) => board({ hand: [`${hand}:14`, "palm"], foes: [{ kind: "picket", hull: hulls[0], pull: 9, acts: [] }, { kind: "bailiff", hull: hulls[1], acts: [] }], on: { a0: "f1" }, turn: 3 });
  for (const [hand, hulls, to] of [["captainsChair", [90, 60], "f2"], ["captainsChair", [50, 80], "f1"], ["palm", [90, 60], null]] as const) {
    const s = at(hand, hulls), stage = up(), seen = stage as unknown as { p(id: string): Spot; radius(id: string): number };
    s.foes[0]!.acts = [{ t: "shot", n: 17, rib: 2 }];
    await lies(stage, s);
    const guns = (step(K, s, "end").events as unknown as readonly Ev[]).filter((e) => e.t === "gun"), card = rules.tell(s as unknown as Fight, "f1")?.now ?? "", marks = written.filter((q) => q.s === "17");
    expect(guns.map((e) => e.to), hand).toEqual(to === null ? [] : [to]);
    expect(marks.length, hand).toBe(guns.length);
    if (to === null) expect(card).not.toContain("Strikes");
    else {
      const p = seen.p(to), m = marks[0]!;
      expect(Math.hypot(m.x + m.w / 2 - p.x, m.y + m.h / 2 - p.y)).toBeLessThan(seen.radius(to) + 80);
      expect(card).toContain(`Strikes ${to === "f1" ? "itself" : rules.who("bailiff")} for 17.`);
      expect(card).not.toMatch(/can't strike|does nothing/);
      expect(clashes()).toEqual([]);
    }
    stage.dispose();
  }
});

test("what a ship scrapes off her is a word, and a drop at a ship is what the ship bleeds", async () => {
  // A player (2026-12-22) read a drop with "−2" under a ship's hull as what the ship loses.
  for (const phone of [false, true]) for (const bleeds of [0, 5]) {
    const s = board({ hand: ["palm"], foes: [{ kind: "tick", hull: 50 }, "picket"], turn: 2 }), stage = phone ? up(844, 390, true) : up();
    (s.foes[0] as { bleeds: number }).bleeds = bleeds;
    await lies(stage, s);
    const said = written.map((q) => q.s);
    expect(said).toContain(`burns ${KINDS["tick"]!.n["graze"]}`);
    expect(said.filter((q) => /^−\d+$/.test(q))).toEqual(bleeds > 0 ? ["−5"] : []);
    expect(said.includes("→45")).toBe(bleeds > 0);
    expect(clashes()).toEqual([]);
    stage.dispose();
  }
});

/** What stands at the place of each wound, but for the marks of the blows over it. */
const atRibs = (stage: Stage): string[][] => { const seen = stage as unknown as { rib(n: number): Spot; z: number; grown: ReadonlyMap<number, Spot> }; return [0, 1, 2, 3, 4].map((rib) => { const p = seen.grown.get(rib) ?? seen.rib(rib); return written.filter((q) => /^\d+$|^shut$/.test(q.s) && Math.abs(q.x + q.w / 2 - p.x) < 24 * seen.z && Math.abs(q.y + q.h / 2 - p.y) < 4 * seen.z).map((q) => q.s); }); };

test("what goes this turn is one arrow at her blood, what goes in every turn after it one number at each wound, and no plus and no minus stands at either", async () => {
  // Up to three numbers stood at the blood and signs of both kinds at the ribs, and nobody could tell what goes now from what goes next turn (2026-12-23).
  const shot = (rib: number, n: number) => ({ kind: "picket", acts: [{ t: "shot" as const, n, rib }] });
  const boards = [
    { hand: ["palm"], foes: [shot(1, 9), shot(3, 8)], wounds: { 2: 5 }, blood: 40, turn: 2 },
    { hand: ["palm:9", "palm"], foes: [shot(1, 10)], wounds: { 1: 5, 3: 6 }, on: { a0: "w3", a1: "w1" }, blood: 66, turn: 2 },
    // A container takes all of the blow: nothing opens there.
    { hand: ["palm"], foes: [{ kind: "bumboat", acts: [{ t: "shot" as const, n: 4, rib: 2 }] }], things: [{ kind: "crate" as const, n: 9, in: "a0", rib: 2 }], turn: 2 },
    // Nothing comes and nothing bleeds.
    { hand: ["palm"], foes: [{ kind: "picket", acts: [] }], turn: 2 },
  ];
  for (const phone of [false, true]) for (const [i, it] of boards.entries()) {
    const s = board(it), stage = phone ? up(844, 390, true) : up(), end = step(K, s, "end").state;
    await lies(stage, s);
    const said = written.map((q) => q.s), what = `board ${i}, ${phone ? "phone" : "desk"}`;
    expect(said.filter((q) => /^→\d+$/.test(q) && q === `→${end.blood}`).length, what).toBe(end.blood === s.blood ? 0 : 1);
    expect(atRibs(stage), what).toEqual(end.wounds.map((w, rib) => (w.n > 0 ? [`${w.n}`] : s.wounds[rib]!.n > 0 ? ["shut"] : [])));
    expect(said.filter((q) => /^[+−]\d/.test(q) || /^(then|−\d+( to \d+)?) .*next turn$|(burning|wounds|back)$/.test(q)), what).toEqual([]);
    expect(clashes(), what).toEqual([]);
    // And it is the truth: with no hand on them they take just that in the turn after.
    if (s.arms.every((a) => a.on === null) && end.foes.length > 0) { const later = step(K, end, "end"); expect((later.events as readonly Ev[]).reduce((n, e) => n + (e.t === "bleed" && e.rib != null ? (e.n ?? 0) : 0), 0), what).toBe(end.wounds.reduce((n, w) => n + w.n, 0)); }
    stage.dispose();
  }
});

test("while the turn plays an open wound keeps the number it was said to come to, and she loses blood at one place only", async () => {
  const s = board({ hand: ["palm:3"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 2 }] }], wounds: { 2: 8 }, on: { a0: "w2" }, turn: 2 }), done = step(K, s, "end"), end = done.state, stage = up(1728, 934, false, false), at = (x: State): Fight => x as unknown as Fight, seen = new Set<string>(), signs = new Set<string>();
  await lies(stage, s);
  expect(atRibs(stage)[2]).toEqual([`${end.wounds[2]!.n}`]);
  let now = 0;
  stage.show({ see: at(s), next: at(end), played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => now, legal: new Set() });
  for (; now < 6000 && stage.busy; now += 50) { frame?.(20_000 + now); if (!stage.busy) break; for (const q of atRibs(stage)[2]!) seen.add(q); const p = (stage as unknown as { rib(n: number): Spot }).rib(2); for (const q of written) if (/^[+−]\d+$/.test(q.s) && Math.hypot(q.x - p.x, q.y - p.y) < 150) signs.add(q.s); }
  expect([...seen]).toEqual([`${end.wounds[2]!.n}`]);
  expect([...signs]).toEqual([]);
  stage.dispose();
});

test("brought to the middle of a hand at work, a part whose gift is for a hand holds that hand, and any other takes over from it", async () => {
  for (const [card, does] of [["goodBoots", /^grab:a0:a1$/], ["palm", /^pass:a0:/]] as const) {
    const s = board({ hand: [card, "palm"], foes: ["boom", "picket"], on: { a1: "f1" }, turn: 2 }), stage = up(), seen = stage as unknown as { p(id: string): Spot };
    await lies(stage, s); done = [];
    const from = { ...seen.p("a0") }, on = { ...seen.p("a1") };
    stage.down(from); stage.move({ x: (from.x + on.x) / 2, y: (from.y + on.y) / 2 }); stage.move(on);
    for (let i = 1; i < 6; i++) frame?.(40000 + 100 * i);
    stage.up(on); expect(done, card).toEqual([expect.stringMatching(does)]);
    stage.dispose();
  }
});

test("on the new page a part whose gift is for a hand goes to a hand wherever over a ship it is let go of: to the nearest of those there that may have it, a chain's too, and to the ship only where there is none", async () => {
  whole = backed = rests = true; let seen!: { p(id: string): Spot; keel(f: unknown): Spot; onto: string | null };
  // Its number is on its wrist, a little way from its fingers.
  heel = (id) => { const p = seen.p(id); return { x: p.x, y: p.y + 70 }; };
  const parts = Object.values(PARTS).filter((p) => p.gives === "hand").map((p) => p.id);
  try {
    for (const [where, more, wants] of [
      ["fingers", {}, "a1"], ["wrist", {}, "a1"], ["bow", {}, "a1"], ["stern", {}, "a1"],
      ["fingers", { on: { a1: "f1", a2: "f1" } }, "a1"], ["bow", { on: { a1: "f1", a2: "f1" } }, "near"], ["stern", { on: { a1: "f1", a2: "f1" } }, "near"],
      ["bow", { on: { a1: "f1", a2: "a1" } }, "chain"], ["stern", { on: {} }, "f1"], /* It hangs on that ship itself. */ ["bow", { foes: [{ kind: "picket", pull: 40 }], on: { a0: "f1", a1: "f1" } }, "a1"],
    ] as const) for (const card of parts) {
      const s = board({ hand: [card, "palm", "palm"], foes: ["picket"], on: { a1: "f1" }, turn: 2, ...more }), stage = up(); seen = stage as unknown as typeof seen;
      await lies(stage, s); done = [];
      const from = { ...seen.p("a0") }, hand = seen.p("a1"), ship = seen.p("f1"), bow = seen.keel(stage.view?.foes[0]), to = { fingers: { x: hand.x, y: hand.y - 10 }, wrist: { x: hand.x, y: hand.y + 70 }, bow: { x: ship.x + 1.1 * bow.x, y: ship.y + 1.1 * bow.y }, stern: { x: ship.x - 1.2 * bow.x, y: ship.y - 1.2 * bow.y } }[where];
      const what = `${card} at the ${where}, ${JSON.stringify(more)}`, far = (id: string): number => Math.min(...[seen.p(id), heel!(id)!].map((p) => Math.hypot(p.x - to.x, p.y - to.y)));
      stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to);
      for (let i = 1; i < 6; i++) frame?.(50000 + 100 * i);
      const near = far("a1") <= far("a2") ? "a1" : "a2", goes = wants === "chain" ? seen.onto : wants === "near" ? near : wants;
      expect(String(seen.onto), `${what}: lit beforehand`).toMatch(wants === "chain" ? /^a[12]$/ : new RegExp(`^${goes}$`));
      stage.up(to); expect(done, what).toEqual([expect.stringMatching(new RegExp(`^(grab|move):a0:${goes}$`))]);
      stage.dispose();
    }
  } finally { whole = backed = rests = false; heel = null; }
});

test("a part whose gift is for a hand goes to the nearest hand on a wound wherever over that wound it is let go of, and to the wound only where no hand is", async () => {
  whole = painted = rests = true; let seen!: { p(id: string): Spot; onto: string | null };
  heel = (id) => { const p = seen.p(id); return { x: p.x, y: p.y + 40 }; };
  try {
    for (const card of ["goodBoots", "mother", "somebodysAnchor", "hatStand", "growingPains", "palm"]) for (const on of [{}, { a1: "w2" }, { a1: "w2", a2: "w2" }]) for (const [dx, dy] of [[0, 0], [-50, 0], [50, 0], [0, -50], [0, 50]] as const) {
      const s = board({ hand: [card, "palm", "palm"], foes: ["picket"], wounds: { 2: 9 }, on, turn: 2 }), stage = up(); seen = stage as unknown as typeof seen; await lies(stage, s); done = [];
      const from = { ...seen.p("a0") }, w = seen.p("w2"), to = { x: w.x + dx, y: w.y + dy }, far = (id: string): number => Math.min(...[seen.p(id), heel!(id)!].map((p) => Math.hypot(p.x - to.x, p.y - to.y)));
      const what = `${card} at ${dx},${dy} of the wound, ${JSON.stringify(on)}`; stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to); for (let i = 1; i < 6; i++) frame?.(50000 + 100 * i);
      const hands = Object.keys(on).toSorted((a, b) => far(a) - far(b)), lit = seen.onto; stage.up(to); if (card === "palm") expect(done.join(), what).toMatch(/^(grab:a0:w2|pass:a0:w2:a[12]|grab:a0:a[12])$/); else { expect(lit, `${what}: lit beforehand`).toBe(hands[0] ?? "w2"); expect(done, what).toEqual([`grab:a0:${hands[0] ?? "w2"}`]); } stage.dispose();
    }
  } finally { whole = painted = rests = false; heel = null; }
});

test("while a part whose gift is for a hand is up, the hands she can put it on light up, and the ship does not", async () => {
  for (const [card, lights] of [["goodBoots", [true, false]], ["mother", [true, false]], /* An empty one will do for this. */ ["growingPains", [true, true]], ["growingPains+metal", [false, false]], ["palm", [false, false]]] as const) {
    const s = board({ hand: [card, "palm", "palm"], foes: ["picket"], crates: 2, wounds: { 2: 5 }, on: { a1: "f1" }, turn: 2 }), stage = up(), seen = stage as unknown as { p(id: string): Spot };
    await lies(stage, s);
    const from = { ...seen.p("a0") }; stage.down(from); stage.move({ x: from.x, y: from.y - 60 }); frame?.(9000); frame?.(9016);
    const lamps = (id: string): boolean => { const p = seen.p(id); return rings.some((q) => q.color === C.lamp && Math.hypot(q.x - p.x, q.y - p.y) < 30); };
    expect([lamps("a1"), lamps("a2"), lamps("f1")], card).toEqual([...lights, false]);
    stage.up(from); stage.dispose();
  }
});

test("the first time a container of hers is gone it says what they are for, beside those she has left", async () => {
  // As one who has not been told anything yet.
  vi.resetModules(); const usual = Made; ({ Stage: Made } = await import("../client/fight/stage.ts")); const { learnt } = await import("../client/fight/teach.ts");
  const s = board({ hand: ["sling", "palm"], foes: [{ kind: "bumboat", hull: 90, acts: [] }], crates: 9, turn: 2, on: { a0: "c0" } }), stage = up(), shown = (x: State): Promise<void> => lies(stage, x);
  for (const what of ["box", "used", "wreck", "drifts", "slips", "half", "caught", "idle", "fling", "holds", "full"]) learnt(what);
  await shown(s); expect(noted).toBe(null);
  const key = keys(K, s).find((k) => k.startsWith("throw:c0:f1")) as string;
  await shown(step(K, s, key).state);
  expect(noted).toBe("Throw them, pay with them: each container left at the end is one more light for the city.");
  stage.dispose(); Made = usual;
});

/** How far a place is from the hull of each painted ship, about as it is painted: as long as it is there, as thick as where a hand crushes it, and turned as it hangs. */
const hullsAt = (all: readonly { readonly id: string; readonly kind: string }[], p: (id: string) => Spot, r: (id: string) => number) => ({ great: isGreat, gun: () => null, off: (id: string, at: Spot): number | null => {
  const s = shipOf(all.find((f) => f.id === id)?.kind ?? "", 0); if (s === null) return null; const k = (r(id) * s.long.far) / s.w, a = s.great?.turn ?? s.turn ?? -0.24, q = p(id), x = at.x - q.x, y = at.y - q.y, along = x * Math.cos(a) + y * Math.sin(a), across = y * Math.cos(a) - x * Math.sin(a), half = 0.42 * s.thick * k;
  return Math.hypot(Math.max(0, along - (s.w - s.mid[0]) * k + half, half - (s.mid[0] - Math.min(0, s.bow[0])) * k - along), across) - half;
} });
// Over the hull of a ship, on the number of a hand that had no use for it, a container was let go of and nothing came of it; and where the place to strike the next one lay on a hull, that next one was struck (2026-12-24).
test.each([[1728, 934, 14, 0], [1728, 934, 14, 1], [844, 390, 7, 0], [844, 390, 7, 1]] as const)("wherever over the hull of a ship something is let go of it goes to that ship, whatever kind it is and whoever is beside it, or to what is seen to lie before it there: %i by %i, every %i pixels, half %i of the groups", async (w, h, step, part) => {
  whole = painted = rests = true; const wrong = new Map<string, number>(), met = new Set<string>(); let seen!: { p(id: string): Spot }; heel = (id) => { const p = seen.p(id); return { x: p.x + 6 * (w / 1728), y: p.y + 66 * (w / 1728) }; };
  const all = [...Object.values(GROUPS).map((g) => g.foes), ...Object.keys(KINDS).filter((k) => !Object.values(GROUPS).some((g) => g.foes.includes(k))).map((k) => [k])], phone = w < 1000;
  try {
    for (const [n, foes] of all.entries()) if (n % 2 === part) for (const held of [false, true]) {
      const s = held ? board({ hand: ["sling+metal:9", "palm", "palm", "palm", "sling"], foes: foes.map((kind, i) => (i === 0 ? { kind, pull: 1 } : kind)), crates: 6, turn: 3, on: { a0: "f1", a1: foes.length > 1 ? "f2" : "f1", a2: "f1", a4: "c0" } }) : board({ hand: ["palm+metal", "bootScraper", "sling"], foes, crates: 6, turn: 3, on: { a2: "c0" } });
      const stage = up(w, h, phone), of = stage as unknown as { p(id: string): Spot; mouse: Spot; grab: { moved: boolean } | null; hulls: unknown; take(id: string, stuck: boolean, moved: boolean): void; goesUp(id: string): boolean; over(): { readonly verb: string; readonly to: string | null } | null; beneath(): string | null; readonly z: number; legalFor(id: string): readonly { readonly to: string | null }[]; offPlates(f: unknown, at: Spot, places: readonly Spot[]): number; bayAt(rib: number): Spot & { readonly wide: number; readonly high: number } };
      seen = of; await lies(stage, s); const v = stage.view!, kind = (id: string | null | undefined): string | undefined => v.foes.find((f) => f.id === id)?.kind, was = of.hulls; of.hulls = hullsAt(v.foes, (id) => of.p(id), (id) => stage.radius(id));
      const spots: { readonly at: Spot; readonly on: readonly string[] }[] = []; for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) { const at = { x, y }, all = v.foes.filter((f) => of.offPlates(f, at, [of.p(f.id)]) <= 0).map((f) => f.id), /* a rope goes into its ship, and there it is the ship that is seen */ hulls = all.filter((id) => ROPES[kind(id)!] === undefined), on = hulls.length > 0 ? hulls : all; if (on.length > 0) spots.push({ at, on }); }
      for (const { on } of spots) for (const id of on) met.add(kind(id)!);
      for (const id of held ? ["a3", "c0", "f1"] : ["a0", "a1", "c0"]) {
        if (!of.goesUp(id)) continue; of.mouse = { x: 0, y: 0 }; of.take(id, false, true); if (of.grab === null) continue; of.grab.moved = true; const goals = new Set(of.legalFor(id).map((q) => q.to));
        for (const { at, on } of spots) {
          if (on.includes(id)) continue; of.mouse = at; const m = of.over(), may = on.filter((q) => goals.has(q)); /* Where the ship there has no use for it, it may still be in the lit ring of one that has. */ if (may.length > 0 ? may.includes(m?.to ?? "") : kind(m?.to) === undefined || Math.hypot(of.p(m!.to!).x - at.x, of.p(m!.to!).y - at.y) < stage.radius(m!.to!) + 26 * of.z) continue;
          // The frame of a bay is drawn over the hull, and there the bay is meant (asked for so, 2026-12-24); and what lies before the hull can be taken itself.
          if (m !== null && m.verb === "put") { const b = of.bayAt(Number(m.to!.slice(1))); if (Math.abs(at.x - b.x) <= b.wide / 2 && Math.abs(at.y - b.y) <= b.high / 2) continue; }
          const before = of.beneath(), its = v.arms.find((a) => a.id === before)?.on; if (m !== null && before !== null && kind(before) === undefined && (kind(m.to) === undefined || m.to === its)) continue;
          /* The middle of a ship that hands hold is that ship's, whoever lies there as well. */ if (kind(m?.to) !== undefined && v.arms.some((a) => a.on === m!.to) && Math.hypot(of.p(m!.to!).x - at.x, of.p(m!.to!).y - at.y) < 40 * of.z) continue;
          /* In its wall a window has the place to strike it beside it. */ if (m?.verb === "strike" && kind(on[0]) === "everythingInItsPlace") continue;
          const what = `${held ? "held" : "free"} ${foes.join()}: ${kind(id) ?? v.arms.find((a) => a.id === id)?.card ?? "a container"} over ${on.map(kind).join("+")} goes to ${m === null ? "nothing" : `${m.verb} ${kind(m.to) ?? m.to}`}`; wrong.set(what, (wrong.get(what) ?? 0) + 1);
        }
        of.grab = null;
      }
      of.hulls = was; stage.dispose();
    }
  } finally { whole = painted = rests = false; heel = null; }
  expect([...wrong].map(([what, n]) => `${what}, ${n} times`)).toEqual([]); expect(met.size).toBeGreaterThan(25);
}, 60_000);

// "End the turn" is no press on the board: a hand's way to a ship, begun before it, went on beside the next turn's words about a container, and came from beyond the page, for that hand was gone (2026-12-24).
test("a movement that is shown ends with the turn, and beside a line that has one of its own only that one is shown, from a hand that is there", async () => {
  vi.resetModules(); const usual = Made; ({ Stage: Made } = await import("../client/fight/stage.ts")); const { learnt } = await import("../client/fight/teach.ts");
  try {
    for (const what of ["fling", "half", "caught", "idle", "slips", "full", "drifts"]) learnt(what);
    const s = board({ hand: ["palm", "palm"], deck: Array.from({ length: 8 }, () => "palm"), foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", n: 9, rib: 1, in: 1 }] }], crates: 3, turn: 1 }), stage = up(), at = (x: State): Fight => x as unknown as Fight, seen = stage as unknown as { p(id: string): Spot; lesson: { readonly move: { readonly key: string; readonly who: string } } | null };
    const page = (x: State, more: Partial<Shown> = {}): Shown => ({ see: at(x), next: at(x), played: null, clock: () => null, legal: new Set(keys(K, x)), ...more }); let t = 0; const sits = (until: () => boolean, most = 15000): void => { for (const end = t + most; t < end && !until(); ) frame?.((t += 50)); };
    stage.show(page(s)); await opens(stage); sits(() => seen.lesson !== null); expect(seen.lesson?.move.key).toMatch(/^grab:a\d+:f1$/);
    const ended = step(K, s, "end"), after = ended.state, played = { n: 1, key: "end", events: ended.events as readonly Ev[] }, legal = keys(K, after); expect(after.arms.some((a) => a.id === seen.lesson!.move.who)).toBe(false);
    stage.show(page(s, { next: at(after), played, clock: () => 0, legal: new Set() })); frame?.((t += 50)); stage.show(page(after, { played })); const shown = new Set<string>();
    sits(() => { if (seen.lesson !== null) { const { key, who } = seen.lesson.move, { x, y } = seen.p(who); shown.add(key); expect(legal).toContain(key); expect(x > 0 && x < 1728 && y > 0 && y < 934, `${key} begins on the page`).toBe(true); } return false; }, 9000);
    expect(noted).toMatch(/^This blow is 9\. A container held in front of its bay takes/); expect([...shown]).toEqual([expect.stringMatching(/^grab:a\d+:c\d+$/)]); stage.dispose();
  } finally { Made = usual; }
});

test("her wounds are red when they take all she has left in the turn after, and not before", async () => {
  for (const [blood, red] of [[60, false], [17, true]] as const) {
    const s = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [] }], wounds: { 1: 4, 2: 5 }, blood, turn: 2 }), stage = up();
    await lies(stage, s);
    expect((stage as unknown as { grave: boolean }).grave, `${blood}`).toBe(red);
    stage.dispose();
  }
});

test("a hand pulled down to let go comes alone: the ship it held and the other hands on it stay", async () => {
  // The whole knot came down with it, and it looked like throwing the ship away.
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm", "palm", "palm"], foes: ["picket", { kind: "bailiff", caught: true }], on: { a0: "f2", a1: "f2" }, turn: 3 }), stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot };
    await lies(stage, s);
    const at = (id: string): Spot => ({ ...seen.p(id) }), was = new Map(["f1", "f2", "a0"].map((id) => [id, at(id)])), from = at("a1"), to = stage.spot({ key: "drop:a1", verb: "drop", who: "a1", to: null })!;
    done = [];
    stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move({ ...to });
    for (let i = 1; i < 40; i++) frame?.(20000 + 100 * i);
    for (const [id, p] of was) expect(Math.hypot(at(id).x - p.x, at(id).y - p.y), `${id} at ${w}`).toBeLessThan(0.02 * w);
    expect(Math.hypot(at("a1").x - from.x, at("a1").y - from.y)).toBeGreaterThan(0.1 * h);
    stage.up({ ...to });
    expect(done).toEqual(["drop:a1"]);
    stage.dispose();
  }
});

test("where one hand can hold another or take over from it, both places are lit over her arms, and a hand brought to a name is brought to its place", async () => {
  // A stranger looked for "Hold this hand" eleven times.
  const s = board({ hand: ["palm", "palm"], foes: ["boom", "picket"], on: { a1: "f1" }, turn: 2 }), stage = up(), seen = stage as unknown as { p(id: string): Spot };
  await lies(stage, s);
  const two = keys(K, s).flatMap((key) => moveOf(key) ?? []).filter((m) => m.key === "grab:a0:a1" || m.key.startsWith("pass:a0:"));
  expect(two).toHaveLength(2);
  const from = { ...seen.p("a0") }, on = { ...seen.p("a1") };
  stage.down(from); stage.move({ x: (from.x + on.x) / 2, y: (from.y + on.y) / 2 }); stage.move({ ...on });
  for (let i = 1; i < 12; i++) frame?.(30000 + 100 * i);
  const name = written.find((q) => q.s === "Hold this hand");
  expect(name).toBeDefined(); expect(written.some((q) => q.s === "Take it over")).toBe(true);
  expect(clashes()).toEqual([]);
  done = [];
  const to = { x: name!.x + name!.w / 2, y: name!.y + name!.h / 2 };
  stage.move(to); frame?.(31500); stage.up(to);
  expect(done).toEqual(["grab:a0:a1"]);
  stage.dispose();
});

test("a hand that can grab a bare rib takes it anywhere in its column, over her back or on her belly", async () => {
  // A player (2026-12-22) let go of Thick Skin over a rib twice: "There is nothing to hold here."
  const s = board({ hand: ["thickSkin", "palm"], foes: [{ kind: "cutter", /* it can only grab a bay that something is aimed at */ acts: [0, 1, 2, 4].map((rib) => ({ t: "shot", n: 5, rib })) }], wounds: { 3: 4 }, turn: 3 }), stage = up(), seen = stage as unknown as { p(id: string): Spot; rib(r: number): Spot; frontOf(r: number): Spot };
  await lies(stage, s);
  for (const r of [0, 1, 2, 4]) for (const at of [seen.frontOf(r), seen.rib(r), { x: seen.rib(r).x + 20, y: (seen.frontOf(r).y + seen.rib(r).y) / 2 }]) {
    done = [];
    stage.down({ ...seen.p("a0") }); stage.move({ x: at.x, y: at.y + 20 }); stage.move({ ...at }); stage.up({ ...at });
    expect(done).toEqual([`grab:a0:r${r}`]);
    await lies(stage, s);
  }
  stage.dispose();
});

test("a hand taken up by its key and put back, a drag, and one Undo leave the board free at once, in whatever order", async () => {
  // A player (2026-12-22): key 3, Escape, a drag, one Undo, and no hand could be taken up any more, twice of twice.
  type S = ReturnType<typeof board>;
  type Way = (stage: Stage, at: (id: string) => Spot, playing: (() => void) | null) => void;
  const drag: Way = (stage, at) => { const from = { ...at("a1") }, to = { ...at("f1") }; stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to); stage.up(to); }, sky = { x: 860, y: 120 };
  const ways: Readonly<Record<string, { readonly before?: Way; readonly act: Way; readonly during?: (stage: Stage) => void }>> = {
    "key, Escape, drag": { before: (st) => { st.pick(2); st.cancel(); }, act: drag },
    "key, the other button, drag": { before: (st) => { st.pick(2); st.other(sky); }, act: drag },
    "key, Escape, key, arrows, Enter": { before: (st) => { st.pick(2); st.cancel(); }, act: (st, at) => { const it = st as unknown as { mouse: Spot }; st.pick(2); for (let i = 0; i < 12 && Math.hypot(it.mouse.x - at("f1").x, it.mouse.y - at("f1").y) > 9; i++) st.step(1); st.confirm(); } },
    "key, ended by the mouse": { act: (st, at) => { st.pick(2); st.move({ ...at("f1") }); st.down({ ...at("f1") }); st.up({ ...at("f1") }); } },
    "a drag that Escape ends, drag": { before: (st, at) => { st.down({ ...at("a1") }); st.move(sky); st.cancel(); st.up(sky); }, act: drag },
    "drag, and Escape while it plays": { act: drag, during: (st) => void st.cancel() },
    "drag, and key and Escape while it plays": { act: drag, during: (st) => { st.pick(1); st.cancel(); st.pick(3); st.cancel(); } },
  };
  for (const [way, { before, act, during }] of Object.entries(ways)) for (const first of ["nothing before it", "an act before it", "a turn before it"]) for (const when of ["before its first picture", "while it plays", "after it"]) {
    const name = `${way}; ${first}; Undo ${when}`, stage = up(), at = (s: S): Fight => s as unknown as Fight, spot = (id: string): Spot => (stage as unknown as { p(id: string): Spot }).p(id);
    let s: S = board({ hand: ["palm", "palm", "palm"], deck: ["palm", "palm", "palm", "palm", "palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), n = 0, last: Shown["played"] = null, clock = 16;
    const page = (see: S, more: Partial<Shown> = {}): void => stage.show({ see: at(see), next: at(see), played: last, clock: () => null, legal: new Set(keys(K, see, true)), ...more }), draw = (times: number): void => { for (let i = 0; i < times; i++) frame?.((clock += 16)); };
    /** As the page does it: the act plays by its clock, and then the page goes on. */
    const plays = (key: string, until: "started" | "half" | "end"): S => {
      const it = step(K, s, key), began = clock;
      last = { n: ++n, key, events: it.events as readonly Ev[] };
      page(s, { next: at(it.state), clock: () => clock - began, legal: new Set() });
      during?.(stage);
      if (until === "started") return it.state;
      draw(4);
      during?.(stage);
      if (until === "end") { draw(400); page(it.state); draw(2); }
      return it.state;
    };
    page(s);
    await opens(stage);
    draw(30);
    if (first !== "nothing before it") { s = plays(first === "an act before it" ? "grab:a0:w2" : "end", "end"); draw(30); }
    const was = last;
    before?.(stage, spot, null);
    draw(2);
    done = [];
    act(stage, spot, null);
    // After a whole turn her hands have other names.
    const key = done[0];
    if (first !== "a turn before it") expect(done, name).toEqual(["grab:a1:f1"]);
    if (key !== undefined) plays(key, when === "before its first picture" ? "started" : when === "while it plays" ? "half" : "end");
    last = was;
    page(s);
    draw(6);
    expect(stage.busy, name).toBe(false);
    const seen = stage as unknown as { outlook: { readonly end: unknown } | null; view: Fight };
    expect(seen.view.arms.map((a) => `${a.id}>${a.on}`), name).toEqual(s.arms.map((a) => `${a.id}>${a.on}`));
    expect(seen.outlook?.end, name).toBeTruthy();
    const free = s.arms.find((a) => a.on === null && !a.acted)!.id;
    stage.down({ ...spot(free) }); stage.move(sky);
    expect(stage.holding, name).toBe(true);
    stage.dispose();
  }
}, 240_000);

test("the arrow keys come to every goal of a hand, also where two lie at one place", async () => {
  const s = board({ hand: ["palm", "palm", "palm"], foes: ["picket", "bailiff"], crates: 3, wounds: { 2: 5, 3: 2 }, on: { a0: "w2" }, turn: 2 }), stage = up(), seen = stage as unknown as { legalFor(id: string): readonly Move[]; over(): Move | null };
  await lies(stage, s);
  stage.pick(2);
  const goals = seen.legalFor("a1").map((m) => m.key), met = new Set<string>();
  for (let i = 0; i < goals.length; i++) { stage.step(1); met.add(seen.over()?.key ?? ""); }
  expect([...met].sort()).toEqual(goals.sort());
  done = [];
  const last = seen.over()?.key;
  stage.confirm();
  expect(done).toEqual([last]);
  stage.dispose();
});

test("a ship out of reach has a broken ring without a number, and says so and until when", async () => {
  // A player (2026-12-22) planned a turn on throwing at a Tagalong, which looked as if it could be had like all others.
  for (const phone of [false, true]) for (const [foes, on, far, why] of [
    [["bailiff", { kind: "tagalong", pull: 11 }], {}, "f2", "Out of reach until the Snatcher is caught."],
    [[{ kind: "bailiff", pull: 3 }, "tagalong"], { a0: "f1" }, null, null],
    [["properDistance", "cable"], {}, "f1", "Out of reach until the Tether is hauled in."],
    [["blockship", "monitor"], {}, "f2", "No hand can grab it while the Barrier is there, but a throw hits it."],
    [["capstan", "chain"], {}, "f1", "No hand can grab it. Take hold of its chain."],
  ] as const) {
    const s = board({ hand: ["palm:4", "palm", "palm"], foes: [...foes], on, turn: 2 }), f = s as unknown as Fight, stage = phone ? up(844, 390, true) : up(), seen = stage as unknown as { p(id: string): Spot; legalFor(id: string): readonly Move[] };
    await lies(stage, s);
    const said = written.map((q) => q.s), id = far ?? "f2", ship = f.foes.find((x) => x.id === id)!, name = `${rules.who(ship.kind)}, phone ${phone}`;
    expect(rules.reach(f, ship)?.why ?? null, name).toBe(why);
    expect(said.some((q) => q === "out of reach" || q === "can't be grabbed"), name).toBe(far !== null);
    expect(said.includes(String(rules.pull(f, ship))), name).toBe(far === null);
    expect(clashes(), name).toEqual([]);
    if (why !== null) {
      expect(rules.tell(f, id)?.now, name).toContain(why);
      expect(rules.refuses(f, "a1", id)?.text, name).toBe(why);
      expect(seen.legalFor("a1").some((m) => m.to === id), name).toBe(false);
      // Brought to it, it does not light up, and the note stays when it is let go of.
      noted = null;
      stage.down({ ...seen.p("a1") }); stage.move({ x: seen.p(id).x, y: seen.p(id).y + 60 }); stage.move({ ...seen.p(id) });
      frame?.(200); frame?.(216);
      expect((stage as unknown as { beyond(v: Fight, id: string): boolean }).beyond(f, id), name).toBe(true);
      stage.up({ ...seen.p(id) }); frame?.(232);
      expect(noted, name).toBe(why);
    }
    stage.dispose();
  }
});

const burning = (kind: string): boolean => KINDS[kind]?.does?.["graze"] !== undefined;
/** What a phone writes at so many ships that all load, and burn where it is their nature, and how far each of it lies from the middle of its own ship and of the others, in sizes of that ship. */
const atShips = async (kinds: readonly string[], caught: readonly number[]): Promise<{ readonly s: string; readonly own: number; readonly near: number }[]> => {
  const s = board({ hand: ["palm:1"], foes: kinds.map((kind, i) => ({ kind, hull: 41 + 11 * i, ...(caught.includes(i) ? { caught: true as const } : { pull: 40 }), acts: [{ t: "load", n: 13 + i, in: i + 2 }, ...(burning(kind) ? [{ t: "graze", n: i + 1, always: true }] : [])] as Act[] })), turn: 3 });
  const stage = up(844, 390, true), seen = stage as unknown as { p(id: string): Spot; radius(id: string): number };
  await lies(stage, s);
  const all = s.foes.map((f) => ({ ...seen.p(f.id), r: seen.radius(f.id) })), out = s.foes.flatMap((f, i) => [`${41 + 11 * i}`, ...(burning(f.kind) ? [`burns ${i + 1}`] : []), `${13 + i}`, `in ${i + 2} turns`].map((text) => {
    const it = written.find((q) => q.s === text);
    expect(it, `${text} of ${kinds.join()}`).toBeDefined();
    const far = all.map((q) => Math.hypot(it!.x + it!.w / 2 - q.x, it!.y + it!.h / 2 - q.y) / q.r);
    return { s: `${text} of ${kinds[i]} among ${kinds.join()}, caught ${caught.join()}`, own: far[i]!, near: Math.min(9, ...far.filter((_, k) => k !== i)) };
  }));
  expect(clashes(), kinds.join()).toEqual([]);
  stage.dispose();
  return out;
};
test("on a phone all the numbers of a ship stand on that ship, and none on its neighbour", async () => {
  // A stranger (2026-12-23) read "8 in 2 turns" as what a caught ship would fire: it stood on that one, and was the next one's.
  for (const kinds of [["tick", "boom"], ["boom", "leastSaid", "bouncer"], ["cutter", "tick", "boom", "kettle"], ["tick", "boom", "picket", "leastSaid", "tick"]]) for (const caught of [[], [0], [1], [0, 1]])
    for (const { s, own, near } of await atShips(kinds, caught)) { expect(own, s).toBeLessThan(1.45); expect(near, s).toBeGreaterThan(1.45); }
});

test("a finger that holds a hand over a ship out of reach reads why, and no card lies on that", async () => {
  // The hand's own card covered "Out of reach until the Raider is caught." (reported 2026-12-23).
  for (const foes of [["bailiff", "tagalong"], ["tagalong", "bailiff"], ["picket", "bailiff", "tagalong"]]) {
    const s = board({ hand: ["palm:4", "letterbox", "palm"], foes, turn: 2 }), stage = up(844, 390, true), seen = stage as unknown as { p(id: string): Spot }, far = s.foes.find((f) => f.kind === "tagalong")!.id;
    await lies(stage, s);
    stage.finger = true;
    stage.down({ ...seen.p("a1") });
    for (let i = 1; i <= 8; i++) { const a = seen.p("a1"), b = seen.p(far); stage.move({ x: a.x + ((b.x - a.x) * i) / 8, y: a.y + ((b.y - a.y) * i) / 8 }); frame?.(200 + 16 * i); }
    stage.move({ ...seen.p(far) }); frame?.(400); frame?.(416);
    expect(stage.pill, foes.join()).toMatch(/^Out of reach until the (Snatcher|Raider) is caught\.$/);
    expect(card, foes.join()).toBeNull();
    // It stands clear of the finger, and of the hand behind that.
    const at = seen.p(far), lines = written.filter((q) => /until the|is caught/.test(q.s));
    expect(lines.length, foes.join()).toBeGreaterThan(0);
    for (const q of lines) expect(Math.hypot(Math.max(q.x - at.x, 0, at.x - q.x - q.w), Math.max(q.y - at.y, 0, at.y - q.y - q.h)), `"${q.s}" at ${Math.round(q.x)},${Math.round(q.y)}`).toBeGreaterThan(30);
    stage.dispose();
  }
});

test("a container in a hand is taken with a finger though something is written on it, and what a ship will fire is written beside it", async () => {
  // At 750x340 a ship stands close over the container that blocks under it: "17" lay on that, and a finger on it only met the number (reported from a picture, 2026-12-23).
  rests = painted = whole = true;
  const s = board({ hand: ["palm:4", "palm"], foes: ["picket", "bailiff", "duellist"], crates: 9, on: { a0: "c5" }, turn: 2 }), c = s.things.find((q) => q.id === "c5")!; c.home = null; c.rib = 3;
  for (const f of s.foes) f.acts = [{ t: "load", in: 2, n: 17, ribs: [0] }] as unknown as typeof f.acts;
  const stage = up(750, 340, true), seen = stage as unknown as { p(id: string): Spot; crate(id: string): number; deep(id: string): number; grab: { readonly load: string | null } | null; icons: (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[]; loads(f: unknown): Spot };
  await lies(stage, s); stage.finger = true; const at = { ...seen.p("c5") };
  for (const f of s.foes) { const q = seen.loads(f); expect(Math.abs(q.x - at.x) < 0.5 * seen.crate("c5") && Math.abs(q.y - at.y) < 0.5 * seen.deep("c5"), `${f.id} on it`).toBe(false); }
  seen.icons.push({ x: at.x - 8, y: at.y - 8, w: 16, h: 16, id: "f1", says: "Fires 17." });
  stage.down(at); stage.move({ x: at.x, y: at.y - 30 }); expect(seen.grab?.load).toBe("c5");
  stage.dispose();
});

test("what is out of reach by the board is out of reach by the rules, for every kind of ship beside every other", () => {
  let far = 0;
  for (const kind of Object.keys(KINDS)) for (const other of ["bailiff", "cable", "blockship", "tagalong", "duellist"]) {
    const s = board({ hand: ["palm", "palm"], foes: [kind, other], turn: 2 }), f = s as unknown as Fight, all = keys(K, s);
    for (const x of f.foes) if (!s.foes.some((q) => ["weDontDoThatHere"].includes(q.kind))) {
      const it = rules.reach(f, x);
      expect(it === null, `${x.kind} beside ${x.id === "f1" ? other : kind}`).toBe(all.includes(`grab:a0:${x.id}`));
      if (it !== null) far++;
    }
  }
  expect(far).toBeGreaterThan(20);
});

test("the container that will not be hers when the turn ends says so itself, as the bar does", async () => {
  // A player (2026-12-22) saw "4 -> 3" in the bar and no reason: a hand would let go of it.
  for (const phone of [false, true]) for (const grip of [1, 8]) {
    const stage = phone ? up(844, 390, true) : up(), s = board({ hand: [`palm:${grip}`, "palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, on: { a0: "c0" }, turn: 2 });
    await lies(stage, s);
    expect(written.filter((q) => q.s === "comes loose this turn").length, `grip ${grip}`).toBe(grip === 1 ? 1 : 0);
    expect(bar?.goes.containers).toBe(grip === 1 ? 2 : undefined);
    expect(clashes()).toEqual([]);
    stage.dispose();
  }
});

test("what grows in a hand says so where its number stands", async () => {
  // Asked for so, 2026-12-23: to throw now or later can be weighed without arithmetic.
  for (const phone of [false, true]) {
    const stage = phone ? up(844, 390, true) : up(), s = board({ hand: ["palm:8", "palm"], foes: [{ kind: "picket", acts: [] }], crates: 3, on: { a0: "c0" }, people: ["ngaire"], turn: 2 });
    await lies(stage, s);
    expect(written.filter((q) => q.s === "→11")).toHaveLength(1);
    expect(clashes()).toEqual([]);
    stage.dispose();
  }
});

test("a hand that takes shots takes one that goes at a ship before a rib, over whatever lies there", async () => {
  // A player (2026-12-22): the Letterbox took a container where the number of a shot had been.
  const s = board({ hand: ["letterbox", "palm:9"], foes: [{ kind: "monitor", pull: 5 }, { kind: "picket", acts: [{ t: "shot", n: 20, rib: 2 }] }], crates: 6, on: { a1: "f1" }, turn: 3 }), stage = up(), seen = stage as unknown as { p(id: string): Spot; incoming: ReadonlyMap<string, Spot> };
  s.foes[0]!.rib = 2;
  s.foes[1]!.acts = [{ t: "shot", n: 20, rib: 2 }];
  await lies(stage, s);
  const at = seen.incoming.get("xf2.0") as Spot;
  for (const off of [[0, 0], [16, 0], [-16, 10], [0, 20]] as const) {
    done = [];
    const to = { x: at.x + off[0], y: at.y + off[1] };
    stage.down({ ...seen.p("a0") }); stage.move({ x: to.x, y: to.y + 40 }); stage.move(to); stage.up(to);
    expect(done, String(off)).toEqual(["grab:a0:xf2.0"]);
    await lies(stage, s);
  }
  stage.dispose();
});

test("a ship that goes away unbroken has no green cross, and says in red what it takes with it; caught, it says what it dropped", async () => {
  // A player (2026-12-22) read the cross at a Snatcher that left with a container as one that breaks, and nobody said why a container drifted when it was caught.
  const s0 = board({ hand: ["palm:9"], foes: [{ kind: "bailiff", hull: 40, pull: 5, acts: [] }], things: [{ kind: "crate", n: 7, in: "a0" }], deck: ["palm:9", "palm:9", "palm:9"], turn: 2 });
  s0.foes[0]!.acts = [{ t: "seize", id: s0.things[0]!.id }];
  expect(rules.tell(s0 as unknown as Fight, "f1")?.now).toContain("Takes your container.");
  const s = step(K, s0, "end").state, stage = up();
  expect(s.foes[0]!.acts).toEqual([{ t: "leave" }]);
  await lies(stage, s);
  expect(written.map((q) => q.s).join(" ")).toMatch(/Leaves with your\s+container\./);
  expect(written.map((q) => q.s)).not.toContain("✕");
  expect(clashes()).toEqual([]);
  const key = keys(K, s).find((k) => /^grab:.*:f1$/.test(k)) as string, it = step(K, s, key), then = it.state as unknown as Fight;
  stage.show({ see: then, next: then, played: { n: 1, key, events: it.events as readonly Ev[] }, clock: () => null, legal: new Set(keys(K, it.state, true)) });
  for (let i = 1; i < 60; i++) frame?.(1000 + 100 * i);
  expect(written.map((q) => q.s).join(" ")).not.toMatch(/Leaves/);
  expect(noted).toMatch(/It dropped your container\.$/);
  stage.dispose();
});

// What the Successor had taken was to be seen nowhere (2026-12-23).
test("the wreck that the Successor takes goes to it in the play of the turn, and hangs there after, though it is caught", async () => {
  const s0 = board({ hand: ["palm:20"], deck: ["palm:20", "palm:20"], foes: ["relief", { kind: "picket", hull: 5 }, "monitor"], on: { a0: "f2" }, turn: 2 }), stage = up(), hang = (s: ReturnType<typeof board>): readonly string[] => (stage as unknown as { takers(v: Fight): readonly { id: string; tool: string; gripped: boolean; load: unknown }[] }).takers(s as unknown as Fight).filter((t) => t.load !== null).map((t) => `${t.id} ${t.tool}${t.gripped ? " over her hands" : ""}`);
  await lies(stage, s0);
  expect(hang(s0)).toEqual([]);
  const it = step(K, s0, "end"), s = it.state;
  stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: { n: 1, key: "end", events: it.events as readonly Ev[] }, clock: () => null, legal: new Set(keys(K, s, true)) });
  for (let i = 1; i < 90; i++) frame?.(1000 + 100 * i);
  const seen = (stage as unknown as { view: Fight }).view.foes.find((f) => f.id === "f1") as unknown as { has: readonly unknown[] };
  expect([seen.has.length, hang(s)]).toEqual([1, ["f1 scoop"]]);
  const held = step(K, s, `grab:${s.arms.find((a) => a.on === null && a.grip === 20)!.id}:f1`).state;
  await lies(stage, held);
  expect([rules.caught(held as unknown as Fight, held.foes[0] as never), hang(held)]).toEqual([true, ["f1 scoop over her hands"]]);
  stage.dispose();
});

test("a hand that can hold nothing says that it is this hand, and shows one that can", () => {
  const s = board({ hand: ["bootScraper", "palm"], foes: ["picket"], wounds: { 2: 5 }, turn: 2 }) as unknown as Fight;
  expect(rules.refuses(s, "a0", "w2")).toEqual({ text: "This hand holds nothing. It only hits.", light: ["a1"] });
  expect(rules.refuses(s, "a1", "")?.text).toBe("There is nothing to hold here.");
});

test("a held thing keeps its place while the turn lasts, whatever the other hands do", async () => {
  // A player (2026-12-22): it stood at 1170, then at 1021, then at 607 across, and the next drag took hold of nothing.
  let acts = 0;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const kind of ["wreck", "crate"] as const) for (const order of [[1, 2, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]) for (const holder of [0, 2, 4]) {
    const hands = [0, 1, 2, 3, 4].filter((i) => i !== holder);
    let s = board({ hand: ["palm:6", "palm:6", "palm:6", "palm:6", "palm:6"], foes: ["picket", "bailiff", "wrecker"], things: [{ kind, n: 6, in: `a${holder}` }], crates: 3, wounds: { 1: 4, 3: 5 }, turn: 2 }), n = 0;
    const id = s.things.find((q) => q.home === null)!.id, stage = up(w, h, phone), seen = stage as unknown as { home: ReadonlyMap<string, Spot> };
    await lies(stage, s);
    const first = { ...seen.home.get(id)! };
    for (const key of [...order.map((f, i) => `grab:a${hands[i]}:f${f}`), `grab:a${hands[3]}:w3`]) {
      const it = step(K, s, key); s = it.state;
      stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: { n: ++n, key, events: it.events as readonly Ev[] }, clock: () => null, legal: new Set(keys(K, s, true)) });
      for (let i = 1; i < 40; i++) frame?.(10000 * n + 100 * i);
      expect({ ...seen.home.get(id)! }, `${kind} of a${holder} after ${key}`).toEqual(first); acts++;
    }
    stage.dispose();
  }
  expect(acts).toBe(192);
});

test("whatever number of the end of the turn stands there once an act is done stood there while it was still in the hand", async () => {
  // Three or four acts of every turn were taken back only to see what they did (asked for so, 2026-12-23).
  const boards = [
    board({ hand: ["palm:6", "greatArm", "sling", "seam"], foes: ["picket", "lighter"], crates: 6, wounds: { 1: 4 }, on: { a1: "f2" }, turn: 2 }),
    board({ hand: ["palm:6", "bootScraper", "palm:4", "palm"], foes: ["cutter", "picket"], things: [{ kind: "crate", n: 7, in: "a0" }, { kind: "wreck", n: 5 }], crates: 3, wounds: { 3: 5 }, on: { a2: "w3" }, turn: 2 }),
  ];
  const told = (): string[] => written.map((q) => q.s).filter((q) => /^(→\d+|✕|[+−]\d+|\d+( to \d+)? next turn)$/.test(q)), missing: string[] = [];
  let all = 0, changed = 0, most = 0;
  for (const s of boards) for (const key of keys(K, s)) {
    const m = moveOf(key), stage = up(), seen = stage as unknown as { p(id: string): Spot; spot(q: Move): Spot | null; outlook: { readonly key: string | null } | null };
    if (m === null) continue;
    await lies(stage, s);
    const rest = told(), from = { ...seen.p(m.who) }, to = seen.spot(m);
    if (to === null) { stage.dispose(); continue; }
    stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); frame?.(100); stage.move({ ...(seen.spot(m) ?? to) }); frame?.(116); frame?.(132);
    const held = seen.outlook?.key === key ? told() : null;
    // Not more than somebody sees who looks for a second.
    most = Math.max(most, plates.length);
    stage.dispose();
    if (held === null) continue;
    all++; if (held.join() !== rest.join()) changed++;
    const after = up(); await lies(after, step(K, s, key).state);
    for (const q of told()) { const i = held.indexOf(q); if (i < 0) missing.push(`${key}: ${q}`); else held.splice(i, 1); }
    after.dispose();
  }
  expect(missing).toEqual([]);
  expect([all > 40, changed > 20, most]).toEqual([true, true, 3]);
});

test("what is taken up while she still comes into the picture leaves the blows at their ribs", async () => {
  const s = board({ hand: ["palm", "seam"], foes: [{ kind: "picket", acts: [{ t: "shot", n: 9, rib: 2 }] }], crates: 3, turn: 3 }), stage = up(), seen = stage as unknown as { p(id: string): Spot; incoming: ReadonlyMap<string, Spot> };
  await lies(stage, s);
  const at = [...seen.incoming.values()].map((p) => ({ ...p }));
  astray = -420; frame?.(100); frame?.(116);
  stage.down({ ...seen.p("a0") }); stage.move({ x: 860, y: 190 }); frame?.(132);
  astray = 0; frame?.(148); frame?.(164);
  const now = [...seen.incoming.values()];
  expect(stage.holding).toBe(true);
  expect(at.length).toBeGreaterThan(0);
  expect(now.map((p, i) => Math.hypot(p.x - (at[i]?.x ?? 0), p.y - (at[i]?.y ?? 0)) < 1)).toEqual(at.map(() => true));
  stage.dispose();
});

test("a pointer that goes from one place straight to the next shows what the act there does in the very next frame, on a phone too", async () => {
  let all = 0;
  const s = board({ hand: ["palm:6", "greatArm", "sling", "seam"], foes: ["picket", "lighter"], crates: 6, wounds: { 1: 4 }, on: { a1: "f2" }, turn: 2 });
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const a of s.arms) {
    const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; legalFor(id: string): readonly Move[]; spot(q: Move): Spot | null; outlook: { readonly key: string | null } | null };
    await lies(stage, s);
    stage.down({ ...seen.p(a.id) }); if (!stage.holding) { stage.dispose(); continue; }
    stage.move({ x: w * 0.5, y: 0.2 * h }); frame?.(100);
    let t = 100, last: string | null = null;
    for (const m of seen.legalFor(a.id)) {
      const to = seen.spot(m); if (to === null) continue;
      stage.move({ ...to }); frame?.(t += 16);
      const key = seen.outlook?.key ?? null, at = written.map((q) => q.s).sort().join("|");
      if (key === null || key === last) continue;
      all++; last = key;
      for (let i = 0; i < 40; i++) frame?.(t += 16);
      expect([key, at]).toEqual([seen.outlook?.key, written.map((q) => q.s).sort().join("|")]);
    }
    stage.dispose();
  }
  expect(all).toBeGreaterThan(20);
});

test("what is brought back to where it was taken up is put down again, whatever lies there", async () => {
  // A player (2026-12-22) only looked at what a throw would do, brought the hand back, and the containers went to the hand beside it.
  let near = 0, all = 0;
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm:6", "palm:6", "palm:4", "bootScraper", "palm:4", "palm"], foes: ["picket", "bailiff", "wrecker"], things: [{ kind: "crate", n: 14, in: "a0" }, { kind: "crate", n: 9, in: "a1" }, { kind: "wreck", n: 5 }], on: { a2: "w3", a4: "f2" }, crates: 3, wounds: { 1: 4, 3: 5 }, turn: 2 });
    const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; z: number; legalFor(id: string): readonly Move[]; spot(m: Move): Spot | null; refusal: object | null; grab: { start: { r: number } } | null };
    await lies(stage, s);
    for (const id of [...s.arms.map((a) => a.id), ...s.things.filter((q) => q.home === null).map((q) => q.id)]) {
      const from = { ...seen.p(id) };
      stage.down(from);
      if (!stage.holding) continue;
      stage.move({ x: w * 0.5, y: 0.2 * h });
      // Every goal can still be reached where it is shown: none has its middle where the drag begins.
      for (const m of seen.legalFor(id)) { const p = seen.spot(m); if (p === null) continue; all++; if (Math.hypot(p.x - from.x, p.y - from.y) < (seen.grab?.start.r ?? 0)) near++; }
      done = [];
      for (const [x, y] of [[0, 0], [28, 28], [-40, 0], [0, -40], [40, 0], [0, 40]] as const) {
        if (!stage.holding) { stage.down({ ...seen.p(id) }); stage.move({ x: w * 0.5, y: 0.2 * h }); }
        stage.move({ x: from.x + x * seen.z, y: from.y + y * seen.z }); stage.up({ x: from.x + x * seen.z, y: from.y + y * seen.z });
        frame?.(900); frame?.(916);
        expect([done, seen.refusal, stage.holding], `${id} put down ${x},${y}`).toEqual([[], null, false]);
      }
    }
    stage.dispose();
  }
  expect([near, all > 60]).toEqual([0, true]);
});

test("a full hand brought to something else says and shows both halves before it is let go, goes there, and Undo brings both back", async () => {
  const s = board({ hand: ["palm:5", "palm:3"], foes: [{ kind: "picket", hull: 30, pull: 4 }, { kind: "bailiff", hull: 30, pull: 9 }], on: { a0: "f1", a1: "f2" }, wounds: { 1: 8 }, turn: 2 }), stage = up();
  const seen = stage as unknown as { p(id: string): Spot; pill: string | null; lift: string | null; view: Fight; outlook: { then: Fight } | null }, on = (f: Fight | undefined): unknown => f?.arms.map((a) => a.on), caught = (f: Fight): boolean[] => f.foes.map((x) => rules.caught(f, x));
  await lies(stage, s);
  done = [];
  const to = { ...seen.p("f2") };
  stage.down({ ...seen.p("a0") }); stage.move({ x: to.x + 80, y: to.y + 300 }); stage.move(to);
  frame?.(400); frame?.(416);
  expect(seen.pill).toBe("Frees the Raider.");
  // On both rings stands what the grip becomes.
  expect(written.map((x) => x.s).filter((x) => /^\d.* of \d/.test(x)).sort()).toEqual(["3→8 of 9", "5→0 of 4"]);
  // The hand comes alone, and what is tried has the one ship free and the other held by both.
  expect([seen.lift, on(seen.outlook?.then), caught(seen.outlook?.then as Fight)]).toEqual(["a0", ["f2", "f2"], [false, false]]);
  stage.up(to);
  expect(done).toEqual(["move:a0:f2"]);
  // Nothing new is shown by it, so it can be taken back.
  const went = door.step(s, door.read(door.see(s) as State, "move:a0:f2")!), show = (x: State): void => stage.show({ see: x as unknown as Fight, next: x as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, x, true)) });
  expect(went.reveals).toBe(false);
  show(went.state as State);
  frame?.(500); frame?.(2000);
  expect([on(seen.view), caught(seen.view)]).toEqual([["f2", "f2"], [false, false]]);
  show(s);
  frame?.(2100); frame?.(4000);
  expect([on(seen.view), caught(seen.view)]).toEqual([["f1", "f2"], [true, false]]);
  stage.dispose();
});

/** The number that stands on the hand in the air, and the arrow before it when that is not what it had. */
const inAir = (stage: Stage): readonly (string | undefined)[] => {
  const { own } = stage as unknown as { own: Spot | null }, line = written.filter((q) => own !== null && Math.abs(q.y + q.h / 2 - own.y) < 3);
  return [line.find((q) => /^\d+$/.test(q.s) && Math.abs(q.x + q.w / 2 - (own?.x ?? 0)) < 1)?.s, line.find((q) => q.s === "→" && Math.abs(q.x + q.w / 2 - (own?.x ?? 0)) < 40)?.s];
};
// Everybody Pull, grown its own way, over a ship that two others hold, said 3 and would have had 7 (2026-12-22).
test("the number on a hand in the air is the grip it will have there, for every part grown every way, over whatever it can take", async () => {
  const stage = up(), seen = stage as unknown as { p(id: string): Spot; spot(m: Move): Spot | null; mouse: Spot }, wrong: string[] = [], kinds = new Map<string, number>();
  let clock = 1000, changed = 0;
  await lies(stage, board({ hand: ["palm"], foes: ["picket"] }));
  // One whose grip hangs on where it is goes there with something in it, too.
  const hangs = (id: string): boolean => { const p = BOOK.parts[id]; return [p?.on, p?.own?.on, p?.metal?.on].some((on) => on?.power !== undefined || on?.lend !== undefined || on?.counts !== undefined); };
  for (const id of Object.keys(BOOK.parts)) for (const way of ["", "+own", "+metal", "+both"]) for (const full of hangs(id) ? [false, true] : [false]) {
    const s = board({ hand: [`${id}${way}`, "palm:2", "palm:2", "palm:3"], foes: [{ kind: "picket", hull: 90, pull: 30 }, { kind: "picket", hull: 90, pull: 30 }], things: [{ kind: "wreck", n: 5 }, { kind: "shell", n: 4 }], crates: 4, wounds: { 1: 8, 3: 4 }, on: { a1: "f1", a2: "f1", a3: "w3", ...(full ? { a0: "f2" } : {}) }, turn: 2 });
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) });
    frame?.((clock += 400));
    const had = ask(s).power(s.arms[0]!), taken = new Set<string>();
    for (const key of keys(K, s).filter((k) => /^(grab|move):a0:/.test(k))) {
      const m = moveOf(key) as Move, to = m.to as string, kind = to[0] as string, spot = seen.spot(m);
      // One of each kind: a ship, a wound, a container, a wreck, a shell, a hand, and for some a bare rib and a shot.
      if (spot === null || taken.has(kind)) continue;
      taken.add(kind);
      stage.down({ ...seen.p("a0") }); stage.move({ x: spot.x + 80, y: spot.y + 200 }); stage.move({ x: spot.x, y: spot.y });
      frame?.((clock += 16));
      const it = ask(step(K, s, (stage as unknown as { aimed: string | null }).aimed ?? key).state), a = it.s.arms.find((q) => q.id === "a0"), will = a?.on == null ? had : it.power(a), shown = inAir(stage);
      if (shown[0] !== String(will) || shown[1] !== (will === had ? undefined : "→")) wrong.push(`${id}${way} over ${to}: ${shown.join(" ")}, and has ${had}, then ${will}`);
      // The ring says what the grips on the ship come to, this one with them.
      const ring = written.map((q) => /^(?:\d+→)?(\d+) of 30$/.exec(q.s)?.[1]).filter((q) => q !== undefined);
      if (to === "f1" && !ring.includes(String(it.gripOn("f1")))) wrong.push(`${id}${way}: the ring says ${ring.join(" and ")}, and ${it.gripOn("f1")} are on it`);
      if (will !== had) changed++;
      kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
      stage.cancel(); frame?.((clock += 400));
    }
  }
  expect(wrong).toEqual([]);
  expect([...kinds.keys()].sort()).toEqual(["a", "c", "f", "k", "r", "s", "w", "x"]);
  expect(changed).toBeGreaterThan(20);
  stage.dispose();
}, 240_000);

test("a hand taken up by its key says the same over what the arrow keys come to, and so do the others that hold there", async () => {
  const s = board({ hand: ["everybodyPull+own", "palm:2", "everybodyPull+own"], foes: [{ kind: "picket", hull: 90, pull: 30 }], on: { a1: "f1", a2: "f1" }, turn: 2 }), stage = up(), seen = stage as unknown as { p(id: string): Spot; aimed: string | null };
  await lies(stage, s);
  stage.pick(1);
  for (let i = 0; i < 12 && seen.aimed !== "grab:a0:f1"; i++) { stage.step(1); frame?.(1000 + i * 32); frame?.(1016 + i * 32); }
  expect(seen.aimed).toBe("grab:a0:f1");
  expect(inAir(stage)).toEqual(["5", "→"]);
  // The other one that is paired is worth 2 more for it: 3 to 5, and with the Palm's 2 the ring comes to 12.
  expect(written.filter((q) => q.s === "→").length).toBe(2);
  expect(written.map((q) => q.s)).toEqual(expect.arrayContaining(["2", "5", "5→12 of 30"]));
  stage.dispose();
});

// The rule leaves a hand that holds a container no way to hold the ship it is brought to: it throws.
test("a hand that throws what it holds at a ship says, to whoever waits there, what does take hold of it", async () => {
  const s = board({ hand: ["palm:5", "palm:3"], foes: [{ kind: "picket", hull: 30, pull: 4 }], things: [{ kind: "crate", in: "a0", rib: 4 }], turn: 2 });
  const over = async (id: string): Promise<string[]> => {
    const stage = up(), seen = stage as unknown as { p(id: string): Spot; pill: string | null }, all: string[] = [];
    await lies(stage, s);
    const to = { ...seen.p("f1") };
    stage.down({ ...seen.p(id) }); stage.move({ x: to.x + 80, y: to.y + 300 }); stage.move(to);
    for (let i = 0; i < 100; i++) { frame?.(400 + i * 16); if (seen.pill !== null && all.at(-1) !== seen.pill) all.push(seen.pill); }
    stage.dispose();
    return all;
  };
  expect(await over("a0")).toEqual(["Throw", "Throw. To hold this ship, use another hand."]);
  expect(keys(K, s)).toContain("grab:a1:f1");
  // Who pulls the container means to throw it.
  expect(await over(s.things.find((x) => x.home === null)?.id ?? "")).toEqual(["Throw"]);
});

test("a hand with a thing in it takes a container off her back only on the container itself: beside it, it puts the thing before that rib", async () => {
  const at = { x: 1095, y: 540 };
  cargo = new Map([["box:0", at]]);
  const s = board({ hand: ["palm:5"], foes: ["picket"], things: [{ kind: "wreck", n: 5, in: "a0" }], crates: 1, turn: 2 }), rib = s.things.find((x) => x.home !== null)?.home;
  const drop = async (x: number, y: number): Promise<string[]> => { const stage = up(), seen = stage as unknown as { p(id: string): Spot }; await lies(stage, s); done = []; stage.down({ ...seen.p("a0") }); stage.move({ x: x + 60, y: y + 200 }); stage.move({ x, y }); frame?.(400); frame?.(416); stage.up({ x, y }); stage.dispose(); return done; };
  expect(await drop(at.x, at.y)).toEqual(["move:a0:c0"]);
  expect((await drop(at.x, at.y + 60))[0]).toMatch(new RegExp(`^put:[ka]\\d+:${rib}$`));
  cargo = new Map();
});

test("no blow and no throw goes to the Cable, and it is said who hauls it in", () => {
  // A player (2026-12-22): a hand was spent on it for nothing, and not a word.
  const s = board({ hand: ["bootScraper", "palm", "palm"], foes: ["properDistance", "cable"], things: [{ kind: "crate", n: 7, in: "a2" }], turn: 2 }), f = s as unknown as Fight, id = s.things[0]!.id, can = keys(K, s);
  // The hand with the container leaves that for it: it is not thrown.
  expect(can.filter((k) => k.endsWith(":f2"))).toEqual(["grab:a1:f2", "move:a2:f2"]);
  expect(rules.refuses(f, "a0", "f2")).toEqual({ text: "Only hands haul it in.", light: ["a1", "a2"] });
  expect(rules.refuses(f, id, "f2")?.text).toBe("Only hands haul it in.");
});

test("a hand that slips at the turn that wins says nothing: what it holds is hers", async () => {
  // As one who has not been told anything yet.
  vi.resetModules();
  const { learnt, line } = await import("../client/fight/teach.ts");
  const at = (hull: number): string | undefined => { const s = board({ hand: ["palm:9", "palm:1"], foes: [{ kind: "picket", hull }], things: [{ kind: "wreck", n: 6, in: "a1" }], on: { a0: "f1" }, turn: 3 }) as unknown as Fight, all: string[] = []; for (let i = 0; i < 12; i++) { const it = line(s, rules, null); if (it === null) break; all.push(it.text); learnt(it.what); } return all.find((x) => x.includes("slips")); };
  expect(at(5)).toBeUndefined();
  expect(at(90)).toBe("This hand slips when the turn ends.");
});

test("that a caught ship can take the shot is said while it can, and not once it does", async () => {
  vi.resetModules();
  const { learnt, line } = await import("../client/fight/teach.ts");
  const all = (s: State): string[] => { const out: string[] = []; for (let i = 0; i < 14; i++) { const it = line(s as unknown as Fight, rules, null); if (it === null) break; out.push(it.what); learnt(it.what); } return out; };
  const at = (hull: number, n: number): State => board({ hand: ["palm:9"], foes: [{ kind: "picket", hull, caught: true }, { kind: "bailiff", hull: 90, acts: [{ t: "shot", rib: 2, n }] }], on: { a0: "f1" }, turn: 3 });
  // One that breaks as the turn ends takes nothing, and a scratch is worth no words.
  expect(all(at(5, 9))).not.toContain("front");
  expect(all(at(90, 2))).not.toContain("front");
  expect(all(at(90, 9))).toContain("front");
  vi.resetModules();
  const again = await import("../client/fight/teach.ts"), put = step(K, at(90, 9), "put:f1:2").state;
  again.line(put as unknown as Fight, rules, null);
  expect(again.known("front")).toBe(true);
});

test("that a scrape ends when its ship breaks is said of the smallest that scrapes, from the second turn on", async () => {
  const says = async (s: State): Promise<{ readonly at: string; readonly text: string } | undefined> => {
    vi.resetModules();
    const { learnt, line } = await import("../client/fight/teach.ts");
    for (let i = 0; i < 16; i++) { const it = line(s as unknown as Fight, rules, null); if (it === null) return undefined; if (it.what === "scrape") return it; learnt(it.what); }
    return undefined;
  };
  const at = (kinds: { kind: string; hull: number }[], turn = 2): State => board({ hand: ["palm", "palm"], foes: kinds, turn });
  const two = [{ kind: "tick", hull: 60 }, { kind: "tick", hull: 30 }];
  expect((await says(at(two)))?.at).toBe("f2");
  expect(await says(at(two, 1))).toBeUndefined();
  // And so it is: caught, it goes on, and broken, it takes nothing.
  const lost = (hull: number): number => { const s = board({ hand: ["palm:30"], foes: [{ kind: "tick", hull }, { kind: "bumboat", hull: 90, acts: [] }], on: { a0: "f1" }, turn: 2 }); return s.blood - step(K, s, "end").state.blood; };
  expect([lost(90), lost(20)]).toEqual([KINDS["tick"]!.n["graze"], 0]);
});

// Asked for so by the lead, 2026-12-22: the cells were taken for what has to be broken, and nobody saw what a long fight costs the city.
test("on the first turn at the last ship it is said that the ship itself has to break, before all else, and that is so", () => {
  const at = (turn: number): State => board({ hand: ["palm:9"], foes: [{ kind: "everythingInItsPlace", hull: 5 }, "station", "station"], on: { a0: "f1" }, city: 9, lights: 9, turn });
  expect(line(at(1) as unknown as Fight, rules, null)).toMatchObject({ what: "ship", at: "f1", text: expect.stringContaining("Absolute itself") });
  expect(line(at(2) as unknown as Fight, rules, null)?.what).not.toBe("ship");
  const { over, foes } = step(K, at(1), "end").state;
  expect([over, foes.filter((f) => f.kind === "station").length]).toEqual(["won", 2]);
});
test("a turn that puts a light out says so, and no other does", async () => {
  // Another test may have had the line said already.
  vi.resetModules();
  const { line } = await import("../client/fight/teach.ts");
  const at = (turn: number, lights = 13, city = 0): Fight => board({ hand: ["palm"], foes: ["picket"], lights, city, turn }) as unknown as Fight;
  for (const [f, goes] of [[at(RULES.dark - 1), false], [at(RULES.dark), true], [at(RULES.dark + 4), true], [at(RULES.dark, 0), false]] as const) {
    expect(rules.dims(f)).toBe(goes);
    expect((step(K, f as unknown as State, "end").state.lights ?? 0) < (f.lights ?? 0)).toBe(goes);
  }
  const said = (f: Fight): string | undefined => { const it = line(f, rules, null); return it?.what === "light" ? it.text : undefined; };
  expect([said(at(RULES.dark - 1)), said(at(RULES.dark))]).toEqual([undefined, expect.stringContaining("in the last fight")]);
  expect(said(at(RULES.dark, 13, 13))).toMatch(/Each light left helps\.$/);
});

test("the hint about the open shutter lies on no shutter's name", async () => {
  // A player (2026-12-22): it lay over the name of the very window it meant.
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: ["everythingInItsPlace", "station", "station", "station", "station"], city: 22, lights: 22, turn: 1 }), stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; z: number; radius(id: string): number };
    await lies(stage, s);
    const names = written.filter((q) => /Shutter|Absolute/.test(q.s));
    expect(names.length).toBeGreaterThan(3);
    for (const f of s.foes.filter((x) => x.kind === "station")) {
      const [wide, high] = phone ? [205, 44] : [265, 44], at = stage.beside({ ...seen.p(f.id), r: seen.radius(f.id) }, wide, high);
      expect(names.filter((q) => q.x < at.x + wide && at.x < q.x + q.w && q.y < at.y + high && at.y < q.y + q.h).map((q) => q.s), `${w}, ${f.id}`).toEqual([]);
    }
    stage.dispose();
  }
});

test("the picture of the city says what its light waits for, and only while it is there", async () => {
  // A player (2026-12-22) pointed at "Goes out next turn", and nothing answered.
  for (const [turn, now] of [[3, null], [8, "One goes out as the next turn ends, unless the fight is won by then."], [9, "One goes out as this turn ends, unless the fight is won by then."]] as const) {
    const s = board({ hand: ["palm"], foes: ["picket"], lights: 13, turn }), stage = up();
    await lies(stage, s);
    stage.move({ ...stage.window }); frame?.(500); frame?.(516);
    expect(card, `turn ${turn}`).toBe(now === null ? null : "Viviston");
    if (now !== null) expect(rules.tell(s as unknown as Fight, "city")?.now).toBe(now);
    // It is what the rules do.
    const it = step(K, s, "end").state;
    expect(it.lights, `turn ${turn}`).toBe(turn >= 9 ? 12 : 13);
    stage.dispose();
  }
});

// On a phone it lay on "Bet lost" and on the count of the hands once a third ship had come, and before Appeal and Absolute on the grey of their walls (2026-12-24).
test("with three ships there, or the wall of Appeal or Absolute, the picture of the city and what is said under it lie on nothing else that is read, and not on the wall", async () => {
  for (const foes of [["picket", "picket", "cutter"], ["appeal", "picket"], ["everythingInItsPlace", "station", "station", "station", "station"]]) for (const [w, h, phone] of [[1728, 934, false], [1440, 800, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm", "palm", "palm"], foes, lights: 13, turn: 9, people: ["sunny"] }), stage = up(w, h, phone), of = `${foes[0]}, ${w} wide`;
    await lies(stage, s);
    const { window: at } = stage, { z, page } = stage as unknown as { z: number; page: Parameters<typeof footOf>[0] }, on = written.filter((q) => q.x < at.x + 88 * z && at.x - 88 * z < q.x + q.w && q.y < at.y + 48 * z && at.y - 48 * z < q.y + q.h).map((q) => q.s);
    expect(on, of).toEqual([]);
    expect(written.map((q) => q.s), of).toContain("A light of the city"); expect(clashes().filter((q) => /A light of the city|goes out/.test(q)), of).toEqual([]);
    // It hangs under the foot of the wall; on a phone its towers stand before that.
    if (foes[0] !== "picket") expect(at.y + (phone ? 10 : -48) * z, of).toBeGreaterThan(footOf(page));
    stage.dispose();
  }
});

test("under a Reading Lamp every line, number and lit rib is where the shots come", async () => {
  // A player (2026-12-22): the ring at the lamp's rib said +27, and the three lines still went to the first, the fourth and the fifth.
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const shoots = (rib: number, n: number) => ({ kind: "picket", hull: 90, acts: [{ t: "shot", n, rib }] as readonly Act[] });
    const s = board({ hand: ["readingLamp", "palm", "palm"], foes: [shoots(0, 10), shoots(3, 10), shoots(4, 7)], wounds: { 3: 6 }, crates: 2, turn: 3 }), stage = up(w, h, phone);
    const seen = stage as unknown as { p(id: string): Spot; k: number; incoming: ReadonlyMap<string, Spot>; about(v: Fight, id: string | null): ReadonlySet<string> | null; landings(v: Fight): ReadonlyMap<string, Spot> }, on = (id: string): number => { const at = seen.landings(stage.next).get(id) as Spot; return [0, 1, 2, 3, 4].find((r) => Math.abs(stage.rib(r).x - at.x) < 60 * seen.k * (phone ? 1.42 : 1)) ?? -1; };
    await lies(stage, s);
    expect(["xf1.0", "xf2.0", "xf3.0"].map(on)).toEqual([0, 3, 4]);
    // While the lamp is only held over the wound, and once it holds it.
    const from = { ...seen.p("a0") }, to = { ...seen.p("w3") };
    stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); stage.move(to);
    frame?.(500); frame?.(516);
    expect(["xf1.0", "xf2.0", "xf3.0"].map(on), "held over it").toEqual([3, 3, 3]);
    // The numbers go with their lines.
    for (const id of ["xf1.0", "xf2.0", "xf3.0"]) expect(Math.abs((seen.incoming.get(id) as Spot).x - stage.rib(3).x), `${id} held over it`).toBeLessThan(130 * seen.k * (phone ? 1.42 : 1));
    expect(clashes()).toEqual([]);
    stage.cancel();
    const it = step(K, s, "grab:a0:w3").state, v = it as unknown as Fight;
    await lies(stage, it);
    expect(["xf1.0", "xf2.0", "xf3.0"].map(on), "held").toEqual([3, 3, 3]);
    expect(rules.ends(v).events.filter((e) => e.t === "wound").map((e) => e.rib)).toEqual([3, 3, 3]);
    for (const id of ["f1", "f2", "f3"]) { expect(seen.about(v, id)?.has("w3"), id).toBe(true); expect([0, 1, 2, 4].some((r) => seen.about(v, id)?.has(`w${r}`)), id).toBe(false); }
    expect(["xf1.0", "xf2.0", "xf3.0"].every((id) => seen.about(v, "w3")?.has(id))).toBe(true);
    // Each number stands by its line's end.
    for (const id of ["xf1.0", "xf2.0", "xf3.0"]) expect(Math.abs((seen.incoming.get(id) as Spot).x - stage.rib(3).x), id).toBeLessThan(130 * seen.k * (phone ? 1.42 : 1));
    expect(clashes()).toEqual([]);
    stage.dispose();
  }
});

test("where the board says a shot goes is where it goes, whatever her hands hold", () => {
  let turned = 0;
  for (let seed = 0; seed < 60; seed++) {
    const rib = (i: number): number => (seed * 7 + i * 3) % 5, holds = ["w1", "c0", "w3", "f1"][seed % 4]!, s = board({ hand: [seed % 3 === 0 ? "readingLamp+own" : "readingLamp", "palm:9", "palm"], foes: [0, 1, 2].map((i) => ({ kind: "picket", hull: 90, pull: 5, acts: [{ t: "shot", n: 5 + i, rib: rib(i) }] })), wounds: { 1: 4, 3: 5 }, crates: 3, on: { a0: holds, ...(seed % 5 === 0 ? { a1: "f2" } : {}) }, turn: 3, seed }), v = s as unknown as Fight, end = rules.ends(v);
    for (const f of v.foes) f.acts.forEach((a) => {
      const to = rules.aims(v, f, a), hit = end.events.filter((e) => e.by === f.id && ["wound", "block", "blank"].includes(e.t)).map((e) => e.rib);
      if (to !== a.rib) turned++;
      for (const r of hit) expect(r, `seed ${seed}, ${f.id}`).toBe(to);
    });
  }
  expect(turned).toBeGreaterThan(20);
});

test("an act taken back before its first picture leaves the board free in the same moment", async () => {
  // On a slow machine a second and more goes by between two pictures (2026-12-22: 12 seconds of a board that took nothing).
  const s = board({ hand: ["palm", "palm"], foes: ["picket"], wounds: { 2: 5 } }), v = s as unknown as Fight, stage = up(), it = step(K, s, "end"), legal = new Set(keys(K, s));
  await lies(stage, s);
  stage.show({ see: v, next: it.state as unknown as Fight, played: { n: 1, key: "end", events: it.events as readonly Ev[] }, clock: () => null, legal: new Set() });
  expect(stage.busy).toBe(true);
  stage.show({ see: v, next: v, played: null, clock: () => null, legal });
  expect(stage.busy).toBe(false);
  stage.down({ ...(stage as unknown as { p(id: string): Spot }).p("a1") });
  expect(stage.holding).toBe(true);
  stage.dispose();
});

test("a hand told to take what is gone by now says so, and points nowhere", async () => {
  // A player (2026-12-22): its dotted line ran to the corner of the screen.
  const s = board({ hand: ["sling", "palm"], foes: ["usualChannels"], crates: 1, turn: 2 }), told = (key: string): typeof s => ({ ...s, arms: s.arms.map((a) => (a.id === "a0" ? { ...a, waits: key } : a)) }) as typeof s;
  for (const [key, says] of [["grab:a0:c0", "next turn"], ["grab:a0:c7", "too late: it's gone"]] as const) {
    const stage = up();
    await lies(stage, told(key));
    const orders = (): string[] => written.map((q) => q.s.replaceAll("\u00a0", " ")).filter((q) => q === "next turn" || q.startsWith("too late"));
    expect(orders()).toEqual([says]);
    // No ship is left: there is no next turn.
    await lies(stage, { ...told(key), foes: [] });
    expect(orders()).toEqual([]);
    stage.dispose();
  }
});

test("what somebody aboard puts into a hand has their name beside it for a moment and says that it can be thrown, and nobody waits for that", async () => {
  const see = (q: State): Fight => q as unknown as Fight, words = (): string[] => written.map((q) => q.s.replaceAll("\u00a0", " ")).filter((q) => q === "Jun-ho Baek" || q === "ready to throw");
  for (const [w, h, phone] of [[1728, 934, false], [1280, 720, false], [844, 390, true]] as const) for (const more of [[], ["picket"]]) for (const calm of [true, false]) {
    const stage = up(w, h, phone, calm), s = board({ hand: ["palm", "sling", "palm", "palm", "palm"], foes: [{ kind: "greaser", hull: 6 }, ...more, { kind: "cutter", hull: 24 }], crates: 3, on: { a0: "c0" }, turn: 2, people: ["junho"] }), r = step(K, s, "throw:c0:f1");
    const played = { n: 1, key: "throw:c0:f1", events: r.events as readonly Ev[] }, still = (q: State, more: object = {}): Shown => ({ see: see(q), next: see(q), played, clock: () => null, legal: new Set(keys(K, q, true)), ...more });
    stage.show(still(s, { played: null })); await opens(stage); frame?.(16);
    const wreck = r.state.things.find((q) => q.kind === "wreck")!;
    expect(lasts(played.events)).toBe(lasts(played.events.filter((e) => e.t !== "grow")));
    let t = 0, held = Infinity, jumps = Infinity;
    stage.show(still(s, { next: see(r.state), clock: () => t, legal: new Set() }));
    for (; t <= lasts(played.events); t += 40) {
      frame?.(16 + t);
      // It drifts with the number it broke off with; what it grows by is written beside it in the picture in which its number jumps.
      if (stage.view?.things.some((q) => q.id === wreck.id) !== true) continue;
      // Its own number, at it: it flies past another ship's, which for a picture is as near.
      const on = (stage as unknown as { p(id: string): Spot }).p(wreck.id), reads = (n: number): boolean => written.some((q) => q.s === String(n) && Math.hypot(q.x - on.x, q.y - on.y) < 24), says = written.filter((q) => q.s === "+5").length;
      if (stage.view.arms.some((a) => a.on === wreck.id)) held = Math.min(held, t);
      if (says > 0) jumps = Math.min(jumps, t);
      expect([reads(wreck.n - 5), reads(wreck.n), says], `${w} ${calm} ${t}`).toEqual(says > 0 ? [false, true, 1] : [true, false, 0]);
    }
    expect(jumps - held, `${w} ${calm}`).toBeLessThanOrEqual(calm ? 0 : 200);
    // The turn is over when it always was: the hand can throw now, whatever is still to be seen.
    stage.show(still(r.state)); frame?.(16 + t);
    expect(stage.busy).toBe(false);
    // With motion the arm may still be bringing it; that it is ready stands there when it has arrived.
    if (!calm) for (let i = 0; i < 9; i++) frame?.((t += 40) + 16);
    expect(words().sort(), `${w}`).toEqual(["Jun-ho Baek", "ready to throw"]);
    expect(written.filter((q) => q.s === "+5").length, `${w}`).toBe(1);
    expect(clashes(), `${w}`).toEqual([]);
    for (let i = 1; i <= 6; i++) frame?.(16 + t + 400 * i);
    expect(words(), `${w}`).toEqual(["ready to throw"]);
    // The next turn it is one held wreck among others; and what a hand takes by itself is not somebody's gift.
    const n = step(K, r.state, "end").state;
    stage.show(still(n, { played: { n: 2, key: "end", events: [] } })); frame?.(20000 + t);
    expect(words(), `${w}`).toEqual([]);
    stage.dispose();
  }
});

test("one arm gives several one after the other, each within half a second, and lets go of what is taken out of it", () => {
  const g = new Givers(), to = { k1: { x: 200, y: 300 }, k2: { x: 260, y: 300 } }, home = { x: 400, y: 400 }, gift = (thing: string) => ({ who: "junho", thing, more: 5 });
  g.add(gift("k1"), "Jun-ho Baek", { x: 300, y: 100 }, 0, false); g.add(gift("k2"), "Jun-ho Baek", { x: 500, y: 120 }, 0, false);
  const there: Record<string, number> = {}, jumps: string[] = []; let reached = 0, last: Spot | null = null;
  for (let t = 0; t < 1.2; t += 0.01) {
    for (const id of ["k1", "k2"] as const) if (g.carried(id, to[id], t) === null) there[id] ??= t;
    const arms = g.arms(t, () => home, 30, 40);
    expect(arms.length).toBeLessThanOrEqual(1);
    const palm = arms[0]?.palm ?? null;
    // It does not jump from one to the next.
    for (const c of g.caught(t)) { jumps.push(`${c.thing} +${c.more} ${c.by}`); expect(g.owed(c.thing)).toBe(0); expect(arms[0]?.on).not.toBeNull(); }
    if (jumps.length < 2) expect(g.owed("k2")).toBe(5);
    if (last !== null && palm !== null) expect(Math.hypot(palm.x - last.x, palm.y - last.y)).toBeLessThan(75);
    if (arms[0]?.on != null) reached++;
    last = palm;
  }
  expect(reached).toBeGreaterThan(20);
  // The number of each jumps once, as the palm takes hold of it.
  expect(jumps).toEqual(["k1 +5 true", "k2 +5 true"]);
  expect(there["k1"]).toBeLessThan(0.5); expect((there["k2"] as number) - (there["k1"] as number)).toBeLessThan(0.5);
  expect(g.arms(1.2, () => home, 30, 40)).toEqual([]);
  g.add(gift("k3"), "Jun-ho Baek", { x: 300, y: 100 }, 5, false);
  expect(g.carried("k3", to.k1, 5.1)).not.toBeNull();
  g.lets("k3", 5.1);
  expect(g.caught(5.1)).toEqual([{ thing: "k3", more: 5, by: false }]);
  expect(g.carried("k3", to.k1, 5.11)).toBeNull();
});

test("a turn that plays twice as fast has each blow in her as its wound opens", async () => {
  for (const fast of [1, 2]) {
    const stage = up(1728, 934, false, false), seen = stage as unknown as { astray: ReadonlyMap<string, { readonly how: number }> }, see = (q: State): Fight => q as unknown as Fight;
    const before = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 30, acts: [{ t: "shot", n: 6, rib: 2 }] }] }), after = step(K, before, "end"), played = { n: 1, key: "end", events: after.events as readonly Ev[] };
    stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) });
    await opens(stage);
    let now = 1000; frame?.(now);
    let t = 0;
    stage.show({ see: see(before), next: see(after.state), played, clock: () => t, legal: new Set() });
    for (; stage.view?.wounds[2]?.n === 0 && t < 4000; t += 16 * fast) frame?.((now += 16));
    expect(stage.view?.wounds[2]?.n, `${fast}`).toBe(6);
    expect(seen.astray.get("f1")?.how, `${fast}`).toBeGreaterThan(0.95);
    stage.dispose();
  }
});

test("a ship that breaks before a rib and takes the next blow as a wreck is worth there what it was, less the blow", async () => {
  // It stood there with what the blow would leave of it, went to 0, and had its real number again when the turn was over.
  const stage = up(), see = (q: State): Fight => q as unknown as Fight;
  const before = step(K, board({ hand: ["palm:3"], on: { a0: "f1" }, foes: [{ kind: "picket", hull: 2, caught: true }, { kind: "picket", hull: 30, acts: [{ t: "shot", n: 3, rib: 2 }] }] }), "put:f1:2").state, after = step(K, before, "end"), events = after.events as readonly Ev[];
  const wreck = events.find((e) => e.t === "break")?.wreck as string, left = after.state.things.find((q) => q.id === wreck)?.n as number;
  expect(events.some((e) => e.t === "block" && e.id === wreck)).toBe(true);
  expect(left).toBeGreaterThan(0);
  stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) });
  await opens(stage);
  let now = 1000, t = 0; const says: number[] = [];
  stage.show({ see: see(before), next: see(after.state), played: { n: 1, key: "end", events }, clock: () => t, legal: new Set() });
  for (; t < 3000; t += 16) { frame?.((now += 16)); const n = stage.view?.things.find((q) => q.id === wreck)?.n; if (n !== undefined && n !== says.at(-1)) says.push(n); }
  expect(says).toEqual([left + 3, left]);
  stage.dispose();
});

test("what is left of a ship is seen in the hand that has it from the moment it breaks: the strongest on it, wherever it stands among them", async () => {
  // The page gave it to the first of them. That one let go of it at once, and it hung in the air until the play-out was over.
  for (const hand of [["palm:2", "palm:5"], ["palm:5", "palm:2"]]) {
    const stage = up(), see = (q: State): Fight => q as unknown as Fight, foes = [{ kind: "picket", hull: 6, caught: true }, { kind: "picket", hull: 30, acts: [] }] as const;
    const before = board({ hand, on: { a0: "f1", a1: "f1" }, foes }), after = step(K, before, "end"), events = after.events as readonly Ev[], wreck = events.find((e) => e.t === "break")?.wreck as string;
    const has = after.state.arms.find((a) => a.on === wreck)?.id;
    expect(has).toBe(hand[0] === "palm:5" ? "a0" : "a1");
    stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) });
    await opens(stage);
    let now = 1000, t = 0; const holders = new Set<string>();
    stage.show({ see: see(before), next: see(after.state), played: { n: 1, key: "end", events }, clock: () => t, legal: new Set() });
    for (; t < 3000; t += 16) { frame?.((now += 16)); if (stage.view?.things.some((q) => q.id === wreck)) holders.add(stage.view.arms.filter((a) => a.on === wreck).map((a) => a.id).join(" ")); }
    expect([...holders], hand.join(" ")).toEqual([has]);
    stage.dispose();
  }
});

/** A turn that breaks a ship, on a page with her open bays: every cubicle where it is, and all that she and the sound are told. */
async function breaking(before: State, key: string, /** As the page has it: no board follows on a fight that is won. */ bare = false): Promise<{ readonly stage: Stage; readonly wreck: string; readonly told: { readonly dips: number[]; readonly down: number[]; /** For each container that turns gold: how many pieces had landed by then. */ readonly gold: number[] }; readonly at: (n: number) => Spot; readonly p: (id: string) => Spot; readonly home: (id: string) => Spot; /** Draws until so many ms of the turn. */ readonly until: (ms: number) => void; readonly done: () => void; readonly broke: () => boolean }> {
  rests = whole = stacks = true; const { bays } = FLANK; cargo = new Map(Array.from({ length: 20 }, (_, n) => [`cubicle:${n}`, standsAt(bays!, n)] as const));
  const see = (q: State): Fight => q as unknown as Fight, after = step(K, before, key), events = after.events as readonly Ev[], stage = up(1728, 934, false, false), told = { dips: [] as number[], down: [] as number[], gold: [] as number[] };
  const seen = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot>; o: { say: (e: Ev) => void; her: { tell: (what: { readonly dips?: number }) => void } } };
  seen.o.say = (e) => { if (e.t === "down") told.down.push((e as { readonly in?: number }).in ?? -1); if (e.t === "gold") told.gold.push(told.dips.length); }; seen.o.her.tell = (what) => { if (what.dips !== undefined) told.dips.push(what.dips); };
  stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) }); await opens(stage);
  let now = 1000, t = 0; for (let i = 0; i < 120; i++) frame?.((now += 16)); const wreck = events.find((e) => e.t === "break")?.wreck as string;
  stage.show({ see: see(before), next: see(bare && after.state.over !== null ? before : after.state), played: { n: 1, key, events }, clock: () => t, legal: new Set() });
  return { stage, wreck, told, at: (n) => cargo.get(`cubicle:${n}`)!, p: (id) => ({ ...seen.p(id) }), home: (id) => seen.home.get(id)!, until: (ms) => { for (; t < ms; t += 16) frame?.((now += 16)); }, broke: () => stage.view?.things.some((q) => q.id === wreck) === true,
    done: () => { stage.show({ see: see(after.state), next: see(after.state), played: { n: 1, key, events }, clock: () => null, legal: new Set(keys(K, after.state, true)) }); frame?.((now += 16)); } };
}
const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

test("what is left of a ship is hauled down by the hand that has it and lies on her with a weight, once; a press on the way puts it down at once, without", async () => {
  // It was in the hand as it broke, and swam to her back by itself (asked for so, 2026-12-24).
  for (const cut of [false, true]) {
    const s = board({ hand: ["palm:3", "palm"], on: { a0: "f1" }, foes: [{ kind: "picket", hull: 3 }, { kind: "picket", hull: 60, acts: [] }], turn: 2 }), it = await breaking(s, "end"); let ms = 0;
    while (!it.broke()) it.until((ms += 16)); const from = it.p(it.wreck), broke = ms, high: number[] = [];
    for (; ms < broke + 400; it.until((ms += 16))) { expect(far(it.p("a0"), it.p(it.wreck)), "its hand is on it").toBeLessThan(170); high.push(it.p(it.wreck).y); }
    expect([it.told.down.length, it.told.dips.length], "it is still on its way").toEqual([0, 0]); expect(Math.min(...high), "it is heavy: it goes up a little first").toBeLessThan(from.y);
    if (cut) { it.done(); expect(it.stage.busy).toBe(false); it.until((ms += 700)); }
    else for (const to = ms + 700; ms < to; it.until((ms += 16))) expect(far(it.p("a0"), it.p(it.wreck))).toBeLessThan(170);
    expect(far(it.p(it.wreck), it.home(it.wreck)), "it lies there").toBeLessThan(12);
    expect([it.told.down.length, it.told.dips.length], cut ? "nothing of it any more" : "heard and felt").toEqual(cut ? [0, 0] : [1, 1]); if (!cut) { expect(it.told.down[0]).toBeGreaterThan(120); expect(it.told.dips[0]).toBeGreaterThan(5); }
    it.stage.dispose();
  }
});

// Where that ship was the last, the page has no board after the fight: the hand never came in, and one half flew off past her head (seen before it was built in, 2026-12-24).
test("the hand of a Breaker's Saw is seen in the wreck before there are two halves, and each half ends in a hand or in its cubicle", async () => {
  for (const [more, on] of [[true, true], [false, true], [true, false], [false, false]] as const) {
    const foes = [{ kind: "picket", hull: 5 }, ...(more ? [{ kind: "picket", hull: 60, acts: [] }] : [])], where = `${more ? "the first of two" : "the only ship"}, ${on ? "in a hand" : "thrown at"}`;
    const s = board({ hand: ["palm:9", "palm"], deck: ["fishSlice", "palm"], on: { a0: on ? "f1" : "c0" }, foes, crates: 5, turn: 2 });
    const it = await breaking(s, on ? "end" : "throw:c0:f1", true); let ms = 0, sawn = 0; const view = (): Fight => (it.stage as unknown as { view: Fight }).view, halves = (): readonly string[] => view().things.filter((q) => q.kind === "wreck").map((q) => q.id);
    // Its number is what it broke into until there are two, which have it between them: it said 9, and they 3 and 3 (reported 2026-12-24).
    const n = (): readonly number[] => view().things.filter((q) => q.kind === "wreck").map((q) => q.n), said = new Set<number>(), whole = KINDS["picket"]!.wreck;
    while (halves().length < 2 && ms < 6000) { for (const q of n()) said.add(q); it.until((ms += 16)); const saw = view().arms.find((a) => a.card === "fishSlice"); if (saw?.on === it.wreck && reached.some((r) => r.id === saw.id)) sawn += 16; }
    expect(halves().length, where).toBe(2); expect(sawn, `${where}: ms in which it is seen at it`).toBeGreaterThan(350);
    for (const to = ms + 2500; ms < to; ) it.until((ms += 16));
    expect([[...said], n().reduce((p, q) => p + q, 0)], `${where}: its number, and what the halves have together`).toEqual([[whole], whole]);
    for (const id of halves()) { const p = it.p(id), hand = view().arms.find((a) => a.on === id); expect(Math.min(hand === undefined ? Infinity : far(it.p(hand.id), p), ...Array.from({ length: 20 }, (_, n) => far(it.at(n), p))), `${where}: ${id} lies nowhere`).toBeLessThan(170); }
    it.stage.dispose();
  }
});

// It went on counting below nothing, and leapt after each halt, further on one screen than on another: a hull was seen to tear 25 ms before it was heard (2026-12-24).
test("after a halt the board makes good for it evenly, in the same time on every screen", async () => {
  for (const hz of [30, 60, 90, 120, 144]) {
    const stage = up(1728, 934, false, false), at = stage as unknown as { readonly now: number }, step = 1000 / hz, s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 60, acts: [] }], turn: 2 }) as unknown as Fight; let now = 1000;
    stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set() }); await opens(stage); for (let i = 0; i < 60; i++) frame?.((now += step));
    stage.halt(0.09); const from = at.now, began = now, went: number[] = []; let was = from; const reaches = (secs: number): number => { while (at.now - from < secs - 1e-6) { frame?.((now += step)); went.push(at.now - was); was = at.now; } return now - began; };
    for (const [secs, ms] of [[0.1, 147], [0.3, 300]] as const) expect(Math.abs(reaches(secs) - ms), `${secs} s of the board at ${hz} pictures a second`).toBeLessThanOrEqual(step + 1);
    expect(Math.max(...went), "it does not leap").toBeLessThan((1.7 * step) / 1000);
    // What is said ahead of its moment counts on that, also while a blow before is still owed for: the third ship of a turn tore 25 ms before it was heard (2026-12-24).
    for (const since of [0, 0.03, 0.12, 0.2]) for (const secs of [0.05, 0.1, 0.3, 0.5]) {
      for (let i = 0; i < hz; i++) frame?.((now += step));
      stage.halt(0.09); for (let t = 0; t < since; t += step / 1000) frame?.((now += step)); stage.halt(0.09);
      const says = 1000 * (stage as unknown as { lasts(secs: number): number }).lasts(secs), then = at.now, asked = now; while (at.now - then < secs - 1e-6) frame?.((now += step));
      expect(Math.abs(now - asked - says), `${secs} s of the board, ${since} s after another blow, at ${hz} pictures a second`).toBeLessThanOrEqual(step + 1);
    }
    stage.dispose();
  }
});

// A hand was heard a second after it was seen shut (measured 2026-12-24), and what lands was reckoned twice over in a turn that plays faster.
test("a hand that closes, a hull that gives, a container and a wreck that are set down are each heard as they are seen, at the pace of the turn and at twice that; a turn that is cut short sets down at once", async () => {
  type Touch = { readonly what: string; readonly heard: number };
  const plays = async (before: State, key: string, pace: number, cut = false): Promise<{ readonly said: readonly Touch[]; readonly seen: ReadonlyMap<string, number>; readonly now: number }> => {
    rests = whole = stacks = true; const { bays } = FLANK; cargo = new Map(Array.from({ length: 20 }, (_, n) => [`cubicle:${n}`, standsAt(bays!, n)] as const));
    const see = (q: State): Fight => q as unknown as Fight, after = step(K, before, key), events = after.events as readonly Ev[], stage = up(1728, 934, false, false), said: Touch[] = [], seen = new Map<string, number>(); let now = 1000, t = 0;
    const it = stage as unknown as { clasped(hand: string, on: string): void; o: { pace?: () => number; say: (e: Ev) => void; her: { tell: (what: { readonly dips?: number }) => void } } }, once = (what: string): void => { if (!seen.has(what)) seen.set(what, now); };
    stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) }); await opens(stage); for (let i = 0; i < 120; i++) frame?.((now += 16));
    const names: Readonly<Record<string, string>> = { grab: "shut", grips: "gives", down: "stands" }, clasped = it.clasped.bind(stage); it.clasped = (hand, on) => { once("shut"); clasped(hand, on); };
    it.o.pace = () => 1 / pace; it.o.say = (e) => { const what = names[e.t]; if (what !== undefined && typeof e.in === "number" && !said.some((q) => q.what === what)) said.push({ what, heard: now + e.in }); if (e.t === "stowed") once("stands"); };
    it.o.her.tell = (what) => { if (what.dips !== undefined) once("stands"); };
    const hull = (): number => stage.view?.foes[0]?.hull ?? 0, was = hull(); stage.show({ see: see(before), next: see(after.state), played: { n: 1, key, events }, clock: () => t, legal: new Set() });
    for (; t < 4000; t += 16 * pace) { frame?.((now += 16)); if (hull() < was) once("gives"); if (cut && t > 60) { stage.show({ see: see(after.state), next: see(after.state), played: { n: 1, key, events }, clock: () => null, legal: new Set() }); frame?.((now += 16)); break; } } stage.dispose(); return { said, seen, now };
  };
  const foes = [{ kind: "picket", hull: 3 }, { kind: "picket", hull: 60, acts: [] }] as const, wrecks = board({ hand: ["palm:3", "palm"], on: { a0: "f1" }, foes: [...foes], turn: 2 }), carries = board({ hand: ["palm"], on: { a0: "c0" }, foes: [{ kind: "picket", hull: 60, acts: [] }], crates: 1, turn: 2 }), stows = keys(K, carries, true).find((k) => k.startsWith("stow:c0"))!;
  for (const pace of [1, 2]) for (const [board_, key, all] of [[board({ hand: ["palm"], foes: [...foes], turn: 2 }), "grab:a0:f1", ["shut"]], [wrecks, "end", ["gives", "stands"]], [carries, stows, ["stands"]]] as const) {
    const { said, seen } = await plays(board_, key, pace); expect(said.map((q) => q.what), key).toEqual([...all]);
    for (const { what, heard } of said) expect(Math.abs(heard - seen.get(what)!), `${key}: ${what}, ${pace} times as fast, heard ${heard} and seen ${seen.get(what)}`).toBeLessThan(40);
  }
  const { said, now } = await plays(carries, stows, 1, true); expect(said.map((q) => q.what)).toEqual(["stands"]); expect(now - said[0]!.heard).toBeLessThan(40);
});

test("a ship that is dragged past her bays is heard to fall off each rib as its sparks are seen, at the pace of the turn and at twice that", async () => {
  const before = step(K, board({ hand: ["keelhaul:12", "palm:12"], on: { a0: "f1", a1: "f1" }, foes: [{ kind: "picket", hull: 400, acts: [] }], turn: 2 }), "put:f1:0").state, key = "put:f1:4", after = step(K, before, key), events = after.events as readonly Ev[], see = (q: State): Fight => q as unknown as Fight;
  expect(events.filter((e) => e.t === "haul").length).toBe(4);
  for (const pace of [1, 2]) {
    const stage = up(1728, 934, false, false), it = stage as unknown as { now: number; o: { pace?: () => number; say: (e: Ev) => void }; add(what: { readonly color?: string; readonly from: number }): void }, heard: number[] = [], sparks: number[] = [], seen: number[] = []; let now = 1000;
    stage.show({ see: see(before), next: see(before), played: null, clock: () => null, legal: new Set(keys(K, before, true)) }); await opens(stage); for (let i = 0; i < 120; i++) frame?.((now += 16));
    const adds = it.add.bind(stage); it.add = (what) => { if (what.color === "#ffd9a0") sparks.push(what.from); adds(what); }; it.o.pace = () => 1 / pace; it.o.say = (e) => { if (e.t === "haul") heard.push(typeof e.in === "number" ? now + e.in : Infinity); };
    let t = 0; stage.show({ see: see(before), next: see(after.state), played: { n: 1, key, events }, clock: () => t, legal: new Set() });
    for (; t < 6000; t += 16 * pace) { frame?.((now += 16)); while (seen.length < sparks.length && it.now >= sparks[seen.length]!) seen.push(now); }
    expect([heard.length, seen.length]).toEqual([4, 4]); for (const [i, at] of heard.entries()) expect(Math.abs(at - seen[i]!), "bay " + (i + 1) + ", " + pace + " times as fast").toBeLessThan(40);
    stage.dispose();
  }
});

test("a stone of the Court is heard to fall or to slide as it does, and to go up again only where it is seen to", async () => {
  const { heftIn, waysIn } = await import("../look/ships.ts"), { sealed } = await import("../look/moves.ts");
  for (const [kind, by, says] of [["bosun", "order", "seals"], ["lightsOutAtNine", "order", "seals"], ["thankYouForWaiting", "state", "seals"], ["weDontDoThatHere", "state", "seals"], ["monitor", "order", "slides"], ["monitor", "state", "slides"], ["wipeYourFeet", "order", "slides"], ["duellist", "state", "slides"], ["oyster", "state", "seals"]] as const) {
    const s = board({ hand: ["palm"], foes: [{ kind, acts: [] }], turn: 2 }), stage = up(1728, 934, false, false), it = stage as unknown as { hulls: unknown; o: { say: (e: Ev) => void } }, heard: Ev[] = []; let now = 1000, landed: { id: string; piece: number; in?: number }[] = [];
    stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set() }); await opens(stage);
    it.hulls = { draw: () => undefined, breaks: () => null, dispose: () => undefined, heft: heftIn, ways: waysIn, landed: () => { const all = landed; landed = []; return all; } }; it.o.say = (e) => { if (e.t === "seals" || e.t === "slides") heard.push(e); };
    for (let i = 0; i < 80; i++) { if (i === 20) { if (by === "order") stage.orders("f1", 0.2, 0); else landed = [{ id: "f1", piece: 0, ...(says === "slides" ? { in: 0.2 } : {}) }]; } frame?.((now += 16)); }
    expect(heard.map((e) => [e.t, e.n]), kind).toEqual([[says, heftIn(kind, 0)]]); const { up: rises, in: there } = heard[0]!;
    if (says === "slides") expect(there, kind).toBeCloseTo(200); else if (by === "state") expect(rises, kind).toBeUndefined(); else expect([sealed(rises! / 1000 - 0.02), sealed(rises! / 1000 + 0.2) < 0.95], kind).toEqual([1, true]);
    stage.dispose();
  }
});

test("as the fight is won what is left of the last ship goes into the nearest free cubicle of her upper row, and where none is free it stays in the hand", async () => {
  for (const crates of [3, 20]) {
    const s = board({ hand: ["palm:3", "palm"], on: { a0: "f1" }, foes: [{ kind: "picket", hull: 3 }], crates, turn: 2 }), it = await breaking(s, "end"), free = Array.from({ length: 20 }, (_, n) => n).filter((n) => !s.things.some((q) => q.rack === n)); let ms = 0;
    while (!it.broke()) it.until((ms += 16)); const { x } = it.p(it.wreck), end = ms + 1250, on = (): Spot => { const h = it.p("a0"), w = it.p(it.wreck); return { x: h.x - w.x, y: h.y - w.y }; };
    // As the fight was won its hand sprang to another place on it (2026-12-24).
    for (let was = on(); ms < end; was = on()) { it.until((ms += 16)); expect(far(on(), was), `its hand on it, ${end - ms} ms before the end`).toBeLessThan(24); }
    const near = free.filter((n) => n % 4 < 2).toSorted((a, b) => Math.abs(it.at(a).x - x) - Math.abs(it.at(b).x - x))[0], lies = it.p(it.wreck);
    if (near !== undefined) expect(far(lies, it.at(near)), "in its cubicle").toBeLessThan(6);
    else { expect(Array.from({ length: 20 }, (_, n) => far(lies, it.at(n))).every((d) => d > 40), "in none").toBe(true); expect(far(it.p("a0"), lies)).toBeLessThan(170); }
    // Her containers turned gold while it came down, and the eye went there (2026-12-24).
    expect(it.told.dips.length).toBe(1); expect(it.told.gold.length, "all of them, and in the same time").toBe(crates); expect(Math.min(...it.told.gold), "none before it lies there").toBe(1); it.stage.dispose();
  }
});

// The wall was no ship any more, and at once her arms were behind it: her hands had none for the three seconds in which it fell (2026-12-24).
test("while a great wall still falls every hand that has something has all of its arm before it", async () => {
  const it = await breaking(board({ hand: ["palm:3", "greatArm:7"], on: { a0: "f1", a1: "f1" }, foes: [{ kind: "everythingInItsPlace", hull: 8 }], turn: 2 }), "end"); (it.stage as unknown as { o: { longer: () => () => number } }).o.longer = () => () => 3000; let ms = 0;
  while (!it.broke()) it.until((ms += 16)); const broke = ms; let held = 0;
  for (; ms < broke + 2500; it.until((ms += 16))) for (const r of reached) if (r.on !== null) { held++; expect((r.on as { readonly tall?: boolean }).tall, `${r.id} after ${ms - broke} ms`).toBe(true); }
  expect(held).toBeGreaterThan(100); expect(it.told.down.length).toBe(1); it.stage.dispose();
});

test("before the hand is let go a cubicle is lit for what is left of a ship that breaks by it, and none where nobody would have it", async () => {
  // It broke, and what was left drifted away from limp hands: nothing had said so before (a stranger, 2026-12-24).
  const lits = async (s: State, from: string, to: string): Promise<number> => {
    const it = await breaking(s, "end"), stage = up(1728, 934, false, false), see = s as unknown as Fight, seen = stage as unknown as { p(id: string): Spot }; it.stage.dispose(); let now = 1000; const draw = (n: number): void => { for (let i = 0; i < n; i++) frame?.((now += 16)); };
    stage.show({ see, next: see, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); draw(120);
    const cubicles = Array.from({ length: 20 }, (_, n) => it.at(n)), are = (): number => cubicles.filter((c) => opened.some((q) => Math.abs(q.x - c.x) < 2 && Math.abs(q.y - c.y) < q.h / 2)).length; expect(are(), "nothing is pressed").toBe(0);
    stage.down({ ...seen.p(from) }); stage.move({ ...seen.p(to) }); draw(20); const n = are(); stage.dispose(); return n;
  };
  const foes = [{ kind: "picket", hull: 5 }, { kind: "picket", hull: 60, acts: [] }] as const;
  expect(await lits(board({ hand: ["palm:5", "palm"], foes, crates: 3, turn: 2 }), "a0", "f1"), "it breaks in her hand").toBe(1);
  expect(await lits(board({ hand: ["palm:3", "palm"], foes, crates: 3, turn: 2 }), "a0", "f1"), "it does not break").toBe(0);
const flies = step(K, board({ hand: ["palm:4", "palm:4"], on: { a0: "f1" }, foes: [{ kind: "bumboat", hull: 10 }, { kind: "wrecker", hull: 60, acts: [] }], crates: 3, turn: 1 }), "end").state; expect(keys(K, flies)).toContain("throw:f1:f2"); expect((step(K, flies, "throw:f1:f2").events as readonly Ev[]).some((e) => e.t === "break" && e.wreck != null)).toBe(true);
  expect(await lits(flies, "f1", "f2"), "it breaks where it hits, and no hand is there").toBe(0);
});

test("that a wreck drifts off and wants a hand is said only while a hand is there that can take it", async () => {
  vi.resetModules();
  const { learnt, line } = await import("../client/fight/teach.ts");
  // It stood there with both free hands limp (a stranger, 2026-12-24).
  const says = (hand: readonly string[], spent = false): boolean => {
    const s = board({ hand, on: { a0: "f1" }, foes: [{ kind: "picket", hull: 60, pull: 20 }], things: [{ kind: "wreck", n: 6 }], turn: 2 });
    if (spent) for (const a of s.arms) if (a.on === null) Object.assign(a, { limp: true, acted: true });
    for (let l = line(s as unknown as Fight, rules, null); l !== null; l = line(s as unknown as Fight, rules, null)) { if (l.text === "It drifts off. Hold it.") return true; learnt(l.what); }
    return false;
  };
  expect([says(["palm", "palm"], true), says(["palm"]), says(["palm", "palm"])]).toEqual([false, false, true]);
});

test("a fight begins with its ships flying in: what is written on them waits until they are there, and her hands and her blood for nothing", async () => {
  const at = (turn: number): Fight => board({ hand: ["palm:8"], foes: [{ kind: "picket", hull: 17, acts: [{ t: "shot", n: 6, rib: 2 }] }], turn }) as unknown as Fight, has = (...all: string[]): boolean[] => all.map((what) => written.some((q) => q.s === what));
  for (const [turn, arrives] of [[1, true], [2, false]] as const) {
    const stage = up(1728, 934, false, false), seen = stage as unknown as { pos: ReadonlyMap<string, Spot>; home: ReadonlyMap<string, Spot> }, s = at(turn), off = (): number => { const [is, home] = [seen.pos.get("f1") as Spot, seen.home.get("f1") as Spot]; return Math.hypot(is.x - home.x, is.y - home.y); };
    stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set(keys(K, s as unknown as State, true)) });
    await opens(stage);
    let now = 1000; for (let i = 0; i < 3; i++) frame?.((now += 16));
    expect([off() > 100, ...has("17", "8", `${s.blood}`), written.filter((q) => q.s === "6").length], `turn ${turn}`).toEqual([arrives, !arrives, true, true, /* the blow, and what it opens */ arrives ? 0 : 2]);
    // Nothing is pointed at before they are there, wherever the pointer rests: it opened the text of one that passed, and the others went pale (asked for so, 2026-12-24).
    const hot = (): string | null => (stage as unknown as { hot: string | null }).hot; stage.move({ ...(seen.pos.get("f1") as Spot) }); frame?.((now += 16)); expect(hot(), `turn ${turn}`).toBe(arrives ? null : "f1");
    // It can be taken up in the first picture already.
    stage.move({ ...(seen.home.get("a0") as Spot) }); expect(stage.canTake).toBe(true); stage.leave();
    for (let i = 0; i < 80; i++) frame?.((now += 16));
    expect([off() < 10, ...has("17", "8", `${s.blood}`), written.filter((q) => q.s === "6").length], `turn ${turn}`).toEqual([true, true, true, true, 2]);
    stage.dispose();
  }
});

test("a boss comes after a moment of nothing, is there with all that is written of it, in half the time to whom has met it, and a press cuts that short", async () => {
  const said: string[] = [], s = { ...board({ hand: ["palm:8"], foes: [{ kind: "usualChannels", hull: 50, acts: [{ t: "shot", n: 9, rib: 2, blunt: true }] }], turn: 1 }), rank: "boss" } as unknown as Fight, has = (...all: string[]): boolean[] => all.map((what) => written.some((q) => q.s === what)), name = rules.who("usualChannels");
  let pace = 1;
  for (const cut of [null, 200, 900, 1700]) for (const phone of [false, true]) {
    said.length = 0;
    const stage = up(phone ? 844 : 1728, phone ? 390 : 934, phone, false), seen = stage as unknown as { p(id: string): Spot; pos: ReadonlyMap<string, Spot>; home: ReadonlyMap<string, Spot>; o: { say: (e: Ev) => void } }, what = `cut at ${cut}, ${phone ? "phone" : "desk"}`;
    seen.o.say = (e) => void said.push(e.t);
    stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set(keys(K, s as unknown as State, true)) });
    await opens(stage);
    let now = 1000; const runs = (ms: number): void => { for (const end = now + ms * pace; now < end; ) frame?.((now += 16)); }, off = (): number => Math.abs((seen.pos.get("f1") as Spot).y - (seen.home.get("f1") as Spot).y);
    const there = (): void => { expect([off() < 12, ...has("50", "8"), /* it strikes with a hammer: there is no wound that would say it too */ written.filter((q) => q.s === "9").length], what).toEqual([true, true, true, 1]); expect(said.filter((t) => t !== "touch"), what).toEqual(cut === 200 ? ["hushed", "shadows", "pushes"] : ["hushed", "shadows", "beats", "pushes", ...(cut === null ? ["snaps"] : [])]); };
    runs(100);
    expect([seen.p("f1").y < 0, ...has("50", "9", "8", name)], what).toEqual([true, false, false, true, false]);
    if (cut === null) {
      // Nothing is written of it while it comes, and its name never stands larger than any ship's.
      runs(1700); expect([seen.p("f1").y > 0, ...has("50", "9", name)], what).toEqual([true, false, false, false]);
      runs(2900); const names = written.filter((q) => q.s === name); expect([names.length, names.every((q) => q.w < 200)], what).toEqual([phone ? 0 : names.length || 1, true]);
    } else {
      runs(cut); const hand = { ...seen.p("a0") };
      stage.hurry(); stage.down(hand); stage.move({ x: hand.x + 30, y: hand.y - 60 }); frame?.((now += 16));
      expect(stage.holding, what).toBe(true); stage.cancel(); runs(500 / pace);
    }
    there(); stage.dispose(); pace = 0.5;
  }
});

test("what a hand has to wait for is written beside the ring of the ship it holds, and not under it", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const s = board({ hand: ["palm:8", "palm"], foes: ["picket", { kind: "usualChannels", hull: 50 }], on: { a0: "f1" }, turn: 2 }) as unknown as Fight, see = { ...s, arms: s.arms.map((a) => (a.id === "a0" ? { ...a, waits: "throw:a0:f2" } : a)) } as Fight;
    const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; radius(id: string): number; z: number };
    stage.show({ see, next: see, played: null, clock: () => null, legal: new Set() });
    await opens(stage);
    for (let i = 1; i < 90; i++) frame?.(i * 16);
    const word = written.find((q) => q.s === "next turn")!, f = seen.p("f1"), out = Math.hypot(Math.max(word.x - f.x, 0, f.x - word.x - word.w), Math.max(word.y - f.y, 0, f.y - word.y - word.h));
    expect([out > seen.radius("f1") + 18 * seen.z, word.x > 0, word.x + word.w < w], `${w}`).toEqual([true, true, true]);
    stage.dispose();
  }
});

test("a ship whose painted picture is not there yet is as large as it will be", async () => {
  // The Harrow stood there at a quarter of its size for a whole turn on a slow machine (2026-12-23).
  const { long } = await import("../ship-painted/hulls.ts"), { PLAIN } = await import("../client/fight/foes.ts"), stage = up(), seen = stage as unknown as { hulls: unknown; plain(kind: string): number };
  seen.hulls = { long, dispose: () => undefined };
  for (const kind of ["usualChannels", "properDistance", "picket"]) expect(PLAIN * seen.plain(kind), kind).toBeCloseTo(long(kind));
  expect(long("usualChannels")).toBeGreaterThan(3 * PLAIN);
  stage.dispose();
});

test("whoever comes with a boss is out of the picture at first, and in its place with it", async () => {
  for (const foes of [["properDistance", "cable"], ["everythingInItsPlace", "station", "station", "station", "station"]]) for (const phone of [false, true]) {
    const s = { ...board({ hand: ["palm:8"], foes, turn: 1 }), rank: "boss" } as unknown as Fight, stage = up(phone ? 844 : 1728, phone ? 390 : 934, phone, false), seen = stage as unknown as { pos: ReadonlyMap<string, Spot>; home: ReadonlyMap<string, Spot>; hook(id: string): Spot; o: { say: (e: Ev) => void } }, what = `${foes[0]}, ${phone ? "phone" : "desk"}`, said: string[] = [];
    seen.o.say = (e) => void said.push(e.t);
    stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set(keys(K, s as unknown as State, true)) });
    await opens(stage);
    let now = 1000; const runs = (ms: number): void => { for (const end = now + ms * (phone ? 0.5 : 1); now < end; ) frame?.((now += 16)); };
    runs(1200); expect(said, what).toEqual(["hushed", "beats"]); expect(s.foes.filter((f) => (seen.pos.get(f.id) as Spot).y > 0).map((f) => f.id), what).toEqual([]);
    // The rope of one of them hung in the empty sky before its ship was there (2026-12-23).
    const rope = s.foes.find((f) => f.kind === "cable"); if (rope !== undefined) expect(seen.hook(rope.id).y, what).toBeLessThan(0);
    runs(1900); if (rope !== undefined) expect(seen.hook(rope.id).y, what).toBeGreaterThan(seen.home.get(rope.id)!.y); expect(s.foes.filter((f) => { const q = seen.pos.get(f.id) as Spot, to = seen.home.get(f.id) as Spot; return Math.hypot(q.x - to.x, q.y - to.y) > 14; }).map((f) => f.id), what).toEqual([]);
    expect(said, what).toEqual(["hushed", "beats", "pushes"]);
    stage.dispose();
  }
});

test("in the lesson no rule speaks against an order that is only closed there", async () => {
  // Under a hand on its way to the ship stood why it could not take what it passed (2026-12-23).
  const s = board({ hand: ["palm:5"], foes: ["picket", "tagalong"] }) as unknown as Fight, under = s.foes[1]!, why = rules.refuses(s, "a0", under.id)!.text;
  try {
    for (const leads of [false, true]) {
      hush(leads);
      const stage = up(), seen = stage as unknown as { p(id: string): Spot; pill: string | null; refusal: { readonly text: string } | null };
      stage.show({ see: s, next: s, played: null, clock: () => null, legal: new Set(["grab:a0:f1"]) });
      await opens(stage);
      for (let i = 1; i < 5; i++) frame?.(i * 16);
      stage.down({ ...seen.p("a0") }); stage.move({ ...seen.p(under.id) }); frame?.(100);
      expect(seen.pill).toBe(leads ? null : why);
      stage.up({ ...seen.p(under.id) }); expect(seen.refusal?.text ?? null).toBe(leads ? null : why);
      stage.dispose();
    }
  } finally { hush(false); }
});

// Its hook was empty with our container on it, and what the Catcher kept flew to pieces beside its net (2026-12-23).
test("a painted ship is told what it has of ours, and what it catches in its net ends there whole", async () => {
  const ways = await import("../look/moves.ts"), s = board({ hand: ["palm:9"], foes: ["bumboat", { kind: "picket", hull: 90, acts: [] }], crates: 3, on: { a0: "c2" }, turn: 2 }), key = keys(K, s).find((k) => k === "throw:c2:f2") as string, done = step(K, s, key), at = (q: typeof s): Fight => q as unknown as Fight;
  const stage = up(1728, 934, false, false), seen = stage as unknown as { hulls: unknown; p(id: string): Spot; add(what: { readonly k: string }): void }, burst: string[] = [], add = seen.add.bind(stage); let hulls: readonly Hull[] = [];
  seen.hulls = { draw: (all: readonly Hull[]) => { hulls = all; }, way: (kind: string) => (kind === "bumboat" ? ways.STAYS : null), gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined }; seen.add = (what) => { burst.push(what.k); add(what); };
  await lies(stage, s);
  const of = (id: string): Hull | undefined => hulls.find((h) => h.id === id); expect(of("f1")?.load ?? null).toBeNull();
  let t = 0, last: Spot | null = null; burst.length = 0;
  const page: Shown = { see: at(s), next: at(done.state), played: { n: 1, key, events: done.events as readonly Ev[] }, clock: () => t, legal: new Set() }; stage.show(page);
  for (; t < 1500; t += 16) { frame?.(5000 + t); if ((of("f1")?.load ?? null) === null) last = { ...seen.p("c2") }; }
  expect(of("f1")?.load).toMatchObject({ wreck: null });
  const f = seen.p("f1"); expect(Math.hypot((last as unknown as Spot).x - f.x, (last as unknown as Spot).y - f.y)).toBeLessThan(140);
  expect(burst).not.toContain("chips");
  stage.dispose();
});

// Its ring, its number and our hands lay beside the chain, for the stage took the mouth of the plain shape while the painted ship was seen (2026-12-24).
test("the middle of the Capstan's chain is halfway from the hook to the mouth of its press as it is painted, however much is in", async () => {
  const ways = await import("../look/moves.ts"), s = board({ hand: ["palm"], foes: ["capstan", "chain"] }), stage = up(1728, 934, false, true), seen = stage as unknown as { hulls: unknown; p(id: string): Spot }; let hulls: readonly Hull[] = [];
  seen.hulls = { draw: (all: readonly Hull[]) => { hulls = all; }, way: (kind: string) => (kind === "capstan" ? ways.BITES : null), gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined };
  for (const left of [5, 3]) {
    await lies(stage, { ...s, foes: s.foes.map((f) => (f.kind === "chain" ? { ...f, hull: left } : f)) }); for (let i = 0; i < 60; i++) frame?.(90_000 - left * 10_000 + i * 16);
    const ship = hulls.find((q) => q.kind === "capstan")!, rope = hulls.find((q) => q.kind === "chain")!.rope!, mouth = mouthOf("capstan")!, chain = seen.p("f2"), /* a ship about to strike draws back a little */ near = 16;
    expect(Math.abs(chain.x - (rope.to.x + ship.at.x + mouth.x * ship.r) / 2)).toBeLessThan(near); expect(Math.abs(chain.y - (rope.to.y + ship.at.y + mouth.y * ship.r) / 2)).toBeLessThan(near);
  }
  stage.dispose();
});

// "Having a lot of text becomes annoying when you've played the game a bit" (asked for so, 2026-12-23): on the board stand icons and numbers, and pointing explains.
test("in the new look no sentence stands on the board, and every icon says what it is when it is pointed at", async () => {
  // Only the first act was asked, and seven ships of the other two had a sentence beside them, the Cable a line over it and each shutter its name (2026-12-24).
  const alone = Object.keys(KINDS).map((k) => (k === "bumboat" || k === "tagalong" ? [k, "picket"] : k === "properDistance" ? [k, "cable"] : [k]));
  const words: string[] = [], dumb: string[] = [], said = new Set<string>(); let clock = 5000, seen!: { p(id: string): Spot; z: number; hulls: unknown; icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] };
  heel = (id) => { const q = seen.p(id); return { x: q.x - 24 * seen.z, y: q.y + 62 * seen.z }; };
  rests = painted = whole = true;
  try {
    for (const kinds of alone) {
      let s = board({ hand: ["palm", "greatArm", "sling"], deck: ["palm", "palm", "palm", "palm"], gone: ["palm"], foes: kinds, on: { a0: "c1", a1: "f1" }, crates: 4, turn: 1, things: [{ kind: "wreck", n: 5, of: "picket" }] });
      for (let turn = 1; turn <= 4 && s.over === null; turn++, s = step(K, s, "end").state) {
        for (const f of s.foes) { const { words: left } = rules.signs(s as unknown as Fight, f as unknown as Fight["foes"][number], rules.ends(s as unknown as Fight)); if (left !== null) words.push(`${f.kind}, turn ${turn}, has no icon for: ${left}`); }
        const stage = up(); seen = stage as unknown as typeof seen; seen.hulls = { draw: () => undefined, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined, great: (kind: string) => kind === "usualChannels" };
        await lies(stage, s);
        for (const q of written) if (/[a-z]{2}/i.test(q.s) && !(turn === 1 && q.s === "The Harrow")) words.push(`${kinds.join()}, turn ${turn}: "${q.s}"`);
        for (const q of [...seen.icons]) {
          stage.move({ x: q.x + q.w / 2, y: q.y + q.h / 2 }); frame?.((clock += 200)); const told = (asks as unknown as { readonly told: { readonly words: string } } | null)?.told.words ?? ""; said.add(q.says);
          if (!seen.icons.some((i) => told.startsWith(i.says))) dumb.push(`${kinds.join()}, turn ${turn}: "${q.says}" is answered with "${told}"`);
        }
        stage.dispose();
      }
    }
  } finally { rests = painted = whole = false; heel = null; }
  expect(words).toEqual([]); expect(dumb).toEqual([]);
  expect(said.size).toBeGreaterThan(40);
}, 120_000);

test("on a phone nothing that is said of a ship lies on a container held out over a bay, nor on the grip of a hand on the ship", async () => {
  // What a ship strikes with stood on the container under it, and on that one's number, on every second board like these (2026-12-24).
  const bad: string[] = []; let boards = 0, seen!: { p(id: string): Spot; z: number; crate(id: string): number; deep(id: string): number; hulls: unknown; icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] };
  // The wrist of a hand on a ship is a little under its middle, to the right or to the left.
  heel = (id) => { const q = seen.p(id); return { x: q.x + (id === "a1" ? 27 : -32) * seen.z, y: q.y + 37 * seen.z }; };
  // As large as they are drawn there: a rack of hers says how large.
  cargo.set("rack:0", { x: 554, y: 215, r: 12, wide: 26, high: 20 } as Spot & { readonly r: number });
  rests = painted = whole = true;
  try {
    const rows = [["picket"], ["boom", "tick"], ["leastSaid", "boom", "picket"], ["cutter", "boom", "kettle"], ["picket", "loft", "hospital", "boom"], ["tick", "boom", "picket", "bouncer", "tick"]];
    for (const kinds of rows) for (const many of [1, 2]) for (const ribs of [[0], [1], [2], [3], [4], [0, 1, 2, 3, 4]]) for (const held of ribs.length > 1 ? [false] : [false, true]) {
      // The second blow is one that is still loading.
      const acts = (i: number): Act[] => Array.from({ length: many }, (_, n) => (n === 1 ? { t: "load", n: 9 + i, in: 2 } : { t: "shot", n: 4 + i, rib: i }) as Act);
      const s = board({ hand: ["palm:3", "palm:77", "palm:78", "palm", "palm"], foes: kinds.map((kind, i) => ({ kind, pull: 400, acts: acts(i) })), things: ribs.map((rib, i) => ({ kind: "crate", n: 7, in: `a${i}`, rib })), on: held ? { a1: "f1", ...(kinds.length > 1 ? { a2: "f2" } : {}) } : {}, turn: 2 });
      const stage = up(844, 390, true); seen = stage as unknown as typeof seen; seen.hulls = { draw: () => undefined, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined, great: () => false };
      await lies(stage, s); boards++;
      const taken = [...s.things.filter((q) => q.home === null).map(({ id }) => ({ what: "a container", x: seen.p(id).x - seen.crate(id) / 2, y: seen.p(id).y - seen.deep(id) / 2, w: seen.crate(id), h: seen.deep(id) })), ...written.filter((q) => held && (q.s === "77" || q.s === "78")).map((q) => ({ ...q, what: "a grip" }))];
      if (held) expect(taken.length, kinds.join()).toBe(3);
      for (const c of taken) for (const q of seen.icons.filter((i) => s.foes.some((f) => f.id === i.id))) {
        const w = Math.min(q.x + q.w, c.x + c.w) - Math.max(q.x, c.x), h = Math.min(q.y + q.h, c.y + c.h) - Math.max(q.y, c.y);
        if (w > 4 && h > 4) bad.push(`${kinds.join()}, ${many} each, containers over ${ribs.join()}${held ? ", held" : ""}: "${q.says}" of ${q.id} at ${Math.round(q.x)},${Math.round(q.y)} lies ${Math.round(w)}x${Math.round(h)} on ${c.what}`);
      }
      stage.dispose();
    }
  } finally { heel = null; rests = painted = whole = false; cargo.delete("rack:0"); }
  expect(boards).toBeGreaterThan(120);
  expect(bad).toEqual([]);
});

test("in the new look every act of every ship has an icon, and its number is what then comes of it", () => {
  const does_ = (kind: string, act: Act): State => board({ hand: ["palm", "palm"], foes: [{ kind, acts: [act] }, "picket"], crates: 3, on: { a0: "c1" } }), asks_ = (s: State): ReturnType<typeof rules.signs> => rules.signs(s as unknown as Fight, s.foes[0] as unknown as Fight["foes"][number], rules.ends(s as unknown as Fight));
  // Whatever a ship does by itself, also what it comes to only once, and what the fight knows for all of them.
  const own = Object.entries(KINDS).flatMap(([kind, k]) => Object.entries(k.does ?? {}).flatMap(([t, d]) => (d.text === "" || t === "graze" || t === "haul" || t === "sends" ? [] : [[`${kind}: ${t}`, does_(kind, { t, n: 2, always: true })] as const])));
  const all = ([{ t: "call", of: "picket" }, { t: "seize", id: "c0" }, { t: "stick", id: "a1" }, { t: "cut", id: "a0", n: 1 }, { t: "lift" }, { t: "mend", n: 1 }, { t: "light" }, { t: "leave" }] as Act[]).map((a) => [a.t, does_("picket", a)] as const);
  for (const [what, s] of [...own, ...all]) { const { icons, words } = asks_(s); expect(words, what).toBeNull(); expect(icons.length, what).toBeGreaterThan(0); for (const q of icons) expect(ICONS[q.icon], what).toBeDefined(); }
  expect(own.length).toBeGreaterThan(15);
  const at = (s: State, icon: string): unknown => { const q = asks_(s).icons.find((x) => x.icon === icon); return q === undefined ? null : [q.n, q.dots]; }, strikes = (s: State): number => s.foes[0]!.acts.filter((a) => a.t === "shot").length;
  // So many acts are free, and with the first after them there is one blow more.
  let s = step(K, board({ hand: ["palm", "palm", "palm", "palm"], foes: ["thankYouForWaiting"], crates: 6 }), "end").state; const free: unknown[] = [];
  for (const id of ["a0", "a1", "a2"]) { free.push([at(s, "answers"), strikes(s)]); s = step(K, s, keys(K, s).find((k) => k.startsWith(`grab:${id}:c`))!).state; }
  expect([...free, [at(s, "answers"), strikes(s)]]).toEqual([[[2, undefined], 1], [[1, undefined], 1], [[0, undefined], 1], [[0, undefined], 2]]);
  // So many hands go to sleep, and so many let go.
  for (const [kind, icon] of [["lightsOutAtNine", "sleeps"], ["wipeYourFeet", "drops"]] as const) for (const on of [{}, { a0: "f1" }, { a0: "f1", a1: "f1" }] as Readonly<Record<string, string>>[]) {
    let q = board({ hand: ["palm:9", "palm:9"], foes: [kind], crates: 3, on }); q = step(K, q, "end").state; const n = Object.keys(on).length;
    expect(at(q, icon), `${kind}, ${n} hands hold`).toEqual([n, undefined]); expect(rules.ends(q as unknown as Fight).events.filter((e) => e.t === "letgo" && e.why === "made").length, `${kind}, ${n} let go`).toBe(n);
  }
  // Each of the three that Edict forbids, and the one that is the same as out of reach has the icon of that.
  let e = board({ hand: ["palm"], foes: ["weDontDoThatHere"] }); const forbids: unknown[] = []; for (let turn = 1; turn <= 3; turn++, e = step(K, e, "end").state) forbids.push(asks_(e).icons.map((q) => [q.icon, q.dots]));
  expect(forbids).toEqual([[["noThrow", undefined]], [["far", 1]], [["noSqueeze", undefined]]]);
  // The shutter that opens next says so.
  let w = board({ hand: ["palm"], foes: ["everythingInItsPlace"], blood: 70 }); for (let turn = 0; turn < 5; turn++) w = step(K, w, "end").state;
  for (const f of w.foes) if (f.kind === "station") expect(rules.signs(w as unknown as Fight, f as unknown as Fight["foes"][number], rules.ends(w as unknown as Fight)).icons.map((q) => [q.icon, q.dots])).toEqual(f.acts.some((a) => a.t === "load") ? [["block", 1]] : []);
});

// "Having the numbered ring is sufficient for how much grip does it take to catch" (asked for so, 2026-12-23).
test("in the new look the ring with its number says what catches a ship, it fills as hands take hold, and closes in the colour of what is hers", async () => {
  const gold = "#ffe6a3", foes = [{ kind: "picket", hull: 90, acts: [] }], at = (on: Readonly<Record<string, string>>): State => board({ hand: ["palm:4", "palm:9"], foes, on, turn: 2 });
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    rests = painted = whole = true; let clock = 9000;
    const seen = async (s: State): Promise<{ icons: readonly { readonly says: string }[]; words: readonly string[]; colors: ReadonlySet<string>; told: string | undefined }> => {
      const stage = up(w, h, phone), its = stage as unknown as { p(id: string): Spot; radius(id: string): number; icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] };
      await lies(stage, s); frame?.((clock += 200));
      const f = its.p("f1"), r = its.radius("f1"), colors = new Set(rings.filter((q) => Math.hypot(q.x - f.x, q.y - f.y) < 1 && q.r > r).map((q) => q.color)), icons = its.icons.filter((q) => q.id === "f1"), words = written.map((q) => q.s), q = icons.find((i) => /^Grip|^Caught/.test(i.says))!;
      stage.move({ x: q.x + q.w / 2, y: q.y + q.h / 2 }); frame?.((clock += 200)); const told = (asks as unknown as { readonly told: { readonly words: string } } | null)?.told.words; stage.dispose();
      return { icons, words, colors, told };
    };
    const pull = rules.pull(at({}) as unknown as Fight, (at({}) as unknown as Fight).foes[0]!)!, open = await seen(at({})), half = await seen(at({ a0: "f1" })), shut = await seen(at({ a1: "f1" })), where = `${w}`;
    expect(open.words, where).toContain(`${pull}`); expect(open.colors.has(gold), where).toBe(false); expect(open.told, where).toMatch(new RegExp(`^Grip ${pull} catches it\\.`));
    expect(half.words, where).toContain(`4/${pull}`); expect(half.colors.size, `${where}: filled and open`).toBeGreaterThan(open.colors.size); expect(half.colors.has(gold), where).toBe(false); expect(half.told, where).toContain("Your hands have 4 on it.");
    expect(shut.colors.has(gold), where).toBe(true); expect([...shut.colors].some((c) => c === "rgba(235,228,216,.34)"), `${where}: closed`).toBe(false); expect(shut.told, where).toMatch(/^Caught/);
  }
});

// "The red 10/12 beside a caught ship I took for now; it is next turn's" (a stranger who played it, 2026-12-23).
test("in the new look what a hold falls to next turn stands after an arrow behind what it is now, and smaller", async () => {
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    rests = painted = whole = true; const stage = up(w, h, phone), s = board({ hand: ["greatArm:7", "palm:3"], foes: [{ kind: "wrecker", hull: 90, acts: [] }], on: { a0: "f1" }, turn: 1 }); await lies(stage, s);
    const [now, then] = ["7/7", "→6/7"].map((q) => written.find((x) => x.s === q)); expect([now?.s, then?.s], `${w}`).toEqual(["7/7", "→6/7"]); expect(then!.px).toBeLessThan(now!.px); expect(then!.x).toBeGreaterThan(now!.x + now!.w);
    expect(clashes(), `${w}`).toEqual([]); stage.dispose();
  }
});

// Reported 2026-12-24: which wreck would not be paid was not to be seen, held or stowed.
test("in the new look the wreck that somebody aboard keeps has a sign of theirs, held and stowed, and a smaller one that is caught takes it over", async () => {
  const at = (people: readonly string[], more: Readonly<Record<string, string>> = {}): State => board({ hand: ["palm:9", "palm:9", "palm:9"], foes: [{ kind: "greaser", hull: 3, pull: 1, acts: [] }, { kind: "picket", hull: 90, acts: [] }], things: [{ kind: "wreck", n: 40, of: "boom", in: "a1" }, { kind: "wreck", n: 30, of: "pike", in: "a2" }], on: more, cubicles: [0, 1, 2], turn: 2, people });
  for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
    const theirs = async (s: State): Promise<readonly (string | undefined)[]> => {
      rests = painted = whole = true; const stage = up(w, h, phone), its = stage as unknown as { icons: readonly { readonly id: string; readonly says: string }[] }; await lies(stage, s);
      const ids = new Set(its.icons.filter((q) => /^Samira Haddad keeps it if the fight ends with this turn\.$/.test(q.says)).map((q) => q.id)); stage.dispose(); return [...ids].map((id) => s.things.find((x) => x.id === id)?.of ?? s.foes.find((x) => x.id === id)?.kind);
    };
    const s = at(["fatoumata"]), pike = s.things.find((x) => x.of === "pike")!.id;
    expect(await theirs(s), `${w}: held`).toEqual(["pike"]);
    expect(await theirs(step(K, s, `stow:${pike}:1`).state), `${w}: stowed`).toEqual(["pike"]);
    expect(await theirs(at([])), `${w}: without her`).toEqual([]);
    // The greaser breaks as this turn ends, and its wreck is the smallest then: it is no wreck yet, and the sign stands where it is counted.
    expect(await theirs(at(["fatoumata"], { a0: "f1" })), `${w}: a smaller one`).toEqual([undefined]);
  }
});

test("in the new look a hand that has to wait has a dot for the turn, and words only where it is pointed at", async () => {
  rests = painted = whole = true; const stage = up(), its = stage as unknown as { icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[]; hot: string | null }, s = board({ hand: ["palm", "palm"], foes: [{ kind: "picket", hull: 90, acts: [] }], turn: 2 }); Object.assign(s.arms[0]!, { waits: "grab:a0:f1" });
  await lies(stage, s); expect(written.filter((q) => /next turn/i.test(q.s))).toEqual([]); const q = its.icons.find((i) => i.id === "a0")!; expect(q.says).toBe("Holds it next turn.");
  stage.move({ x: q.x + q.w / 2, y: q.y + q.h / 2 }); frame?.(9400); expect(its.hot).toBe("a0"); stage.dispose();
});

// "What is blunt takes the blood at once and leaves no wound" (asked for so, 2026-12-23).
test("in the new look a blow with an edge and a blunt one have a sign each, and of the blunt one nothing stays on her: it pushes her, and what it takes falls into her blood", async () => {
  const has = (icon: "edge" | "block"): boolean => ICONS[icon].every(([d]) => drawn.has(d));
  for (const blunt of [false, true]) {
    rests = painted = whole = true; const stage = up(1728, 934, false, false), told: { readonly struck?: { readonly push?: Spot } | null; readonly wounds?: Readonly<Record<number, number>> }[] = [], s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", rib: 2, n: 9, blunt }] }], blood: 50, turn: 2 }), see = s as unknown as Fight, run = step(K, s, "end"); let t = 0;
    await lies(stage, s); expect([has("edge"), has("block")]).toEqual([!blunt, blunt]);
    const id = `x${see.foes[0]!.id}.0`; expect(rules.tell(see, id)?.now).toContain(blunt ? "takes the blood at once and leaves no wound" : "opens a wound");
    const her = (stage as unknown as { o: { her: { tell: (what: (typeof told)[number]) => void; place: (id: string) => Spot } } }).o.her, was = her.tell; her.tell = (what) => { told.push(what); was(what); };
    stage.show({ see, next: run.state as unknown as Fight, played: { n: 1, key: "end", events: run.events as readonly Ev[] }, clock: () => t, legal: new Set() });
    let falls = 0; for (; t < 3000; t += 16) { frame?.(1000 + t); const low = written.filter((q) => q.s === "9").map((q) => q.y); if (stage.view?.blood === 50) falls = Math.max(falls, ...low); }
    const pushed = told.flatMap((q) => (q.struck?.push === undefined ? [] : [q.struck.push])), back = her.place;
    expect(pushed.length, "pushes").toBe(blunt ? 1 : 0); if (blunt) { expect(Math.hypot(pushed[0]!.x, pushed[0]!.y)).toBeCloseTo(1); expect(pushed[0]!.y, "away from the ship").toBeGreaterThan(0); }
    expect(told.some((q) => q.wounds !== undefined), "opens").toBe(!blunt); expect(falls > back("rib:2").y, "falls to her blood").toBe(blunt); expect(stage.view?.blood).toBe(blunt ? 41 : 50);
    stage.dispose();
  }
});

// A container before a heavy blow looked like an answer to it: 23 stood on her as before, and the way of the blow ended at the container (asked for so, 2026-12-24).
test("in the new look a bay says beforehand what gets past what is held before it, and the wound lies there already as it will be, closed", async () => {
  const lay = async (n: number, crate: boolean, blunt = false): Promise<{ readonly on: readonly string[]; readonly comes: readonly number[] }> => {
    rests = painted = whole = true; const stage = up(1728, 934, false, false), s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 90, acts: [{ t: "shot", rib: 2, n, blunt }] }], ...(crate ? { things: [{ kind: "crate", n: 7, rib: 2, in: "a0" }] } : {}), blood: 50, turn: 2 }), her = (stage as unknown as { o: { her: { tell: (what: { readonly comes?: readonly number[] }) => void; place: (id: string) => Spot } } }).o.her, was = her.tell; let comes: readonly number[] = [];
    her.tell = (what) => { comes = what.comes ?? comes; was(what); }; await lies(stage, s); const bay = her.place("blows:2"), on = written.filter((q) => q.px === 25 && Math.hypot(q.x + q.w / 2 - bay.x, q.y - bay.y) < 70).map((q) => q.s); stage.dispose(); return { on, comes };
  };
  expect(await lay(23, false)).toEqual({ on: ["23"], comes: [0, 0, gape(23), 0, 0] });
  expect(await lay(23, true)).toEqual({ on: ["16"], comes: [0, 0, gape(16), 0, 0] });
  expect(await lay(7, true), "a container is a whole answer to 7").toEqual({ on: [], comes: [0, 0, 0, 0, 0] });
  expect(await lay(23, true, true), "a blunt one leaves no wound").toEqual({ on: ["16"], comes: [0, 0, 0, 0, 0] });
});

// A 16 was written smaller than a 7, and the arrow at her blood went from 54 to 57 far from the hand that did it (asked for so, 2026-12-24).
test("in the new look a wound of two figures is written as large as one of one, and a hand laid on it is answered by its number and by the arrow at her blood, once", async () => {
  rests = painted = whole = true; const stage = up(1728, 934, false, false), s = board({ hand: ["palm"], foes: [{ kind: "picket", hull: 90, acts: [] }], wounds: { 1: 16, 3: 7 }, blood: 60, turn: 2 }); let t = 1000;
  await lies(stage, s); const bleeds = (stage as unknown as { o: { her: { place: (id: string) => Spot } } }).o.her, big = (says: string, rib?: number): number => { const at = rib === undefined ? null : bleeds.place(`bleeds:${rib}`); return written.find((q) => q.s === says && (at === null || Math.hypot(q.x + q.w / 2 - at.x, q.y - at.y) < 40))?.px ?? 0; };
  for (let i = 0; i < 60; i++) frame?.((t += 40));
  const wound = big("16", 1), arrow = big("→37"); expect(wound).toBeGreaterThan(0); expect(big("7", 3)).toBe(wound); expect(arrow).toBeGreaterThan(0);
  const run = step(K, s, "grab:a0:w1"); stage.show({ see: run.state as unknown as Fight, next: run.state as unknown as Fight, played: null, clock: () => null, legal: new Set() });
  let most = [0, 0]; for (let i = 0; i < 10; i++) { frame?.((t += 40)); most = [Math.max(most[0]!, big("13", 1)), Math.max(most[1]!, big("→40"))]; }
  expect(most[0], "the wound answers").toBeGreaterThan(1.2 * wound); expect(most[1], "and the arrow").toBeGreaterThan(1.2 * arrow);
  for (let i = 0; i < 60; i++) frame?.((t += 40)); expect([Math.round(big("13", 1)), Math.round(big("→40"))]).toEqual([Math.round(wound), Math.round(arrow)]);
  stage.dispose();
});

// Beginners caught a ship and let the blow of the next one go by it (asked for so, 2026-12-24).
test("in the new look a ship she holds hangs loose and swings while a blow gets into her that it could stand before, and is still where it stands before that, and where nothing gets in", async () => {
  const swings = async (blow: number, rib: number | null): Promise<number> => {
    rests = painted = whole = true; const stage = up(1728, 934, false, false), s = board({ hand: ["palm:4", "palm:4"], foes: [{ kind: "picket", acts: [] }, { kind: "picket", acts: blow > 0 ? [{ t: "shot", rib: 2, n: blow }] : [] }], on: { a0: "f1", a1: "f1" }, turn: 2 }), at = stage as unknown as { p(id: string): Spot }; if (rib !== null) { s.foes[0]!.rib = rib; Object.assign(s.foes[0] as object, { stands: true }); }
    await lies(stage, s); let t = 1000; const xs: number[] = []; for (let i = 0; i < 200; i++) { frame?.((t += 40)); if (i > 40) xs.push(at.p("f1").x); } stage.dispose(); return Math.max(...xs) - Math.min(...xs);
  };
  const [still, loose, stands, elsewhere] = [await swings(0, null), await swings(9, null), await swings(9, 2), await swings(9, 0)];
  expect(still).toBeLessThan(2); expect(loose).toBeGreaterThan(25); expect(stands).toBeLessThan(2); expect(elsewhere, "before a bay that nothing strikes, a little").toBeGreaterThan(12);
});

// "Hammers rain, edges stab" (asked for so, 2026-12-23): many small blows are one sign at the ship and one number at each bay, and fall one after the other while one blow would.
test("in the new look a ship that strikes many bays says so once, each bay says what comes to it once, and all of it falls in the time of one blow", async () => {
  const shot = (rib: number, n: number, blunt = true): Act => ({ t: "shot", rib, n, blunt }), one = [{ kind: "wrecker", hull: 90, acts: [shot(3, 4)] }], many = [{ kind: "wrecker", hull: 90, acts: [shot(3, 4), shot(0, 4), shot(4, 4), shot(1, 4)] }], blood = 50;
  rests = painted = whole = true; const stage = up(1728, 934, false, false), s = board({ hand: ["palm"], foes: [...many, { kind: "tagalong", hull: 90, acts: [shot(3, 3), shot(2, 3)] }, { kind: "picket", hull: 90, acts: [shot(2, 11, false)] }], blood, turn: 2 }), see = s as unknown as Fight, its = stage as unknown as { icons: readonly { readonly id: string; readonly says: string }[]; incoming: ReadonlyMap<string, Spot> };
  await lies(stage, s); const how = (n: string): number => written.filter((q) => q.s === n && /* what it takes to catch a ship is smaller, and the wound to come larger */ q.px === 25).length;
  // At the ships: 4, 3 and 11. At her bays: 4, 4, 11 beside 3, 7 and 4.
  expect([how("4"), how("3"), how("11"), how("7")]).toEqual([4, 2, 2, 1]); expect(its.incoming.get("xf1.0")).toEqual(its.incoming.get("xf2.0"));
  expect(its.icons.filter((q) => q.id === "f1" && q.says.startsWith("Strikes")).map((q) => q.says)).toEqual(["Strikes four bays for 4 each. What gets through takes the blood at once and leaves no wound."]);
  expect(rules.tell(see, "f1")?.now?.match(/What gets through/g), "told once").toHaveLength(1);
  stage.dispose();
  const played = (foes: typeof many): { readonly ms: number; readonly events: readonly Ev[]; readonly falls: readonly { readonly at: number; readonly e: Ev }[] } => { const events = step(K, board({ hand: ["palm"], foes, blood, turn: 2 }), "end").events as readonly Ev[], { list, ms } = beats(events); return { ms, events, falls: list.map(({ at, e }) => ({ at, e })) }; };
  const all = played(many), hits = all.falls.filter(({ e }) => e.t === "batter"), lost = all.falls.filter(({ e }) => e.t === "bleed");
  expect(hits.map(({ e }) => e.rib)).toEqual([0, 1, 3, 4]); expect(hits.slice(1).every(({ at }, i) => at > hits[i]!.at)).toBe(true); expect(hits.at(-1)!.at - hits[0]!.at).toBeLessThan(400);
  expect(lost.map(({ e }) => e.n), "her blood goes once").toEqual([16]); expect(all.ms - played(one).ms, "hardly longer than one blow").toBeLessThan(450);
});

// "The announced 7 lies half over the flying missile with its own 7" (asked for so, 2026-12-23).
test("in the new look the missiles a ship is about to let go are one sign at it, nothing of them lies where others fly already, and their bays light up while it is pointed at", async () => {
  rests = painted = whole = true; const lob = (rib: number): Act => ({ t: "lob", rib, n: 6, blunt: true }), ribs = [0, 2, 4], s = board({ hand: ["palm"], foes: [{ kind: "tagalong", hull: 90, acts: ribs.map(lob) }], things: ribs.map(() => ({ kind: "shell" as const, n: 7 })), blood: 50, turn: 2 }), see = s as unknown as Fight; s.things.forEach((q, i) => { Object.assign(q, { land: ribs[i], left: null, memo: { blunt: 1 } }); });
  const stage = up(1440, 800, false, false), its = stage as unknown as { icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[]; hot: string | null; ways: readonly unknown[] }; await lies(stage, s);
  const her = (stage as unknown as { o: { her: { tell: (what: { readonly lights?: Readonly<Record<string, number>> }) => void } } }).o.her, was = her.tell; let lit: readonly string[] = []; her.tell = (what) => { if (what.lights !== undefined) lit = Object.keys(what.lights).filter((q) => q.startsWith("rib:")).sort(); was(what); };
  expect([written.filter((q) => q.s === "6").length, written.filter((q) => q.s === "7").length], "one number of theirs, and one on each that flies").toEqual([1, 3]);
  const sign = its.icons.find((q) => q.id === "f1" && q.says.startsWith("Lets"))!, before = its.ways.length; expect(sign.says).toBe("Lets three missiles of 6 go, each at another bay. They land next turn. What gets through takes the blood at once and leaves no wound."); expect(rules.tell(see, "f1")?.now?.match(/Lets/g), "told once").toHaveLength(1);
  expect(lit).toEqual([]); stage.move({ x: sign.x + sign.w / 2, y: sign.y + sign.h / 2 }); frame?.(9400); frame?.(9416);
  expect(its.hot).toBe("f1"); expect(lit).toEqual(ribs.map((r) => `rib:${r}`)); expect(its.ways.length).toBe(before + 3); stage.dispose();
  // They leave it one after the other, in a fifth of a second.
  const { list } = beats(step(K, s, "end").events as readonly Ev[]), goes = list.filter(({ e }) => e.t === "lob").map(({ at }) => at); expect(goes).toHaveLength(3); expect(goes[1]! - goes[0]!).toBeGreaterThan(60); expect(goes[2]! - goes[0]!).toBeLessThan(260);
});

// It sank a little where it hung, burst up there, and its number stood on her roof a moment later (asked for so, 2026-12-23).
test("a missile that lands goes down into its bay, faster and faster, and bursts there with its blow; several land one close after another", async () => {
  rests = painted = whole = true; const ribs = [0, 2, 4], s = board({ hand: ["palm"], foes: [{ kind: "greaser", hull: 90, acts: [] }], things: ribs.map(() => ({ kind: "shell" as const, n: 7 })), blood: 60, turn: 2 }), see = s as unknown as Fight; s.things.forEach((q, i) => { Object.assign(q, { land: ribs[i], left: null, by: "f1", memo: { blunt: 1 } }); });
  const stage = up(1440, 800, false, false), its = stage as unknown as { p(id: string): Spot; view: Fight }; await lies(stage, s); const done = step(K, s, "end"), next = done.state as unknown as Fight, ids = s.things.map((q) => q.id), from = ids.map((id) => ({ ...its.p(id) })), way = new Map<string, Spot[]>(), gone: number[] = [];
  let clock = 0, t = 9000; stage.show({ see, next, played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => clock, legal: new Set() });
  for (; clock < 1500 && gone.length < 3; clock += 16) { frame?.((t += 16)); ids.forEach((id, i) => { if (its.view.things.some((q) => q.id === id)) way.set(id, [...(way.get(id) ?? []), { ...its.p(id) }]); else gone[i] ??= clock; }); }
  ids.forEach((id, i) => {
    const all = way.get(id)!, end = all.at(-1)!, roof = stage.dents(ribs[i]!), far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y), whole = far(from[i]!, roof), steps = all.map((p, k) => (k === 0 ? 0 : far(p, all[k - 1]!))), last = steps.slice(-8);
    expect(far(end, roof), "it is there when it bursts").toBeLessThan(0.2 * whole); expect(last.at(-1)!, "faster and faster").toBeGreaterThan(1.5 * last[0]!);
  });
  expect(gone[2]! - gone[0]!).toBeLessThan(300); stage.dispose();
});

// "One swing along her side that lands in each bay in turn, not one swing for the first. Strewn: each its own" (asked for so, 2026-12-23).
test("blows on bays side by side are one swing along her, that lands in each of them in turn; strewn ones are each its own", () => {
  const told = (ribs: readonly number[]): readonly Ev[] => ribs.map((rib) => ({ t: "wound", by: "f1", rib, n: 5 })), of = (ribs: readonly number[]): readonly (readonly [number, boolean])[] => { const { events, sweeps } = gathered(told(ribs)); return events.map((e) => [e.rib as number, sweeps.has(e)]); };
  expect(of([1, 2, 3])).toEqual([[1, false], [2, true], [3, true]]); expect(of([3, 0, 2])).toEqual([[0, false], [2, false], [3, false]]);
});

// "Its place among the ships is kept: there stands its outline, far back, small and unlit, coming nearer with each turn" (asked for so, 2026-12-23).
test("in the new look a ship that comes later stands far back as an outline, says when it comes where it is pointed at, and is in its place with all its light in half a second", async () => {
  rests = painted = whole = true; const stage = up(1440, 800, false, false), its = stage as unknown as { p(id: string): Spot; home: ReadonlyMap<string, Spot>; hulls: unknown; hot: string | null; radius(id: string): number }; let hulls: readonly Hull[] = [];
  const at = (s: object): Fight => s as Fight, far = { ...board({ hand: ["palm"], foes: [{ kind: "greaser", hull: 90 }], blood: 70, turn: 2 }), comes: [{ kind: "wrecker", in: 2, slot: 1 }] }, late = (): Hull | undefined => hulls.find((q) => q.kind === "wrecker");
  await lies(stage, far); its.hulls = { draw: (all: readonly Hull[]) => { hulls = all; }, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined };
  let t = 9000; const runs = (ms: number): void => { for (const end = t + ms; t < end; ) frame?.((t += 16)); }; runs(400);
  const small = late()!; expect([small.late?.dark, small.aims, small.r < 0.5 * its.radius("f1")]).toEqual([1, null, true]); expect(Math.abs(its.p("late1").x - its.p("f1").x)).toBeGreaterThan(200);
  stage.move({ ...its.p("late1") }); runs(64); expect(its.hot).toBe("late1"); expect(rules.tell(at(far), "late1")?.now).toContain("Comes in 2 turns."); expect(rules.tell(at(far), "late1")?.title).toBe(rules.who("wrecker")); stage.move({ x: 4, y: 790 });
  const next = step(K, far, "end").state; expect(next.comes?.[0]?.in).toBe(1); stage.show({ see: at(next), next: at(next), played: null, clock: () => null, legal: new Set(keys(K, next, true)) }); runs(1600);
  expect(late()!.r, "nearer").toBeGreaterThan(1.2 * small.r); const old = { ...its.home.get("f1")! };
  // It comes.
  const done = step(K, next, "end"), last = done.state, id = last.foes[1]!.id, { list } = beats(done.events as readonly Ev[]), when = (...kinds: readonly string[]): number => Math.max(...list.filter((b) => kinds.includes(b.e.t)).map((b) => b.at)); expect(when("enter") - when("wound", "batter", "block"), "not under the last blow").toBeGreaterThanOrEqual(499); let clock = 0; stage.show({ see: at(next), next: at(last), played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => clock, legal: new Set() });
  let set: number | null = null, there: number | null = null; for (let ms = 0; ms < 9000 && there === null; ms += 16) { clock += 16; runs(16); const q = late(); if (q?.id === id) { set ??= ms; if (q.late === undefined || q.late.dark === 0) if (Math.hypot(q.at.x - its.home.get(id)!.x, q.at.y - its.home.get(id)!.y) < 8) there = ms; } }
  expect(there! - set!, "in its place, lit").toBeLessThan(600); for (; stage.busy && clock < 12000; clock += 16) runs(16); stage.show({ see: at(last), next: at(last), played: null, clock: () => null, legal: new Set(keys(K, last, true)) }); runs(1200);
  expect([late()!.late, Math.round(late()!.r)]).toEqual([undefined, Math.round(its.radius(id))]); expect(Math.abs(its.home.get("f1")!.x - old.x), "nobody gives way to it").toBeLessThan(6);
  // Nobody is there for a moment, and the fight goes on.
  const nobody = { ...far, foes: [] }; stage.show({ see: at(nobody), next: at(nobody), played: null, clock: () => null, legal: new Set(keys(K, nobody, true)) }); runs(400); expect([hulls.length, stage.busy]).toEqual([1, false]);
  stage.dispose();
});

// "A ready blow has to be seen on turn 1 without pointing: the outline carries the same sign and number a ship on the board carries, beside its dots; nothing for ships that are not ready" (asked for so, 2026-12-24).
test("in the new look the outline of a ship that comes with its blow ready shows that blow with its number, as it then lands; every other outline shows only when it comes", async () => {
  rests = painted = whole = true;
  try {
    for (const [w, h, phone, least] of [[1728, 934, false, 16], [844, 390, true, 14]] as const) {
      const far = { ...board({ hand: ["palm"], foes: [{ kind: "greaser", hull: 90 }], blood: 70, turn: 1 }), comes: [{ kind: "ram", in: 2, slot: 1, ready: true as const }, { kind: "ram", in: 2, slot: 2 }] }, stage = up(w, h, phone);
      const its = stage as unknown as { icons: readonly (Spot & { readonly h: number; readonly id: string; readonly says: string })[] }; await lies(stage, far); frame?.(9400);
      const next = step(K, far, "end").state, blow = step(K, next, "end").state.foes.find((f) => f.kind === "ram" && f.slot === 1)!.acts[0]!, see = far as unknown as Fight;
      expect([rules.ready(see, 1)?.n, rules.ready(see, 1)?.blunt, rules.ready(see, 2)]).toEqual([blow.n, true, null]);
      expect(written.filter((q) => q.s === `${blow.n}`), `${w}: once, on the one that is ready`).toHaveLength(1);
      const sign = its.icons.find((q) => q.id === "late1")!; expect(sign.says).toMatch(new RegExp(`^Comes in 2 turns\\. .*\\b${blow.n}\\b`)); expect(its.icons.some((q) => q.id === "late2" && q.says !== "")).toBe(false);
      expect(sign.h, `${w}: large enough to read`).toBeGreaterThanOrEqual(least); stage.dispose();
    }
  } finally { rests = painted = whole = false; }
});

// The lines of what it strikes with ran down over its other sign and over its hull (found 2026-12-24).
test("in the new look what is said of a ship that stands before a bay stands apart, however many lines it strikes in", async () => {
  rests = painted = whole = true; const on: string[] = [];
  try {
    for (const hard of [false, true]) for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
      const s = board({ hand: ["palm:13", "palm:13"], foes: ["wipeYourFeet"], on: { a0: "f1", a1: "f1" }, lights: 20, hits: 1.69, turn: 2, hard }); s.foes[0]!.rib = 3; Object.assign(s.foes[0]!, { stands: true });
      const stage = up(w, h, phone), its = stage as unknown as { icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] }; await lies(stage, s); frame?.(9400);
      const own = its.icons.filter((q) => q.id === "f1" && q.w > 0); expect(own.length, "there is more than one to say").toBeGreaterThan(1);
      on.push(...clashes().map((x) => `${w} ${hard}: ${x}`), ...own.flatMap((a, i) => own.slice(0, i).flatMap((b) => { const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); return x > 1 && y > 0.25 * Math.min(a.h, b.h) ? [`${w} ${hard}: "${a.says.slice(0, 40)}" and "${b.says.slice(0, 40)}" at ${Math.round(a.x)},${Math.round(a.y)}`] : []; })));
      stage.dispose();
    }
  } finally { rests = painted = whole = false; }
  expect(on).toEqual([]);
});

// Asked for so, 2026-12-25: nothing on the board said that the others of the row can't be hurt any more this turn.
test("in the turn one of the Rank's row breaks each of the others says on Hard that nothing hurts it, clear of its count, and it is gone the turn after; on Regular the next one can be hurt", async () => {
  const limits = (s: State): readonly unknown[] => s.foes.map((f) => rules.signs(s as unknown as Fight, f as unknown as Fight["foes"][number], rules.ends(s as unknown as Fight)).icons.filter((q) => q.icon === "limits").map((q) => q.n));
  rests = painted = whole = true;
  try {
    for (const hard of [false, true]) {
      const s = board({ hand: ["palm", "sling", "palm:6"], crates: 3, foes: [{ kind: "turretA", hull: 1 }, "turretB", "turretC", "knowYourStation"], on: { a2: "f2" }, turn: 2, hard });
      expect(limits(s), "before one breaks").toEqual([[], [], [], []]);
      const broken = step(K, step(K, s, "grab:a1:c0").state, "throw:c0:f1").state; expect(broken.foes).toHaveLength(3);
      expect(limits(broken), `hard: ${hard}`).toEqual(hard ? [[0], [0], [0]] : [[], [], []]);
      expect(limits(step(K, broken, "end").state).flat(), "the turn after").toEqual([]);
      if (hard) for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
        const stage = up(w, h, phone), its = stage as unknown as { icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] }; await lies(stage, broken); frame?.(9400);
        expect(broken.foes.filter((f) => its.icons.some((q) => q.id === f.id && /^Can't be hurt this turn/.test(q.says))).map((f) => f.id), `${w}`).toEqual(broken.foes.map((f) => f.id));
        expect(clashes(), `${w}`).toEqual([]); stage.dispose();
      }
    }
  } finally { rests = painted = whole = false; }
});

// Asked for so, 2026-12-25: on a phone the ring was one pixel wide, red on pink, and half behind her back.
test("in the new look the ring on a hand that a ship goes for stands round the hand as it is drawn, wide enough to see and with a dark edge", async () => {
  rests = painted = whole = true;
  try {
    for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
      const s = board({ hand: ["palm:3", "palm:2", "palm:2"], foes: ["lightsOutAtNine"], on: { a0: "f1", a1: "f1", a2: "f1" }, turn: 3, hard: true }), goes = s.foes[0]!.acts.flatMap((x) => (x.t === "snuff" && x.id !== undefined ? [x.id] : [])); expect(goes).toHaveLength(2);
      const stage = up(w, h, phone), its = stage as unknown as { drawn: ReadonlyMap<string, { readonly palm: Spot }> }; await lies(stage, s); frame?.(9400); frame?.(9416);
      const red = rings.filter((q) => q.color === C.hurt); expect(red, `${w}`).toHaveLength(2);
      for (const id of goes) { const { palm } = its.drawn.get(id)!; expect(red.some((q) => Math.hypot(q.x - palm.x, q.y - palm.y) < 2), `${w}: ${id}`).toBe(true); }
      for (const q of red) { expect(q.wide, `${w}`).toBeGreaterThanOrEqual(2); expect(rings.some((o) => o !== q && o.color !== C.hurt && o.x === q.x && o.y === q.y && o.r === q.r && o.wide > q.wide), `${w}: a dark edge`).toBe(true); }
      stage.dispose();
    }
  } finally { rests = painted = whole = false; }
});

test("in the new look what drifts, comes loose or is not paid for says it by an icon, and in words where it is pointed at", async () => {
  const foes = [{ kind: "picket", hull: 90, acts: [] }], hand = ["palm:9", "palm:9"], wreck = { kind: "wreck" as const, of: "boom", n: 9 };
  const open = board({ hand, foes, crates: 3, things: [wreck], turn: 2 }), it = open.things.find((q) => q.kind === "wreck")!.id, held = { hand, foes, crates: 3, things: [wreck], on: { a0: "c2", a1: it }, turn: 2 };
  const cases = [["drifts", open, it], ["not paid", board({ ...held, people: ["fatoumata"] }), null], ["loose", board({ hand: ["palm:1", "palm"], foes, crates: 3, on: { a0: "c0" }, turn: 2 }), "c0"]] as const;
  const says: Record<string, readonly string[]> = {}, words: string[] = []; let clock = 9000; rests = painted = whole = true;
  try {
    for (const [name, s, id] of cases) {
      const stage = up(), seen = stage as unknown as { icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string })[] };
      await lies(stage, s); frame?.((clock += 200));
      words.push(...written.filter((q) => /[a-z]{2}/i.test(q.s)).map((q) => `${name}: "${q.s}"`));
      const own = seen.icons.filter((q) => (id === null ? s.things.some((x) => x.id === q.id) : q.id === id)); says[name] = own.map((q) => q.says);
      for (const q of own) { stage.move({ x: q.x + q.w / 2, y: q.y + q.h / 2 }); frame?.((clock += 200)); expect((asks as unknown as { readonly told: { readonly words: string } } | null)?.told.words, name).toBe(q.says); }
      stage.dispose();
    }
  } finally { rests = painted = whole = false; }
  expect(words).toEqual([]);
  expect(says["drifts"]!.some((q) => q.startsWith("Drifts off"))).toBe(true);
  expect(says["not paid"]).toContain("Samira Haddad keeps it if the fight ends with this turn.");
  expect(says["loose"]).toContain("Comes loose as this turn ends.");
});

// What it takes to catch a ship was 12 pixels high at 1280 x 692, a large ship's name lay on a hand's, and a yellow note on "can't be caught" (2026-12-23).
test("on a desk no word of a fight has letters under 14 pixels, nor under 16 in a window 934 high; none lies on another, and no note on any", async () => {
  const kinds = Object.keys(KINDS).filter((k) => !["everythingInItsPlace", "station", "cable", "sentence", "glasshouse", "lightsOutAtNine"].includes(k) && !k.startsWith("turret")), some = ["palm", "greatArm", "sling", "seam", "palm+own", "greatArm+metal", "sling"], note = [{ w: 250, h: 80 }, { w: 196, h: 104 }, { w: 174, h: 126 }] as const;
  const rows = kinds.flatMap((_, i) => (i % 3 === 0 ? [{ foes: kinds.slice(i, i + (i % 2 === 0 ? 3 : 4)), hands: 5 + ((i / 3) % 3), stuck: null as number | null, on: {} as Readonly<Record<string, string>> }] : []));
  const wrong = new Set<string>(); let clock = 1000, notes = 0, asked = 0;
  let seen!: { p(id: string): Spot; radius(id: string): number; z: number; hulls: unknown };
  // A hand on a ship has its number on its wrist, as the arm is drawn: below its palm, on the side of her body.
  heel = (id) => { const q = seen.p(id); return { x: q.x - 24 * seen.z, y: q.y + 62 * seen.z }; };
  rests = painted = whole = true;
  try {
    for (const [w, h, least] of [[1280, 692, 14], [1366, 768, 14], [1440, 900, 14], [1728, 934, 16], [1920, 1080, 16]] as const) for (const { foes, hands, stuck, on, cards = some } of [...rows,
      // It hangs over all of her, and is always alone.
      { foes: ["sentence"], hands: 7, stuck: null, on: {} }, { foes: ["sentence"], hands: 7, stuck: null, on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1" } },
      // A ship clings to each of six hands in turn, three others over it.
      ...[0, 1, 2, 3, 4, 5].map((stuck) => ({ foes: ["bumboat", "tagalong", "picket", "limpet"], hands: 6, stuck, on: {} })),
      // Six hands on one ship, two others beside it; and the great one with two.
      { foes: ["monitor", "picket", "cutter"], hands: 6, stuck: null, on: { a0: "f1", a1: "f1", a2: "f1", a3: "f1", a4: "f1", a5: "f1" } }, { foes: ["usualChannels", "cutter", "cutter"], hands: 7, stuck: null, on: {} }, { foes: ["usualChannels", "cutter"], hands: 7, stuck: null, on: { a0: "f1", a1: "f1", a2: "f1" } },
      // Resting hands that step aside for three that reach, each by another way: "Ram Head" and "Ship Hook" ran into one another.
      ...["f1", "f2", "f3"].map((id) => ({ foes: ["picket", "picket", "picket"], hands: 7, stuck: null, cards: ["pinkie", "seam", "palm", "coatHooks", "bootScraper", "coldHands", "coatHooks"], on: { a0: "w3", a1: id, a2: id, a5: id } })),
      // Lights Out At Nine is always alone, too: its line lay on the blow of a ship that never comes with it.
      { foes: ["lightsOutAtNine"], hands: 7, stuck: null, on: {} }, { foes: ["lightsOutAtNine"], hands: 7, stuck: null, on: { a0: "f1", a1: "f1" } },
      // The Glasshouse is always alone as well: the number on its pane, those beside it, and three hands on it.
      { foes: ["glasshouse"], hands: 7, stuck: null, on: {} }, { foes: ["glasshouse"], hands: 7, stuck: null, on: { a0: "f1", a1: "f1", a2: "f1" } }] as readonly { readonly foes: readonly string[]; readonly hands: number; readonly stuck: number | null; readonly on: Readonly<Record<string, string>>; readonly cards?: readonly string[] }[]) {
      const s = board({ hand: cards.slice(0, hands), deck: ["palm", "palm", "palm"], gone: ["palm"], foes, on, crates: 4, turn: 8, lights: 13, wounds: { 2: 4, ...(cards === some ? {} : { 3: 6 }) }, things: [{ kind: "wreck", n: 5, of: "picket" }] }), stage = up(w, h); seen = stage as unknown as typeof seen;
      if (stuck !== null) s.arms[stuck]!.stuck = "f4";
      seen.hulls = { draw: () => undefined, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined, great: (kind: string) => kind === "usualChannels" };
      { const { under } = lying(w, h), along = (x: number): boolean => x > 0.2 * w && x < 0.8 * w; herBack.at = (x) => (along(x) ? under(x).y : null); herBack.belly = (x) => (along(x) ? under(x).y + 0.12 * w : null); }
      /* As for somebody who has used the keys: each hand shows its own (the key 2 lay on the 3 of a hand that was dragged by it, 2026-12-24). */ stage.pick(99);
      await lies(stage, s);
      const looks = (when: string): void => { const where = `${w}, ${foes.join()}${stuck === null ? "" : `, on hand ${stuck}`}, ${when}`; for (const q of written) if (q.px < least - 0.01) wrong.add(`${where}: "${q.s}" is ${q.px.toFixed(1)} high`); for (const c of clashes()) wrong.add(`${where}: ${c}`); written.forEach((a, i) => { for (const b of written.slice(0, i)) if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 4) wrong.add(`${where}: "${b.s}" touches "${a.s}" at ${Math.round(a.x)},${Math.round(a.y)}`); }); };
      looks("at rest");
      // A note about anything lies on no word, no hand, no ship and not in the row of what blocks: one lay on her hanging hands (2026-12-23).
      const row = rowIn({ w, h }), { under } = lying(w, h), palms = s.arms.map((a) => ({ ...seen.p(a.id), r: stage.palm(a.id) })), ships = s.foes.map((f) => ({ ...seen.p(f.id), r: seen.radius(f.id) }));
      for (const about of [...s.foes.map((f) => f.id), ...s.arms.map((a) => a.id), "w0", "w2", "w4"]) {
        asked++; const n = stage.notes({ ...seen.p(about), r: 0 }, note, null); if (n === null) continue; notes++; const size = note[n.nth]!, on = `${w}, ${foes.join()}: a note about ${about} lies`;
        for (const q of written) if (Math.min(n.x + size.w, q.x + q.w) - Math.max(n.x, q.x) > 1 && Math.min(n.y + size.h, q.y + q.h) - Math.max(n.y, q.y) > 1) wrong.add(`${on} on "${q.s}"`);
        for (const [what, all] of [["a hand", palms], ["a ship", ships]] as const) if (all.some((q) => Math.hypot(Math.max(n.x - q.x, 0, q.x - n.x - size.w), Math.max(n.y - q.y, 0, q.y - n.y - size.h)) < q.r)) wrong.add(`${on} on ${what}`);
        if (n.x < 0.8 * w && n.x + size.w > 0.2 * w) { if (n.y < row.bottom && n.y + size.h > row.top) wrong.add(`${on} in the row`); const back = under(Math.max(0.2 * w, n.x)).y; if (n.y < back + 0.1 * w && n.y + size.h > back + 0.02 * w) wrong.add(`${on} on her`); }
      }
      // One hand after another is pointed at.
      if (w === 1280 || w === 1728) { for (const a of s.arms) if (a.on === null && a.stuck === null) { stage.move({ ...seen.p(a.id) }); for (let t = 0; t < 4; t++) frame?.((clock += 200)); looks(`${a.id} pointed at`); } stage.move({ x: 4, y: h - 4 }); for (let t = 0; t < 3; t++) frame?.((clock += 200)); }
      const from = { ...seen.p("a0") }; if (w !== 1366 && w !== 1920) { stage.down(from); for (const to of ["f1", "f2", "w2"]) if (stage.busy === false && s.arms[0]!.on === null) { const at = { ...seen.p(to) }; stage.move({ x: (from.x + at.x) / 2, y: (from.y + at.y) / 2 }); stage.move(at); for (let t = 0; t < 3; t++) frame?.((clock += 200)); looks(`a hand over ${to}`); } stage.cancel(); }
      stage.dispose();
    }
  } finally { rests = painted = whole = false; heel = null; herBack.at = herBack.belly = () => null; }
  expect([...wrong]).toEqual([]);
  // And nearly always there is a place for it.
  expect(notes / asked).toBeGreaterThan(0.95);
});

// At 844 by 390 and at 1180 by 820 no line found room at all, because none may stand in her column and the narrowest was 174 wide (2026-12-24).
test("in a small window what is said in a fight finds room as well, on no word, no hand, no ship and not on her", async () => {
  const wrong = new Set<string>(); let notes = 0, asked = 0, seen!: { p(id: string): Spot; radius(id: string): number; z: number };
  heel = (id) => { const q = seen.p(id); return { x: q.x - 24 * seen.z, y: q.y + 62 * seen.z }; }; rests = painted = whole = true;
  try {
    for (const [w, h, phone] of [[844, 390, true], [1024, 768, false], [1180, 820, false]] as const) for (const [foes, hands, on] of [[["picket"], 3, {}], [["picket", "picket"], 5, { a0: "f1" }], [["picket", "cutter", "monitor"], 5, {}], [["greaser", "picket"], 4, { a1: "w2" }]] as readonly (readonly [readonly string[], number, Readonly<Record<string, string>>])[]) {
      const s = board({ hand: ["palm", "greatArm", "palm", "sling", "palm"].slice(0, hands), foes, on, crates: 6, turn: 2, wounds: { 2: 4 } }), stage = phone ? up(w, h, true) : up(w, h); seen = stage as unknown as typeof seen;
      const { under } = lying(w, h), along = (x: number): boolean => x > 0.2 * w && x < 0.8 * w; herBack.at = (x) => (along(x) ? under(x).y : null); herBack.belly = (x) => (along(x) ? under(x).y + 0.12 * w : null); await lies(stage, s);
      // As many lines as sixty letters need in each width, as they are written there.
      const note = [250, 196, 174, 150, 128, 112].map((wide) => (phone ? { w: wide, h: 11 + 17 * Math.ceil((60 * 7.2) / (wide - 22)) } : { w: wide, h: 15 + 22 * Math.ceil((60 * 9.2) / (wide - 30)) }));
      const palms = s.arms.map((a) => ({ ...seen.p(a.id), r: stage.palm(a.id) })), ships = s.foes.map((f) => ({ ...seen.p(f.id), r: 0.5 * seen.radius(f.id) }));
      for (const about of [...s.foes.map((f) => f.id), ...s.arms.map((a) => a.id), "w0", "w2"]) {
        asked++; const n = stage.notes({ ...seen.p(about), r: 0 }, note, null); if (n === null) continue; notes++; const size = note[n.nth]!, on = `${w}, ${foes.join()}: a line about ${about} lies`;
        for (const q of written) if (Math.min(n.x + size.w, q.x + q.w) - Math.max(n.x, q.x) > 1 && Math.min(n.y + size.h, q.y + q.h) - Math.max(n.y, q.y) > 1) wrong.add(`${on} on "${q.s}"`);
        for (const [what, all] of [["a hand", palms], ["a ship", ships]] as const) if (all.some((q) => Math.hypot(Math.max(n.x - q.x, 0, q.x - n.x - size.w), Math.max(n.y - q.y, 0, q.y - n.y - size.h)) < q.r)) wrong.add(`${on} on ${what}`);
        if (n.x < 0.8 * w && n.x + size.w > 0.2 * w) { const back = under(Math.max(0.2 * w, n.x)).y; if (n.y < back + 0.1 * w && n.y + size.h > back + 0.02 * w) wrong.add(`${on} on her`); }
        if (n.x < 0 || n.y < 0 || n.x + size.w > w || n.y + size.h > h) wrong.add(`${on} beyond the page`);
      }
      stage.dispose();
    }
  } finally { rests = painted = whole = false; heel = null; herBack.at = herBack.belly = () => null; }
  expect([...wrong]).toEqual([]); expect(notes / asked).toBeGreaterThan(0.9);
});

// They stood over her raised hands, with what was done to them, until the next page (2026-12-23).
test("when the last ship of the run has broken its windows fall with it, held or not, before the page changes", async () => {
  const s = { ...board({ hand: ["palm:9", "palm:9"], foes: [{ kind: "everythingInItsPlace", hull: 5 }, "station", "station"], on: { a0: "f1", a1: "f2" }, city: 9, lights: 9, turn: 5 }), act: 3, rank: "boss" } as State, done = step(K, s, "end"), at = (q: State): Fight => q as unknown as Fight;
  const stage = up(1728, 934, false, false), seen = stage as unknown as { hulls: unknown; felled: ReadonlySet<string>; o: { her: { loosens?: () => null } } }, fell: string[] = []; expect(done.state.over).toBe("won");
  seen.o.her.loosens = () => null; seen.hulls = { draw: () => undefined, gun: () => null, breaks: (id: string) => void fell.push(id), size: () => undefined, dispose: () => undefined };
  await lies(stage, s);
  let t = 0; stage.show({ see: at(s), next: at(done.state), played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => t, legal: new Set() });
  /* what is said of a shutter goes with the wall it sits in, at once: whole plates hung there with their number and their ring while it fell apart (2026-12-24) */
  const hull = String(s.foes[1]!.hull), pull = String(K.book.foes["station"]!.pull), says = (): number => written.filter((q) => q.s === hull || q.s === pull).length; let stood = 0, broken = 0; const left: string[] = [];
  for (; t < 8000 && stage.busy; t += 16) { frame?.(5000 + t); if (seen.felled.size === 0) stood = Math.max(stood, says()); else { broken++; if (says() > 0) left.push(`${t}: ${written.map((q) => q.s).join(" ")}`); } }
  expect(stood).toBeGreaterThan(1); expect(broken).toBeGreaterThan(60); expect(left).toEqual([]);
  /* they break as a part of that wall (client/fight/gates.ts), and none by itself */ expect([fell, [...seen.felled]]).toEqual([[], ["f2", "f3"]]);
  stage.dispose();
});

// Its wall had no end upwards or to the sides: with the pointer off the page, and on a phone before the first touch, all it says stood over its own light (2026-12-24).
test.each([[1728, 934, false], [844, 390, true]] as const)("Absolute says what it does where its wall is pointed at, and nothing while no pointer is on the page, at %s by %s", async (w, h, phone) => {
  painted = rests = whole = true;
  try {
    const s = board({ hand: ["palm"], foes: ["everythingInItsPlace", "station", "station"], city: 9, lights: 9, turn: 2 }), stage = up(w, h, phone), hot = (): string | null => (stage as unknown as { hot: string | null }).hot; await lies(stage, s);
    const draws = (from: number): void => { for (let t = 0; t < 1200; t += 16) frame?.(from + t); };
    draws(100); expect(hot()).toBeNull(); stage.move({ x: 0.1 * w, y: 0.2 * h }); draws(1400); expect(hot()).toBe("f1"); stage.leave(); draws(2700); expect(hot()).toBeNull(); stage.dispose();
  } finally { painted = rests = whole = false; }
});
// Beside the post a light, its number and its blow read as the neighbour's (asked for so by the lead, 2026-12-24).
test.each([[1728, 934, false], [1440, 800, false], [844, 390, true]] as const)("the light of an open shutter, its number and the blow itself all come down in the middle of the bay it strikes, at %s by %s", async (w, h, phone) => {
  painted = rests = whole = true;
  try {
    const s = board({ hand: ["palm"], foes: ["everythingInItsPlace", "station", "station"], city: 9, lights: 9, turn: 2 }), stage = up(w, h, phone); for (const [i, rib] of [[1, 1], [2, 3]] as const) s.foes[i]!.acts = [{ t: "shot", n: 7, rib } as unknown as Act]; await lies(stage, s); for (let t = 100; t < 1300; t += 16) frame?.(t);
    const seen = stage as unknown as { beams: readonly { readonly id: string; readonly bay: { readonly x: number; readonly wide: number } }[]; incoming: ReadonlyMap<string, Spot>; bayAt(rib: number): Spot & { readonly wide: number } };
    for (const [id, rib] of [["f2", 1], ["f3", 3]] as const) {
      const { x, wide } = seen.bayAt(rib), light = seen.beams.find((b) => b.id === id)!.bay; expect([light.x, light.wide, stage.dents(rib).x]).toEqual([x, wide, x]);
      /* its sign stands before it, and both have the middle between them */ expect(Math.abs(seen.incoming.get(`x${id}.0`)!.x - x)).toBeLessThan(0.3 * wide);
    }
    stage.dispose();
  } finally { painted = rests = whole = false; }
});
test("no ship of any other fight is pointed at either while no pointer is on the page, on a desk and on a phone before the first touch", async () => {
  painted = rests = whole = true;
  try {
    for (const foes of [["sentence"], ["appeal", "picket"], ["picket", "picket", "cutter"]]) for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
      const stage = up(w, h, phone); await lies(stage, board({ hand: ["palm"], foes, city: 9, lights: 9, turn: 2 })); for (let t = 100; t < 1300; t += 16) frame?.(t);
      expect((stage as unknown as { hot: string | null }).hot, `${foes.join()} at ${w}`).toBeNull(); stage.dispose();
    }
  } finally { painted = rests = whole = false; }
});

// The number at a ship in pieces was all of its hull, of which one turn takes no more than one (asked for so, 2026-12-24).
test.each([["sentence", 560, 80], ["everythingInItsPlace", 300, 60]] as const)("on Hard the number at %s is what this turn can still take of it, and none stands there once it has taken that", async (kind, max, one) => {
  painted = rests = whole = true;
  try {
    for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) for (const [hard, hull, lost, says] of [[false, max, 0, max], [true, max, 0, one], [true, max - 20, 20, one - 20], [true, max - one, one, null], [true, max - one, 0, one]] as const) {
      const s = board({ hand: ["palm"], foes: [kind], city: 9, lights: 9, turn: 2, ...(hard ? { hard } : {}) }), f = s.foes[0]!; Object.assign(f, { max, hull, lost }); const stage = up(w, h, phone); await lies(stage, s);
      const numbers = written.map((q) => q.s), could = [max, one, one - 20, max - one, max - 20, 0].map(String).filter((n) => n !== String(says));
      expect(numbers.filter((n) => could.includes(n)), `${hull} at ${w}`).toEqual([]); if (says !== null) expect(numbers).toContain(String(says)); stage.dispose();
    }
  } finally { painted = rests = whole = false; }
});

// A press that breaks the wall has no "won" in it and is over long before the stone is: her doors rose into it (2026-12-24).
test.each(["everythingInItsPlace", "sentence"])("her doors stay shut until the last of %s is gone, though the press that broke it is long over", async (kind) => {
  const s = board({ hand: ["palm+metal"], foes: [{ kind, hull: 1 }], city: 9, lights: 9, turn: 5 }), done = step(K, s, "strike:a0:f1"), at = (q: State): Fight => q as unknown as Fight, ENDS = 2.5;
  const stage = up(1728, 934, false, false), seen = stage as unknown as { now: number; o: { longer?: unknown } }; seen.o.longer = () => (id: string, of?: string) => (id === "f1" && of === "ends" ? 1000 * ENDS : 0);
  await lies(stage, s); expect(rules.over(at(done.state))).toBe("take");
  let t = 0, broke: number | null = null, rested: number | null = null, rose: number | null = null; const played = { n: 1, key: "strike:a0:f1", events: done.events as readonly Ev[] }, shows = (see: State): void => stage.show({ see: at(see), next: at(done.state), played, clock: () => (rested === null ? t : null), legal: new Set() }); shows(s);
  const breaks = stage.breaks.bind(stage); stage.breaks = (...q) => { broke ??= seen.now; breaks(...q); };
  for (; t < 9000 && rose === null; t += 16) { frame?.(5000 + t); if (rested === null && broke !== null && seen.now > broke + 0.2) { rested = seen.now; shows(done.state); } if (bar?.now.won === true) rose = seen.now; }
  expect(stage.busy).toBe(false); expect(rose! - broke!).toBeGreaterThanOrEqual(ENDS); expect(rose! - broke!).toBeLessThan(ENDS + 0.3); stage.dispose();
});

// A hand she had grown lay before the stone that had come down on it, and an arm before her side (2026-12-24).
test("while Sentence lies on her, the hands that are on it are behind it and not seen", async () => {
  painted = rests = whole = true;
  try {
    const s = board({ hand: ["palm", "palm", "palm"], foes: ["sentence"], turn: 4, on: { a0: "f1", a1: "f1" } }), f = s.foes[0]!; f.acts = f.acts.map((a) => ({ ...a, in: undefined }) as unknown as Act); s.blood = 400; f.hull = 300; f.memo = { ...f.memo, loose: 7 };
    const done = step(K, s, "end"), at = (q: State): Fight => q as unknown as Fight, stage = up(1728, 934, false, false), seen = stage as unknown as { hulls: unknown; slabs: { flat: boolean; drops: number } }; seen.hulls = { draw: () => undefined, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined };
    await lies(stage, s); let t = 0, lay = 0; const wrong = new Set<string>(); stage.show({ see: at(s), next: at(done.state), played: { n: 1, key: "end", events: done.events as readonly Ev[] }, clock: () => t, legal: new Set() });
    for (; t < 8000 && stage.busy; t += 16) { frame?.(5000 + t); if (!seen.slabs.flat) continue; lay++; for (const r of reached.filter((q) => ["a0", "a1"].includes(q.id))) if (r.on?.hull !== "pinned" || r.seen !== 0) wrong.add(`${r.id} ${r.on?.hull} ${r.seen}`); }
    expect(lay).toBeGreaterThan(10); expect([...wrong]).toEqual([]); stage.dispose();
  } finally { painted = rests = whole = false; }
});

// "Burns it for 15" stood on the number of a block that had come loose, on a phone (2026-12-24).
test("what floats loose lies under what the city says and beside her, on a phone too", async () => {
  painted = rests = whole = true;
  try {
    for (const [w, h, phone] of [[1728, 934, false], [844, 390, true]] as const) {
      const s = board({ hand: ["palm"], foes: ["sentence"], turn: 4, city: 9, lights: 9, things: [1, 2, 3, 4].map(() => ({ kind: "wreck", n: 30, of: "sentence" })) }), stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; crate(id: string): number }; await lies(stage, s);
      expect(written.some((q) => q.s.startsWith("Burns it for"))).toBe(true); expect(written.filter((q) => q.s === "30").length).toBe(4); expect(clashes(), `${w}`).toEqual([]);
      const says = written.filter((q) => q.s.startsWith("Burns it for")); for (const q of s.things) { const p = seen.p(q.id), r = 0.5 * seen.crate(q.id); for (const word of says) expect(p.y - 0.8 * r, `${w} ${q.id}`).toBeGreaterThan(word.y + word.h); if (phone) expect(p.x - r).toBeGreaterThan(660); }
      stage.dispose();
    }
  } finally { painted = rests = whole = false; }
});

// The feet of her arms are drawn behind her, outside the board: they stood there alone in full light while she and her hands went dark (2026-12-24).
test("as she dies the feet of her arms go dark with her hands", async () => {
  const stage = up(1728, 934, false, false), feet = { style: {} as Record<string, string> }; await lies(stage, board({ hand: ["palm"], foes: ["picket"] }));
  (stage as unknown as { arms: { feet: () => unknown } }).arms.feet = () => feet; expect(feet.style["opacity"]).toBe(undefined);
  stage.dies(); expect(feet.style["opacity"]).toBe("0"); expect(feet.style["filter"]).toContain("brightness"); stage.dispose();
});
// As a fight was won the board went out and they did not: a hand was gone, and its arm still stood there (2026-12-24).
test("as a fight ends the feet of her arms go out with the board", async () => {
  const it = await breaking(board({ hand: ["palm:3"], on: { a0: "f1" }, foes: [{ kind: "picket", hull: 3 }], turn: 2 }), "end"), feet = { style: {} as Record<string, string> }, of = it.stage as unknown as { arms: { feet: () => unknown }; host: { style: { opacity: string } } }; of.arms.feet = () => feet;
  const seen: number[] = []; for (let ms = 0; ms < 6000 && seen.at(-1) !== 0; ms += 16) { it.until(ms); if (of.host.style.opacity) { expect(feet.style["opacity"]).toBe(of.host.style.opacity); seen.push(Number(of.host.style.opacity)); } }
  expect(seen.some((n) => n > 0.2 && n < 0.8), "it goes softly").toBe(true); it.stage.dispose();
});

// On a phone the third block from the right was gone, and the hand there reached up to the one over it: it lay under what this turn makes of the hull, its number after the dots of the blow (2026-12-24).
test("hands hold Sentence by its lowest blocks, beside what is said of it or under that, however little of it is left", async () => {
  painted = rests = whole = true; const wrong = new Set<string>();
  try {
    for (const [w, h, phone] of [[1728, 934, false], [1440, 800, false], [844, 390, true]] as const) for (const loose of [0, 3, 6, 8, 10, 11]) for (const quiet of [3, 0]) for (const many of [1, 2, 4]) {
      const s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: ["sentence"], turn: 4 - quiet, on: Object.fromEntries([0, 1, 2, 3].slice(0, many).map((i) => [`a${i}`, "f1"])) }), f = s.foes[0]!;
      f.hull = Math.max(1, Math.round(f.max * (1 - (loose + 0.4) / 12))); f.memo = { ...f.memo, loose }; f.acts = [0, 1, 2, 3, 4].map((rib) => ({ t: "shot", rib, n: 29, ...(quiet > 0 ? { in: quiet } : {}) }) as Act);
      const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot; hulls: unknown }; seen.hulls = { draw: () => undefined, way: () => null, gun: () => null, breaks: () => undefined, size: () => undefined, dispose: () => undefined }; await lies(stage, s); const where = `${w}, ${loose} blocks gone, falls in ${quiet}, ${many} hands`;
      const lines = [...written.filter((q) => q.s === String(f.hull) || q.s.startsWith("→") || q.s === "✕"), ...written.filter((q) => q.s === "145").map((q) => ({ ...q, s: "the blow", x: q.x - 1.48 * q.px, w: q.w + (1.48 + 0.14 + 0.4 * quiet) * q.px }))]; if (lines.length < 2) wrong.add(`${where}: nothing is said of it`); for (const c of clashes()) wrong.add(`${where}: ${c}`);
      for (const a of s.arms) if (a.on === "f1") { const p = seen.p(a.id), size = stage.palm(a.id), y = p.y - 1.3 * size; for (const q of lines) if (Math.min(p.x + 1.1 * size, q.x + q.w) - Math.max(p.x - 1.1 * size, q.x) > 1 && Math.min(y + size, q.y + q.h) - Math.max(y - 1.6 * size, q.y) > 1) wrong.add(`${where}: ${a.id} on "${q.s}"`); }
      /* and each has room of its own */ const xs = s.arms.filter((q) => q.on === "f1").map((q) => seen.p(q.id).x).sort((p, q) => p - q), near = Math.min(...xs.slice(1).map((x, i) => x - xs[i]!)); if (near < 1.8 * stage.palm("a0")) wrong.add(`${where}: two hands ${near.toFixed(0)} apart`);
      stage.dispose();
    }
  } finally { painted = rests = whole = false; }
  expect([...wrong]).toEqual([]);
});

test("eight ships of The Muster at once lie in two lines, and nothing that is read of one lies on what is read of another", async () => {
  painted = rests = true;
  try {
    for (const [w, h, phone] of [[1728, 934, false], [1440, 800, false], [844, 390, true]] as const) {
      const shot = (rib: number): Act[] => [{ t: "shot", rib, n: 8, counts: true } as Act], six = board({ hand: ["palm", "palm", "palm", "palm"], foes: [4, 2, 1, 3, 0, 2].map((rib) => ({ kind: "muster", acts: shot(rib) })), turn: 2 });
      const s = { ...six, foes: [...six.foes, ...[1, 0].map((rib, i) => ({ ...structuredClone(six.foes[0]!), id: `g${i}`, slot: 6 + i, acts: shot(rib) }))] };
      const stage = up(w, h, phone), seen = stage as unknown as { p(id: string): Spot }; let clock = 0;
      stage.show({ see: s as unknown as Fight, next: s as unknown as Fight, played: null, clock: () => null, legal: new Set(keys(K, s, true)) }); await opens(stage); for (let i = 0; i < 200; i++) frame?.((clock += 16));
      const at = s.foes.map((f) => seen.p(f.id)); if (!phone) expect(Math.min(...at.filter((_, i) => i % 2 === 1).map((p) => p.y)) - Math.max(...at.filter((_, i) => i % 2 === 0).map((p) => p.y))).toBeGreaterThan(40);
      expect(at.every((p) => p.x > 40 && p.x < 0.8 * w)).toBe(true);
      expect(clashes(), `${w}x${h}`).toEqual([]);
      // The sign of what an upper one strikes for lay on the grip number of the next below it (2026-12-24).
      const { icons } = stage as unknown as { icons: readonly { id: string; x: number; y: number; w: number; h: number }[] }, own = icons.filter((q) => s.foes.some((f) => f.id === q.id)); expect(own.length).toBe(16);
      expect(own.flatMap((a, i) => own.slice(0, i).filter((b) => Math.min(a.x + a.w, b.x + b.w) > Math.max(a.x, b.x) && Math.min(a.y + a.h, b.y + b.h) > Math.max(a.y, b.y)).map((b) => `${a.id} on ${b.id}`)), `${w}x${h}`).toEqual([]); stage.dispose();
    }
  } finally { painted = rests = false; }
});

// The flight back is what makes a Long Lance understood (asked for so, 2026-12-24).
test("what a Long Lance throws flies through the ships and back over them into its hand, which waits where it threw", async () => {
  const stage = up(1440, 800, false, false), seen = stage as unknown as { p(id: string): Spot }, held = step(K, board({ hand: ["longNose"], crates: 1, foes: ["picket", "picket", "picket"] }), "grab:a0:c0").state, done = step(K, held, "throw:c0:f1"), at = (s: State): Fight => s as unknown as Fight;
  const page = (s: State, more: Partial<Shown>): Shown => ({ see: at(s), next: at(s), played: null, clock: () => null, legal: new Set(keys(K, s, true)), ...more });
  let clock = 1000; stage.show(page(held, {})); await opens(stage); for (let i = 0; i < 150; i++) frame?.((clock += 16));
  const spot = (id: string): Spot => { const { x, y } = seen.p(id); return { x, y }; }, hand = spot("a0"), from = spot("c0"), ships = ["f1", "f2", "f3"].map(spot), way: Spot[] = [], waits: Spot[] = [];
  const since = clock; stage.show(page(held, { next: at(done.state), played: { n: 1, key: "throw:c0:f1", events: done.events as readonly Ev[] }, clock: () => clock - since, legal: new Set() }));
  for (let i = 0; i < 180; i++) { frame?.((clock += 16)); way.push(spot("c0")); waits.push(spot("a0")); }
  const near = (p: Spot, q: Spot): boolean => Math.hypot(p.x - q.x, p.y - q.y) < 60, over = way.flatMap((p) => { const i = ships.findIndex((q) => near(p, q)); return i < 0 ? [] : [`f${i + 1}`]; }).filter((id, i, all) => id !== all[i - 1]), last = way.findLastIndex((p) => near(p, ships[2]!));
  expect(over).toEqual(["f1", "f2", "f3", "f2", "f1"]);
  expect([near(way.at(-1)!, from), waits.slice(last).every((p) => near(p, hand))]).toEqual([true, true]);
  stage.dispose();
});

// Reported 2026-12-24: wounds bled after the last ship had broken, 32 to 1. The number was true, and that it was the wounds' was only to be seen once the ship was gone.
/** A ship that one throw breaks, and two open wounds, `n` in all. */
const bleeding = (n: number, blunt = false): State => board({ hand: ["palm:6", "palm:6"], foes: [{ kind: "picket", hull: 5, acts: [{ t: "shot", rib: 2, n: 8, blunt }] }], things: [{ kind: "wreck", n: 9, in: "a0" }], wounds: { 1: 9, 3: n - 9 }, blood: 32, turn: 3 });
test("what her wounds bleed as the turn ends stands at her blood before the last ship breaks, and is what a turn that wins costs her", async () => {
  for (const [phone, n, blunt] of [[false, 31, false], [false, 31, true], [false, 55, false], [true, 31, true], [true, 55, false]] as const) {
    rests = painted = whole = true; const s = bleeding(n, blunt), won = step(K, s, `throw:${s.arms[0]!.on}:f1`).state, at = `${phone ? "phone" : "desk"}, ${n}${blunt ? ", and a blunt blow" : ""}`; expect(won.foes, at).toEqual([]);
    for (const [now, when] of [[s, "the ship is there"], [won, "it is broken"]] as const) {
      const stage = phone ? up(844, 390, true, false) : up(1728, 934, false, false); await lies(stage, now);
      const said = (stage as unknown as { icons: readonly { readonly id: string; readonly icon?: string; readonly says: string }[] }).icons.filter((q) => q.id === "blood" && q.icon === "bleeds").map((q) => q.says);
      expect(said, `${at}, ${when}`).toEqual([`Your wounds bleed ${n} as this turn ends, even if the last ship breaks first.`]); expect(written.some((q) => q.s === `${n}`), `${at}, ${when}: its number`).toBe(true); stage.dispose();
    }
    const over = step(K, won, "end").state; expect([over.over, over.blood], at).toEqual(["won", Math.max(1, 32 - n)]);
  }
});
test("as it is won one sees each wound bleed, one after the other, before the win is shown, and never that she is dead of it", async () => {
  for (const n of [31, 55]) {
    rests = painted = whole = true; const s = bleeding(n), won = step(K, s, `throw:${s.arms[0]!.on}:f1`).state, end_ = step(K, won, "end"), events = end_.events as readonly Ev[], at = (e: Ev | undefined): number => beats(events, "last").list.find((b) => b.e === e)!.at;
    const bled = events.filter((e) => e.t === "bleed"), first = at(bled[0]), second = at(bled[1]), shown = at(events.find((e) => e.t === "won")); expect(bled).toHaveLength(2); expect(second - first).toBeGreaterThanOrEqual(400); expect(shown - second).toBeGreaterThanOrEqual(400);
    const stage = up(1728, 934, false, false), has: number[] = []; let t = 0; await lies(stage, won);
    stage.show({ see: won as unknown as Fight, next: null, played: { n: 1, key: "end", events }, clock: () => t, legal: new Set() });
    for (; t < shown + 100; t += 16) { frame?.(1000 + t); const now = stage.view!.blood; if (now !== 32 && now !== has.at(-1)) has.push(now); }
    expect(has, `${n}`).toEqual([23, 1]); stage.dispose();
  }
});
