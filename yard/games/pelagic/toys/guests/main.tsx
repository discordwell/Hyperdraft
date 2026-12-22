// The toy: a host with two guests. A guest held near a follower lets go of its card and is on that one's back, where it
// would sit, and every number says what it would be; let go, it stays. What END TURN will do shows on the animals
// themselves. The rule is rule.ts's, the guests' own motion riders.ts's; here is what is where, and when.

import type { CSSProperties } from "react";
import { depthOf } from "../../skin/places.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Figure } from "../../client/board/cast.ts";
import { drawFlat } from "../../client/board/cast.ts";
import { live } from "../../client/board/live.ts";
import type { Measure, Pt, Way as Lane } from "../../client/board/measure.ts";
import { along, clamp, lerp, letter, reachX, smooth, swimway } from "../../client/board/measure.ts";
import type { Actor, Scene } from "../../client/board/scene.ts";
import { LOOKS, current } from "../../client/board/skin-paint.ts";
import { sizeOf } from "../../client/board/size.ts";
import { CROWD, fishSize, postOf, width } from "../../client/board/stand.ts";
import type { OrderChoice, StrikeRef } from "../../client/shape.tsx";
import { p as C } from "../../skin/palette.ts";
import type { View } from "../base/board.ts";
import { cardDef } from "../base/cards.ts";
import type { Happened, Held } from "../base/fight.ts";
import { canPlay, figOf } from "../base/fight.ts";
import { mount } from "../base/page.tsx";
import { CARD, heldSize } from "../base/hand.tsx";
import type { G, Pose, Table, Toy, Way } from "../base/table.ts";
import { isGuest } from "./cards.ts";
import { start } from "./fight.ts";
import { Line, TINT } from "./line.tsx";
import type { Look } from "./panel.tsx";
import { Panel, layOut } from "./panel.tsx";
import { nest, struckFor } from "./paint.ts";
import type { Six } from "./places.ts";
import { atHome, cell, edgeAt, lays, ownSize, rowsBy, sixAt, strikerOf, strikersAt, tableAt, take } from "./places.ts";
import type { Seated } from "./riders.ts";
import { Riders, guestSize, placeOn } from "./riders.ts";
import type { Aboard, GuestEnd, GuestFight, More } from "./rule.ts";
import { board, cast, endTurn, givenOf, guardsToo, guestsOf, hasRoom, ordered, stillGuards, strikesNow } from "./rule.ts";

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
  /** Whose each of her six places is, and how plainly each that is free is lit. */
  six: new Map() as Six,
  lit: [0, 0, 0, 0, 0, 0],
  /** What each has eaten of what it eats as the turn plays. */
  eaten: new Map<number, number>(),
  /** The strikes that reach the hunter, as they run now. */
  runs: [] as readonly Strike[],
  /** Her six places as they are: where, whether nobody has it, and whose it is. */
  free: [] as readonly (Pt & { readonly free: boolean; readonly who: number | null })[],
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

/** Where the finger is that holds a card, which rides over it whole (base/hand.tsx `middle`); null under a mouse. */
const fingerOf = (t: T, at: Pt): Pt | null => (t.held?.touch === true && t.measure !== null ? { x: at.x, y: at.y + ((CARD.h * heldSize(t.measure.phone)) / 2 + 16) / t.measure.k } : null);

/** The follower a guest is near enough to be drawn to: the nearest, the one it is on a little sooner than another. Whoever is under a finger is meant, and then whoever is under the card. */
function near(t: T, at: Pt): number | null {
  const s = live.scene;
  if (s === null) return null;
  const on = aboardWay(t)?.host;
  const nearest = (p: Pt, room: number, high: number): number | null => {
    let best: { readonly id: number; readonly d: number } | null = null;
    for (const x of t.fight.fish) {
      const a = s.actor(figOf(x));
      if (a === undefined) continue;
      const d = Math.hypot((p.x - a.x) / (a.w * 0.5 + room), (p.y - a.y + a.h * high) / (a.h * 0.5 + room)) * (x.id === on ? 0.76 : 1);
      if (d < 1 && (best === null || d < best.d)) best = { id: x.id, d };
    }
    return best?.id ?? null;
  };
  const finger = fingerOf(t, at);
  return (finger === null ? null : nearest(finger, 26, 0.1)) ?? nearest(at, s.m.phone ? 62 : 74, 0.2);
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
  const finger = fingerOf(t, at);
  const on = def.aim === undefined ? null : ((finger === null ? null : t.under(finger, def.aim)) ?? t.under(at, def.aim));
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

/** The strikes of one that reach the hunter: all of them, or, past a kin that held it, those that are left when the kin is dead. */
const freeOf = (m: More, held: boolean): readonly number[] => (held ? m.hits.slice(m.hits.length - m.through) : m.hits);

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
    const free = m === undefined || x.strike === null ? [] : freeOf(m, x.strike.at !== "h");
    // How wide each runs is set as they are laid (`runs`); here only whether any does.
    const first = free[0] ?? 0;
    const eaten = t.playing?.key === "end" ? (now.eaten.get(x.id) ?? 0) : 0;
    const one = { ...x, plate, ate: x.ate - eaten, past: x.strike?.at === "h" ? 0 : first };
    // Where the hunter falls nothing comes for anyone to guard.
    if (q.order.kind !== "s" || !stillGuards(f, q) || end === null || end.f.over === "wins") return [one];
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

/** Something else plays than before, or nothing: what was kept of that is over. Asked before the first thing of it happens. */
function plays(t: T): void {
  if (now.playing === t.playing) return;
  now.playing = t.playing;
  now.gone.clear();
  now.eaten.clear();
  now.hunted = false;
  now.stung.clear();
}

/** What plays out of the guests' own. */
function sees(t: T, e: Happened, s: Scene): void {
  const p = t.playing;
  if (p === null) return;
  plays(t);
  /** Where one that swims on by itself will wait. */
  const poolAt = (find: (x: GuestFight["fish"][number]) => boolean): Pt => {
    const x = p.to.fish.find(find);
    const six = take(new Map(now.six), p.to.fish);
    const i = x === undefined ? undefined : six.get(x.id);
    return i === undefined ? edgeAt(s.m) : sixAt(p.to, six, s.m)[i]!;
  };
  // It takes what this gulp takes, and what it will still gulp hangs at its mouth (client/board/scene.ts `claims`).
  if (e.t === "eat" && p.key === "end") {
    const x = s.board.fish.find((q) => q.fig === e.who);
    if (x !== undefined) {
      Object.assign(x, { ate: e.n });
      s.past.fed.delete(e.who);
      now.eaten.set(x.id, (now.eaten.get(x.id) ?? 0) + e.n);
      // The heap's number goes with the pearls, not a moment after.
      p.lives = { ...p.lives, food: e.lives.food };
    }
  }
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
  plays(t);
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

  stand(t, s, dt);
  now.runs = runs(t, s);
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
  const refused = refusing(t) ?? shies(t, s);
  for (const x of f.fish) {
    const id = figOf(x);
    now.seats.set(id, ease(now.seats.get(id) ?? 0, guest !== null && hasRoom(f, x.id) && x.id !== host ? 1 : 0, 11, dt));
    now.dim.set(id, ease(now.dim.get(id) ?? 0, guest !== null && !hasRoom(f, x.id) ? 1 : 0, 9, dt));
    now.full.set(id, ease(now.full.get(id) ?? 0, refused === x.id ? 1 : 0, 12, dt));
  }
  looks(t, s);
}

/** How wide the numbers under a creature are, in the stage's units: measured when what they say changes. */
const wides = new Map<string, { readonly says: string; readonly w: number }>();
function wideOf(fig: FigureId, m: Measure): number {
  const el = document.querySelector<HTMLElement>(`[data-plate="${fig}"]`);
  if (el === null) return 0;
  const says = `${m.k}${el.textContent}`;
  const was = wides.get(fig);
  if (was?.says === says) return was.w;
  const w = Math.max(el.offsetWidth, el.querySelector<HTMLElement>("[data-line]")?.offsetWidth ?? 0) / m.k;
  wides.set(fig, { says, w });
  return w;
}

/** Everyone in their places (places.ts): the six behind Maren, those that strike, those that guard with guests on them. */
function stand(t: T, s: Scene, dt: number): void {
  const { m, board: b, hand } = s;
  const { f: shown } = shownOf(t);
  const { playing } = b;
  const real = (id: number): number => (isEcho(id) ? id - ECHO : id);
  /** One whose blow or fall plays now keeps to that, but for its place. */
  const put = (a: Actor, to: NonNullable<Actor["play"]>): void => void (a.play = playing ? { ...(a.play ?? {}), ...to } : to);
  const wag = (id: FigureId): { readonly rot?: number } => ((now.full.get(id) ?? 0) > 0.05 ? { rot: 0.13 * now.full.get(id)! * Math.sin(s.clock * 17) } : {});

  const six = t.held === null ? take(now.six, shown.fish) : take(new Map(now.six), shown.fish);
  const places = sixAt(shown, six, m, (id) => wideOf(`f${id}`, m));
  const caught = new Set(b.kin.flatMap((k) => (k.holds === null ? [] : [k.holds.fish])));
  const pack = b.fish.filter((x) => x.order.kind === "s" && x.id !== hand?.id);
  const bodies = (id: number) => shown.fish.find((q) => q.id === id) ?? t.fight.fish.find((q) => q.id === id);
  const at = strikersAt(pack.flatMap((x, i) => {
    const q = bodies(x.id);
    return q === undefined ? [] : [strikerOf(shown, q, i, pack.length, s.spots, m, wideOf(x.fig, m), caught.has(x.id))];
  }), m);
  // Two that guard with guests on their backs stand one before the other, or one's guests would be over the next one's face.
  const guards = b.fish.filter((x) => x.order.kind === "g" && x.id !== hand?.id);
  const staggered = guards.length > 1 && guards.some((x) => guestsOf(shown, x.id).length > 0);
  // Those that eat, with room for what they carry and what it says.
  const eats = b.fish.flatMap((x) => {
    const q = x.order.kind === "e" && x.id !== hand?.id ? bodies(x.id) : undefined;
    const g = s.actor(x.fig)?.goal;
    return q === undefined || g === undefined ? [] : [{ id: x.id, x: g.x, y: g.y, down: cell(shown, q, m).down, w: Math.max(ownSize(q).w * 0.8, wideOf(x.fig, m)) + 8 }];
  });
  const table = tableAt(eats, m);
  let edge = 0;
  for (const x of b.fish) {
    const a = s.actor(x.fig);
    if (a === undefined || a.gone || s.past.dead.has(x.fig)) continue;
    if (x.id === hand?.id) {
      if (!playing) a.play = null;
      continue;
    }
    if (x.order.kind === "w") {
      const i = six.get(real(x.id));
      const to = i === undefined ? edgeAt(m, edge++) : places[i]!;
      // One that stirs, to show it may be moved, leans out toward the water it could strike from, over nobody.
      const k = s.nudge.id === x.id ? s.nudge.k : 0;
      put(a, { x: to.x + (s.hover === x.id && b.planning ? 5 : 0) + (to.x > m.wait.x ? 84 : 22) * k, y: to.y - 12 * k, ...wag(x.fig) });
      continue;
    }
    if (x.order.kind === "s") {
      const to = at.get(x.id);
      // It strains to be off, or at the line that holds it.
      if (to !== undefined) put(a, { ...to, x: to.x + 6 * Math.max(0, Math.sin(s.clock * 3.4 + a.seed)), beside: false, ...wag(x.fig) });
      continue;
    }
    const seat = table.get(x.id);
    if (seat !== undefined) {
      put(a, { ...seat, ...wag(x.fig) });
      continue;
    }
    const post = x.order.kind === "g" && staggered ? postOf(b, x) : null;
    const lane = post === null ? undefined : s.lanes.get(post.ref);
    if (post !== null && lane !== undefined) {
      const { way, row } = lane.way;
      const [from, to] = [way.pts.at(-1)!.x + (m.phone ? 210 : 160), way.pts[0]!.x - 110];
      // Each with its numbers before it: as far apart as both are wide.
      const step = Math.min(m.phone ? 280 : 236, (to - from) / Math.max(1, post.n - 1));
      const beside = new Set(guards.map((q) => q.order.guards)).size > 1 ? (row % 2 === 1 ? 1 : -1) * (m.phone ? 150 : 92) : 0;
      const half = (step * (post.n - 1)) / 2;
      const q = along(way, reachX(way, clamp(lerp(from, to, 0.5) + beside, from + half, to - half) + half - post.j * step));
      put(a, { x: q.x, y: q.y, rot: Math.atan2(-q.dy, -q.dx), ...wag(x.fig) });
    } else if (!playing) a.play = Object.keys(wag(x.fig)).length > 0 ? wag(x.fig) : null;
  }
  // A crowd's defenders stand each in the row of its catch, as in the game, by where its catch stands here.
  if (!playing) {
    const holding = pack.length < CROWD ? [] : b.kin.filter((k) => k.holds !== null && at.has(k.holds.fish));
    const rows = rowsBy(holding.map((k) => at.get(k.holds!.fish)!), m);
    for (const k of b.kin) {
      const a = s.actor(k.fig);
      const i = holding.indexOf(k);
      if (a !== undefined) a.play = i < 0 ? null : { y: rows[i]! };
    }
  }
  // What it will still gulp stays at its mouth while the turn plays.
  if (playing && t.playing?.key === "end") for (const x of b.fish) {
    const rest = (endOf(t.playing.from).fates.fish.get(x.id)?.ate ?? 0) - (now.eaten.get(x.id) ?? 0);
    if (!now.eaten.has(x.id) || rest <= 0) continue;
    Object.assign(x, { ate: rest });
    s.past.fed.delete(x.fig);
  }
  const taken = new Set(six.values());
  now.lit = now.lit.map((k, i) => ease(k, taken.has(i) && !t.fight.fish.some((x) => six.get(x.id) === i) && t.playing === null ? 1 : 0, 12, dt));
  now.free = places.map((q, i) => ({ ...q, free: !taken.has(i), who: [...six].find(([, n]) => n === i)?.[0] ?? null }));
}

/** One strike that reaches the hunter: its way, what it comes to, how wide it runs. `own`: the water's own painter has it (client/board/draw.ts), and here are only the others. `many`: the strikes of its follower are not all alike, and each says its number. */
type Strike = { readonly id: number; readonly way: Lane; readonly n: number; readonly wide: number; readonly open: number; readonly own: boolean; readonly many: boolean };

/** Every strike that reaches the hunter is a run of its own, as wide as it is hard, and all of them come in one over the other: so they are counted. */
function runs(t: T, s: Scene): readonly Strike[] {
  const f = asIs(t);
  const { m } = s;
  if (f.over !== null) return [];
  const list = s.board.fish.flatMap((x) => {
    const r = s.runs.get(x.id);
    const more = endOf(f).more.get(x.id);
    const a = s.actor(x.fig);
    if (r === undefined || r.way === null || !r.free || x.strike === null || more === undefined || a === undefined) return [];
    const free = freeOf(more, x.strike.at !== "h");
    return free.length === 0 ? [] : [{ x, r, free, y: a.y }];
  }).sort((p, q) => p.y - q.y || p.x.id - q.x.id);
  const wide = (n: number): number => width(n, 1) * 0.94;
  const all = list.flatMap((q) => q.free);
  const gap = 5;
  // Together no taller than the hunter.
  const k = Math.min(1, 200 / Math.max(1, all.reduce((n, q) => n + wide(q) + gap, -gap)));
  let y = m.hunter.y + 14 - (k * all.reduce((n, q) => n + wide(q) + gap, -gap)) / 2;
  return list.flatMap(({ x, r, free }) => {
    const S = r.way!.pts[0]!;
    const E = r.end!;
    const mid = (free.length - 1) >> 1;
    return free.map((n, i): Strike => {
      const w = wide(n) * k;
      const to = { x: E.x, y: y + w / 2 };
      y += w + gap * k;
      const from = { x: S.x + 10 * Math.abs(i - mid), y: S.y + (i - (free.length - 1) / 2) * (w * 0.7 + gap) };
      const d = to.x - from.x;
      const way = swimway(from, { x: from.x + d * 0.36, y: from.y }, { x: to.x - d * 0.42, y: to.y }, to);
      if (i === mid) Object.assign(r, { way, end: to, n: Math.max(0.05, (w / 0.94 - 18) / 4.6) });
      return { id: x.id, way, n, wide: w, open: r.open, own: i === mid, many: free.some((q) => q !== free[0]) };
    });
  });
}

/** A guest that swims by itself is a follower like any other: held to one, both say no. */
function shies(t: T, s: Scene): number | null {
  const { hand } = s;
  const x = hand === null ? undefined : t.fight.fish.find((q) => q.id === hand.id);
  if (hand === null || x === undefined || !isGuest(x.key) || hand.order.kind !== "w") return null;
  for (const q of t.fight.fish) {
    const a = s.actor(figOf(q));
    if (q.id === x.id || a === undefined || isGuest(q.key) || q.order.kind !== "w") continue;
    if (Math.hypot((hand.x - a.x) / (a.w * 0.5 + 16), (hand.y - a.y + a.h * 0.3) / (a.h * 0.5 + 34)) > 1) continue;
    hand.no = Math.max(hand.no, 0.8);
    return q.id;
  }
  return null;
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
  const { clock, board: b } = s;
  // Her six places: free, or kept for one that is away.
  if (t.fight.over === null) now.free.forEach((q, i) => {
    if (q.free || now.lit[i]! > 0.02) nest(g, q, now.lit[i]!, clock);
    const x = q.who === null ? undefined : b.fish.find((y) => y.id === q.who);
    if (x === undefined || (x.order.kind === "w" && s.hand?.id !== x.id) || b.fish.some((y) => y.id === ECHO + x.id && y.order.kind === "w")) return;
    drawFlat(g, { art: x.art, x: q.x, y: q.y, h: fishSize(x).h * 0.84, rot: 0, f: 1, sy: 1 }, act, 0.2, C.ink);
  });
  now.runs.forEach((r, i) => {
    if (!r.own) current(g, r.way, 0, r.way.len * smooth(0, 0.8, r.open), r.wide * 0.5, r.wide, LOOKS[act].run, clock + r.id + i * 0.31, { alpha: clamp(r.open * 1.2), quiet: 40 });
  });
  for (const x of b.fish) {
    const a = s.actor(x.fig);
    const own = isEcho(x.id) ? s.actor(`f${x.id - ECHO}`) : undefined;
    if (a !== undefined && own !== undefined) echo(g, s, a, own, now.echoes.get(x.fig) ?? 0);
  }
}

/** The half of a striker that goes back to its guard: it stands in the strike, seen through, on a thread from the half that strikes, as a kin's does that defends and still strikes (client/board/draw.ts). */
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
}

function over_(g: G, s: Scene, t: T): void {
  const h = t.held;
  // Strikes that are not all alike each say what they come to.
  const size = letter(s.m, 19, 12.5) / s.m.k;
  for (const r of now.runs) if (r.many) {
    const q = along(r.way, r.way.len * 0.42);
    struckFor(g, r.n, q, size, smooth(0.6, 1, r.open));
  }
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
  // Where numbers stand beside their animals (client/board/pins.ts), the line keeps to their outer end, off the animal.
  const me = v.board.fish.find((q) => q.fig === fig);
  const at: CSSProperties = { position: "absolute", top: "calc(100% - 3px)", ...(me?.order.kind === "g" && v.board.lanes.length > 1 ? { right: 2 } : { left: "50%", transform: "translateX(-50%)" }) };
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
/** The power of each of a mantis shrimp's strikes: as they will be where it strikes, which gulping before each makes unlike; else what it could do. */
function times(t: T, fig: FigureId): readonly number[] {
  const id = idOf(fig);
  const f = asIs(t);
  const x = isEcho(id) || fig.startsWith("e") ? undefined : f.fish.find((q) => q.id === id);
  if (x === undefined) return [];
  const end = f.over === null ? endOf(f) : null;
  const hits = x.order.kind === "s" ? (end?.more.get(id)?.hits ?? []) : [];
  if (hits.length > 0) return strikesNow(f, x).length > 1 ? hits : [];
  const each = strikesNow(f, x).map((n) => n + (x.order.kind === "e" ? (end?.fates.fish.get(id)?.ate ?? 0) : 0));
  return each.length > 1 ? each : [];
}
/** The food as it lies: what hangs at a mouth already is no longer in the heap. */
const food = (_t: T, v: View, m: Measure) => ({ now: Math.max(0, v.board.food.now - v.board.fish.reduce((n, x) => n + x.ate, 0)), after: v.board.food.after, at: { x: m.food.x, y: m.food.y + (m.phone ? 33 : 19) } });
/** One is taken hold of by the guests on its back too. */
function above(t: T, fig: FigureId): number {
  const x = isEcho(idOf(fig)) ? undefined : t.fight.fish.find((q) => figOf(q) === fig);
  const m = t.measure;
  return x === undefined || m === null || guestsOf(t.fight, x.id).length === 0 ? 0 : Math.max(0, cell(t.fight, x, m).up - Math.max(fishSize(x).h, (m.phone ? 44 : 34) / m.k) / 2);
}

const toy: Toy<Aboard> = {
  name: "guests", backdrop, start, over, poseOf, tick, under, over_, figure, order, allows, view, sees, tail, times, food, above, lays, end: endTurn,
  place: (t, _id, at) => (t.measure !== null && atHome(at, t.measure) ? { kind: "w" } : undefined),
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
