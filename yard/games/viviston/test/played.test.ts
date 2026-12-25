// A hand of hers and what it is brought to, on the board of a fight: with a mouse on a desk, with a finger on a phone, with the keys. It is
// the real board with her real body and arms, on canvases that draw nothing. How any of it looks is judged in a picture.

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import type { Spot } from "../client/fight/arms-types.ts";
import { rules } from "../client/fight/rules.ts";
import { type Ev, type Fight, type Hand, type Move, moveOf } from "../client/fight/seam.ts";
import type { Stage } from "../client/fight/stage.ts";
import { boxPart, partsOf } from "../client/her.ts";
import type { Her } from "../client/ship.ts";
import { STARTER_BODY } from "../client/start.ts";
import { ARMS } from "../content/arms.ts";
import { PARTS } from "../content/cards.ts";
import { GROUPS } from "../content/groups.ts";
import { PEOPLE } from "../content/people.ts";
import { door as makeDoor } from "../fight/door.ts";
import { step } from "../fight/engine.ts";
import type { Arm, State } from "../fight/types.ts";
import { fights } from "../look/stand.ts";
import { BOOK, board, K } from "./board.ts";

vi.mock("../client/art.ts", () => ({ painted: () => null }));
vi.mock("../client/her-layer.tsx", () => ({ under: () => ({ hold: { append: () => undefined } }) }));
vi.mock("../look/art.ts", async (original) => {
  const picture = async (name: string): Promise<object> => ({ width: 60, height: 40, naturalWidth: 60, naturalHeight: 40, name });
  return { ...(await original<object>()), picture, pictureFirst: picture, layer: () => { const c = sheet(); return [c, c.getContext()]; } };
});

const nothing: unknown = new Proxy(() => undefined, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === "width" ? 10 : nothing), set: () => true, apply: () => nothing });
function sheet(): { getContext: () => object } {
  const g = new Proxy({}, { get: (_, k) => (k === "getImageData" ? (_x: number, _y: number, w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(4 * w * h).fill(255) }) : nothing), set: () => true });
  return { width: 60, height: 40, className: "", dataset: {}, style: {}, remove: () => undefined, after: () => undefined, append: () => undefined, addEventListener: () => undefined, cloneNode: () => sheet(), getContext: (kind?: string) => (kind === undefined || kind === "2d" ? g : null) } as unknown as { getContext: () => object };
}
const host = (): HTMLElement => ({ dataset: {}, style: {}, append: () => undefined, prepend: () => undefined, replaceChildren: () => undefined, querySelector: () => null, querySelectorAll: () => [], lastElementChild: null }) as unknown as HTMLElement;

let frames: ((t: number) => void)[] = [], clock = 0, Made: typeof Stage, whale: typeof import("../look/index.ts").whale;
const draw = (n = 1): void => { for (let i = 0; i < n; i++) { const now = frames; frames = []; clock += 40; for (const f of now) f(clock); } };
beforeAll(async () => {
  vi.stubGlobal("document", { hidden: false, images: [], documentElement: { dataset: {} }, head: { append: () => undefined, appendChild: () => undefined }, body: { dataset: {}, querySelector: () => null }, addEventListener: () => undefined, querySelector: () => null, querySelectorAll: () => [], createElement: sheet });
  vi.stubGlobal("Image", class { complete = false; decode(): Promise<void> { return new Promise(() => undefined); } });
  vi.stubGlobal("Path2D", function () { return nothing; }); vi.stubGlobal("DOMMatrix", function () { return nothing; }); vi.stubGlobal("devicePixelRatio", 1); vi.stubGlobal("location", { search: "" }); vi.stubGlobal("addEventListener", () => undefined); vi.stubGlobal("getComputedStyle", () => ({ opacity: "1" }));
  vi.stubGlobal("requestAnimationFrame", (f: (t: number) => void) => frames.push(f)); vi.stubGlobal("cancelAnimationFrame", () => undefined); vi.spyOn(console, "warn").mockImplementation(() => undefined);
  ({ Stage: Made } = await import("../client/fight/stage.ts")); ({ whale } = await import("../look/index.ts"));
}, 60_000);
afterAll(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const door = makeDoor(BOOK), keysOf = (s: State): string[] => door.legal(s).map((a) => a.key), acts = (s: State): string[] => keysOf(s).filter((k) => k !== "end");
/** The board, and what of it a player has under the pointer. */
type Board = Pick<Stage, keyof Stage> & { p(id: string): Spot; under(at: Spot): string | null; legalFor(id: string): readonly Move[]; over(): Move | null; onWrist(a: Arm): Spot | null; belowRing(a: Arm): Spot | undefined; readonly grab: { readonly by: string; readonly stuck: boolean } | null };
type Page = { readonly stage: Board; /** What it has sent. */ readonly done: string[]; /** Shows this fight at rest. */ shows(s: State): void; /** Shows an act as it begins to be played. */ plays(s: State, key: string): void };

/** The page of a fight with the real whale and her real arms, on canvases that draw nothing. */
async function page(s: State, phone: boolean): Promise<Page> {
  const [w, h] = phone ? [844, 390] as const : [1728, 934] as const;
  const done: string[] = [], her: Her = whale.make(host(), { quality: "high", still: true }), many = s.things.filter((q) => q.kind === "crate").length;
  vi.stubGlobal("innerWidth", w); vi.stubGlobal("innerHeight", h);
  const stand = fights({ size: { w, h } }); await her.tell({ view: { is: "whole", at: { x: stand.x, y: stand.y }, long: stand.w }, parts: partsOf({ ...STARTER_BODY, people: s.people.map((q) => ({ id: q.id, counts: {} })), containers: many, racks: 20 }), hang: false, open: false });
  const stage = new Made(host(), { rules, calm: true, say: () => undefined, act: (key: string) => void done.push(key), note: () => true, tell: () => null, city: null, living: () => undefined,
    her: { ...her, grasps: whale.grasps, rests: whale.rests, stacks: whale.stacks, tool: whale.tool, arms: whale.arms, canvas: () => null, paint: () => null, boxes: () => Array.from({ length: many }, (_, i) => boxPart(i)), lifted: () => undefined },
  } as unknown as ConstructorParameters<typeof Stage>[1]) as unknown as Board;
  stage.size(w, h, phone ? 34 : 54 * (w / 1728), phone); stage.finger = phone; let n = 0;
  const shows = (at: State): void => { const see = at as unknown as Fight; stage.show({ see, next: see, played: null, clock: () => null, legal: new Set(keysOf(at)) }); };
  shows(s); for (let i = 0; i < 100 && (stage.busy || i < 3); i++) { draw(); await new Promise((r) => setTimeout(r, 0)); } draw(30); expect(stage.busy).toBe(false);
  return { stage, done, shows, plays(at, key) { const r = step(K, at, key), next = r.state as unknown as Fight; stage.show({ see: at as unknown as Fight, next, played: { n: ++n, key, events: r.events as readonly Ev[] }, clock: () => 0, legal: new Set() }); } };
}
/** Where this is taken hold of: at its middle, and a hand at work also by its wrist or its arm. */
const grips = (stage: Board, s: State, id: string): Spot[] => [stage.p(id), ...by(stage, s, id)].filter((q) => stage.under(q) === id).map(({ x, y }) => ({ x, y }));
const by = (stage: Board, s: State, id: string | null): Spot[] => { const a = s.arms.find((q) => q.id === id); return a === undefined || a.on === null ? [] : [stage.onWrist(a), stage.belowRing(a)].filter((q) => q != null); };
const round = (at: Spot, r: number): Spot[] => Array.from({ length: 8 }, (_, i) => ({ x: at.x + r * Math.cos((i * Math.PI) / 4), y: at.y + r * Math.sin((i * Math.PI) / 4) }));
/** Takes this up and brings it to where the board says that letting go does `m`, by a pull or by a press here and a press there; whether there was such a place. */
function brings(stage: Board, s: State, id: string, m: Move, pull: boolean): boolean {
  for (const from of grips(stage, s, id)) {
    stage.down(from); /* a tap on an icon explains it; pulled from there it takes up the hand */ if (!pull) { stage.up(from); if (!stage.holding) stage.down(from); }
    const to = stage.spot(m), all = to === null ? [] : [to, ...round(to, 0.6 * to.r), ...by(stage, s, m.to), /* a finger has what it carries over itself */ ...[30, 42, 60, 90].map((far) => ({ x: to.x, y: to.y + far }))], at = all.find((q) => { stage.move(q); return stage.over()?.key === m.key; });
    if (at === undefined) { stage.cancel(); continue; } if (stage.grab?.stuck === true) stage.down(at); stage.up(at); return true;
  }
  return false;
}
/** So many acts are played, picked by the number. */
const on = (s: State, seed: number, many: number): State => { let at = s; for (let i = 0; i < many && at.over === null; i++) { const all = acts(at); if (all.length === 0) break; at = step(K, at, all[(seed * 613 + i * 7907) % all.length]!).state; } return at; };
const some = <T extends object>(of: T, from: number, many: number): string[] => Object.keys(of).flatMap((_, i, all) => (i < many ? [all[(from + i) % all.length]!] : []));
/** One fight for every group, five hands and somebody aboard each, so that every ship, part, place and person comes; a third of them at its beginning, a third after three acts, a third in the next turn. */
const FIGHTS = Object.entries(GROUPS).map(([group, { foes }], i) => {
  const s = board({ hand: some(PARTS, 5 * i, 5), foes, people: some(PEOPLE, i, 1), places: some(ARMS, i, 5), crates: 4, wounds: { [i % 5]: 6 }, things: [{ kind: "wreck" }], hard: i % 2 === 1, seed: i + 1, turn: 2 }), later = on(s, i, 3), next = i % 3 === 0 ? s : i % 3 === 1 ? later : on(step(K, later, "end").state, i + 5, 3);
  return { group, s: next.over === null ? next : s, phone: i % 2 === 1 };
});

/** What this test found on 2026-12-25 and the game cannot do yet. Whoever mends one takes its line out, and from then on the test holds it. */
const NOT_YET: readonly { readonly what: string; readonly by: readonly ("hand" | "key")[]; is(key: string, s: State): boolean }[] = [
  { what: "of two blows on one bay only the first can be grabbed", by: ["hand"], is: (key, s) => { const all = s.foes.flatMap((f) => f.acts.map((a, n) => ({ id: `x${f.id}.${n}`, rib: "rib" in a ? a.rib : null }))), its = all.findIndex((q) => key.endsWith(`:${q.id}`)); return its >= 0 && all.slice(0, its).some((q) => q.rib !== null && q.rib === all[its]!.rib); } },
  { what: "a caught ship is set before a bay", by: ["key"], is: (key) => /^put:f/.test(key) },
  { what: "a hand goes to a place of hers that is empty", by: ["hand", "key"], is: (key, s) => key.startsWith("sit:") && !s.arms.some((a) => a.at === Number(key.split(":")[2])) },
  { what: "the Cradle holds somebody aboard", by: ["hand", "key"], is: (key) => /^grab:\w+:q/.test(key) },
  { what: "a finger meets a hand that lies on Everything in its place: the strip for it is five points wide", by: ["hand"], is: (key, s) => /^grab:\w+:a/.test(key) && s.foes.some((f) => f.kind === "everythingInItsPlace") },
  { what: "a blow is grabbed while Ifeoma keeps the ships still, and none is shown", by: ["hand", "key"], is: (key, s) => /^grab:\w+:x/.test(key) && s.people.some((q) => q.id === "ifeoma") },
];
/** How often each kind of act has been taken back: it takes longest, and three of a kind are enough. */
const undone = new Map<string, number>();

// Whatever is lit can be taken up and put down wherever it is lit, a click spends nothing, Undo gives back, on a phone a finger does all of it (rulings of 2026-12-22 to 24). One group alone: -t "orchard".
it.each(FIGHTS)("$group: every act that is allowed is done by hand and by key, and it is what the board says", async ({ s, phone }) => {
  const { stage, done, shows, plays } = await page(s, phone), did = (): string => done.splice(0).join() || "nothing", wrong: string[] = [], byHand = new Set<string>(), byKey = new Set<string>();
  const ids = new Set([...s.arms, ...s.foes, ...s.things].map((q) => q.id));
  for (const id of ids) {
    const moves = stage.legalFor(id), [from] = grips(stage, s, id); if (moves.length === 0) continue;
    if (from !== undefined) { stage.down(from); stage.up(from); stage.down(from); stage.up(from); if (done.length > 0 || stage.holding) wrong.push(`${id} pressed twice where it lies does ${did()}`); stage.cancel(); }
    for (const m of moves) {
      if (byHand.has(m.key) || !brings(stage, s, id, m, byHand.size % 2 === 0)) continue;
      const now = did(), verb = m.verb, times = undone.get(verb) ?? 0; if (now !== m.key) wrong.push(`let go where the board says ${m.key} it does ${now}`); byHand.add(m.key); shows(s); if (times >= 3) continue; undone.set(verb, times + 1);
      // Regression (2026-12-22): after an act that was taken back while it ran no hand could be taken up any more.
      plays(s, m.key); draw(2); shows(s); draw(10); if (stage.busy || !brings(stage, s, id, m, true) || did() !== m.key) wrong.push(`${m.key} was taken back while it ran and cannot be done again`); shows(s); draw(10);
    }
  }
  for (const n of s.arms.keys()) {
    stage.cancel(); stage.pick(n + 1); if (stage.grab === null) continue;
    for (let i = stage.legalFor(stage.grab.by).length + 8; i > 0; i--) { stage.step(1); const m = stage.over(); if (m !== null) byKey.add(m.key); }
    const said = stage.over()?.key ?? "nothing"; stage.confirm(); const now = did(); if (now !== said) wrong.push(`Enter where the board says ${said} does ${now}`); shows(s);
  }
  // Two hands change places, whichever of them is brought to the other; and where hands are, a part that is good for a hand goes to the nearest of them (asked for so, 2026-12-24).
  const same = (key: string): string[] => { const [verb, who, to] = key.split(":"), a = s.arms.find((q) => q.id === who), b = s.arms.find((q) => q.at === Number(to)); return verb === "sit" && a !== undefined && b !== undefined ? [key, `sit:${b.id}:${a.at}`] : [key]; };
  const forHands = (key: string): boolean => { const [, who, to = ""] = key.split(":"), a = s.arms.find((q) => q.id === who); return a !== undefined && to[0] !== "a" && rules.forHand(a as unknown as Hand) && s.arms.some((q) => q.on !== null); };
  for (const [by, had] of [["hand", byHand], ["key", byKey]] as const) for (const key of acts(s)) if (!same(key).some((k) => had.has(k)) && !forHands(key) && !NOT_YET.some((q) => q.by.includes(by) && q.is(key, s))) wrong.push(`no ${by} does ${key}`);
  stage.dispose(); expect(wrong).toEqual([]);
});

// Found 2026-12-25: a hand on a wreck went from one side of it to the other with every picture. The mend takes out `.fails`.
it.fails.each([["a mouse", false], ["a finger", true]] as const)("while nothing moves a hand stays where it holds, with %s", async (_, phone) => {
  const hops: string[] = [];
  for (let n = 0; n < 5; n++) {
    const [one, two] = [0, 1, 2, 3, 4].filter((i) => i !== n), s = board({ hand: ["palm", "palm", "palm", "palm", "palm"], foes: ["picket"], wounds: { 4: 9 }, things: [{ kind: "wreck", in: `a${n}` }], on: { [`a${one}`]: "w4", [`a${two}`]: "w4" }, turn: 2 });
    const { stage } = await page(s, phone), lies = (): readonly Spot[] => s.arms.map((a) => ({ x: stage.p(a.id).x, y: stage.p(a.id).y }));
    for (let i = 0, was = lies(); i < 6; i++) { draw(); const now = lies(); for (const [a, q] of now.entries()) { const far = Math.round(Math.hypot(q.x - was[a]!.x, q.y - was[a]!.y)); if (far > 1) hops.push(`a${n} is on the wreck, and ${s.arms[a]!.id} goes ${far}`); } was = now; }
    stage.dispose();
  }
  expect(hops).toEqual([]);
});
