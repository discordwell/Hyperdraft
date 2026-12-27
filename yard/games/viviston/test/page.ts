// The page of a fight for a test: the real board with her real body and her real arms, on canvases that draw nothing and remember what is written.
// The file that uses it has these three lines, for a mock belongs to its file:
//   vi.mock("../client/art.ts", () => ({ painted: () => null }));
//   vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
//   vi.mock("../look/art.ts", async (original) => (await import("./page.ts")).pictures(await original<object>()));

import { afterAll, beforeAll, expect, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";
import { rules } from "../client/fight/rules.ts";
import type { Ev, Fight, Foe, Move } from "../client/fight/seam.ts";
import type { Shown, Stage } from "../client/fight/stage.ts";
import { boxPart, partsOf } from "../client/her.ts";
import type { Her } from "../client/ship.ts";
import { STARTER_BODY } from "../client/start.ts";
import { step } from "../fight/engine.ts";
import type { Arm, State } from "../fight/types.ts";
import { fights } from "../look/stand.ts";
import { board, K } from "./board.ts";
import { keysOf } from "./boards.ts";
import type { Ground } from "../client/fight/fields.ts";
import type { Popped } from "../client/fight/popout.ts";

/** The state as the page takes it. */
export const seen = (s: State): Fight => s as unknown as Fight;

/** A line on the canvas over all others: where it begins, how wide and how high. */
export type Written = Spot & { readonly s: string; readonly w: number; readonly h: number };
/** The board, and what of it a player has under the pointer or reads. */
export type Board = Pick<Stage, keyof Stage> & {
  p(id: string): Spot; radius(id: string): number; under(at: Spot): string | null; legalFor(id: string): readonly Move[]; over(): Move | null; readonly ground: { readonly g: Ground } | null; /** What has come out beside a thing. */ readonly pop: Popped | null; onWrist(a: Arm): Spot | null; belowRing(a: Arm): Spot | undefined; frontOf(rib: number): Spot; bayAt(rib: number): Spot & { readonly wide: number; readonly high: number }; keel(f: Foe): Spot;
  offPlates(f: Foe, at: Spot, places: readonly Spot[]): number; readonly home: ReadonlyMap<string, Spot>; readonly drawn: ReadonlyMap<string, { readonly palm: Spot }>; readonly own: Spot | null; readonly aimed: string | null;
  /** Where the number of a ship is; where the middle of what is carried is; and where a ship goes on to along the bays. */ mark(f: Foe): Spot; readonly carried: Spot; boundFor(): { readonly key: string } | null;
  /** Where each blow comes down on her. */ landings(v: Fight): ReadonlyMap<string, Spot>;
  readonly grab: { readonly by: string; readonly id: string; readonly stuck: boolean } | null; readonly icons: readonly (Spot & { readonly w: number; readonly h: number; readonly id: string; readonly says: string; readonly icon?: string })[];
};
export type Page = {
  readonly stage: Board; /** What it has sent. */ readonly done: string[]; /** What is on the top canvas now. */ readonly written: () => readonly Written[]; /** What was told last of the thing under the pointer. */ readonly told: () => string;
  /** Shows this fight at rest, or as `more` has it. */ shows(s: State, more?: Partial<Shown>): void;
  /** Shows an act as it begins to be played, and gives what comes of it and how the page is told of it. */ plays(s: State, key: string): { readonly state: State; readonly played: NonNullable<Shown["played"]> };
};

let written: Written[] = [], frames: ((t: number) => void)[] = [], clock = 0, Made: typeof Stage, whale: typeof import("../look/index.ts").whale;
/** So many pictures, so many milliseconds apart. */
export const draw = (n = 1, ms = 40): void => { for (let i = 0; i < n; i++) { const now = frames; frames = []; clock += ms; for (const f of now) f(clock); } };

/** Answers to every name and every call with itself. */
/** A browser draws no circle with less than no radius: it throws, and the picture ends there (found 2026-12-27). */
const round = (_x: number, _y: number, r: number): void => { if (r < 0) throw new RangeError(`The radius provided (${r}) is negative.`); };
const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" ? 10 : nothing), set: () => true, apply: () => nothing });
type Sheet = { className: string; getContext(kind?: string): object | null };
function sheet(): Sheet {
  let own: object | undefined; const it: Sheet = { ...{ width: 60, height: 40, dataset: {}, style: {}, closest: () => null, remove: () => undefined, after: () => undefined, append: () => undefined, addEventListener: () => undefined, cloneNode: () => sheet() }, className: "", getContext: (kind = "2d") => (kind === "2d" ? (own ??= pen(it)) : null) };
  return it;
}
/** It knows how the canvas is moved and scaled, and how large its letters are. */
function pen(canvas: Sheet): object {
  let at = { k: 1, x: 0, y: 0 }, own: Record<string, unknown> = { font: "10px", textAlign: "center", globalAlpha: 1 }; const kept: { at: typeof at; own: typeof own }[] = [];
  const px = (): number => parseFloat(/([\d.]+)px/.exec(String(own["font"]))?.[1] ?? "10"), wide = (s: string): number => s.length * px() * 0.52;
  const does: Record<string, unknown> = {
    arc: round, save: () => void kept.push({ at, own: { ...own } }), restore: () => { const was = kept.pop(); if (was !== undefined) ({ at, own } = was); }, setTransform: (k: number) => { at = { k, x: 0, y: 0 }; kept.length = 0; },
    translate: (x: number, y: number) => { at = { ...at, x: at.x + x * at.k, y: at.y + y * at.k }; }, scale: (k: number) => { at = { ...at, k: at.k * k }; }, clearRect: () => { if (canvas.className === "hff-top") written = []; }, measureText: (s: string) => ({ width: wide(s) }),
    getImageData: (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }),
    fillText: (s: string, x: number, y: number) => { if (canvas.className !== "hff-top" || Number(own["globalAlpha"]) <= 0.3) return; const w = wide(String(s)), left = own["textAlign"] === "left" ? 0 : own["textAlign"] === "right" ? w : w / 2; written.push({ s: String(s), x: at.x + (x - left) * at.k, y: at.y + (y - 0.36 * px()) * at.k, w: w * at.k, h: 0.72 * px() * at.k }); },
  };
  // What the inked pen (client/ink/pen.ts) puts in the place of a canvas' own is kept beside it, as a browser does.
  const over = new Map<PropertyKey, PropertyDescriptor>(), g = new Proxy({}, {
    get: (_, k) => { const is = over.get(k); return is !== undefined ? (is.get === undefined ? is.value : is.get.call(g)) : (does[k as string] ?? own[k as string] ?? nothing); },
    set: (_, k, to) => { const is = over.get(k); if (is?.set !== undefined) is.set.call(g, to); else own[k as string] = to; return true; },
    defineProperty: (_, k, is) => { over.set(k, is); return true; },
  });
  canvases.set(g, { is: (k) => own[k], put: (k, to) => { own[k] = to; }, does });
  return g;
}
/** Of each canvas what it does by itself: that is what a browser has on `CanvasRenderingContext2D`. */
const canvases = new WeakMap<object, { readonly is: (k: string) => unknown; readonly put: (k: string, to: unknown) => void; readonly does: Record<string, unknown> }>();
class Canvas2D {}
for (const k of ["fillStyle", "strokeStyle", "font"]) Object.defineProperty(Canvas2D.prototype, k, { get(this: object) { return canvases.get(this)!.is(k); }, set(this: object, to: unknown) { canvases.get(this)!.put(k, to); } });
Object.assign(Canvas2D.prototype, { fillText(this: object, ...a: readonly unknown[]) { (canvases.get(this)!.does["fillText"] as (...a: readonly unknown[]) => void)(...a); }, strokeText: () => undefined });
/** The pictures of the new look: all are there, and nothing is on them. A hand in ink is as large as it is: where one is pressed is read from its picture, and a small one was all beside its own palm (2026-12-26). */
export const pictures = (own: object): object => {
  const picture = async (name: string): Promise<object> => { const [width, height] = name.startsWith("grip-ink-") ? [520, 540] : [60, 40]; return { width, height, naturalWidth: width, naturalHeight: height, name }; };
  return { ...own, picture, pictureFirst: picture, layer: () => { const c = sheet(); return [c, c.getContext()]; } };
};
const host = (): HTMLElement => ({ dataset: {}, style: {}, closest: () => null, append: () => undefined, prepend: () => undefined, replaceChildren: () => undefined, querySelector: () => null, querySelectorAll: () => [], lastElementChild: null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }) }) as unknown as HTMLElement;

/** To be called once in the file: a browser that has only what the board asks for. */
export function browser(): void {
  beforeAll(async () => {
    const none = (): null => null, no = (): undefined => undefined;
    for (const [name, is] of Object.entries({
      document: { hidden: false, images: [], documentElement: { dataset: {} }, head: { append: no, appendChild: no }, body: { append: no, dataset: {}, querySelector: none }, addEventListener: no, querySelector: none, querySelectorAll: () => [], createElement: sheet },
      Image: class { complete = false; decode(): Promise<void> { return new Promise(no); } }, CanvasRenderingContext2D: Canvas2D, Path2D: function () { return new Proxy({}, { get: (_, k) => (k === "arc" ? round : nothing), set: () => true }); }, DOMMatrix: function () { return nothing; }, devicePixelRatio: 1, location: { search: "" }, addEventListener: no, getComputedStyle: () => ({ opacity: "1" }),
      requestAnimationFrame: (f: (t: number) => void) => frames.push(f), cancelAnimationFrame: no,
    })) vi.stubGlobal(name, is);
    vi.spyOn(console, "warn").mockImplementation(no);
    ({ Stage: Made } = await import("../client/fight/stage.ts")); ({ whale } = await import("../look/index.ts"));
    // On a machine with much to do a minute was too short: every test of the file was left out then, and that read like a pass (found 2026-12-27).
  }, 300_000);
  afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
}

/** The fight on a desk, or on a phone under a finger. `calm`: nothing moves by itself. `falls`: for how long the doors over her have been falling. `jumps`: how often the page went to another turn. `pace`: how fast the player has it, 0 at Instant. */
export async function page(s: State, { phone = false, calm = true, ...more }: { readonly phone?: boolean; readonly calm?: boolean; readonly falls?: () => number; readonly jumps?: () => number; readonly pace?: () => number; /** It is given back as soon as this is so, while the fight still begins. */ readonly once?: (stage: Board) => boolean } = {}): Promise<Page> {
  const [w, h] = phone ? [844, 390] as const : [1728, 934] as const, done: string[] = [], her: Her = whale.make(host(), { quality: "high", still: true }), many = s.things.filter((q) => q.kind === "crate").length; let told = "", n = 0;
  vi.stubGlobal("innerWidth", w); vi.stubGlobal("innerHeight", h); frames = []; written = [];
  const stand = fights({ size: { w, h } }); await her.tell({ view: { is: "whole", at: { x: stand.x, y: stand.y }, long: stand.w }, parts: partsOf({ ...STARTER_BODY, people: s.people.map((q) => ({ id: q.id, counts: {} })), containers: many, racks: 20 }), hang: false, open: false });
  const stage = new Made(host(), { rules, calm, say: () => undefined, act: (key: string) => void done.push(key), note: () => true, city: null, living: () => undefined, tell: (what: { readonly told: { readonly words?: string } } | null) => { told = what?.told.words ?? ""; return null; }, ...(more.jumps === undefined ? {} : { jumps: more.jumps }), ...(more.pace === undefined ? {} : { pace: more.pace }),
    her: { ...her, grasps: whale.grasps, rests: whale.rests, stacks: whale.stacks, tool: whale.tool, arms: whale.arms, canvas: () => null, paint: () => null, boxes: () => Array.from({ length: many }, (_, i) => boxPart(i)), lifted: () => undefined, ...(more.falls === undefined ? {} : { falls: more.falls }) },
  } as unknown as ConstructorParameters<typeof Stage>[1]) as unknown as Board;
  stage.size(w, h, phone ? 34 : 54 * (w / 1728), phone); stage.finger = phone;
  const shows: Page["shows"] = (at, more = {}) => stage.show({ see: seen(at), next: seen(at), played: null, clock: () => null, legal: new Set(keysOf(at)), ...more });
  shows(s); for (let i = 0; i < (more.once === undefined ? 100 : 400) && (more.once === undefined ? stage.busy || i < 3 : !more.once(stage)); i++) { draw(); await new Promise((r) => setTimeout(r, 0)); }
  if (more.once === undefined) { draw(calm ? 8 : 30); expect(stage.busy).toBe(false); } else expect(more.once(stage)).toBe(true);
  return { stage, done, shows, written: () => written, told: () => told, plays(at, key) { const { state, events } = step(K, at, key), played = { n: ++n, key, events: events as readonly Ev[] }; shows(at, { next: seen(state), played, clock: () => 0, legal: new Set() }); return { state, played }; } };
}

export const far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);
/** Where it is now, for a place on the board goes on moving. */
export const spot = ({ x, y }: Spot): Spot => ({ x, y });
/** The ships that hands hold were caught in the turn before, so that they can be thrown. */
export const tamed = (o: Parameters<typeof board>[0]): State => { const s = board(o); return { ...s, foes: s.foes.map((f) => (s.arms.some((a) => a.on === f.id) ? { ...f, tame: true } : f)) }; };
/** Where something is brought to in two steps, as a pointer comes there. */
export const goes = (stage: Board, from: Spot, to: Spot): void => { stage.down(from); stage.move({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }); draw(); stage.move(to); draw(); };
export const phones = [["a desk", false], ["a phone", true]] as const;
