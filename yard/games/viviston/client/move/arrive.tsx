// What came of a press, told from the run before it and the run after it: what is new goes from the thing that was
// pressed to its place on her or in the bar, what is paid goes the other way, and the numbers count as it gets there.

import { useLayoutEffect, useSyncExternalStore } from "react";
import type { Observation } from "../../rules/observe.ts";
import type { Purse } from "../engine.ts";
import { armPart, cardPart, personPart } from "../her.ts";
import { placeOf } from "../her-layer.tsx";
import { between, burns, sailing } from "../../look/city/burns.ts";
import { useBurning } from "../../look/city/picture.tsx";
import { WHEN } from "../../look/errand-times.ts";
import { wanted } from "../../look/wanted.ts";
import { Box, Face, Figure, Mark } from "../marks.tsx";
import { drawn, ease, land, middle, mixed, move, way } from "./flights.ts";
import type { Counted, Steps } from "./numbers.ts";
import { numbers } from "./numbers.ts";
import { FLIGHT, lands, leaves, opening, strokes } from "./pace.ts";
import type { Lay, Pressed, Spot } from "./press.ts";
import { onPress, pressed } from "./press.ts";

let last: { readonly obs: Observation; readonly purse: Purse } | null = null;
// Whoever presses again has seen enough.
onPress(() => { land(); numbers.settle(); });

const inBar = (what: string): Spot | null => { const el = document.querySelector(`.hf-bar ${what}`); return el === null ? null : middle(el.getBoundingClientRect()); };
const rack = (i: number): Spot | null => inBar(`.hf-rack:nth-of-type(${i + 1})`);
const docked = ({ chart: { stops, at } }: Observation): boolean => stops.find((s) => s.id === at)?.kind === "port";
const fighting = (obs: Observation): boolean => "at" in obs.page && obs.page.at === "fight";
/** The same for the same thing, so that nothing is thrown twice in two ways. */
const some = (i: number): number => ((i * 0.618 + 0.31) % 1) - 0.5;

/** The picture of a card or of somebody, held by its middle: what is written round it goes within `ms`. And how much of the window one pixel of it takes. */
function torn({ el, w, h, at, pic }: Lay, ms: number): { readonly held: HTMLElement; readonly whole: number; readonly wide: number } {
  const whole = at.width / Math.max(1, w), from = middle(pic);
  const card = el.cloneNode(true) as HTMLElement, held = document.createElement("span");
  Object.assign(card.style, { position: "absolute", left: `${(at.left - from.x) / whole}px`, top: `${(at.top - from.y) / whole}px`, width: `${w}px`, height: `${h}px`, margin: "0" });
  // A picture that has a dark ground of its own is seen as if through a port-hole, and not as a slate.
  if (el.querySelector("g.hf-pic") !== null) {
    card.dataset["round"] = "";
    card.style.setProperty("--middle", `${(from.x - at.left) / whole}px ${(from.y - at.top) / whole}px`);
    card.style.setProperty("--round", `${(0.56 * Math.min(pic.width, pic.height)) / whole}px`);
  }
  held.dataset["torn"] = "";
  held.style.setProperty("--torn", `${ms}ms`);
  held.append(card);
  return { held, whole, wide: Math.max(1, Math.min(pic.width, pic.height)) };
}
/** Something leaves the page and grows on her, or somebody goes aboard: the picture comes off the card, and goes small on the way there. */
function part(lay: Lay, id: string, wait: number, k: number): void {
  const from = middle(lay.pic), { held, whole, wide } = torn(lay, FLIGHT.part.ms * k * 0.45);
  const to = way(from, () => placeOf(id), 0.12);
  const small = (): number => { const at = placeOf(id); return at === null ? whole : (whole * Math.max(innerHeight * 0.043, 3 * at.r)) / wide; };
  let seen: Spot = from;
  move(held, wait, FLIGHT.part.ms * k, (t) => {
    // Until she says where it grows, it lies where it lay; and it goes from there where she is not on the page.
    seen = to(t) ?? seen;
    const scale = mixed(whole * (1 + 0.14 * Math.sin(Math.PI * Math.min(1, t * 2))), small(), ease(t));
    return { ...seen, scale, turn: -9 * Math.sin(Math.PI * t), seen: Math.min(1, (1 - t) / 0.14) };
  });
  // Where it took, her skin is warm for a moment.
  move(Object.assign(document.createElement("span"), { className: "hf-took" }), wait + FLIGHT.part.ms * k * 0.9, 700 * k, (t) => {
    const p = placeOf(id);
    return p === null ? null : { ...p, scale: (Math.max(innerHeight * 0.06, p.r * 4.4) / 100) * (0.6 + 0.6 * Math.sqrt(t)), seen: Math.sin(Math.PI * Math.sqrt(t)) };
  });
}
/** Whoever was small on the page, or not on it at all, is seen whole and large for a moment before they go to their place in her (asked for so, 2026-12-23). */
function aboard(id: string, at: DOMRect, k: number): void {
  const high = innerHeight * 0.7, wide = Math.min(innerWidth * 0.42, high * 0.95), from = middle(at), here: Spot = { x: mixed(from.x, innerWidth / 2, 0.55), y: innerHeight * 0.53 };
  const whole = drawn(<Figure id={id} w={wide} h={high} />), to = way(here, () => placeOf(personPart(id)), 0.1), small = Math.min(0.4, at.height / high);
  whole.className = "hf-comer";
  let seen: Spot = here;
  move(whole, 0, FLIGHT.person.ms * k, (t) => {
    const come = Math.min(1, t / 0.24), go = Math.max(0, (t - 0.62) / 0.38), out = 1 - (1 - come) ** 3;
    seen = go > 0 ? (to(go) ?? seen) : { x: mixed(from.x, here.x, out), y: mixed(from.y, here.y, out) };
    return { ...seen, scale: mixed(mixed(small, 1, out) + 0.025 * t, 0.07, ease(go)), seen: Math.min(1, come / 0.4, (1 - go) / 0.14) };
  });
}
/** In the new look her hand has set them down behind her ribs, and from there their face goes up to its place in the bar (asked for so, 2026-12-23). */
function faceUp(id: string, from: Spot, nth: number, k: number): void {
  const face = `.hf-aboard:nth-child(${nth + 1})`, size = innerHeight * 0.085, to = way(from, () => inBar(face), 0.14), wait = 420 * k, ms = 900 * k;
  move(drawn(<Face id={id} size={size} />), wait, ms, (t) => { const p = to(t); return p === null ? null : { ...p, scale: mixed(0.7 + 0.3 * Math.min(1, t * 4), (innerHeight * 0.04) / size, ease(t)), seen: Math.min(1, t / 0.12, (1 - t) / 0.06) }; });
  document.querySelector(`.hf-bar ${face}`)?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], { duration: wait + ms });
}
/** A part goes from her, or from its card where she is not on the page: `home`, away over her stern, or overboard, down. */
function gone(lay: Lay, id: string, home: boolean, k: number): void {
  // She still has it: the page tells her of it after this.
  const on = placeOf(id), from = on ?? middle(lay.pic);
  const { held, whole, wide } = torn(lay, 0), small = on === null ? whole : (whole * Math.max(innerHeight * 0.06, 4 * on.r)) / wide;
  move(held, 0, (home ? 1100 : 800) * k, (t) => ({ x: from.x - innerWidth * (home ? 0.34 * t ** 1.6 : 0.03 * t), y: from.y + innerHeight * (home ? -0.1 * Math.sin(Math.PI * 0.6 * t) : 0.34 * t ** 1.8), scale: small * (home ? 1 - 0.55 * t : 1), turn: home ? -14 * t : 80 * t, seen: Math.min(1, t / 0.1, (1 - t) / 0.4) }));
}
/** So many drops of blood go from one place to another. */
function drops(n: number, from: (i: number) => Spot, to: () => Spot | null, k: number): void {
  for (let i = 0; i < n; i++) {
    const path = way(from(i), to, 0.1 + 0.16 * some(i));
    move(drawn(<Mark name="blood" size={27 + 16 * some(i * 3)} />), leaves("blood", i, n), FLIGHT.blood.ms * k, (t) => { const p = path(t); return p === null ? null : { ...p, scale: mixed(1.1, 0.72, t), seen: Math.min(1, t / 0.12, (1 - t) / 0.08) }; });
  }
}
/** Containers go from one place to another, one after another. `lost`: nobody is there who takes them. */
function boxes(all: readonly number[], racks: number, from: (i: number) => Spot | null, to: (i: number) => Spot | null, k: number, lost = false): void {
  // On the way they are seen near by; on a phone their racks are smaller, and so are they.
  const near = innerHeight < 500 ? 0.6 : 1.5;
  all.forEach((i, nth) => {
    const start = from(i);
    if (start === null) return;
    const path = way(start, () => to(i), 0.09);
    move(drawn(<Box i={i} racks={racks} size={13} />), leaves("box", nth, all.length), FLIGHT.box.ms * k, (t) => { const p = path(t); return p === null ? null : { ...p, scale: 1 + near * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)), turn: 14 * some(i) * Math.sin(Math.PI * t), seen: Math.min(1, t / 0.1, lost ? (1 - t) / 0.4 : 1) }; });
  });
}

/** Says when each number begins to count. */
function goes(before: Observation, obs: Observation, was: Purse, purse: Purse, press: Pressed, k: number): Partial<Record<"blood" | "containers", Steps>> {
  if (before === obs || fighting(before)) return {};
  // At a dock of the new look her own arms do it, and nothing flies (`look/errands.ts`): the numbers count as she takes the containers, and as she has what she paid for.
  if (wanted && docked(before)) return { containers: { first: (purse.containers < was.containers ? WHEN.taken : WHEN.home) * k, apart: 60 * k }, blood: { first: (purse.blood > was.blood ? WHEN.home : 0) * k, apart: 30 * k } };
  const { x, y, width, height } = press.source, source = middle(press.source);
  const about = (i: number): Spot => ({ x: x + width * (0.5 + 0.6 * some(i)), y: y + height * (0.5 + 0.5 * some(i * 5 + 2)) });
  obs.deck.filter((c) => !before.deck.some((b) => b.uid === c.uid && b.level === c.level && b.way === c.way)).forEach((c, i, all) => {
    const card = press.cards.get(c.id);
    if (card !== undefined) part(card, cardPart(c.uid), leaves("part", i, all.length), k);
  });
  // Somebody goes to their place in her, and has a face in the bar once they are there.
  obs.people.filter((p) => !before.people.some((b) => b.id === p.id)).forEach((p) => {
    const lay = press.cards.get(`q${p.id}`) ?? press.thing, large = lay !== null && lay.pic.height > innerHeight * 0.4;
    const nth = obs.people.indexOf(p), set = wanted && "ask" in before.page && before.page.ask === "aboard" ? placeOf("rib:2") : null;
    if (set !== null) return faceUp(p.id, set, nth, k);
    if (large) part(lay, personPart(p.id), 0, k); else aboard(p.id, lay?.pic ?? press.source, k);
    document.querySelector(`.hf-bar .hf-aboard:nth-child(${obs.people.indexOf(p) + 1})`)?.animate([{ opacity: 0, scale: 0.4 }, { opacity: 0, scale: 0.4, offset: 0.62 }, { opacity: 1, scale: 1.18, offset: 0.85 }, { opacity: 1, scale: 1 }], { duration: (large ? FLIGHT.part : FLIGHT.person).ms * k * 1.6 });
  });
  if (obs.arms.length > before.arms.length && press.thing !== null) part(press.thing, armPart(obs.arms.length - 1), 0, k);
  const room = "ask" in before.page && before.page.ask === "room";
  // Whoever is paid is gone with the page: what they were given is seen to leave the bar, and does not fly to where they stood.
  const lost = room || press.page?.el.isConnected !== true;
  const below = (from: Spot | null): Spot | null => (from === null ? null : { x: from.x + innerWidth * 0.02, y: from.y + innerHeight * 0.26 });
  for (const c of before.deck) {
    const card = press.cards.get(c.id);
    if (card !== undefined && !obs.deck.some((o) => o.uid === c.uid)) gone(card, cardPart(c.uid), !room, k);
  }
  const when: { blood?: Steps; containers?: Steps } = {};
  const blood = purse.blood - was.blood, boxed = purse.containers - was.containers;
  const atSea = "at" in before.page && before.page.at === "chart";
  if (blood > 0) {
    const n = Math.max(5, Math.min(10, Math.round(blood / 2)));
    drops(n, about, () => inBar(".hf-blood .hf-mark"), k);
    when.blood = { first: lands("blood"), apart: (leaves("blood", n - 1, n) + 120 * k) / blood };
  } else if (blood < 0 && !atSea) {
    const from = inBar(".hf-blood .hf-mark");
    if (from !== null) drops(Math.max(4, Math.min(8, Math.round(-blood / 2))), () => from, () => (lost ? below(from) : source), k);
  }
  if (boxed > 0) {
    boxes(Array.from({ length: boxed }, (_, i) => was.containers + i), obs.racks.all, about, rack, k);
    when.containers = { first: lands("box"), apart: leaves("box", 1, boxed) };
  } else if (boxed < 0) {
    boxes(Array.from({ length: -boxed }, (_, i) => was.containers - 1 - i), before.racks.all, rack, lost ? (i) => below(rack(i)) : () => source, k, lost);
    when.containers = { first: 0, apart: leaves("box", 1, -boxed) };
  }
  return when;
}

/** The days of a journey go by one after another. */
function journey(was: Purse, purse: Purse, k: number): Partial<Record<Counted, Steps>> {
  const at = strokes(purse.day - was.day), first = at[0] ?? 0, last = at.at(-1) ?? 0;
  return { day: { first: first * k, apart: ((last - first) * k) / Math.max(1, at.length - 1) } };
}
/** The lights of the city go out, or come on, where they are seen (`look/city/burns.ts`): on a journey as she passes the stroke of each day, else at once. Nothing is seen to change where a step is taken back, or where this is another run. */
function kindles(before: Observation | null, obs: Observation, was: Purse | null, purse: Purse, undo: boolean): void {
  const days = Math.max(0, purse.day - (was?.day ?? 0)), sailed = before === obs && days > 0;
  if (before === null || was === null || opening() === 0 || undo || before.city !== obs.city || obs.day < before.day) return burns.set(purse.lights);
  if (purse.lights === burns.goal()) return;
  const { out, on } = between(burns.goal(), purse.lights, sailed ? days : 0);
  burns.go(out, on, sailed ? sailing(burns.goal(), purse.lights, days) : undefined);
}
/** The numbers as the bar shows them now. While she fights they are what the board says. */
export function useNumbers(obs: Observation, purse: Purse): Purse {
  const shown = useSyncExternalStore(numbers.subscribe, numbers.get, numbers.get);
  const now = fighting(obs), lights = useBurning(purse.lights);
  useLayoutEffect(() => {
    const before = last, was = numbers.get(), press = pressed(), k = opening();
    last = { obs, purse };
    kindles(before?.obs ?? null, obs, was, purse, press?.undo === true);
    // Time goes back only where a step is taken back: this is another run.
    if (now || before === null || was === null || press === null || k === 0 || (!press.undo && obs.day < before.obs.day)) return numbers.set(purse);
    if (press.undo) return numbers.go(purse, {}, 160 * k);
    numbers.go(purse, before.obs === obs && purse.day > was.day ? journey(was, purse, k) : goes(before.obs, obs, was, purse, press, k), 320 * k);
  }, [obs, purse, now]);
  return { ...(now || shown === null ? purse : shown), lights };
}
