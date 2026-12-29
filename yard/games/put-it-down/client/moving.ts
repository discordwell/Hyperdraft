// The landing put in motion: each moment of the fight as the page's own animations, read frame by frame from ../fight/moves.ts, and what
// flies through the air in it for a moment: a number that falls, a rung that breaks, a weight that presses, dust. And the small
// movement of everybody who is left alone. With the motion setting off only the numbers come and go.

import { type Body, ENDS, type End, type Fight, PLACES, type Shown, inLift, isThing } from "../fight/beam.ts";
import { BACK, boardAt, standing } from "../fight/lid.tsx";
import { BODY, CABIN, type Grip, LEGS_UP, type Lay, type Pose, THICK, type Two, type Hangs, cabinIn, deep, goesHome, hisIn, isStuck, SQUARE, leaps, meets, movesOf, onLid, strikes, tilt, yOf } from "../fight/moves.ts";
import { SUM, type Stood, fallIn, goesUp, long, standClear, wide } from "../fight/talks.ts";
import { COMES, GLAD, HERS_LATER, JAMS, PRESS, falls, isOnAt, passes, setsDown, when } from "../fight/times.ts";
import { type Painted, figureOf, painted, shapeOf } from "./art.tsx";
import { isHere } from "./ahead.ts";
import { HUE, INK } from "./skin.tsx";
import { iron } from "../fight/marks.tsx";
import { glyphs } from "./glyphs.tsx";

/** The classes of what moves by itself, while the board says it may (`on`). */
export const IDLE = { on: "pid-on", body: "pid-body", mover: "pid-mover", piano: "pid-piano", rests: "pid-rests", waits: "pid-waits", kicks: "pid-kicks" } as const;
const STYLE = `
@keyframes pid-breathe { to { scale: 1.014 .972 } }
@keyframes pid-shift { 0%, 38% { rotate: 0deg; translate: 0 } 44%, 60% { rotate: 2.6deg; translate: 3px 0 } 66%, 82% { rotate: -1.8deg; translate: -2px 0 } 90%, 100% { rotate: 0deg; translate: 0 } }
@keyframes pid-bear { to { scale: 1.012 .982 } }
@keyframes pid-sway { from { rotate: -.11deg; translate: 0 -.7px } to { rotate: .11deg; translate: 0 .9px } }
@keyframes pid-other { 0%, 74.9% { visibility: hidden } 75%, 95% { visibility: visible } 95.1%, 100% { visibility: hidden } }
@keyframes pid-same { 0%, 74.9% { visibility: visible } 75%, 95% { visibility: hidden } 95.1%, 100% { visibility: visible } }
@keyframes pid-kick { 0%, 100% { rotate: -5deg } 22% { rotate: 6deg } 46% { rotate: -2deg } 70% { rotate: 4deg } }
.${IDLE.waits} { visibility: hidden }
/* What they mean to do is said again in the lift once no number that fell stands there any more. */
[data-region="board"]:has([data-caged]) [data-caged-says] { visibility: hidden }
.${IDLE.on} .${IDLE.waits} { animation: pid-other 9s step-end infinite }
.${IDLE.on} .${IDLE.rests} { animation: pid-same 9s step-end infinite }
.${IDLE.on} .${IDLE.body} { animation: pid-breathe 1.55s ease-in-out infinite alternate, pid-shift 11s ease-in-out infinite }
.${IDLE.on} .${IDLE.kicks} { animation: pid-kick 1.1s ease-in-out infinite }
.${IDLE.on} .${IDLE.mover} { transform-origin: 50% 100%; animation: pid-bear 1.3s ease-in-out infinite alternate }
.${IDLE.on} .${IDLE.piano} { transform-box: fill-box; transform-origin: 50% 50%; animation: pid-sway 2.6s ease-in-out infinite alternate }
`;
if (typeof document !== "undefined" && document.getElementById("pid-moving") === null) document.head.append(Object.assign(document.createElement("style"), { id: "pid-moving", textContent: STYLE }));

/** The place of each thing that moves, as the page's own transform: read by the board at rest, and frame by frame in `play`. */
export const grandAt = (l: Lay, h: Two): string => `translate(${l.x[0]}px, ${(yOf(l, h[0]) + yOf(l, h[1])) / 2 - THICK}px) rotate(${tilt(l, h)}deg)`;
export const boxAt = (p: Pose): string => `translate(${p.x - BODY / 2}px, ${p.y - p.up - BODY + 2}px) rotate(${p.turn}deg) scale(${p.sx * p.face}, ${p.sy})`;
export const shadeAt = (p: Pose): string => `translate(${p.x - BODY / 2}px, ${p.y - 7}px) rotate(${Math.abs(p.turn) < 40 ? p.turn : 0}deg) scale(${Math.max(0.3, 1 - p.up / 190)}, 1)`;
export const chipAt = (p: Pose): string => ((at) => `translate(${at.x - BODY / 2}px, ${at.y - p.up - BODY - 26}px)`)(p.said ?? p);
/** Where one holds on in his picture (../art/sizes.json `hand`), from the middle of his feet; turned round at her end, for all of them were painted at his. */
export const gripOf: Grip = (w, way, side) => ((p) => (p?.hand === undefined ? null : [(side === 0 ? 1 : -1) * (p.hand[0] - (p.mid ?? p.w / 2)), p.hand[1] - 1]))(painted(`foe.${w.id}.${way}`));
/** The lift's cabin where it stands, or `down` its shaft until nothing of it is seen, and as crooked as it hangs; and one of its doors, `shut` 0 to 1. */
export const cabinAt = (l: Lay, { down, lean }: Hangs): string => `translateY(${down * deep(l)}px) rotate(${lean}deg)`;
export const doorAt = (side: 0 | 1, shut: number): string => `translateX(${(side === 0 ? -1 : 1) * 100 * (1 - shut)}%)`;
/** One of the two: the box he stands in, squashed as his knees bend, and the arm from his shoulder to the piano's end. */
export const TALL = [176, 142] as const, WIDE = [40, 56] as const;
export function moverAt(l: Lay, e: End, h: number, knee = 0, back = 0): { readonly box: string; readonly arm: string } {
  const s = e === 0 ? 1 : -1, x = l.x[e] - s * 46, ground = l.floor;
  const hand = Math.min(ground - 14, yOf(l, h) - 6);
  const sy = Math.max(74, Math.min(TALL[e], ground - hand + 34) * (1 - 0.3 * knee)) / TALL[e];
  const sx = 1 + (1 - sy) * 0.3 + knee * 0.12;
  const lean = (-s * back * Math.PI) / 180, up = (TALL[e] - 58) * sy, side = s * WIDE[e] * 0.3 * sx;
  const from = [x + side * Math.cos(lean) + up * Math.sin(lean), ground - up * Math.cos(lean) + side * Math.sin(lean)] as const;
  const to = [l.x[e] + s * 12, hand] as const;
  return {
    box: `translate(${x - 60}px, ${ground - TALL[e]}px) rotate(${-s * back}deg) scale(${sx}, ${sy})`,
    arm: `translate(${from[0]}px, ${from[1] - 7}px) rotate(${(Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI}deg) scaleX(${Math.hypot(to[0] - from[0], to[1] - from[1]) / 100})`,
  };
}

/** The four ways each of the two was painted holding it, the lowest first; none where one is missing. */
const HOLDS = ["low", "hip", "shoulder", "high"] as const;
export const holdsOf = (e: End): readonly Painted[] => ((all) => (all.every((x): x is Painted => x?.hand !== undefined) ? all : []))(HOLDS.map((way) => painted(`mover.${e}.${way}`)));
/**
 * What each hold is good for: from which height of the end to which (in px over the floor, for one painted as large as they are), and how much
 * he is stretched there. Never by more than an eighth, so that nobody grows or shrinks: the hands take the end where they come to it, under it or
 * by its face. And his head never comes up while the end goes down.
 */
const REACH: readonly { readonly to: number; readonly at: readonly [number, number]; readonly by: readonly [number, number] }[] = [
  { to: 88, at: [42, 72], by: [0.92, 1.12] },
  { to: 118, at: [88, 118], by: [0.93, 1.12] },
  { to: 205, at: [118, 205], by: [0.9, 1.1] },
  { to: Infinity, at: [205, 278], by: [0.9, 1.075] },
];
/** The painted one: which of the four, at this height, and how he is stretched so that his hands are at the piano's end. */
export function holdAt(l: Lay, e: End, h: number, knee = 0, back = 0): { readonly way: number; readonly box: readonly string[] } {
  const s = e === 0 ? 1 : -1, ground = l.floor, up = Math.max(18, ground - yOf(l, h) + 4);
  const all = holdsOf(e);
  const best = REACH.findIndex((r) => up < r.to);
  // One whose picture is still on its way is not to be seen: he holds it as in the nearest that is here.
  const way = all.map((p, i) => ({ i, far: Math.abs(i - best) + (isHere(p.url) ? 0 : 9) })).reduce((a, b) => (b.far < a.far ? b : a), { i: best, far: 9 }).i;
  const x = l.x[e] + s * 14;
  return { way, box: all.map((p, i) => {
    const r = REACH[i]!, u = Math.max(0, Math.min(1, (up - r.at[0]) / (r.at[1] - r.at[0])));
    // Higher than anybody was painted holding it, he is stretched as far as it takes; and what is under his hands never hangs in the air for more than a palm.
    const most = Math.max(r.by[0] + (r.by[1] - r.by[0]) * u, i === 3 ? up / p.hand![1] : 0);
    const sy = most * (1 - 0.12 * knee);
    return `translate(${x - p.hand![0]}px, ${ground - p.h}px) rotate(${-s * back * 0.6}deg) scale(${1 + (1 - sy) * 0.22}, ${sy})`;
  }) };
}

/** What the two do when it is down, one after the other, by their pictures. */
export const AFTER = ["glad", "cheers", "rests"] as const;
/** None of them until all are here: they hold on, as they did. */
export const afterOf = (e: End): readonly { readonly way: (typeof AFTER)[number]; readonly p: Painted }[] => ((all) => (all.every(({ p }) => isHere(p.url)) ? all : []))(AFTER.flatMap((way) => ((p) => (p === null ? [] : [{ way, p }]))(painted(`mover.${e}.${way}`))));
/** One of the two with nothing in his hands: he stands beside the end of the piano that is on the floor, or sits with his back against it. */
export const gladAt = (l: Lay, e: End, /** Nothing asks for it any more: pages.tsx still says 0. */ _: 0, { way, p }: ReturnType<typeof afterOf>[number], up = 0, squash = 0): string => `translate(${l.x[e] + (e === 0 ? -1 : 1) * (way === "rests" ? p.w / 2 - 10 : 46) - p.w / 2}px, ${l.floor - p.h - up}px) scale(${1 + squash * 0.5}, ${1 - squash})`;

const FRAME = 1000 / 60;
/** The first frame at or after a time: a number falls on the frame its blow lands on. */
const onFrame = (t: number): number => Math.ceil(t / FRAME) * FRAME;
/** How long a number that fell can be read, whatever the pace. */
const READ = 900;
/** What flies goes behind what is said (board.tsx `Person`), and a number that falls before everything: on a phone the aunt's skirt stood before "-4" (12-24). */
const FLIES = 5, READS = 9;
/** So far under the bar a number stands at least: it comes down on a bounce. */
const LANDS = 14;
/** Where each number stands that is still to be read. */
const fell = new WeakMap<HTMLElement, Stood>();

/** How far each has slipped down a steep lid while others went first: the next moment takes him on from there. */
let slid: ReadonlyMap<string, number> = new Map();
/** How the moment before left each of them (moves.ts `meets`). */
let left: ReadonlyMap<string, Pose> = new Map();
let running: Animation[] = [];
/** All that is under way, what flies on by itself too, for a press that plays the rest of it faster. */
let under = new Set<Animation>();
/** What only begins later, and then takes its own time to be read. */
let waits: { readonly a: Animation; readonly delay: number }[] = [];

/** A press during a replay: what moves goes on `by` times as fast from here, as the replay's clock and its sounds do. */
export function hasten(by: number): void {
  for (const a of under) if (a.playState === "running") a.updatePlaybackRate(a.playbackRate * by);
  for (const { a, delay } of waits) {
    const now = Number(a.currentTime ?? 0);
    if (a.playState === "running" && now < delay) a.currentTime = delay - (delay - now) / by;
  }
}

/** The moments are over: what still holds its last place lets go of it. */
export function settle(): void {
  for (const a of running) {
    // The board has just drawn each as he rests, into the first of his pictures, which the moment had hidden by now: he would be gone while it rings on.
    if (a.playState === "finished" || (a.effect as KeyframeEffect).target?.hasAttribute("data-from") === true) a.cancel();
    // One that is still under way when the page is ready again (a press cut the turn short) lets go as it ends.
    else a.onfinish = () => a.cancel();
  }
}

export type Playing = { readonly root: HTMLElement; readonly air: HTMLElement; readonly l: Lay; readonly was: Fight; /** How high the ends were drawn till now. */ readonly drawn: Two; readonly shown: Shown; /** 1 at Normal, less where all goes faster. */ readonly pace: number; /** How many times as fast a press has made the replay. */ readonly quick: number; /** How much larger than the landing what is read on it is drawn (phone.ts `Fit`). */ readonly q: number; readonly glides: boolean; /** How far down the bar comes. */ readonly bar: number; /** Where it says that all have gone home, or will as soon as this has been seen: nothing that falls may stand there. */ readonly notice: Stood | null };

/** For how long a number that fell can still be read, in ms. */
const staysFor = (el: HTMLElement): number => Math.max(0, ...el.getAnimations().map((a) => (Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0)) / (a.playbackRate || 1)));
/** Whether it keeps its place from those that land in `lands` ms: what has less than a third of its time left then has been read. */
const keepsPlace = (el: HTMLElement, lands: number): boolean => staysFor(el) > lands + 0.3 * READ;
/** Where the words of each stand, in the board's own px. */
function saidIn(root: HTMLElement): readonly Stood[] {
  const page = root.getBoundingClientRect(), k = page.width / (root.offsetWidth || 1);
  return [...root.querySelectorAll<HTMLElement>("[data-chip] > [data-tip-clear]")].flatMap((e) => {
    const b = e.getBoundingClientRect();
    return b.width === 0 ? [] : [{ x: (b.x + b.width / 2 - page.x) / k, top: (b.y - page.y) / k, half: b.width / 2 / k, high: b.height / k }];
  });
}
export function play({ root, air, l, was, drawn, shown, pace, quick, q, glides, bar, notice }: Playing): void {
  const { fight: now, ev } = shown;
  if (ev === null) return;
  if ((shown.nth ?? 0) === 0) slid = new Map(), left = new Map();
  const rate = quick / pace;
  under = new Set([...under].filter((a) => a.playState === "running"));
  waits = waits.filter(({ a }) => a.playState === "running");
  for (const a of running) a.cancel();
  running = [];
  const w = when(ev), sets = setsDown(ev), moves = movesOf(l, was, drawn, shown, gripOf, slid);
  slid = moves.slipped;
  const find = (mark: string): HTMLElement | null => root.querySelector<HTMLElement>(`[${mark}]`);
  const film = (el: Element | null, ms: number, at: (t: number) => Keyframe, own = false): Animation | null => {
    if (el === null) return null;
    const n = Math.max(1, Math.ceil(ms / FRAME));
    const a = el.animate(Array.from({ length: n + 1 }, (_, i) => at(Math.min(ms, i * FRAME))), { duration: ms, fill: "both" });
    a.playbackRate = rate;
    under.add(a);
    if (own) return a;
    running.push(a);
    // Then it is where the page has it, but for the end that is still coming down (`settle`) and the one that lies on the floor.
    // And whoever hangs from an end hangs there until the next moment takes him on.
    // And with nobody left the piano stays on the floor until the page goes.
    if (ev.t !== "weigh" && sets === null && now.who.every((x) => x.hung !== true) && !(ev.t === "tip" && ev.sink === true)) a.onfinish = () => a.cancel();
    return a;
  };
  /** A thing of the air: there for as long as it moves. */
  const fly = (style: Partial<CSSStyleDeclaration>, ms: number, at: (t: number) => Keyframe, text = ""): HTMLElement => {
    const el = document.createElement("div");
    Object.assign(el.style, { position: "absolute", left: "0", top: "0", zIndex: String(FLIES) }, style);
    el.textContent = text;
    air.append(el);
    film(el, ms, at, true)!.onfinish = () => el.remove();
    return el;
  };
  const dust = (x: number, y: number, from: number, size: number): void => {
    for (let i = 0; i < 6; i++) {
      const out = (i < 3 ? -1 : 1) * (0.5 + (i % 3) * 0.45), up = 0.25 + ((i * 7) % 5) * 0.14;
      fly({ width: "26px", height: "26px", borderRadius: "50%", background: INK.bone }, from + 460, (t) => ((u) => ({ transform: `translate(${x - 13 + out * size * (1 - (1 - u) ** 3)}px, ${y - 16 - up * size * u}px) scale(${0.5 + (u * size) / 60})`, opacity: t < from ? 0 : 0.75 * (1 - u) }))(Math.max(0, (t - from) / 460)));
    }
  };

  const lost = "lost" in ev ? ev.lost : {};
  const stoodNow = new Set<HTMLElement>();
  const caged = new Set(inLift(now).filter((x) => x.hung !== true).map((x) => x.uid)), cabin = cabinIn(l);
  /** Where somebody is when the moment is over, and as high as he is then: whoever slid stands up again. */
  const stoodAt = (b: Body): { readonly at: { readonly x: number; readonly y: number }; readonly head: number; /** How far under that his face begins: the boy's arms are over it. */ readonly arms: number } => ((p, h) => ((at) => ({ at, head: at.y - p.up - h, arms: Math.max(0, h - BODY) }))(p.said ?? p))(moves.body(b, Math.max(shown.ms, when(ev).ms)), b.inside !== undefined ? LEGS_UP : (figureOf(b.id, b.place >= 0 ? "sits" : "stands", "stands")?.h ?? BODY));
  /** Where a number comes from with one of the five keys of 12-24: half of what he wanted, the hit as often as the other weighs, and the noise of a crate as often as there was music. */
  const five = (uid: string, n: number): string | null => {
    if (ev.t === "tell" && ev.crash !== undefined) return now.made.music > 1 ? `${now.stay.racket} × ${now.made.music}` : null;
    if (ev.t === "tell" && ev.blow !== undefined) return `${n / ev.blow} × ${ev.blow}`;
    if (ev.t !== "slide") return null;
    const half = ev.halved?.[uid] ?? 0, rest = n - half, half_ = half > 0 ? "½ + " : "";
    if (uid === ev.uid) return half === 0 || rest !== ev.counts * ev.each * (ev.times ?? 1) ? null : `${half_}${ev.counts} × ${ev.each}${ev.times === undefined ? "" : ` × ${ev.times}`}`;
    return ev.blow !== undefined ? `${half_}${rest / ev.blow} × ${ev.blow}` : half > 0 ? `${half_}${rest}` : null;
  };
  const falling = Object.entries(lost).flatMap(([uid, n]) => {
    const b = now.who.find((x) => x.uid === uid) ?? was.who.find((x) => x.uid === uid);
    if (b === undefined || n <= 0) return [];
    // One number over each head: this one stands where he will stand when the moment is over, in the place of what he says, which comes back
    // after it. It is never over his face, nor over whoever is under him as it falls.
    const { at, head } = stoodAt(b), times = ev.t === "slide" ? (ev.times ?? 1) : 1, sum = five(uid, n) ?? (ev.t === "slide" && ev.each * times > 1 && n === ev.counts * ev.each * times ? `${ev.counts} × ${ev.each}${times > 1 ? ` × ${times}` : ""}` : ev.t === "strike" && ev.nth > 1 ? `${n / ev.nth} × ${ev.nth}` : null);
    const size = q * Math.min(66, 36 + n), high = size + (sum === null ? 0 : SUM.high * q);
    return [{ uid, n, x: at.x, head, sum, size, falls: { his: at.x, top: head - 6 - high, half: Math.max(long(n) * size + 8 * q, sum === null ? 0 : wide(sum) * SUM.size * q + 6 * q) / 2, high } }];
  });
  const inside = fallIn(falling.filter((o) => caged.has(o.uid)), { ...cabin, top: l.floor - CABIN.h, h: CABIN.h }, q), least = bar + LANDS * q;
  // What fell just before and is still to be read: his own goes up, clear of this one, and its sum has been read. Where there is no room for that it stays, and this one stands beside it: it
  // went half under the bar (12-24). In the lift it goes as this one lands.
  // One that will be gone when the first of these lands, or soon after, takes no room from them (two numbers stood over the piano, and both they were of at the door, 12-24): the boy's stood on his face, clear of a "-40" that was no longer there (12-24).
  // With motion off those of the moment before go as these come, for all stand still.
  const lone = falling.filter((o) => !caged.has(o.uid)), lands = lone.length === 0 ? 0 : glides ? Math.min(...lone.map((o) => onFrame(moves.falls.get(o.uid) ?? 0))) / rate : Infinity;
  const there = [...air.querySelectorAll<HTMLElement>("[data-fell]:not([data-caged])")], airs = there.filter((o) => keepsPlace(o, lands)), passing = there.filter((o) => !airs.includes(o));
  if (!glides) for (const o of passing) o.remove();
  for (const { uid, falls: { high } } of falling) if (!caged.has(uid)) for (const older of airs.filter((o) => o.dataset["fell"] === uid)) {
    const up = goesUp({ ...fell.get(older)!, high: Number.parseFloat(older.style.fontSize) }, high, least, airs.filter((o) => o !== older).map((o) => fell.get(o)!));
    if (up === null) continue;
    older.querySelector("div")?.remove();
    older.style.top = `${up.top}px`;
    fell.set(older, up);
  }
  // With motion off a number stays where it is while others come to stand under it: it makes room for the notice, and for what they say ("7 x 5" lay on her "167", 12-24).
  const still: readonly Stood[] = glides ? [] : [...(notice === null ? [] : [notice]), ...saidIn(root)];
  // Under the bar there is no room over one who stands high: his number lay on his own face, and beside another it lay on hers ("-12, 3 x 4", a marker, 12-24).
  const faces: readonly Stood[] = lone.length === 0 ? [] : now.who.filter((b) => !isThing(b) && !caged.has(b.uid)).map((b) => (({ at, head, arms }) => ({ x: at.x, top: head, half: 24 * q, high: 46 * q + arms }))(stoodAt(b)));
  const clear = standClear(lone.map((o) => o.falls), [...airs.map((o) => fell.get(o)!), ...still, ...faces], [8, (root.offsetWidth || 1e4) - 8], least, 6 * q);
  const places = new Map(lone.map((o, i) => [o.uid, clear[i]!]));
  if (still.length > 0) for (const o of airs) ((it, to) => { if (to.top !== it.top || to.x !== it.x) Object.assign(o.style, { left: `${to.x - 80 * q}px`, top: `${to.top}px` }), fell.set(o, to); })(fell.get(o)!, standClear([{ ...fell.get(o)!, his: fell.get(o)!.x }], [...still, ...airs.filter((x) => x !== o).map((x) => fell.get(x)!), ...clear], [8, (root.offsetWidth || 1e4) - 8], least, 6 * q)[0]!);
  for (const { uid, n, sum, size: own } of falling) {
    const from = glides ? onFrame(moves.falls.get(uid) ?? 0) : 0, cage = inside.get(uid);
    const size = cage?.size ?? own;
    const says = root.querySelector<HTMLElement>(`[data-chip="${uid}"] > [data-tip-clear]`);
    const before = cage === undefined ? [] : [...air.querySelectorAll<HTMLElement>("[data-caged]")].filter((o) => !stoodNow.has(o));
    const el = document.createElement("span"), { x, top } = cage ?? places.get(uid)!;
    stoodNow.add(el);
    if (cage === undefined) fell.set(el, places.get(uid)!);
    el.className = "display";
    el.dataset["fell"] = uid;
    if (cage !== undefined) el.dataset["caged"] = "";
    el.textContent = `-${n}`;
    // Where it comes from: so many places, and what each took off at this slope.
    if (sum !== null) el.append(Object.assign(document.createElement("div"), { textContent: sum, style: `font-size: ${cage?.small ?? SUM.size * q}px; -webkit-text-stroke-width: ${6 * q}px; color: ${INK.lacquer}` }));
    Object.assign(el.style, { position: "absolute", zIndex: String(READS), left: `${x - 80 * q}px`, top: `${top}px`, width: `${160 * q}px`, textAlign: "center", fontSize: `${size}px`, lineHeight: "1", color: "var(--hot)", webkitTextStroke: `${7 * q}px ${INK.ivory}`, paintOrder: "stroke fill" });
    air.append(el);
    const delay = from / rate, soon = (a: Animation): Animation => (delay > 0 && waits.push({ a, delay }), a);
    const a = soon(el.animate(glides ? [{ opacity: 1, transform: "translateY(10px) scale(.5)" }, { opacity: 1, transform: "translateY(-6px) scale(1.18)", offset: 0.08 }, { opacity: 1, transform: "none", offset: 0.17 }, { opacity: 1, transform: "none", offset: 0.82 }, { opacity: 0, transform: "translateY(-14px)" }] : [{ opacity: 1 }, { opacity: 1 }], { duration: READ, delay, fill: "forwards" }));
    if (delay > 0) soon(el.animate([{ visibility: "hidden" }, { visibility: "visible" }], { duration: delay + 1, easing: "steps(1, end)" }));
    // What others say where it stands goes for as long as it can be read.
    const over = (): void => {
      for (const o of passing) o.remove();
      if (cage !== undefined) for (const older of before) older.remove();
      // The number is narrower than the box it stands in.
      const mine = el.getBoundingClientRect(), [from, to] = [mine.x + mine.width * 0.18, mine.right - mine.width * 0.18];
      for (const other of root.querySelectorAll<HTMLElement>("[data-chip] > [data-tip-clear]")) {
        if (other === says) continue;
        const r = other.getBoundingClientRect();
        if (r.right > from && r.x < to && r.bottom > mine.y && r.y < mine.bottom) under.add(other.animate([{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], { duration: READ - 100 }));
      }
    };
    if (delay > 0 && glides) soon(el.animate([], { duration: delay })).onfinish = over;
    else if (glides) requestAnimationFrame(over);
    if (says !== null && glides) soon(says.animate([{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], { duration: READ, delay }));
    a.onfinish = () => el.remove();
    const number = find(`data-number="${uid}"`), old = find(`data-was="${uid}"`), had = was.who.find((x) => x.uid === uid)?.want;
    if (!glides || number === null || old === null || had === undefined || had === now.who.find((x) => x.uid === uid)?.want) continue;
    old.textContent = String(had);
    film(old, shown.ms, (t) => ({ opacity: t < from ? 1 : 0, easing: "step-end" }));
    film(number, shown.ms, (t) => ({ scale: t < from ? "1" : String(1 + 0.6 * Math.max(0, 1 - (t - from) / 200)) }));
  }
  if (!glides) return;

  const ms = Math.max(shown.ms, moves.ms);
  // Into the cage: what of it is past the cage's far post is seen no more.
  const goesIn = sets !== null && now.cage !== undefined, comes = ev.t === "arrives", post = cabin.x + cabin.w - 4, on = (e: End, t: number, at: string): string => (goesIn || comes ? `translateX(${moves.rolls(t).by[e]}px) ${at}` : at);
  film(find("data-grand"), ms, (t) => ({ transform: on(0, t, grandAt(l, moves.h(t))), ...(goesIn ? { clipPath: `inset(-600px ${Math.max(-300, l.x[1] + moves.rolls(t).by[0] - post)}px -100px -300px)` } : {}) }));
  // The water in the bowl stays level, and swings a little after the piano has stopped.
  film(find("data-water"), ms, (t) => ({ transform: `rotate(${-tilt(l, moves.h(t)) + (t < w.at || ev.t !== "tip" ? 0 : 5 * Math.sin((t - w.at) / 28) * Math.max(0, 1 - (t - w.at) / 260))}deg)` }));
  if (ev.t === "thing") film(find(`data-thing="r:${ev.id}"`), ms, (t) => ((u) => ({ transform: `translateY(${-26 * 4 * u * (1 - u)}px) scale(${1 + 0.35 * Math.sin(u * Math.PI)})` }))(Math.max(0, Math.min(1, (t - w.wind) / 340))));
  if (sets !== null) {
    film(find("data-level"), ms, (t) => ({ opacity: 1 - Math.max(0, Math.min(1, (t - sets.from) / 120)) }));
    film(find("data-won"), ms, (t) => ((u) => ({ transform: `translateX(-50%) scale(${u >= 1 ? 1 : 0.6 + 0.4 * u + 0.22 * Math.sin(u * Math.PI)})`, opacity: u > 0 ? 1 : 0 }))(Math.max(0, Math.min(1, (t - sets.to - HERS_LATER) / 240))));
    for (const e of ENDS) dust(l.x[e] + (e === 0 ? 40 : -40), l.floor, sets.to + HERS_LATER * e, 52);
    // The crates under an end are pushed out from under it before it comes down.
    for (const e of ENDS) if (now.prop[e] > 0) film(find(`data-prop="${e}"`), ms, (t) => ((u) => ({ transform: `translateX(${(e === 0 ? 150 : -150) * u * u}px)`, opacity: 1 - u * u }))(Math.max(0, Math.min(1, (t - sets.from + 420) / 420))));
  }
  /** When each of the two has come as far into the cage as they go. */
  const stops = (e: End): number => { let t = sets?.to ?? 0; while (t < ms && moves.rolls(t).by[e] < moves.rolls(ms).by[e]) t += FRAME; return t; };
  /** In the cage they stand behind its front. */
  const behind = goesIn ? { zIndex: 0 } : {};
  for (const e of ENDS) {
    const after = sets === null ? [] : afterOf(e), down = (sets?.to ?? 0) + HERS_LATER * e, free = after.length === 0 ? Infinity : goesIn ? stops(e) : down + GLAD.from;
    film(find(`data-mover="${e}"`), ms, (t) => ({ transform: moverAt(l, e, moves.h(t)[e], moves.knee(e, t), moves.back(e, t)).box }));
    film(find(`data-arm="${e}"`), ms, (t) => ({ transform: moverAt(l, e, moves.h(t)[e], moves.knee(e, t), moves.back(e, t)).arm }));
    holdsOf(e).forEach((_, i) => film(find(`data-hold="${e}-${i}"`), ms, (t) => ((at) => ({ transform: on(e, t, at.box[i]!), opacity: at.way === i && t < free ? 1 : 0, easing: "step-end", ...behind }))(holdAt(l, e, moves.h(t)[e], moves.knee(e, t), moves.back(e, t)))));
    // It is down: he straightens up from it, throws his arms up and hops twice, and sits down against it.
    after.forEach((it, i) => {
      // In the cage there is no time to sit down: he throws his arms up, and the gates shut.
      const from = goesIn ? (it.way === "cheers" ? free : Infinity) : i === 0 ? free : down + GLAD[it.way as "cheers" | "rests"], to = goesIn || after[i + 1] === undefined ? Infinity : down + GLAD[after[i + 1]!.way as "cheers" | "rests"];
      film(find(`data-glad="${e}-${it.way}"`), ms, (t) => {
        const u = t - from, hop = it.way !== "cheers" ? 0 : Math.max(0, Math.min(1.999, (u - 60) / 330)) % 1;
        const soft = Math.max(0, 1 - u / (it.way === "rests" ? 190 : 120));
        return { transform: on(e, t, gladAt(l, e, 0, it, (goesIn ? 14 : 34) * 4 * hop * (1 - hop), u < 0 ? 0 : it.way === "rests" ? -0.16 * soft : 0.18 * soft)), opacity: t >= from && t < to ? 1 : 0, easing: "step-end", ...behind };
      });
    });
  }
  if (ev.t === "lift" || (comes && ev.lift)) {
    for (const el of root.querySelectorAll("[data-cabin]")) film(el, ms, (t) => ({ transform: cabinAt(l, moves.cabin(t)) }));
    if (isStuck(now)) {
      const c = cabinIn(l);
      dust(c.x + 30, l.floor - CABIN.h + 50, JAMS.at, 60), dust(c.x + c.w - 30, l.floor - CABIN.h + 50, JAMS.at + 60, 60);
      film(root.parentElement, ms, (t) => ((u) => ({ transform: u <= 0 || u >= 1 ? "none" : `translate(${7 * Math.sin(u * Math.PI * 5) * (1 - u) ** 2}px, ${8 * Math.cos(u * Math.PI * 4) * (1 - u) ** 2}px)` }))((t - JAMS.at) / 360));
    }
  }
  if (comes) {
    // Their shadows come with them, and what is read of the fight stands there once they do: the rungs from the lowest up.
    for (const el of root.querySelectorAll("[data-under]")) film(el, ms, (t) => ({ transform: `translateX(${moves.rolls(t).by[0]}px)` }));
    const shows = (el: Element, from: number, small: string): void => void under.add(el.animate([{ opacity: 0, scale: small, offset: 0 }], { duration: 170 / rate, delay: (COMES.there - 60 + from) / rate, fill: "backwards", easing: "ease-out" }));
    for (const el of root.querySelectorAll<HTMLElement>("[data-rung]")) shows(el, 22 * Number(el.dataset["rung"]!.split("-")[1]), ".2 1");
    for (const el of root.querySelectorAll("[data-ladder-ground], [data-scale], [data-level], [data-count], [data-behind]")) shows(el, 0, "1");
    // The one who has just got on: dust under him, and the keys go down where he sits.
    // The cage comes up its shaft too, and stops with a jolt where it always stops: a step short.
    for (const el of root.querySelectorAll<HTMLElement>("[data-hoisted]")) film(el, ms, (t) => ((u, v) => ({ translate: `0 ${Number(el.dataset["hoisted"]) * (1 - u * (2 - u)) - (v <= 0 || v >= 1 ? 0 : 13 * Math.sin(v * Math.PI * 3) * (1 - v) ** 2)}px` }))(Math.max(0, Math.min(1, (t - COMES.cage.from) / (COMES.cage.to - COMES.cage.from))), (t - COMES.cage.to) / 330));
    const keys = [...root.querySelectorAll("[data-ivory]")];
    ev.on.forEach((uid, i) => ((b) => {
      if (b === undefined) return;
      const p = moves.body(b, isOnAt(i)), mid = ((b.place + 0.5) / PLACES) * keys.length, wide = 1.5 + b.weight;
      dust(p.x, p.y, isOnAt(i), 16 + 7 * b.weight);
      keys.forEach((key, n) => { if (Math.abs(n + 0.5 - mid) < wide) running.push(key.animate([{ transform: "none", opacity: 0 }, { transform: "translateY(4px)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 0 }], { duration: 420 / rate, delay: (isOnAt(i) + 14 * Math.abs(n + 0.5 - mid)) / rate })); });
    })(now.who.find((x) => x.uid === uid)));
    for (const e of ENDS) dust(l.x[e] + (e === 0 ? -30 : 30), l.floor, COMES.there - 70, 22);
  }
  if (ev.t === "lift" || (comes && ev.lift) || goesIn) {
    const at = (t: number): { readonly shut: number; readonly dark: number } => (goesIn ? moves.rolls(t) : moves.cabin(t));
    for (const side of [0, 1] as const) film(find(`data-door="${side}"`), ms, (t) => ({ transform: doorAt(side, at(t).shut) }));
    film(find("data-dark"), ms, (t) => ({ opacity: at(t).dark, easing: "step-end" }));
  }
  if (sets !== null && isStuck(now)) {
    // The man underneath: along the landing to it, up on his toes with his sign, and round to us.
    const { he } = JAMS, at = hisIn(l), share = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - sets.to - a) / (b - a)));
    const from = { goes: he.comes, hangs: he.hangs, leans: he.turns } as const, to = { goes: he.hangs, hangs: he.turns, leans: Infinity } as const;
    for (const way of ["goes", "hangs", "leans"] as const) film(find(`data-his="${way}"`), ms, (t) => {
      const u = share(t, he.comes, he.hangs), step = way === "goes" ? Math.abs(Math.sin(u * Math.PI * 4)) * 8 : way === "hangs" ? 7 * Math.sin(share(t, he.hangs, he.sign + 120) * Math.PI) : 0, is = t - sets.to >= from[way] && t - sets.to < to[way];
      return { transform: `translate(${way === "goes" ? (l.edge[1] - cabin.x - at.hangs) * (1 - u) : way === "leans" ? (at.hangs - at.leans) * (1 - share(t, he.turns, he.turns + 260)) : 0}px, ${-step}px)`, opacity: is ? 1 : 0, easing: "step-end" };
    });
    film(find("data-his-sign"), ms, (t) => ((u) => ({ transform: `rotate(${u <= 0 ? 0 : 12 * Math.sin(u * Math.PI * 6) * (1 - u) ** 1.5}deg)`, opacity: t - sets.to >= he.sign ? 1 : 0 }))(share(t, he.sign, he.sign + 1200)));
  }
  const carry = (b: Body, over: number, own: boolean, box: Element | null, shade: Element | null, pose: (t: number) => Pose): void => {
    film(box, over, (t) => ((p) => ({ transform: boxAt(p), opacity: p.there }))(pose(t)), own);
    // What he was painted doing, one picture after the other.
    const looks = [...(box?.querySelectorAll<HTMLElement>("[data-from]") ?? [])], from = looks.map((x) => Number(x.dataset["from"]));
    if (looks.length > 1) looks.forEach((x, i) => film(x, over, (t) => ({ opacity: t >= from[i]! && t < (from[i + 1] ?? Infinity) ? 1 : 0, easing: "step-end" }), own));
    film(shade, over, (t) => ((p) => ({ transform: shadeAt(p), opacity: 0.22 * p.there * Math.max(0.35, 1 - p.up / 160) }))(pose(t)), own);
    // His number is over his head in each of them: it was laid out for the last.
    const tall = looks.map((x) => Number(x.dataset["tall"])), more = (t: number): number => (looks.length < 2 ? 0 : tall[Math.max(0, from.findLastIndex((f) => t >= f))]! - tall.at(-1)!);
    if (!own) film(find(`data-chip="${b.uid}"`), over, (t) => ((p) => ({ transform: chipAt({ ...p, up: p.up + more(t) }), opacity: p.mute === true ? 0 : p.there }))(pose(t)));
  };
  const leaves = new Map<string, Pose>(), from = (b: Body, pose: (t: number) => Pose): ((t: number) => Pose) => ((it) => (leaves.set(b.uid, it(shown.ms)), it))(isThing(b) ? pose : meets(left.get(b.uid), pose));
  for (const b of now.who) carry(b, ms, false, find(`data-box="${b.uid}"`), find(`data-shade="${b.uid}"`), from(b, (t) => moves.body(b, t)));

  // Who goes home walks on while the next thing happens; a crate that fell breaks where it lies.
  for (const b of was.who.filter((x) => now.who.every((y) => y.uid !== x.uid))) {
    const goer = find(`data-goer="${b.uid}"`), box = goer?.querySelector("[data-box]"), shade = goer?.querySelector("[data-shade]");
    if (goer == null || box == null || shade == null) continue;
    const [body, under] = [box.cloneNode(true) as HTMLElement, shade.cloneNode(true) as HTMLElement];
    // Whoever goes down with the lift stands behind its doors as they shut.
    if (ev.t === "lift") for (const el of [under, body]) el.style.zIndex = "2", root.append(el);
    else for (const el of [under, body]) el.style.zIndex = String(FLIES), air.append(el);
    const home = ev.t === "go" ? goesHome(l, was, b, ev.uids.indexOf(b.uid), ev.last === true) : { ms, pose: (t: number) => moves.body(b, t) };
    carry(b, home.ms, true, body, under, from(b, home.pose));
    for (const el of [body, under]) for (const a of el.getAnimations()) a.onfinish = () => el.remove();
    const burst = isThing(b) ? painted(`foe.${b.id}.broken`) : null;
    if (burst !== null) ((at) => fly({ width: `${burst.w}px`, height: `${burst.h}px`, background: `url("${burst.url}") center / 100% 100%`, transformOrigin: "50% 100%" }, w.land + 700, (t) => ((u) => ({ transform: `translate(${at.x - burst.w / 2}px, ${at.y - burst.h}px) scale(${0.7 + 0.6 * (1 - (1 - u) ** 3)})`, opacity: t < w.land + 60 ? 0 : 1 - Math.max(0, u - 0.55) / 0.45 }))(Math.max(0, Math.min(1, (t - w.land - 60) / 640)))))(moves.body(b, w.land + 60));
    if (isThing(b)) for (let i = 0; i < 5; i++) {
      const at = moves.body(b, w.land + 60), out = (i - 2) * 34;
      fly({ width: "44px", height: "9px", borderRadius: "2px", background: i % 2 === 0 ? INK.ochre : INK.brass }, w.land + 620, (t) => ((u) => ({ transform: `translate(${at.x - 22 + out * (0.3 + u * 1.5)}px, ${at.y - 30 - 90 * 4 * u * (1 - u) * (0.6 + (i % 3) * 0.3) + 24 * u}px) rotate(${out * 6 * u}deg)`, opacity: t < w.land + 110 ? 0 : 1 - Math.max(0, u - 0.75) * 4 }))(Math.max(0, Math.min(1, (t - w.land - 110) / 510))));
    }
  }

  left = leaves;

  if (ev.t === "in") {
    // The lid drops open under him, he goes down through it, and his legs come up out of it.
    const box = find(`data-inside="${ev.uid}"`), part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
    film(box?.querySelector("[data-opens]") ?? null, ms, (t) => ({ opacity: t < w.wind ? 0 : 1, easing: "step-end" }));
    film(box?.querySelector("[data-flap]") ?? null, ms, (t) => ((u) => ({ transform: `scaleY(${u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.22 * Math.sin(u * Math.PI * 2.5) * (1 - u)})` }))(part(t, w.wind, w.wind + 330)));
    film(box?.querySelector("[data-drops]") ?? null, ms, (t) => ((u) => ({ transform: `translateY(${230 * u * u - 16 * Math.sin(Math.min(1, u * 3) * Math.PI)}px) rotate(${7 * Math.sin(t / 26)}deg) scaleX(${1 - 0.5 * u})` }))(part(t, w.wind, w.at)));
    film(box?.querySelector("[data-legs]") ?? null, ms, (t) => ((u) => ({ transform: `translateY(${LEGS_UP * (1 - u) - 17 * Math.sin(u * Math.PI)}px)` }))(1 - (1 - part(t, w.at, w.land + 60)) ** 2));
    film(box?.querySelector("[data-strings]") ?? null, ms, (t) => ({ transform: `translateX(${t < w.at ? 0 : 3 * Math.sin((t - w.at) / 9) * (1 - part(t, w.at, ms))}px)` }));
  }
  if (ev.t === "strike") {
    // The key he sits on the strings of goes down, and its hammer comes up beside him, draws back, and has him.
    const b = now.who.find((x) => x.uid === ev.uid) ?? was.who.find((x) => x.uid === ev.uid), keys = [...root.querySelectorAll("[data-ivory]")];
    const spot = b === undefined ? null : moves.body(b, 0), part = (t: number, a: number, c: number): number => Math.max(0, Math.min(1, (t - a) / (c - a)));
    if (spot !== null) {
      const wide = 190, high = 170, on = fly({ width: `${wide}px`, height: `${high}px`, overflow: "hidden", transformOrigin: "0 100%" }, ms, (t) => ({ transform: `translate(${spot.x - 58}px, ${spot.y - high + 6}px)`, opacity: t < ms ? 1 : 0, easing: "step-end" }));
      on.innerHTML = `<svg width="${wide}" height="${high}" viewBox="0 0 ${wide} ${high}" style="overflow:visible"><g data-hammer=""><path d="M96 176V84" stroke="${INK.lacquer}" stroke-width="13" stroke-linecap="round"/><path d="M96 176V84" stroke="${INK.ochre}" stroke-width="8" stroke-linecap="round"/><path d="M106 62V106H86Q62 104 60 84Q62 64 86 62Z" fill="${INK.ivory}" stroke="${INK.lacquer}" stroke-width="3" stroke-linejoin="round"/><path d="M96 60H112V108H96Z" fill="${INK.rust}" stroke="${INK.lacquer}" stroke-width="3" stroke-linejoin="round"/></g></svg>`;
      // The opening stays where it is while his legs fly.
      film(find(`data-inside="${ev.uid}"`)?.querySelector("[data-opens]") ?? null, ms, (t) => ((p) => ({ transform: `rotate(${-p.turn}deg) translate(${spot.x - p.x}px, ${spot.y - spot.up - p.y + p.up}px) rotate(${spot.turn}deg)` }))(moves.body(b!, t)));
      const hammer = on.querySelector<SVGGElement>("[data-hammer]")!;
      hammer.style.transformOrigin = "96px 170px";
      film(hammer, ms, (t) => {
        const back = 1 - (1 - part(t, 0, w.wind)) ** 2, hit = part(t, w.wind, w.at) ** 1.6, off = 1 - (1 - part(t, w.at, w.at + 190)) ** 2, down = part(t, w.at + 150, ms - 40) ** 2;
        return { transform: `translate(0px, ${130 * (1 - back) + 150 * down}px) rotate(${34 * back - 50 * hit + 30 * off}deg)` };
      }, true);
    }
    const i = Math.round(keys.length / 2) - 1 + ((ev.nth * 3) % 7) - 3;
    for (const key of keys.slice(i, i + 1)) running.push(key.animate([{ transform: "translateY(4px)", opacity: 1 }, { transform: "translateY(4px)", opacity: 1, offset: 0.6 }, { transform: "none", opacity: 0 }], { duration: 420 / rate }));
  }
  if ((ev.t === "act" && ev.does === "out") || ev.t === "go") {
    // Whoever was in it is out, and it shuts.
    const from = ev.t === "go" ? 60 : w.wind, to = ev.t === "go" ? 420 : w.ms;
    for (const el of root.querySelectorAll("[data-shuts]")) {
      const u = (t: number): number => Math.max(0, Math.min(1, (t - from - (to - from) * 0.45) / ((to - from) * 0.55)));
      film(el, ms, (t) => ({ opacity: u(t) < 1 ? 1 : 0, easing: "step-end" }));
      film(el.querySelector("[data-flap]"), ms, (t) => ({ transform: `scaleY(${1 - u(t) ** 2})` }));
    }
  }
  fiveKeys();
  if (ev.t === "stay" && now.just.back > was.just.back) {
    // All his strength leaves his scale, dot by dot, for the places every slide counts more.
    const page = root.getBoundingClientRect(), by = page.width / root.offsetWidth || 1, mid = (el: Element): readonly [number, number] => ((r) => [(r.x + r.width / 2 - page.x) / by, (r.y + r.height / 2 - page.y) / by] as const)(el.getBoundingClientRect());
    const dots = [...root.querySelectorAll('[data-scale="0"] [data-dot]')], plate = root.querySelector('[data-count="slide"]');
    if (plate !== null && dots.length > 0) {
      const to = mid(plate), all = 420 + 70 * (dots.length - 1);
      dots.forEach((dot, i) => ((from) => fly({ width: "20px", height: "20px", borderRadius: "50%", background: HUE[0], border: `2px solid ${INK.ivory}`, boxSizing: "border-box", zIndex: String(READS) }, 70 * i + 420, (t) => ((u) => ((s) => ({ transform: `translate(${from[0] - 10 + (to[0] - from[0]) * s}px, ${from[1] - 10 + (to[1] - from[1]) * s - 90 * 4 * u * (1 - u)}px) scale(${1 + 0.5 * Math.sin(u * Math.PI)})`, opacity: u >= 1 ? 0 : 1 }))(u * u * (3 - 2 * u)))(Math.max(0, Math.min(1, (t - 70 * i) / 400)))))(mid(dot)));
      under.add(plate.animate([{ scale: "1", offset: 0 }, { scale: "1", offset: 0.5 }, { scale: "1.35", offset: 0.62 }, { scale: "1.2", offset: 0.85 }, { scale: "1", offset: 1 }], { duration: (all + 260) / rate }));
    }
  }
  // CRATE UNDER IT: the crate comes off the lid in front of its end, and lands under it, whole.
  if (ev.t === "stay") for (const e of ENDS) if (now.prop[e] > was.prop[e]) {
    const crate = was.who.find((x) => isThing(x) && now.who.every((y) => y.uid !== x.uid)), p = painted("foe.crate.sits"), under_ = find(`data-prop="${e}"`), lands = 320;
    if (under_ !== undefined && under_ !== null) film(under_, ms, (t) => ({ opacity: t < lands ? 0 : 1, easing: "step-end" }));
    if (crate === undefined || p === null) continue;
    const from = onLid(l, now.h, crate.place), to = { x: e === 0 ? l.x[0] + 75 : l.x[1] - 75, y: l.floor };
    fly({ width: `${p.w}px`, height: `${p.h}px`, transformOrigin: "50% 100%" }, lands, (t) => ((u) => ({ transform: `translate(${from.x + (to.x - from.x) * u - p.w / 2}px, ${from.y + (to.y - from.y) * u * u - 90 * 4 * u * (1 - u) * 0.5 - p.h}px) rotate(${(e === 0 ? -1 : 1) * 14 * Math.sin(u * Math.PI)}deg)` }))(Math.max(0, Math.min(1, t / lands)))).innerHTML = `<img src="${p.url}" alt="" style="width:100%;height:100%">`;
    dust(to.x, to.y, lands, 40);
  }
  // Whoever comes out of his door sits down on the cushion.
  if (ev.t === "act" && ev.does === "on" && now.lid.includes("cushion") && now.who.find((x) => x.uid === ev.uid)?.place === (PLACES - 1) / 2) film(find('data-thing="r:cushion"'), ms, (t) => ((u) => ({ transform: `scale(${1 + 0.16 * u}, ${1 - 0.5 * u})` }))(t < w.at ? 0 : Math.max(0, 1 - (t - w.at) / 260)));
  if (ev.t === "stay" && now.stay.seat > was.stay.seat) {
    // The seats from which it counts more often light up, the middle one first.
    for (const el of root.querySelectorAll<HTMLElement>("[data-seat][data-counts]")) under.add(el.animate([{ scale: ".2", opacity: 0 }, { scale: "1.5 2.1", opacity: 1, offset: 0.45 }, { scale: "1", opacity: 1 }], { duration: 460 / rate, delay: (Math.abs(Number(el.dataset["seat"]) - (PLACES - 1) / 2) * 110) / rate, fill: "backwards" }));
  }

  if (ev.t === "slide" && ev.rides === true && now.skate !== null) {
    // The board rolls away under him to the other end, whatever becomes of him.
    const long = l.x[1] - l.x[0], to = now.skate, [x0, x1] = [boardAt(to === 0 ? 1 : 0, long), boardAt(to, long)];
    film(find("data-skate"), ms, (t) => ({ transform: `translate(${x0 + (x1 - x0) * falls(Math.max(0, Math.min(1, (t - w.wind) / Math.max(1, w.at - w.wind))))}px, 0px)` }));
  }
  if (ev.t === "slide") {
    // The keys go down under him as he comes past them.
    const from = was.who.find((x) => x.uid === ev.uid)?.place ?? 0, keys = [...root.querySelectorAll("[data-ivory]")];
    const across = ev.off === undefined ? ev.far : ev.far - 0.4;
    keys.forEach((key, i) => {
      const gone = (((i + 0.5) / keys.length) * 9 - 0.5 - from) * ev.dir;
      if (gone < 0 || gone > across + 0.4) return;
      const t = (w.wind + (w.at - w.wind) * passes(Math.min(across, gone), across)) / rate;
      const a = key.animate([{ transform: "none", opacity: 0 }, { transform: "translateY(4px)", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 0 }], { duration: 260 / Math.min(2, rate), delay: t });
      running.push(a);
    });
    if (ev.off !== undefined) ((b) => b !== undefined && ((p) => dust(p.x, p.y, w.land, 34 + 7 * ev.far))(moves.body(b, ms)))(now.who.find((x) => x.uid === ev.uid) ?? was.who.find((x) => x.uid === ev.uid));
  }
  if (ev.t === "cake") {
    const long = l.x[1] - l.x[0], one = standing(was.lid, long).find((x) => x.id === "cake"), s = ev.off === 0 ? -1 : 1;
    if (one !== undefined) {
      const from = one.left + one.w / 2, over = ev.off === 0 ? -10 : long + 10, lean = tilt(l, now.h);
      const on = (x: number): number => yOf(l, now.h[0] + ((now.h[1] - now.h[0]) * x) / long) - THICK - BACK;
      const [out, ground] = [over + s * 96, l.floor], part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
      const el = fly({ width: `${one.w}px`, height: `${one.h}px`, transformOrigin: "50% 100%" }, ms, (t) => {
        const u = falls(part(t, w.wind, w.at)), v = part(t, w.at, w.land), flat = part(t, w.land, w.land + 90);
        const x = t < w.at ? from + (over - from) * u : over + (out - over) * v, y = t < w.at ? on(Math.max(0, Math.min(long, x))) : on(ev.off === 0 ? 0 : long) + (ground - on(ev.off === 0 ? 0 : long)) * v * v;
        return { transform: `translate(${l.x[0] + x - one.w / 2}px, ${y - one.h}px) rotate(${flat > 0 ? 0 : lean + s * (11 + 10 * Math.sin(t / 22) * (t < w.at ? 1 : 0) + 62 * v)}deg) scale(${1 + 0.9 * flat}, ${1 - 0.78 * flat})`, opacity: 1 - part(t, ms - 160, ms) };
      });
      el.innerHTML = one.url === null ? `<svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">${shapeOf("relic/cake")}</svg>` : `<img src="${one.url}" alt="" style="width:100%;height:100%">`;
      for (let i = 0; i < 9; i++) ((dx) => fly({ width: `${12 + (i % 3) * 7}px`, height: `${10 + (i % 3) * 5}px`, borderRadius: "50%", background: i % 3 === 0 ? INK.rust : INK.ivory }, w.land + 460, (t) => ((u) => ({ transform: `translate(${l.x[0] + out + dx * (0.2 + u)}px, ${ground - 14 - (70 + 26 * (i % 4)) * 4 * u * (1 - u) * 0.6}px)`, opacity: t < w.land ? 0 : 1 - u * u }))(part(t, w.land, w.land + 460))))((i - 4) * 30);
    }
  }
  if (ev.t === "weigh") for (const e of ENDS) presses(e);
  if (ev.t === "tip" && ev.sink === true) {
    for (const e of ENDS) if (now.down === e) for (const [out, size] of [[0, 90], [60, 60], [-60, 60]] as const) dust(l.x[e] + out, l.floor, w.at, size);
    const shake = (t: number): string => ((u) => (u <= 0 || u >= 1 ? "none" : `translate(${15 * Math.sin(u * Math.PI * 5) * (1 - u) ** 2}px, ${13 * Math.cos(u * Math.PI * 4) * (1 - u) ** 2}px)`))((t - w.at) / 420);
    film(root.parentElement, ms, (t) => ({ transform: shake(t) }));
    // Every key of it goes down at once, and they come up one after another, from the end that struck.
    const keys = [...root.querySelectorAll("[data-ivory]")], low = now.down === 0;
    keys.forEach((key, i) => running.push(key.animate([{ transform: "translateY(4px)", opacity: 1 }, { transform: "translateY(4px)", opacity: 1, offset: 0.5 }, { transform: "none", opacity: 0 }], { duration: (260 + 16 * (low ? i : keys.length - i)) / rate, delay: w.at / rate })));
  }

  /** What five keys of 12-24 do on the landing, as they are played and as they work (../fight/marks.tsx). */
  function fiveKeys(): void {
    if (ev === null) return;
    const part = (t: number, a: number, b: number): number => Math.max(0, Math.min(1, (t - a) / (b - a)));
    const pops = (marks: string, each = 70): void => [...root.querySelectorAll<HTMLElement>(marks)].forEach((el, i) => under.add(el.animate([{ scale: ".2", opacity: 0 }, { scale: "1.5", opacity: 1, offset: 0.5 }, { scale: "1", opacity: 1 }], { duration: 420 / rate, delay: (i * each) / rate, fill: "backwards" })));
    if (ev.t === "stay") {
      if (now.stay.heavy > was.stay.heavy) pops('[data-iron], [data-count="heavy"]', 90);
      if (now.just.floor > was.just.floor) pops("[data-ground]");
      if (now.stay.next > was.stay.next) pops('[data-count="next"], [data-behind]');
      if (now.stay.racket > was.stay.racket) pops('[data-count="racket"]');
      if (now.stay.third + now.stay.half > was.stay.third + was.stay.half) pops("[data-behind]");
      if (now.just.halves > was.just.halves) for (const b of now.who.filter((x) => !isThing(x) && x.place >= 0)) halfOff(b, 40);
    }
    // WHO'S NEXT?: his door flies open, and what the next throw counts springs up, the larger the more it is.
    if (ev.t === "next") {
      pops("[data-behind]");
      const mark = find('data-count="next"'), big = 1.4 + 0.35 * Math.min(4, now.nexts ?? 1);
      if (mark !== null && mark !== undefined) under.add(mark.animate([{ scale: ".2" }, { scale: String(big), offset: 0.45 }, { scale: "1" }], { duration: 560 / rate }));
    }
    // Half of it is off him in the instant in which his foot begins to slip.
    if (ev.t === "slide") for (const uid of Object.keys(ev.halved ?? {})) ((b) => b !== undefined && halfOff(b, uid === ev.uid ? 0 : moves.falls.get(uid) ?? w.at))(was.who.find((x) => x.uid === uid));
    // An iron weight comes down on whoever is hit, as large as it counts.
    const blow = ev.t === "slide" || ev.t === "tell" ? ev.blow : undefined;
    if (blow !== undefined) for (const uid of Object.keys(lost)) if (ev.t !== "slide" || uid !== ev.uid) {
      const b = now.who.find((x) => x.uid === uid) ?? was.who.find((x) => x.uid === uid), at = moves.falls.get(uid) ?? w.at;
      if (b === undefined) continue;
      const p = moves.body(b, at), size = 58 + 9 * Math.min(6, blow), y = p.y - p.up - BODY * 0.62;
      const el = fly({ width: `${size}px`, height: `${size}px`, transformOrigin: "50% 100%" }, at + 460, (t) => ((u, off) => ({ transform: `translate(${p.x - size / 2}px, ${y - size / 2 - 150 * (1 - u * u)}px) scale(${1 + 0.3 * Math.max(0, 1 - part(t, at, at + 160)) * (t >= at ? 1 : 0)}, ${1 - 0.34 * Math.max(0, 1 - part(t, at, at + 160)) * (t >= at ? 1 : 0)})`, opacity: t < at - 110 ? 0 : 1 - off }))(part(t, at - 110, at), part(t, at + 300, at + 460)));
      el.innerHTML = `<svg class="display" width="100%" height="100%" viewBox="0 0 36 36" style="overflow:visible">${iron(blow)}</svg>`;
    }
    // The crate has crashed down the stairs: its noise goes out in rings from where it fell, the wider the louder it was.
    if (ev.t === "tell" && ev.crash !== undefined) {
      const x = l.x[ev.crash.off] + (ev.crash.off === 0 ? -70 : 70), y = l.floor - 24, wide = 260 + 60 * Math.min(8, now.made.music);
      for (let i = 0; i < 3; i++) fly({ width: "100px", height: "100px", boxSizing: "border-box", borderRadius: "50%", border: `${7 - i}px solid ${i === 1 ? INK.ochre : INK.ivory}`, zIndex: "4" }, 90 * i + 480, (t) => ((u) => ({ transform: `translate(${x - 50}px, ${y - 50}px) scale(${0.2 + (wide / 100) * (1 - (1 - u) ** 2)})`, opacity: t < 90 * i ? 0 : 0.9 * (1 - u) }))(part(t, 90 * i, 90 * i + 480)));
      film(find("data-grand"), ms, (t) => ({ transform: `${grandAt(l, moves.h(t))} translate(0px, ${-7 * Math.sin(part(t, w.at, w.at + 200) * Math.PI * 3) * (1 - part(t, w.at, w.at + 200))}px)` }));
    }
    // Whoever has gone home is what those at his end go by: a small house comes from where he was to each of them, and to who waits behind the doors.
    if (ev.t === "tell" && ev.after !== undefined) {
      const page = root.getBoundingClientRect(), by = page.width / root.offsetWidth || 1, door = find("data-behind")?.getBoundingClientRect();
      const to: Two[] = [...Object.keys(lost).flatMap((uid) => ((b) => (b === undefined ? [] : [((p) => [p.x, p.y - BODY * 0.8] as const)(moves.body(b, w.at))]))(now.who.find((x) => x.uid === uid))), ...(door !== undefined && ev.after.behind.some((n) => n > 0) ? [[(door.x + door.width / 2 - page.x) / by, (door.y + door.height / 2 - page.y) / by] as const] : [])];
      const e = to.length === 0 ? 1 : to.reduce((n, [x]) => n + x, 0) / to.length < (l.x[0] + l.x[1]) / 2 ? 0 : 1, from: Two = [l.x[e] + (e === 0 ? -60 : 60), l.floor - 70];
      for (const [x, y] of to) fly({ width: "42px", height: "42px", boxSizing: "border-box", borderRadius: "50%", background: "var(--focus)", color: INK.lacquer, border: `3px solid ${INK.lacquer}`, zIndex: String(READS) }, w.at + 170, (t) => ((u) => ({ transform: `translate(${from[0] - 21 + (x - from[0]) * u}px, ${from[1] - 21 + (y - from[1]) * u - 60 * 4 * u * (1 - u)}px) scale(${t < 90 ? 0.4 + (0.8 * t) / 90 : 1.2 - 0.5 * part(t, w.at, w.at + 170)})`, opacity: 1 - part(t, w.at, w.at + 170) }))(part(t, 60, w.at) ** 1.4)).innerHTML = `<svg width="100%" height="100%" viewBox="-3 -3 30 30">${glyphs["home"]!.svg}</svg>`;
      if (ev.after.behind.some((n) => n > 0)) pops("[data-behind]");
    }
  }
  /** Half of what he wanted leaves him at his feet: a disc breaks in two. */
  function halfOff(b: Body, from: number): void {
    const p = moves.body(b, from), size = 54, y = p.y - p.up - 18, part = (t: number, a: number, c: number): number => Math.max(0, Math.min(1, (t - a) / (c - a)));
    for (const side of [-1, 1]) fly({ width: `${size}px`, height: `${size}px`, borderRadius: "50%", boxSizing: "border-box", background: side < 0 ? INK.ivory : "var(--hot)", border: `4px solid ${INK.lacquer}`, clipPath: side < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }, from + 520, (t) => ((on, u) => ({ transform: `translate(${p.x - size / 2 + (side > 0 ? 58 * u : -6 * u)}px, ${y - size / 2 + (side > 0 ? 70 * u * u - 34 * u : -8 * u)}px) rotate(${side > 0 ? 70 * u : -8 * u}deg) scale(${on})`, opacity: t < from ? 0 : 1 - part(t, from + 400, from + 520) }))(0.4 + 0.75 * Math.sin((part(t, from, from + 130) * Math.PI) / 1.6), part(t, from + 150, from + 520)));
  }

  /** Our wound: each red square jumps from the row onto the end and drives it down a rung, and the top rung of the ladder breaks off. */
  function presses(e: End): void {
    if (ev?.t !== "weigh") return;
    const n = Math.min(PRESS.most, ev.short[e]);
    /** Where a thing of the page stands, in the landing's own px: it may be drawn smaller, and what is read on it larger again. */
    const on = root.getBoundingClientRect(), by = on.width / root.offsetWidth || 1;
    const places = (el: Element | null): { readonly x: number; readonly y: number; readonly w: number } | null => ((r) => (r === undefined ? null : { x: (r.x - on.x) / by, y: (r.y + r.height / 2 - on.y) / by, w: r.width / by }))(el?.getBoundingClientRect());
    /** Who hangs before the piano's front there, and what he says. */
    const taken = now.who.filter((x) => x.hung === true && x.side === e).flatMap((x): Two[] => {
      const at = moves.body(x, 0), says = find(`data-chip="${x.uid}"`)?.querySelector("[data-tip-clear]")?.getBoundingClientRect(), mid = at.said?.x ?? at.x;
      return [[mid - 36, mid + 36], ...(says === undefined ? [] : [[(says.x - on.x) / by - 7, (says.right - on.x) / by + 7] as const])];
    }), xs = strikes(l, e, n, taken);
    for (let k = 0; k < n; k++) {
      const hits = onFrame(PRESS.first + PRESS.each * k), leaves = hits - 320;
      const red = places(find(`data-red="${e}-${k}"`)), x0 = red === null ? l.x[e] : red.x + red.w / 2, y0 = red?.y ?? l.floor + 25;
      const x1 = xs[k]!, along = (x1 - l.x[0]) / (l.x[1] - l.x[0]);
      film(find(`data-red="${e}-${k}"`), ms, (t) => ({ opacity: t < leaves ? 1 : 0, easing: "step-end" }));
      fly({ width: `${SQUARE}px`, height: `${SQUARE}px`, boxSizing: "border-box", borderRadius: "5px", background: "var(--hot)", border: `3px solid ${INK.ivory}` }, ms, (t) => {
        const u = Math.max(0, Math.min(1, (t - leaves) / 320)), h = moves.h(t), [x, y] = leaps([x0, y0], [x1, yOf(l, h[0] + (h[1] - h[0]) * along) - THICK / 2], u);
        const flat = t < hits ? 0 : 0.5 * Math.max(0, 1 - (t - hits) / 150);
        return { transform: `translate(${x - SQUARE / 2}px, ${y - SQUARE / 2}px) scale(${0.6 + 0.4 * u + flat * 0.5}, ${0.6 + 0.4 * u - flat * 0.8}) rotate(${t < hits ? 180 * u : 0}deg)`, opacity: t < leaves ? 0 : 1 - Math.max(0, (t - ms + 170) / 170) };
      }).dataset["press"] = `${e}-${k}`;
      const high = was.reach[e] - k;
      if (high <= 0) continue;
      const rung = places([...(find(`data-rung="${e}-${high}"`)?.querySelectorAll("span") ?? [])].at(-1) ?? null);
      if (rung === null) continue;
      const { x, w: wide } = rung, y = rung.y - 5, deep = l.floor - y - 8;
      film(find(`data-rung="${e}-${high}"`), ms, (t) => ({ opacity: t < hits ? 0 : 1, easing: "step-end" }));
      const wood = { height: "11px", borderRadius: "4px", background: "var(--hot)", border: `1px solid ${INK.lacquer}`, boxSizing: "border-box" };
      fly({ ...wood, width: `${wide}px` }, hits, (t) => ({ transform: `translate(${x}px, ${y + (t > hits - 220 ? 2.2 * Math.sin(t * 0.7) : 0)}px)` }));
      for (const side of [-1, 1]) {
        // The half on the side of whoever holds the end falls almost straight down: it flew before her face.
        const aside = side === (e === 0 ? 1 : -1) ? 0.28 : 1;
        fly({ ...wood, width: `${wide / 2 + 1}px` }, hits + 820, (t) => ((u) => ({ transform: `translate(${x + (side < 0 ? 0 : wide / 2) + side * 46 * aside * u}px, ${y - 70 * u * (1 - u) * 2 + deep * u ** 2.2}px) rotate(${side * (24 + 330 * u)}deg) scale(1.15)`, opacity: t < hits ? 0 : 1 - Math.max(0, u - 0.88) * 8 }))(Math.max(0, Math.min(1, (t - hits) / 760))));
        for (let i = 0; i < 4; i++) fly({ width: "13px", height: "4px", background: i % 2 === 0 ? INK.ivory : "var(--hot)" }, hits + 420, (t) => ((u) => ({ transform: `translate(${x + wide / 2 + side * (18 + 30 * i) * aside * u}px, ${y + (i - 2.4) * 34 * u + 110 * u * u}px) rotate(${side * 400 * u + i * 40}deg)`, opacity: t < hits ? 0 : 1 - u * u }))(Math.max(0, Math.min(1, (t - hits) / 400))));
      }
    }
  }
}
