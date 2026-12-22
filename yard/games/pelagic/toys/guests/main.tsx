// The toy: a host with two guests. A guest held near a follower lets go of its card and is on that one's back, where it
// would sit, and every number says what it would be; let go, it stays. What END TURN will do shows on the animals
// themselves. The rule is rule.ts's, the guests' own motion riders.ts's; here is what is where, and when.

import type { CSSProperties } from "react";
import { depthOf } from "../../skin/places.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Figure } from "../../client/board/cast.ts";
import { drawFlat } from "../../client/board/cast.ts";
import { live } from "../../client/board/live.ts";
import type { Pt, Way as Lane } from "../../client/board/measure.ts";
import { clamp, lerp, smooth } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import { LOOKS, current } from "../../client/board/skin-paint.ts";
import { sizeOf } from "../../client/board/size.ts";
import { width } from "../../client/board/stand.ts";
import type { OrderChoice, StrikeRef } from "../../client/shape.tsx";
import { p as C } from "../../skin/palette.ts";
import type { View } from "../base/board.ts";
import { cardDef } from "../base/cards.ts";
import type { Happened, Held } from "../base/fight.ts";
import { canPlay, figOf } from "../base/fight.ts";
import { mount } from "../base/page.tsx";
import type { G, Pose, Table, Toy, Way } from "../base/table.ts";
import { isGuest } from "./cards.ts";
import { start } from "./fight.ts";
import { Line, TINT } from "./line.tsx";
import type { Look } from "./panel.tsx";
import { Panel, layOut } from "./panel.tsx";
import type { Columns } from "./pool.ts";
import { ownSize, tallest, waitingPlaces } from "./pool.ts";
import type { Seated } from "./riders.ts";
import { Riders, guestSize, placeOn } from "./riders.ts";
import type { Aboard, GuestEnd, GuestFight } from "./rule.ts";
import { board, cast, endTurn, givenOf, guardsToo, guestsOf, hasRoom, ordered, stillGuards, strikesOf } from "./rule.ts";

type T = Table<Aboard>;
const backdrop = "bg.sparks.fight";
const act = depthOf(backdrop);

/** One that strikes and still guards stands in two places: where it strikes, and, under this much more of an id, where it guards. */
const ECHO = 1e6;
const isEcho = (id: number): boolean => id >= ECHO;
const echoOf = (id: number): FigureId => `f${ECHO + id}`;
const idOf = (fig: FigureId): number => Number(fig.slice(1));

/** What is on the water now, beside the scene. */
const now = {
  riders: new Riders(),
  fight: null as GuestFight | null,
  playing: null as T["playing"],
  /** Guests that have left their hosts as the turn plays. */
  gone: new Set<number>(),
  /** Whether the hunt's turn has come, as it plays: who struck and still guards has gone back to its strike. */
  hunted: false,
  columns: new Map() as Columns,
  /** How plainly each back shows its free place, by its figure. */
  seats: new Map<FigureId, number>(),
  /** Who has two aboard while a guest is in the hand. */
  dim: new Map<FigureId, number>(),
  /** Who has no place left for the guest in the hand, and how hard it says so. */
  full: new Map<FigureId, number>(),
  look: null as Look | null,
  /** One just put down is not laid out while the mouse is still on it. */
  mute: null as { readonly id: number; readonly at: number; met: boolean } | null,
  held: null as { readonly id: number } | null,
  /** Since when a creature has been looked at, and which. */
  eye: null as { readonly id: number; readonly at: number; readonly x: number; readonly y: number } | null,
  /** Whom the turn that plays has Stung. */
  stung: new Set<FigureId>(),
  echoes: new Map<FigureId, number>(),
};

const ends = new WeakMap<GuestFight, GuestEnd>();
function endOf(f: GuestFight): GuestEnd {
  let e = ends.get(f);
  if (e === undefined) ends.set(f, (e = endTurn(f)));
  return e;
}

// ---- who is aboard whom, as it is shown ------------------------------------------------------------------------------

/** The fight that is shown: with the held card played, or as it plays out. `was`: the one before, whose hosts may have gone. */
function shownOf(t: T): { readonly f: GuestFight; readonly was: GuestFight } {
  const { playing: p, held: h } = t;
  if (p !== null) return p.key === "end" ? { f: p.from, was: p.from } : { f: p.to, was: p.from };
  return h?.run != null ? { f: h.run.f, was: t.fight } : { f: t.fight, was: t.fight };
}
/** That fight with the order of the fish in the hand (table.ts `shown`): what END TURN would play now. Asked every frame, and worked out when the order changes. */
let last: { readonly f: GuestFight; readonly id: number; readonly o: string; readonly then: GuestFight } | null = null;
function asIs(t: T): GuestFight {
  const { f } = shownOf(t);
  const { hand } = live.scene ?? { hand: null };
  if (t.playing !== null || t.held !== null || hand === null) return f;
  const o = `${hand.order.kind}${hand.order.guards ?? ""}`;
  if (last === null || last.f !== f || last.id !== hand.id || last.o !== o) last = { f, id: hand.id, o, then: orderedNow(f, hand.id, hand.order) };
  return last.then;
}
const aboardWay = (t: T): { readonly uid: number; readonly host: number } | null => {
  const key = t.held?.way?.key.split(":");
  return key?.[0] === "aboard" ? { uid: Number(key[1]), host: Number(key[2]) } : null;
};

/** Whose host goes to make room, by the play that is held or plays out: they come off, and are not yet anyone's. `sinks`: there is no room for this one either. */
function adrift(t: T): readonly { readonly card: Held; readonly host: number; readonly i: number; readonly n: number; readonly sinks: boolean }[] {
  const { f, was } = shownOf(t);
  return Object.entries(was.x.on).flatMap(([id, guests]) => (f.fish.some((x) => x.id === Number(id)) ? [] : guests.map((card, i) => ({ card, host: Number(id), i, n: guests.length, sinks: !f.fish.some((x) => x.card?.uid === card.uid) }))));
}

function seated(t: T): readonly Seated[] {
  const { f } = shownOf(t);
  const of = asIs(t);
  const end = of.over !== null ? null : endOf(of);
  const to = aboardWay(t);
  const out: Seated[] = [];
  for (const x of f.fish) {
    const guests = guestsOf(f, x.id).filter((g) => !now.gone.has(g.uid));
    guests.forEach((g, i) => out.push({ uid: g.uid, art: cardDef(g.key).art, host: figOf(x), i, n: guests.length, lifts: end?.off.has(g.uid) === true, goes: end?.wards.has(g.uid) === true, pull: to?.uid === g.uid ? t.held!.at : null }));
  }
  for (const q of adrift(t)) if (!now.gone.has(q.card.uid)) out.push({ uid: q.card.uid, art: cardDef(q.card.key).art, host: `f${q.host}`, i: q.i, n: q.n, lifts: true, goes: q.sinks, pull: null });
  return out;
}

// ---- orders ----------------------------------------------------------------------------------------------------------

const orderedNow = (f: GuestFight, id: number, o: OrderChoice): GuestFight => order(f, id, o) ?? { ...f, fish: f.fish.map((x) => (x.id === id ? { ...x, order: o } : x)) };
/** An order to the half of a striker that goes back to guard is only which strike; any other is as the rule has it. */
function order(f: GuestFight, id: number, o: OrderChoice): GuestFight | undefined {
  if (isEcho(id)) return guardsToo(f, id - ECHO, o.kind === "g" ? (o.guards as StrikeRef) : null);
  return ordered(f, id, o) ?? undefined;
}
const allows = (_f: GuestFight, id: number, o: OrderChoice): boolean | undefined => (isEcho(id) ? o.kind === "g" || o.kind === "w" : undefined);

// ---- a card in the hand ----------------------------------------------------------------------------------------------

/** The follower a guest is near enough to be drawn to: the nearest, the one it is on a little sooner than another. */
function near(t: T, at: Pt): number | null {
  const s = live.scene;
  if (s === null) return null;
  const on = aboardWay(t)?.host;
  const room = s.m.phone ? 62 : 74;
  let best: { readonly id: number; readonly d: number } | null = null;
  for (const x of t.fight.fish) {
    const a = s.actor(figOf(x));
    if (a === undefined) continue;
    const d = Math.hypot((at.x - a.x) / (a.w * 0.5 + room), (at.y - a.y + a.h * 0.2) / (a.h * 0.5 + room)) * (x.id === on ? 0.76 : 1);
    if (d < 1 && (best === null || d < best.d)) best = { id: x.id, d };
  }
  return best?.id ?? null;
}

function over(t: T, card: Held, at: Pt): Way<Aboard> | null {
  const { fight: f } = t;
  if (!canPlay(f, card)) return null;
  const def = cardDef(card.key);
  if (isGuest(card.key)) {
    const host = near(t, at);
    // Over one with two aboard it has no way at all: let go there it goes home, and is not spent on open water by mistake.
    if (host !== null) return hasRoom(f, host) ? { key: `aboard:${card.uid}:${host}`, word: def.name, run: () => board(f, card.uid, host) } : null;
  }
  const on = def.aim === undefined ? null : t.under(at, def.aim);
  if (def.aim !== undefined && on === null) return null;
  return { key: `play:${card.uid}:${on ?? ""}`, word: def.name, run: () => cast(f, card.uid, on) };
}

/** The one with no place left that the guest in the hand is held to. */
function refusing(t: T): number | null {
  const h = t.held;
  if (h === null || h.way !== null || !isGuest(h.card.key) || !canPlay(t.fight, h.card)) return null;
  const id = near(t, h.at);
  return id !== null && !hasRoom(t.fight, id) ? id : null;
}

/** Near a back, the card has become the animal on it; and one with no room for it holds it off, so that it is seen why. */
function poseOf(t: T, uid: number): Pose | null {
  if (t.held?.card.uid === uid) {
    const id = refusing(t);
    const a = id === null ? undefined : live.scene?.actor(`f${id}`);
    const m = t.measure;
    if (a !== undefined && m !== null) {
      const s = m.phone ? 0.6 : 1;
      const side = t.held.at.x < a.x - 10 && a.x > 330 ? -1 : 1;
      return { x: a.x + side * (a.w * 0.5 + (60 * s) / m.k + 14) + 7 * Math.sin(t.clock * 17), y: lerp(a.y, t.held.at.y, 0.3), s: s * 0.94, rot: 0.05 * side };
    }
  }
  if (aboardWay(t)?.uid !== uid) return null;
  const r = now.riders.all.get(uid);
  const h = t.held!;
  return r === undefined ? { ...h.at, s: 0.4, rot: 0, alpha: 1 } : { x: r.x, y: r.y, s: 0.14, rot: 0, alpha: 0 };
}

// ---- the board, as it is shown ---------------------------------------------------------------------------------------

function view(t: T, v: View, f: GuestFight): View {
  const b = v.board;
  const end = f.over === null ? endOf(f) : null;
  const before = new Map(t.fight.fish.map((x) => [x.id, x]));
  const here = new Map(f.fish.map((x) => [x.id, x]));
  const off = new Set(adrift(t).map((q) => q.card.uid));
  const went = t.playing?.key === "end" && now.hunted;
  const twice = new Set<number>();
  const passed = new Map((t.playing ?? t.held?.run)?.passed.map((x) => [x.id, x]));
  const fish = b.fish.flatMap((x) => {
    const q = here.get(x.id);
    const uid = (q ?? passed.get(x.id))?.card?.uid;
    // One that comes off its host is still seen there, and is a creature of its own once it has.
    if (uid !== undefined && off.has(uid)) return [];
    if (q === undefined) return [x];
    const m = end?.more.get(x.id);
    const was = t.held === null ? undefined : before.get(x.id);
    const plate = was === undefined ? x.plate : { ...x.plate, powerIs: q.power > was.power ? ("more" as const) : x.plate.powerIs, toughnessIs: q.toughness > was.toughness ? ("more" as const) : x.plate.toughnessIs };
    const one = { ...x, plate, past: m === undefined || m.through === 0 ? 0 : m.past / m.through };
    if (q.order.kind !== "s" || !stillGuards(f, q)) return [one];
    const guards = q.order.guards ?? null;
    if (went) return [{ ...one, strike: null, order: guards === null ? { kind: "w" as const } : { kind: "g" as const, guards } }];
    if (m?.back == null && b.planning) return [one];
    twice.add(x.id);
    const id = ECHO + x.id;
    const o: OrderChoice = guards === null ? { kind: "w" } : { kind: "g", guards };
    const n = m?.back ?? { power: x.plate.power, toughness: x.plate.toughness };
    const back = { power: n.power, toughness: n.toughness, powerIs: "printed" as const, toughnessIs: x.dies !== "end" && n.toughness < x.plate.toughness ? ("less" as const) : ("printed" as const) };
    return [
      { ...one, order: { kind: "s" as const }, dies: x.dies === "hunt" ? null : x.dies },
      { ...x, id, fig: echoOf(x.id), order: o, plate: back, fresh: false, ate: 0, strike: null, past: 0, parts: [], dies: x.dies === "hunt" ? x.dies : null, view: { ...x.view, id, isNew: false, order: o.kind, guards, plate: back } },
    ];
  });
  const lanes = b.lanes.map((l) => ({ ...l, guards: l.guards.map((g) => (twice.has(g.follower) ? { ...g, follower: ECHO + g.follower } : g)) }));
  return { ...v, board: { ...b, fish, lanes } };
}

/** What plays out of the guests' own. */
function sees(t: T, e: Happened, s: Scene): void {
  const p = t.playing;
  if (p === null) return;
  const poolAt = (find: (x: GuestFight["fish"][number]) => boolean): Pt => {
    const x = p.to.fish.find(find);
    const at = x === undefined ? undefined : waitingPlaces(p.to, p.to.fish, s.m, new Map(now.columns), true).get(x.id);
    return at ?? s.m.wait;
  };
  if (e.t === "own" && e.what === "ward") {
    const r = now.riders.fall(Number(e.who.slice(1)), { x: s.m.food.x - 120, y: s.m.food.y - 30 });
    now.gone.add(Number(e.who.slice(1)));
    if (r !== null) s.shed(r.x, r.y, e.n);
  }
  if (e.t === "own" && e.what === "off") {
    for (const g of p.from.x.on[idOf(e.who)] ?? []) {
      if (now.gone.has(g.uid)) continue;
      now.gone.add(g.uid);
      now.riders.letGo(g.uid, poolAt((x) => x.card?.uid === g.uid));
    }
  }
  if (e.t === "own" && e.what === "stung") {
    const a = s.actor(e.who);
    if (a !== undefined) for (let i = 0; i < 12; i++) s.bits.push({ kind: "spark", x: a.x - a.w * 0.3, y: a.y, vx: Math.cos(i * 0.52) * (150 + 40 * (i % 3)), vy: Math.sin(i * 0.52) * (150 + 40 * (i % 3)), r: 4.5, life: 0.5, age: 0, col: TINT.stung });
    now.stung.add(e.who);
    p.lives = { ...p.lives };
    t.tell();
  }
  if (e.t === "own" && e.what === "back") {
    now.hunted = true;
    p.lives = { ...p.lives };
    t.tell();
  }
  // One that came off where there was no room for it goes down as well.
  if (e.t === "sink") {
    const uid = p.passed.find((x) => figOf(x) === e.who)?.card?.uid;
    const r = uid === undefined ? null : now.riders.fall(uid, { x: s.m.food.x - 160, y: s.m.food.y - 30 });
    if (r !== null) s.shed(r.x, r.y, e.food);
  }
  if (e.t === "join" && p.key === "end" && p.to.fish.some((x) => figOf(x) === e.who && x.key === "fry")) {
    // Who brought it is the last that struck.
    const by = p.events[p.events.indexOf(e) - 1];
    const a = by?.t === "own" ? s.actor(by.who) : undefined;
    if (a !== undefined) now.riders.born(-idOf(e.who), "fry", { x: a.x - a.f * a.w * 0.5, y: a.y + 10 }, poolAt((x) => figOf(x) === e.who));
  }
}

// ---- every frame -----------------------------------------------------------------------------------------------------

const ease = (x: number, to: number, w: number, dt: number): number => x + (to - x) * (1 - Math.exp(-w * dt));

function tick(t: T, s: Scene, dt: number): void {
  const { fight: f } = t;
  if (now.fight !== f) {
    if (t.did === null && now.fight !== null && t.past.length === 0 && f.turn === 1) now.riders.clear();
    now.fight = f;
  }
  if (now.playing !== t.playing) {
    now.playing = t.playing;
    now.gone.clear();
    now.hunted = false;
    now.stung.clear();
  }
  const h = t.held;
  now.riders.step(seated(t), s, dt, (uid) => (h?.card.uid === uid ? h.at : null), now.look === null ? null : `f${now.look.id}`, t.playing !== null);

  const { f: shown } = shownOf(t);
  const carried = new Set(Object.values(shown.x.on).flatMap((gs) => gs.map((g) => g.uid)));
  for (const x of [...shown.fish, ...f.fish]) {
    const a = s.actor(figOf(x));
    if (a === undefined) continue;
    a.size = ownSize(x);
    if (t.playing === null && !carried.has(x.card?.uid ?? -x.id)) now.riders.handOver(x.card?.uid ?? -x.id, a, s.m);
  }

  // Where they wait.
  const waits = s.board.playing ? [] : s.board.fish.filter((x) => x.order.kind === "w" && x.id !== s.hand?.id);
  const as = waits.flatMap((x) => {
    const q = shown.fish.find((y) => y.id === (isEcho(x.id) ? x.id - ECHO : x.id)) ?? f.fish.find((y) => y.id === x.id);
    return q === undefined ? [] : [isEcho(x.id) ? { ...q, id: x.id } : q];
  });
  const places = waitingPlaces(shown, as, s.m, now.columns, h === null && s.hand === null);
  for (const x of s.board.fish) {
    const a = s.actor(x.fig);
    if (a === undefined || a.gone) continue;
    const to = places.get(x.id);
    const no = now.full.get(x.fig) ?? 0;
    // Whoever strikes at the top of the zone comes down as far as its guests need.
    const high = x.order.kind === "s" && x.id !== s.hand?.id && !s.board.playing ? a.h * 0.5 + tallest(shown, x.id, s.m) * 0.74 + 8 : 0;
    if (to !== undefined && s.nudge.id !== x.id) a.play = { ...to, x: to.x + (s.hover === x.id ? 6 : 0), ...(no > 0.05 ? { rot: 0.13 * no * Math.sin(s.clock * 17) } : {}) };
    else if (high > a.goal.y) a.play = { y: high };
    else if (a.play !== null && !s.board.playing) a.play = null;
  }

  // The echo of one that strikes and still guards comes out of it.
  for (const x of s.board.fish) if (isEcho(x.id)) {
    const a = s.actor(x.fig);
    const own = s.actor(`f${x.id - ECHO}`);
    if (a === undefined || own === undefined) continue;
    if (!now.echoes.has(x.fig)) Object.assign(a, { x: own.x, y: own.y, v: {} });
    now.echoes.set(x.fig, ease(now.echoes.get(x.fig) ?? 0, s.board.playing && s.past.hunt ? 0 : 1, 8, dt));
  }
  for (const id of now.echoes.keys()) if (!s.board.fish.some((x) => x.fig === id)) now.echoes.delete(id);

  // The free places, while there is a guest in the hand to take one.
  const guest = h !== null && isGuest(h.card.key) && canPlay(f, h.card) ? h : null;
  const host = aboardWay(t)?.host;
  const refused = refusing(t);
  for (const x of f.fish) {
    const id = figOf(x);
    now.seats.set(id, ease(now.seats.get(id) ?? 0, guest !== null && hasRoom(f, x.id) && x.id !== host ? 1 : 0, 11, dt));
    now.dim.set(id, ease(now.dim.get(id) ?? 0, guest !== null && !hasRoom(f, x.id) ? 1 : 0, 9, dt));
    now.full.set(id, ease(now.full.get(id) ?? 0, refused === x.id ? 1 : 0, 12, dt));
  }
  looks(t, s);
}

/** A creature held under the eye is laid out in cards. */
function looks(t: T, s: Scene): void {
  const hand = s.hand;
  const host = aboardWay(t)?.host;
  const holds = hand !== null ? { id: hand.id } : t.held !== null ? { id: host ?? -1 } : null;
  if (holds === null && now.held !== null) now.mute = { id: now.held.id, at: s.clock, met: false };
  now.held = holds;
  if (now.mute !== null) {
    if (s.hover === now.mute.id) now.mute.met = true;
    else if (now.mute.met || s.clock - now.mute.at > 1.2) now.mute = null;
  }
  const id = !t.resting || t.held !== null ? null : hand !== null ? hand.id : s.hover === now.mute?.id ? null : s.hover;
  const x = id === null ? null : id;
  const at = hand ?? { x: 0, y: 0 };
  if (x === null || (now.eye !== null && (now.eye.id !== x || (hand !== null && Math.hypot(at.x - now.eye.x, at.y - now.eye.y) > 3)))) now.eye = null;
  if (x !== null && now.eye === null && !(hand !== null && now.look === null && s.clock - hand.since > 0.12)) now.eye = { id: x, at: s.clock, x: at.x, y: at.y };
  // A press by a mouse is the start of a drag, not a look.
  const long = hand !== null && !hand.touch ? Infinity : 0.32;
  const own = now.eye === null ? undefined : t.fight.fish.find((q) => q.id === (isEcho(now.eye!.id) ? now.eye!.id - ECHO : now.eye!.id));
  const a = now.eye === null ? undefined : s.actor(`f${now.eye.id}`);
  const open = now.eye !== null && own !== undefined && a !== undefined && (own.card !== null || guestsOf(t.fight, own.id).length > 0) && s.clock - now.eye.at > long;
  if (open === (now.look !== null) && (now.look === null || now.look.id === own!.id)) return;
  now.look = open ? layOut(t.fight, own!, { x: a!.x, y: a!.y, w: a!.w, h: a!.h }, s.m) : null;
  t.tell();
}

// ---- the painting ----------------------------------------------------------------------------------------------------

const shifted = (way: Lane, d: number): Lane => ({ len: way.len, pts: way.pts.map((q) => ({ ...q, x: q.x - q.dy * d, y: q.y + q.dx * d })) });

function figure(a: Actor, fig: Figure, s: Scene): readonly Figure[] | null {
  if (a.id === "hero") return [fig, ...now.riders.loose(s)];
  if (a.side !== "hers") return [fig];
  if (isEcho(idOf(a.id))) return null;
  const riders = now.riders.on(a.id, s);
  // With a guest in the hand, whoever has no place for it is out of the light.
  const dim = now.dim.get(a.id) ?? 0;
  return dim < 0.02 ? [fig, ...riders] : [fig, ...riders].map((x) => ({ ...x, light: x.light * (1 - 0.42 * dim) }));
}

function under(g: G, s: Scene, t: T): void {
  const { clock } = s;
  const shown = asIs(t);
  for (const x of s.board.fish) {
    const a = s.actor(x.fig);
    if (a === undefined) continue;
    if (isEcho(x.id)) {
      const own = s.actor(`f${x.id - ECHO}`);
      if (own !== undefined) echo(g, s, a, own, now.echoes.get(x.fig) ?? 0);
      continue;
    }
    // Each strike more than the first is a stream more; past a kin that held it, those that are left when the kin is dead.
    const run = s.runs.get(x.id);
    const q = shown.fish.find((y) => y.id === x.id);
    const past = shown.over === null && x.strike !== null && x.strike.at !== "h" ? endOf(shown).more.get(x.id)?.through : undefined;
    const times = q === undefined || x.order.kind !== "s" ? 1 : (past ?? strikesOf(shown, q));
    if (run === undefined || run.way === null || !run.free) continue;
    const w = width(run.n, 1) * 0.94;
    for (let i = 1; i < times; i++) current(g, shifted(run.way, (i % 2 === 1 ? 1 : -1) * Math.ceil(i / 2) * (w + 5)), 0, run.way.len * smooth(0, 0.8, run.open), w * 0.42, w * 0.9, LOOKS[act].run, clock + x.id + i * 0.31, { alpha: clamp(run.open * 1.2), quiet: 40 });
  }
}

/** The half of a striker that goes back to its guard: its shape stands in the strike, and it keeps going there, as a kin's that defends and still strikes does (client/board/draw.ts). */
function echo(g: G, s: Scene, a: Actor, own: Actor, k: number): void {
  const at = { art: a.art, h: a.size.h, rot: a.rot, f: 1, sy: Math.cos(Math.PI * clamp(a.roll, 0, 1.12)) };
  drawFlat(g, { ...at, x: a.x, y: a.y }, act, 0.4 * k, C.ink);
  drawFlat(g, { ...at, x: a.x, y: a.y }, act, 0.52 * k);
  const far = smooth(70, 170, Math.hypot(a.x - own.x, a.y - own.y)) * k;
  if (far < 0.02) return;
  const way = (u: number): Pt => {
    const v = 1 - u;
    const q = { x: lerp(own.x, a.x, 0.5) + 60, y: lerp(own.y, a.y, 0.5) };
    return { x: v * v * own.x + 2 * v * u * q.x + u * u * a.x, y: v * v * own.y + 2 * v * u * q.y + u * u * a.y };
  };
  g.save();
  g.globalAlpha = 0.7 * far;
  g.strokeStyle = C.foam;
  g.lineWidth = 3.4;
  g.lineCap = "round";
  g.setLineDash([0.5, 13]);
  g.lineDashOffset = -s.clock * 26;
  g.beginPath();
  for (let i = 3; i <= 17; i++) {
    const q = way(i / 20);
    if (i === 3) g.moveTo(q.x, q.y);
    else g.lineTo(q.x, q.y);
  }
  g.stroke();
  g.restore();
  const u = (s.clock * 0.42) % 1;
  const q = way(smooth(0.1, 0.8, u));
  drawFlat(g, { ...at, sy: 1, rot: 0, x: q.x, y: q.y, h: a.size.h * 0.86 }, act, 0.5 * far * Math.sin(Math.PI * u), C.opal);
}

function over_(g: G, s: Scene, t: T): void {
  const h = t.held;
  // The places free for the guest in the hand: its own shape, faint, where it would sit.
  if (h !== null && isGuest(h.card.key)) {
    const { art } = cardDef(h.card.key);
    for (const x of t.fight.fish) {
      const a = s.actor(figOf(x));
      const k = now.seats.get(figOf(x)) ?? 0;
      if (a === undefined || k < 0.03) continue;
      const n = guestsOf(t.fight, x.id).length;
      const q = placeOn(a, art, n, n + 1, s.m);
      const near = clamp(1 - Math.hypot(h.at.x - q.x, h.at.y - q.y) / 420);
      const beat = 0.5 + 0.5 * Math.sin(s.clock * 3.2 + a.seed);
      const shape = { art, x: q.x, y: q.y - 3 * beat, h: guestSize(art, s.m).h * (0.9 + 0.12 * near), rot: q.rot, f: a.f, sy: 1 };
      drawFlat(g, { ...shape, y: shape.y + 1.5, h: shape.h * 1.14 }, act, k * 0.34, C.ink);
      drawFlat(g, shape, act, k * (0.6 + 0.14 * beat + 0.2 * near), C.foam);
    }
  }
  // The fry that will come of a strike.
  if (!s.board.playing) {
    const f = asIs(t);
    const end = f.over === null ? endOf(f) : null;
    for (const x of s.board.fish) {
      const n = end?.more.get(x.id)?.fry ?? 0;
      const a = s.actor(x.fig);
      if (n === 0 || a === undefined || isEcho(x.id) || x.order.kind !== "s") continue;
      const size = sizeOf("fry", "fish");
      for (let i = 0; i < n; i++) drawFlat(g, { art: "fry", x: a.x - a.w * 0.5 - 34 - i * 30, y: a.y + 16 + i * 22 + 4 * Math.sin(s.clock * 2.4 + i), h: size.h * 0.62, rot: 0.08 * Math.sin(s.clock * 2 + i), f: 1, sy: 1 }, act, 0.62);
    }
  }
}

/** What is only going to be is seen through. */
const YET = { opacity: 0.72 } as const;
/** What a foe is Stung for now, or will be once END TURN has played. */
function stungOf(t: T, fig: FigureId): { readonly n: number; readonly yet: boolean } | null {
  const f = asIs(t);
  const is = f.x.stung[idOf(fig)] ?? 0;
  const more = f.over !== null ? 0 : endOf(f).events.reduce((n, e) => n + (e.t === "own" && e.what === "stung" && e.who === fig ? e.n : 0), 0);
  if (t.playing !== null) return now.stung.has(fig) ? { n: is + more, yet: false } : is > 0 ? { n: is, yet: false } : null;
  return is + more === 0 ? null : { n: is + more, yet: more > 0 };
}
function tail(t: T, fig: FigureId, v: View) {
  const m = t.measure;
  if (m === null) return null;
  const size = Math.max(16 * m.k, 11.5);
  // Where numbers stand beside their animals (client/board/pins.ts), the line keeps to their outer end, off the animal; at
  // the edge of the water, to their inner end, in sight.
  const me = v.board.fish.find((q) => q.fig === fig);
  const beside = me !== undefined && ((me.order.kind === "s" && v.board.fish.filter((q) => q.order.kind === "s").length > 3) || (me.order.kind === "g" && v.board.lanes.length > 1));
  const edge = me?.order.kind === "w" && now.columns.get(me.id) === 0;
  const at: CSSProperties = { position: "absolute", top: "calc(100% - 3px)", ...(beside ? { right: 2 } : edge ? { left: -1 } : { left: "50%", transform: "translateX(-50%)" }) };
  if (fig.startsWith("e")) {
    const q = stungOf(t, fig);
    return q === null ? null : <Line given={[{ what: "stung", n: q.n }]} size={size} style={{ ...at, ...(q.yet ? YET : {}) }} />;
  }
  const { f } = shownOf(t);
  const id = idOf(fig);
  const x = f.fish.find((q) => q.id === (isEcho(id) ? id - ECHO : id));
  if (x === undefined || v.board.fish.find((q) => q.id === id)?.dies != null) return null;
  const given = givenOf(f, x).filter((g) => !isEcho(id) || g.what === "sting" || g.what === "ward");
  return given.length === 0 ? null : <Line given={given} size={size} style={at} />;
}
/** A mantis shrimp's strikes stand by its power: they are its own, and not in what its guests give. */
function times(t: T, fig: FigureId): number {
  const id = idOf(fig);
  const { f } = shownOf(t);
  const x = isEcho(id) || fig.startsWith("e") ? undefined : f.fish.find((q) => q.id === id);
  return x === undefined ? 1 : strikesOf(f, x);
}

const toy: Toy<Aboard> = {
  name: "guests", backdrop, start, over, poseOf, tick, under, over_, figure, order, allows, view, sees, tail, times, end: endTurn,
  page: ({ table, water, measure: m }) => {
    const t = table as unknown as T;
    const stung = stungOf(t, figOf(t.fight.hunter));
    return (
      <>
        {stung !== null && <Line given={[{ what: "stung", n: stung.n }]} size={Math.max(20 * m.k, 13)} style={{ position: "absolute", left: water.x + m.hunterBar.x * m.k, top: water.y + (m.hunterBar.y + (m.phone ? 36 : 20)) * m.k, transform: "translateX(-50%)", pointerEvents: "none", ...(stung.yet ? YET : {}) }} />}
        {now.look !== null && <Panel look={now.look} fight={t.fight} water={water} k={m.k} />}
      </>
    );
  },
};
mount(toy);
