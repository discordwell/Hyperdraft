// How a thing goes home between two hunts: a card to the deck's mark on the bar, a keepsake to its own place there, where it
// lights once; what was paid for it out of the catch, and the cleaner that takes it; and a card that is practised, through a
// hoop of the den's yard and out of it as what it has become.
//
// The page is at once as it stands after the step, and takes her next press: what is seen here is made of copies, laid over
// the page where the things lay, in a layer that takes no press and stands over a page that turns. Any press hurries what is
// under way. Each contact has its sound, said here as it happens; with motion off nothing is seen to move and the sounds are
// said at once.

import { useEffect } from "react";
import type { Clock, Committed, MotionLevel } from "../../../packages/shell/src/game.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { lastPress } from "../../../packages/shell/src/ui/click.ts";
import type { One } from "../audio/cues.ts";
import { HOMING } from "../audio/touch.ts";
import { offeredAs } from "./deck.tsx";
import { DEEP } from "./later.tsx";
import type { Model, Shape } from "./shape.tsx";
import { ART, VALUE } from "./shape.tsx";

// ---- what a step brought ---------------------------------------------------------------------------------------------------

/** What a step between two hunts changed of what she holds. `cards`: each with the offer it was taken from, where it was one. */
export type Brought = {
  readonly cards: readonly { readonly uid: number; readonly offer: { readonly uid: number; readonly from: string } | null }[];
  readonly bettered: readonly number[];
  readonly gone: readonly number[];
  readonly relics: readonly string[];
  readonly gold: number;
  readonly hp: number;
  /** The hunt it won, whose catch comes out of the one that was beaten (`comesOut`). */
  readonly hunt?: true;
};

/** What a step brought, or null where it changed nothing she holds; of a hunt only what winning it paid. */
export function broughtBy({ before, after }: Pick<Committed<Shape>, "before" | "after">): Brought | null {
  const paid = after.run.gold - before.run.gold;
  if (before.screen.view === "encounter") return after.screen.view === "reward" && paid > 0 ? { cards: [], bettered: [], gone: [], relics: [], gold: paid, hp: 0, hunt: true } : null;
  const had = new Map(before.run.deck.map((c) => [c.uid as number, c]));
  const has = new Set(after.run.deck.map((c) => c.uid as number));
  const held = new Set(before.run.relics.map((r) => r.relic as string));
  const b: Brought = {
    cards: after.run.deck.flatMap((c) => (had.has(c.uid) ? [] : [{ uid: c.uid as number, offer: offeredAs(before, c.card) }])),
    bettered: after.run.deck.flatMap((c) => ((had.get(c.uid)?.tier ?? c.tier) < c.tier ? [c.uid as number] : [])),
    gone: [...had.keys()].filter((uid) => !has.has(uid)),
    relics: after.run.relics.flatMap((r) => (held.has(r.relic) ? [] : [r.relic as string])),
    gold: paid,
    hp: after.run.hp - before.run.hp,
  };
  return b.cards.length + b.bettered.length + b.gone.length + b.relics.length === 0 && b.gold === 0 && b.hp === 0 ? null : b;
}

// ---- what is under way -----------------------------------------------------------------------------------------------------

type Point = { readonly x: number; readonly y: number };
type Box = Point & { readonly w: number; readonly h: number };
/** One thing seen between two moments: `draw` with how far it is, 0 to 1. */
type Part = { readonly at: number; readonly ms: number; readonly draw?: (k: number) => void; readonly end?: () => void };
type Going = {
  readonly app: HTMLElement;
  readonly layer: HTMLElement;
  readonly rules: HTMLStyleElement;
  readonly act: number;
  parts: Part[];
  t: number;
  rate: number;
  /** What the bar's numbers still show of before, by the value's name. */
  readonly owed: { [value: string]: number };
  readonly put: (() => void)[];
};

const under = new Set<Going>();
/** The records seen home already: UNDO brings an old page's back, and it is not told twice. */
const told = new WeakSet<Brought>();
/** A press while a thing is on its way has it there so much sooner. */
const HURRY = 3.2;
/** The most the page's clock moves in one go here, so that a page slow to draw does not swallow the start. */
const STEP = 50;

const SHEET = `
[data-homing] { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: calc(var(--z-flight) + 1); }
[data-homing] > * { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
[data-homing] [data-own] * { animation-duration: 190ms !important; animation-delay: 0ms !important; }
[data-away] { visibility: hidden !important; }
[data-counts] { position: relative; color: transparent !important; }
[data-counts]::after { content: attr(data-counts); position: absolute; left: 0; top: 0; color: var(--paper); white-space: nowrap; }
@keyframes pelagic-lands { 0% { transform: scale(1); } 28% { transform: scale(1.5) rotate(-5deg); filter: brightness(1.5) drop-shadow(0 0 7px var(--game-glow)); } 60% { transform: scale(.93); filter: drop-shadow(0 0 5px var(--game-glow)); } 100% { transform: scale(1); } }
@keyframes pelagic-pays { 40% { transform: translateY(2px) scale(.9); } }
[data-lands] { animation: pelagic-lands 460ms ease-out; }
[data-pays] { animation: pelagic-pays 90ms ease-out 4; }
::view-transition-group(homing), ::view-transition-new(homing) { animation: none; }
::view-transition-old(homing) { display: none; }
`;

const say = (sound: One): void => sayTouch("back", { kind: "control", id: `${HOMING}${sound}` });

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const slowed = (k: number): number => 1 - (1 - k) ** 3;
const both = (k: number): number => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const gathers = (k: number): number => k * k * (1.7 * k - 0.7);
/** The point `k` of the way along a bend from `a` to `b` drawn toward `c`, and which way it runs there. */
function bend(a: Point, c: Point, b: Point, k: number): Point & { readonly angle: number } {
  const x = (1 - k) ** 2 * a.x + 2 * k * (1 - k) * c.x + k * k * b.x;
  const y = (1 - k) ** 2 * a.y + 2 * k * (1 - k) * c.y + k * k * b.y;
  const dx = (1 - k) * (c.x - a.x) + k * (b.x - c.x);
  const dy = (1 - k) * (c.y - a.y) + k * (b.y - c.y);
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
}

/** Where an element stands in the app's own px. */
function boxOf(app: HTMLElement, el: Element): Box | null {
  const r = el.getBoundingClientRect();
  const a = app.getBoundingClientRect();
  if (r.width === 0 || r.height === 0 || app.offsetWidth === 0) return null;
  const k = a.width / app.offsetWidth;
  return { x: (r.left - a.left + r.width / 2) / k, y: (r.top - a.top + r.height / 2) / k, w: r.width / k, h: r.height / k };
}

/** What a copy leaves behind: the page's marks of the thing, which a test, a sound or a press would take the copy for. */
const MARKS = ["id", "data-card-uid", "data-card-zone", "data-action-key", "data-action-name", "data-control", "data-tip", "data-thing", "data-pick", "data-away", "data-lands", "data-held", "data-home", "data-pair", "tabindex", "role", "aria-label"];

/** A thing in the air: `to` puts its middle at a point, so large and so turned. `w` and `h`: what it measured where it lay. */
type Carried = Box & { readonly el: HTMLElement; readonly to: (x: number, y: number, size?: number, turn?: number, seen?: number) => void };

/** A copy of `el` where it lies. `most`: how large it will be at its largest, so that it is drawn as sharp as that. */
function copied(g: Going, el: Element, most = 1): Carried | null {
  const box = boxOf(g.app, el);
  if (box === null) return null;
  const c = el.cloneNode(true) as HTMLElement;
  for (const x of [c, ...c.querySelectorAll("*")]) for (const m of MARKS) x.removeAttribute(m);
  Object.assign(c.style, { position: "static", margin: "0", transform: "none", transition: "none", visibility: "visible", zoom: String(most), width: `${box.w}px`, height: `${box.h}px` });
  return hung(g, c, box, most);
}

/** `inner` hung in the layer, `most` times the size of `box`. */
function hung(g: Going, inner: Element | string, box: Box, most = 1): Carried {
  const el = document.createElement("div");
  if (typeof inner === "string") el.innerHTML = inner;
  else el.appendChild(inner);
  Object.assign(el.style, { width: `${box.w * most}px`, height: `${box.h * most}px`, willChange: "transform" });
  g.layer.appendChild(el);
  const to: Carried["to"] = (x, y, size = 1, turn = 0, seen = 1) => {
    const k = size / most;
    el.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg) scale(${k}) translate(-50%,-50%)`;
    el.style.opacity = String(seen);
  };
  to(box.x, box.y);
  return { ...box, el, to };
}

/** Takes the thing itself off the page while its copy is in the air; the page that goes is pictured without it. */
function away(g: Going, el: Element): void {
  el.setAttribute("data-away", "");
  g.put.push(() => el.removeAttribute("data-away"));
}

/** Water left behind: `n` bubbles from about `p`, `wide` round it, rising. */
function bubbles(g: Going, at: number, p: Point, n: number, wide: number, seed = 1): void {
  for (let i = 0; i < n; i++) {
    const r = (k: number): number => ((Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453) % 1 + 1) % 1;
    const size = 5 + 9 * r(1);
    const from = { x: p.x + (r(2) - 0.5) * 2 * wide, y: p.y + (r(3) - 0.5) * wide };
    const up = 26 + 46 * r(4);
    let b: Carried | null = null;
    g.parts.push({
      at: at + 90 * r(5),
      ms: 380 + 240 * r(6),
      draw: (k) => {
        b ??= hung(g, '<svg viewBox="0 0 20 20" width="100%" height="100%"><circle cx="10" cy="10" r="8" fill="#e8f7d033" stroke="#e9f7cf" stroke-width="2.4"/><circle cx="7" cy="7" r="2" fill="#fff"/></svg>', { ...from, w: size, h: size });
        b.to(from.x + 8 * Math.sin(5 * k + i), from.y - up * slowed(k), 0.5 + 0.6 * k, 0, 1 - k ** 2);
      },
      end: () => b?.el.remove(),
    });
  }
}

/** A ring of light going out from `p`, `size` across at its middle; `from`: how large it begins. */
function rings(g: Going, at: number, p: Point, size: number, from = 0.3): void {
  let r: Carried | null = null;
  g.parts.push({
    at,
    ms: 380,
    draw: (k) => {
      r ??= hung(g, '<svg viewBox="0 0 40 40" width="100%" height="100%"><circle cx="20" cy="20" r="17" fill="none" stroke="var(--game-glow)" stroke-width="3"/></svg>', { ...p, w: size, h: size }, 2);
      r.to(p.x, p.y, lerp(from, 2, slowed(k)), 0, 1 - k);
    },
    end: () => r?.el.remove(),
  });
}

/** `el` is touched, once. */
function lands(g: Going, el: Element, mark = "data-lands"): void {
  el.removeAttribute(mark);
  void (el as HTMLElement).offsetWidth;
  el.setAttribute(mark, "");
  g.put.push(() => el.removeAttribute(mark));
}

/**
 * Carries a thing home from where it is at `at`: a breath back, then up and across in one bend, smaller as it goes, and in.
 * `mark`: what it goes to, looked for as it leaves, since the page that has it may not have been there before. Returns when it lands.
 */
function home(g: Going, c: Carried, at: number, from: () => Point & { readonly size?: number }, mark: () => Element | null, landed: (at: Element) => void, back: Point = { x: 0, y: 8 }): number {
  let way: { readonly a: Point; readonly c: Point; readonly b: Box; readonly size: number; readonly to: Element } | null = null;
  const ms = 420;
  g.parts.push({
    at,
    ms,
    draw: (k) => {
      if (way === null) {
        const to = mark();
        const b = to === null ? null : boxOf(g.app, to);
        if (to === null || b === null) return;
        const a = from();
        way = { a, b, size: a.size ?? 1, to, c: { x: lerp(a.x, b.x, 0.42), y: Math.min(a.y, b.y) - 0.04 * Math.abs(a.x - b.x) + 0.12 * Math.abs(a.y - b.y) } };
      }
      const { a, b, size } = way;
      const g0 = gathers(k);
      const p = bend(a, way.c, b, Math.max(0, g0));
      const last = Math.max(0.05, Math.min(b.w, b.h) / Math.max(c.w, c.h));
      const lean = Math.max(-16, Math.min(16, (b.x - a.x) / 40)) * Math.sin(Math.PI * Math.min(1, k * 1.15));
      const breath = k < 0.3 ? Math.sin((k / 0.3) * Math.PI) : 0;
      c.to(p.x - back.x * breath, p.y + back.y * breath, lerp(size, last, Math.max(0, g0) ** 0.8), lean);
    },
    end: () => {
      c.el.remove();
      const to = way?.to ?? mark();
      if (to === null) return;
      const b = boxOf(g.app, to);
      if (b !== null) {
        rings(g, g.t, b, 26);
        bubbles(g, g.t, { x: b.x, y: b.y + 8 }, 5, 14, c.x);
      }
      landed(to);
    },
  });
  // What it leaves in the water on its way.
  for (const k of [0.45, 0.62, 0.78]) g.parts.push({ at: at + ms * k, ms: 0, end: () => { const b = boxOf(g.app, c.el); if (b !== null) bubbles(g, g.t, b, 3, b.w * 0.3, k); } });
  return at + ms;
}

const deckMark = (g: Going) => (): Element | null => g.app.querySelector('[data-zone="deck"]');

// ---- what is paid ----------------------------------------------------------------------------------------------------------

/** The bar's number for a value, and the mark beside it. */
const valueOf = (app: HTMLElement, value: string): HTMLElement | null => app.querySelector(`[data-region="run-bar"] [data-value-of="${value}"]`);

/** Shows the bar's numbers as they are while something is on its way to them or from them; what the page says stays what is so. */
function count(): void {
  for (const value of [VALUE.gold, VALUE.hp]) {
    let left = 0;
    let app: HTMLElement | null = null;
    for (const g of under) (left += g.owed[value] ?? 0), (app = g.app);
    const el = app === null ? null : valueOf(app, value);
    if (el === null) continue;
    if (Math.round(left) === 0) el.removeAttribute("data-counts");
    else el.setAttribute("data-counts", String(Number(el.textContent) + Math.round(left)));
  }
}
const uncounted = (app: HTMLElement): void => app.querySelectorAll("[data-counts]").forEach((el) => el.removeAttribute("data-counts"));

/** A thing of the shop's picture that a page may take out of it (skin/alive.ts `Own`): where it is, and how large the page draws it. */
function cleanerNear(g: Going, p: Point): { readonly el: HTMLElement; readonly x: number; readonly y: number; readonly k: number; readonly heading: number; readonly flip: number } | null {
  const all = [...g.app.querySelectorAll<HTMLElement>('[data-own="wrasse"]:not([data-away])')].flatMap((el) => {
    const place = el.offsetParent as HTMLElement | null;
    const box = place === null ? null : boxOf(g.app, place);
    if (place === null || box === null) return [];
    const m = new DOMMatrix(getComputedStyle(el).transform);
    const k = box.w / place.offsetWidth;
    return [{ el, x: box.x - box.w / 2 + m.e * k, y: box.y - box.h / 2 + m.f * k, k: Math.hypot(m.a, m.b) * k, heading: (Math.atan2(m.b, m.a) * 180) / Math.PI, flip: Math.sign(m.a * m.d - m.b * m.c) }];
  });
  return all.filter((c) => c.x > 0 && c.x < g.app.offsetWidth).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] ?? null;
}

/** The nearest way round from one heading to another. */
const turned = (a: number, b: number, k: number): number => a + ((((b - a) % 360) + 540) % 360 - 180) * k;

/**
 * What a thing costs goes out of the catch to where it lies, and the nearest cleaner is there for it: it takes what comes,
 * fish by fish, and gives the thing a push. Returns when, and which way.
 */
function paid(g: Going, n: number, thing: Box): { readonly at: number; readonly push: Point } {
  const number = valueOf(g.app, VALUE.gold);
  const glyph = number?.previousElementSibling ?? null;
  const purse = glyph === null ? null : boxOf(g.app, glyph);
  if (number === null || glyph === null || purse === null) return { at: 60, push: { x: 0, y: -8 } };
  const who = cleanerNear(g, thing);
  // Its mouth comes to the thing's edge on its own side.
  const [dx, dy] = who === null ? [-1, -0.4] : [who.x - thing.x, who.y - thing.y];
  const out = Math.min(thing.w / 2 / Math.max(1e-6, Math.abs(dx)), thing.h / 2 / Math.max(1e-6, Math.abs(dy)));
  const mouth = { x: thing.x + dx * out * 1.02, y: thing.y + dy * out * 1.02 };
  const far = Math.hypot(dx, dy);
  const push = { x: (-dx / far) * 16, y: (-dy / far) * 16 };
  const comes = 215;
  const fish = Math.max(3, Math.min(7, Math.round(n / 18)));
  const every = 27;
  g.owed[VALUE.gold] = n;
  for (let i = 0; i < fish; i++) {
    let f: Carried | null = null;
    const side = (i % 2 ? 1 : -1) * (18 + 9 * (i % 3));
    g.parts.push({ at: i * every, ms: 0, end: () => { g.owed[VALUE.gold] = n - Math.round((n * (i + 1)) / fish); if (i === 0) lands(g, glyph, "data-pays"); } });
    g.parts.push({
      at: i * every,
      ms: comes + 35,
      draw: (k) => {
        if (f === null) {
          const c = glyph.cloneNode(true) as HTMLElement;
          Object.assign(c.style, { width: "100%", height: "100%" });
          f = hung(g, c, purse, 2);
          f.el.style.color = "var(--paper)";
          f.el.style.filter = "drop-shadow(0 1px 2px var(--ink))";
        }
        const q = both(k);
        const p = bend(purse, { x: lerp(purse.x, mouth.x, 0.35) + side, y: lerp(purse.y, mouth.y, 0.75) + side }, mouth, q);
        f.to(p.x, p.y + 5 * Math.sin(k * 14 + i) * (1 - k), 1 + 0.75 * Math.sin(Math.PI * Math.min(1, 0.12 + k)), Math.abs(p.angle) > 90 ? p.angle - 180 : p.angle);
      },
      end: () => f?.el.remove(),
    });
  }
  const first = comes + 35;
  const done = first + (fish - 1) * every;
  g.parts.push({ at: first, ms: 0, end: () => (say("catch.out"), bubbles(g, g.t, mouth, 4, 16)) });
  if (who !== null) {
    away(g, who.el);
    const c = who.el.cloneNode(true) as HTMLElement;
    c.removeAttribute("data-away");
    g.layer.appendChild(c);
    const put = (x: number, y: number, heading: number, size: number, flip: number): void => void (c.style.transform = `translate(${x}px,${y}px) rotate(${heading}deg) scale(${who.k * size},${who.k * flip})`);
    put(who.x, who.y, who.heading, 1, who.flip);
    const to = (Math.atan2(mouth.y - who.y, mouth.x - who.x) * 180) / Math.PI;
    const long = 96 * who.k;
    const there = { x: mouth.x - long * Math.cos((to * Math.PI) / 180), y: mouth.y - long * Math.sin((to * Math.PI) / 180) };
    const flipTo = Math.abs(to) > 90 ? -1 : 1;
    const roll = (k: number, a: number, b: number): number => (a === b ? b : lerp(a, b, Math.min(1, k * 3)));
    const stays = done + 50 - first;
    g.parts.push(
      { at: 0, ms: first - 30, draw: (k) => { const q = both(k); put(lerp(who.x, there.x, q), lerp(who.y, there.y, q), turned(who.heading, to, Math.min(1, k * 2.4)), 1 + 0.16 * Math.sin(Math.PI * k), roll(k, who.flip, flipTo)); } },
      // It snaps at each, and at the last it gives the thing a push.
      { at: first - 30, ms: stays + 80, draw: (k) => { const t = k * (stays + 80); const snap = Math.abs(Math.sin((t / every) * Math.PI)) * (t < stays ? 1 : 0); const shove = Math.sin(Math.PI * Math.max(0, Math.min(1, (t - stays + 40) / 120))); put(there.x + push.x * (0.35 * snap + 1.3 * shove), there.y + push.y * (0.35 * snap + 1.3 * shove), to, 1 + 0.07 * snap, flipTo); } },
      // Home again behind what it has let go.
      { at: done + 100, ms: 0, end: () => g.layer.prepend(c) },
      { at: done + 100, ms: 460, draw: (k) => { const q = both(k); const back = (Math.atan2(who.y - there.y, who.x - there.x) * 180) / Math.PI; const flip = Math.abs(back) > 90 ? -1 : 1; const late = Math.max(0, (k - 0.72) / 0.28); put(lerp(there.x, who.x, q), lerp(there.y, who.y, q) + 14 * Math.sin(Math.PI * k), turned(turned(to, back, Math.min(1, k * 3)), who.heading, late), 1, late > 0 ? roll(late, flip, who.flip) : roll(k, flipTo, flip)); }, end: () => (c.remove(), who.el.removeAttribute("data-away")) },
    );
  }
  return { at: done + 45, push };
}

// ---- a card is practised ---------------------------------------------------------------------------------------------------

/** What of a card's face is not as it was: each thing on the new one to lead the eye to. */
function fresh(was: Element, now: Element): readonly HTMLElement[] {
  const parts = (el: Element, of: string): readonly HTMLElement[] => [...el.querySelectorAll<HTMLElement>(of)];
  const differ = (of: string): readonly HTMLElement[] => { const a = parts(was, of); return parts(now, of).filter((x, i) => x.innerHTML !== a[i]?.innerHTML || x.dataset["against"] !== a[i]?.dataset["against"]); };
  return [...differ("[data-cost]"), ...parts(now, "mark.card-new"), ...differ("[data-body] > [data-against]")];
}

/**
 * The card comes to the middle of the page as what it was, goes through a hoop of the den's yard and is on the other side of
 * it what it is now; what is new on it lights, piece by piece, and it goes home.
 */
function practised(g: Going, pair: Element): ((at: number) => void) | null {
  const [old, up] = pair.querySelectorAll<HTMLElement>(".card");
  const lies = old === undefined ? null : boxOf(g.app, old);
  if (old === undefined || up === undefined || lies === null) return null;
  const [W, H] = [g.app.offsetWidth, g.app.offsetHeight];
  const phone = g.app.dataset["form"] === "phone";
  const size = ((phone ? 0.62 : 0.47) * H) / lies.h;
  const [w, h] = [lies.w * size, lies.h * size];
  const ring = { x: W / 2, y: H * (phone ? 0.53 : 0.52), rx: h * 0.15, ry: h * 0.62 };
  const [from, to] = [ring.x - w * 0.86, ring.x + w * 0.8];
  const dark = hung(g, "", { x: ring.x, y: ring.y, w: 1.7 * h, h: 1.2 * h }, 2);
  dark.el.style.background = "radial-gradient(closest-side, var(--ink) 30%, transparent)";
  const it = DEEP.now().it;
  const half = (near: boolean): Carried => hung(g, it?.hoopArt(g.act, 100 * (ring.rx / ring.ry), 100, near, 9) ?? "", { x: ring.x, y: ring.y, w: 2 * (ring.rx + 0.09 * ring.ry), h: 2 * 1.09 * ring.ry });
  const far = half(false);
  const film = hung(g, "", { x: ring.x, y: ring.y, w: 10, h: h * 1.02 });
  const a = copied(g, old, size)!;
  const b = copied(g, up, size)!;
  film.el.style.background = "linear-gradient(90deg, transparent, var(--game-lit) 35%, #fff 50%, var(--game-lit) 65%, transparent)";
  film.el.style.boxShadow = "0 0 26px 6px var(--game-glow)";
  g.layer.appendChild(film.el);
  const near = half(true);
  away(g, old);
  b.el.style.display = "none";
  const news = fresh(a.el, b.el);
  for (const n of news) Object.assign(n.style, { display: "inline-block", willChange: "transform" });
  for (const o of [film, dark, far, near]) o.to(ring.x, ring.y, 1, 0, 0);

  return (at) => {
    const [comes, through, reads] = [260, 370, 470];
    const [t1, t2, t3] = [at + comes, at + comes + through, at + comes + through + reads];
    const lasts = t3 + 300 - at;
    g.parts.push({ at, ms: lasts, draw: (k) => dark.to(ring.x, ring.y, 2, 0, 0.82 * Math.min(1, (k * lasts) / 240, ((1 - k) * lasts) / 300)), end: () => dark.el.remove() });
    // The hoop swings in, stands while the card goes through, and swings up and off.
    const hoop = (x: number, y: number, turn: number, seen: number): void => [far, near].forEach((o) => o.to(x, y, 1, turn, seen));
    g.parts.push(
      { at, ms: comes, draw: (k) => hoop(ring.x + 60 * (1 - slowed(k)), ring.y - 40 * (1 - slowed(k)), 14 * (1 - slowed(k)), Math.min(1, k * 1.8)) },
      { at: t1, ms: through, draw: (k) => hoop(ring.x + 5 * Math.sin(Math.PI * 3 * k) * (1 - k), ring.y, 2.4 * Math.sin(Math.PI * 3 * k), 1) },
      { at: t2, ms: 360, draw: (k) => hoop(ring.x - 30 * k, ring.y - 90 * k * k, -10 * k, 1 - k), end: () => [far, near].forEach((o) => o.el.remove()) },
    );
    // It is held up by both of its faces, and the hoop's plane is where the one ends and the other begins.
    const at0 = { x: a.x, y: a.y };
    const cut = (x: number): void => {
      const left = Math.max(-0.1, Math.min(1.1, (ring.x - x) / w + 0.5)) * 100;
      a.el.style.clipPath = `inset(-5% ${100 - left}% -5% -5%)`;
      b.el.style.clipPath = `inset(-5% -5% -5% ${left}%)`;
    };
    g.parts.push(
      { at, ms: comes, draw: (k) => { const q = both(k); a.to(lerp(at0.x, from, q), lerp(at0.y, ring.y, q) - 26 * Math.sin(Math.PI * q), lerp(1, size, slowed(k)), -5 * Math.sin(Math.PI * k)); } },
      { at: t1, ms: 0, end: () => (say("card.through"), (b.el.style.display = "")) },
      { at: t1, ms: through, draw: (k) => { const x = lerp(from, to, both(k)); const y = ring.y - 8 * Math.sin(Math.PI * k); const s = size * (1 + 0.04 * Math.sin(Math.PI * k)); a.to(x, y, s); b.to(x, y, s); cut(x); film.to(ring.x, ring.y, 1, 0, Math.abs(x - ring.x) < w / 2 ? 0.95 : 0); }, end: () => (a.el.remove(), film.el.remove(), (b.el.style.clipPath = "none")) },
    );
    for (const k of [0.32, 0.45, 0.58, 0.7]) g.parts.push({ at: t1 + through * k, ms: 0, end: () => bubbles(g, g.t, { x: ring.x, y: ring.y }, 5, h * 0.42, k) });
    // It is better: the card springs, and each thing that is new on it after it.
    g.parts.push({ at: t2, ms: 0, end: () => (say("card.better"), rings(g, g.t, { x: to, y: ring.y }, h * 0.8, 0.9), bubbles(g, g.t, { x: to, y: ring.y + h * 0.3 }, 12, w * 0.6)) });
    g.parts.push({ at: t2, ms: reads, draw: (k) => { const spring = Math.exp(-5 * k) * Math.sin(k * 19); b.to(to + 10 * k, ring.y - 6 * k, size * (1 + 0.1 * spring), 2.4 * spring); b.el.style.filter = `drop-shadow(0 0 ${26 * (1 - k) + 6}px var(--game-glow))`; } });
    news.forEach((n, i) =>
      g.parts.push({ at: t2 + 40 + i * 70, ms: 420, draw: (k) => { const s = 1 + 0.5 * Math.exp(-3 * k) * Math.sin(Math.PI * Math.min(1, k * 1.6)); n.style.transform = `scale(${s})`; n.style.filter = `drop-shadow(0 0 ${9 * (1 - k)}px var(--game-glow))`; } }),
    );
    home(g, b, t3, () => ({ x: to + 10, y: ring.y - 6, size }), deckMark(g), (mark) => (say("card.home"), lands(g, mark)));
  };
}

// ---- the whole of a step ----------------------------------------------------------------------------------------------------

/** How long a keepsake is held up to be looked at before it goes. */
const LIFTS = 250;

/** The layer over the page that what goes home is seen in. */
function laid(app: HTMLElement, act: number, rate: number): Going {
  const layer = document.createElement("div");
  layer.setAttribute("data-homing", "");
  layer.setAttribute("data-fx", "");
  layer.setAttribute("aria-hidden", "true");
  if (under.size === 0) layer.style.setProperty("view-transition-name", "homing");
  const sheet = document.createElement("style");
  sheet.textContent = SHEET;
  const rules = document.createElement("style");
  layer.append(sheet, rules);
  app.appendChild(layer);
  return { app, layer, rules, act, parts: [], t: 0, rate, owed: {}, put: [] };
}

/** Where the last press was made, on the page; its middle where there was none. */
function pressed(app: HTMLElement): Point {
  const p = lastPress();
  const a = app.getBoundingClientRect();
  const k = a.width / app.offsetWidth;
  return p === null ? { x: app.offsetWidth / 2, y: app.offsetHeight / 2 } : { x: (p.x - a.left) / k, y: (p.y - a.top) / k };
}

/** What a step brought, seen: read off the page that stands before it, as the page after it is about to be drawn. */
function begins(app: HTMLElement, b: Brought, act: number, rate: number): Going {
  const g = laid(app, act, rate);
  const { rules } = g;

  const pay = (thing: Box | null): { readonly at: number; readonly push: Point } => (b.gold < 0 && thing !== null ? paid(g, -b.gold, thing) : { at: 0, push: { x: 0, y: -8 } });
  const things = (): readonly { readonly el: Element; readonly goes: (c: Carried, at: number, push: Point) => void }[] => [
    ...b.cards.flatMap(({ offer }) => {
      const el = offer === null ? null : app.querySelector(`[data-card-uid="${offer.uid}"][data-card-zone="${offer.from}"]`);
      return el === null ? [] : [{ el, goes: (c: Carried, at: number, push: Point) => void home(g, c, at, () => c, deckMark(g), (mark) => (say("card.gain"), lands(g, mark)), { x: -push.x, y: push.y }) }];
    }),
    ...b.relics.flatMap((relic) => {
      const art = ART.relic(relic);
      const el = app.querySelector(`[data-home="${art}"]`);
      if (el === null) return [];
      const held = (): Element | null => app.querySelector(`[data-held="${art}"]`) ?? app.querySelector('[data-control="keepsakes"]');
      // Its place on the bar stands empty until it is in it.
      rules.textContent += `[data-held="${art}"]{visibility:hidden}`;
      return [{ el, goes: (c: Carried, at: number, push: Point) => {
        const large = Math.max(1, (0.15 * app.offsetHeight) / c.h);
        const up = { x: c.x + push.x, y: c.y - 0.05 * app.offsetHeight };
        g.parts.push({ at, ms: LIFTS, draw: (k) => { const q = slowed(k); c.to(lerp(c.x, up.x, q), lerp(c.y, up.y, q), lerp(1, large, q), 7 * Math.sin(Math.PI * 2 * k) * (1 - k)); c.el.style.filter = `drop-shadow(0 0 ${14 * q}px var(--game-glow))`; } });
        home(g, c, at + LIFTS, () => ({ ...up, size: large }), held, (mark) => { rules.textContent = ""; say("keepsake"); lands(g, mark); const m = boxOf(app, mark); if (m !== null) rings(g, g.t + 90, m, 54); });
      } }];
    }),
  ];
  const all = things();
  const pair = b.bettered.length === 0 ? null : app.querySelector(`[data-pair="${b.bettered[0]}"]`);
  const first = all[0]?.el ?? pair?.querySelector(".card") ?? null;
  const lay = first === null ? null : boxOf(app, first);
  const carried = all.flatMap(({ el, goes }) => {
    const c = copied(g, el, el.matches(".card") ? 1 : 3);
    if (c === null) return [];
    away(g, el);
    // It gives a little under the press, and is held until it is paid for.
    g.parts.push({ at: 0, ms: 130, draw: (k) => c.to(c.x, c.y, 1 - 0.045 * Math.sin(Math.PI * k)) });
    return [{ c, goes }];
  });
  const better = pair === null ? null : practised(g, pair);
  // What is given with nothing else comes from the control that was pressed.
  if (b.gold > 0) caught(g, b.gold, pressed(app), 0);
  if (carried.length === 0 && better === null) return g;
  // The page after it is there by now, and whoever is on it.
  g.parts.push({ at: 0, ms: 0, end: () => {
    const { at, push } = pay(lay);
    carried.forEach(({ c, goes }, i) => goes(c, at + 90 * i, push));
    better?.(Math.max(0, at - 120));
  } });
  return g;
}

/**
 * What she is given of catch swims from `from` to the bar, fish by fish, and is counted as it gets there; `at`: when the
 * first sets out. The more there is, the more of them.
 */
function caught(g: Going, n: number, from: Point, at: number): void {
  const number = valueOf(g.app, VALUE.gold);
  const glyph = number?.previousElementSibling ?? null;
  const purse = glyph === null ? null : boxOf(g.app, glyph);
  if (number === null || glyph === null || purse === null) return;
  const fish = Math.max(3, Math.min(11, Math.round(n / 4)));
  const every = 38;
  const [out, swims] = [170, 400];
  g.owed[VALUE.gold] = -n;
  for (let i = 0; i < fish; i++) {
    let f: Carried | null = null;
    const r = (k: number): number => ((Math.sin((i + 1) * 12.9898 * k) * 43758.5453) % 1 + 1) % 1;
    // Out of it every way first, and then all of them one way.
    const turn = -Math.PI * (0.08 + 0.84 * r(1));
    const far = 46 + 54 * r(2);
    const near = { x: from.x + 1.5 * far * Math.cos(turn), y: from.y + far * Math.sin(turn) };
    const over = { x: lerp(near.x, purse.x, 0.45), y: Math.min(near.y, purse.y) + (0.5 - r(3)) * 90 + 0.3 * Math.abs(near.y - purse.y) };
    const large = 1.5 + 0.7 * r(4);
    g.parts.push({
      at: at + i * every,
      ms: out + swims,
      draw: (k) => {
        if (f === null) {
          const c = glyph.cloneNode(true) as HTMLElement;
          Object.assign(c.style, { width: "100%", height: "100%" });
          f = hung(g, c, purse, 3);
          f.el.style.color = "var(--paper)";
          f.el.style.filter = "drop-shadow(0 1px 2px var(--ink))";
        }
        const t = k * (out + swims);
        if (t < out) {
          const q = slowed(t / out);
          f.to(lerp(from.x, near.x, q), lerp(from.y, near.y, q), large * q, Math.abs((turn * 180) / Math.PI) > 90 ? (turn * 180) / Math.PI + 180 : (turn * 180) / Math.PI);
          return;
        }
        const q = both((t - out) / swims) * 0.7 + 0.3 * ((t - out) / swims) ** 2;
        const p = bend(near, over, purse, q);
        f.to(p.x, p.y + 6 * Math.sin(t / 34 + i) * (1 - q), lerp(large, 1, q ** 2), Math.abs(p.angle) > 90 ? p.angle - 180 : p.angle);
      },
      end: () => {
        f?.el.remove();
        g.owed[VALUE.gold] = Math.round((n * (i + 1)) / fish) - n;
        if (i === 0) say("catch.in");
        lands(g, glyph, i === fish - 1 ? "data-lands" : "data-pays");
      },
    });
  }
}

/** What a step brought, said with nothing moving. */
function heardOnly(b: Brought): void {
  if (b.gold < 0) say("catch.out");
  if (b.gold > 0) say("catch.in");
  if (b.bettered.length > 0) say("card.better");
  else if (b.relics.length > 0) say("keepsake");
  else if (b.cards.length > 0) say("card.gain");
  else if (b.gone.length > 0) say("card.gone");
}

function ends(g: Going): void {
  under.delete(g);
  g.parts = [];
  for (const put of g.put) put();
  g.layer.remove();
  if (under.size === 0) uncounted(g.app);
  else count();
}

const hurry = (): void => under.forEach((g) => void (g.rate *= HURRY));

/** One of these runs while anything is under way. */
let runs = false;
function run(clock: Clock): void {
  if (runs) return;
  runs = true;
  let was = clock.now();
  window.addEventListener("pointerdown", hurry, { capture: true, passive: true });
  window.addEventListener("keydown", hurry, { capture: true, passive: true });
  clock.loop(() => {
    const now = clock.now();
    const dt = Math.min(STEP, Math.max(0, now - was));
    was = now;
    for (const g of [...under]) {
      if (!g.app.isConnected) {
        ends(g);
        continue;
      }
      g.t += dt * g.rate;
      const left: Part[] = [];
      const parts = g.parts;
      g.parts = [];
      for (const p of parts) {
        if (g.t < p.at) {
          left.push(p);
          continue;
        }
        const k = p.ms === 0 ? 1 : Math.min(1, (g.t - p.at) / p.ms);
        p.draw?.(k);
        if (k < 1) left.push(p);
        else p.end?.();
      }
      // What an end began comes after what was there before it.
      g.parts = [...left, ...g.parts];
      if (g.parts.length === 0) ends(g);
    }
    count();
    if (under.size > 0) return true;
    runs = false;
    window.removeEventListener("pointerdown", hurry, { capture: true });
    window.removeEventListener("keydown", hurry, { capture: true });
    return false;
  });
}

/**
 * Tells a step that brought something, before the page after it is drawn: the things it takes are still on the page. Nothing
 * where it has been told, or where nothing moves; `depth` is how much UNDO can take back, and less of it than before ends all.
 */
export function tell(m: Pick<Model, "local" | "obs" | "shell">, clock: Clock, level: MotionLevel = levelOf(m.shell.settings.motion)): void {
  const b = m.local.brought ?? null;
  // What a hunt paid waits for the page of the one that was beaten.
  if (b === null || b.hunt === true || told.has(b)) return;
  told.add(b);
  const factor = speedFactor[m.shell.settings.speed];
  const app = appOf();
  if (level === "off" || factor === 0 || app === null) return heardOnly(b);
  const g = begins(app, b, m.obs?.run.act ?? 1, 1 / factor);
  // Nothing of it was on the page.
  if (g.parts.length === 0) {
    ends(g);
    return heardOnly(b);
  }
  under.add(g);
  count();
  run(clock);
}

/** The app's own box, once it is laid out. */
function appOf(): HTMLElement | null {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>('[data-region="app"]');
  return app === null || app.offsetWidth === 0 ? null : app;
}

/**
 * What is won comes out of the one that was beaten, at `from` on the page that has just come (reward.tsx): the water is
 * stirred as each thing leaves it, `leaves` in ms, and the catch the hunt paid swims to the bar.
 */
export function comesOut(m: Pick<Model, "local" | "obs" | "shell">, clock: Clock, from: Point, leaves: readonly number[]): void {
  const b = m.local.brought ?? null;
  const paid = b === null || b.hunt !== true || told.has(b) ? null : b;
  if (paid !== null) told.add(paid);
  const factor = speedFactor[m.shell.settings.speed];
  const app = appOf();
  if (levelOf(m.shell.settings.motion) === "off" || factor === 0 || app === null) return paid === null ? undefined : heardOnly(paid);
  const g = laid(app, m.obs?.run.act ?? 1, 1 / factor);
  if (paid !== null) caught(g, paid.gold, from, 120);
  leaves.forEach((at, i) => {
    // The page's own time has the player's speed in it already.
    const t = at / factor;
    if (i === 0) g.parts.push({ at: t, ms: 0, end: () => say("won.out") });
    bubbles(g, t, from, 7, 60, i + 2);
  });
  under.add(g);
  count();
  run(clock);
}

/** Every page of a run has a bar, and the bar sees home what a step brings (bar.tsx). */
export function useHoming(): void {
  const store = useStore();
  useEffect(() => {
    let depth = store.getSnapshot().shell.undoDepth;
    return store.subscribe(() => {
      const { model, shell } = store.getSnapshot();
      if (shell.undoDepth < depth || shell.screen !== "game") [...under].forEach(ends);
      depth = shell.undoDepth;
      if (shell.screen === "game") tell(model as Model, store.clock);
    });
  }, [store]);
}
