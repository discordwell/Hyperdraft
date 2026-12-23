// What came of a press, told from the run before it and the run after it: what is new goes from the thing that was
// pressed to its place on her or in the bar, what is paid goes the other way, and the numbers count as it gets there.

import { useLayoutEffect, useSyncExternalStore } from "react";
import type { Observation } from "../../rules/observe.ts";
import type { Purse } from "../engine.ts";
import { cardPart } from "../her.ts";
import { placeOf } from "../her-layer.tsx";
import { Box, Mark } from "../marks.tsx";
import { drawn, ease, land, middle, mixed, move, way } from "./flights.ts";
import type { Counted, Steps } from "./numbers.ts";
import { numbers } from "./numbers.ts";
import { FLIGHT, lands, leaves, pace, sails } from "./pace.ts";
import type { Lay, Pressed, Spot } from "./press.ts";
import { onPress, pressed } from "./press.ts";

let last: { readonly obs: Observation; readonly purse: Purse } | null = null;
// Whoever presses again has seen enough.
onPress(() => { land(); numbers.settle(); });

const inBar = (what: string): Spot | null => { const el = document.querySelector(`.hf-bar ${what}`); return el === null ? null : middle(el.getBoundingClientRect()); };
const rack = (i: number): Spot | null => inBar(`.hf-rack:nth-of-type(${i + 1})`);
const fighting = (obs: Observation): boolean => "at" in obs.page && obs.page.at === "fight";
/** The same for the same thing, so that nothing is thrown twice in two ways. */
const some = (i: number): number => ((i * 0.618 + 0.31) % 1) - 0.5;

/** A part leaves the page and grows on her: its picture comes off the card, and goes small on the way there. */
function part({ el, at, pic }: Lay, id: string, wait: number, k: number): void {
  const whole = at.width / (el.offsetWidth || parseFloat(el.style.width)), from = middle(pic);
  const card = el.cloneNode(true) as HTMLElement, held = document.createElement("span");
  Object.assign(card.style, { position: "absolute", left: `${(at.left - from.x) / whole}px`, top: `${(at.top - from.y) / whole}px` });
  held.dataset["torn"] = "";
  held.style.setProperty("--torn", `${FLIGHT.part.ms * k * 0.45}ms`);
  held.append(card);
  const to = way(from, () => placeOf(id), 0.12);
  const small = (): number => (whole * Math.max(innerHeight * 0.043, 3 * (placeOf(id)?.r ?? 0))) / Math.min(pic.width, pic.height);
  let seen: Spot = from;
  move(held, wait, FLIGHT.part.ms * k, (t) => {
    // Until she says where it grows, it lies where it lay.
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
/** So many drops of blood go from one place to another. */
function drops(n: number, from: (i: number) => Spot, to: () => Spot | null, k: number): void {
  for (let i = 0; i < n; i++) {
    const path = way(from(i), to, 0.1 + 0.16 * some(i));
    move(drawn(<Mark name="blood" size={27 + 16 * some(i * 3)} />), leaves("blood", i, n), FLIGHT.blood.ms * k, (t) => { const p = path(t); return p === null ? null : { ...p, scale: mixed(1.1, 0.72, t), seen: Math.min(1, t / 0.12, (1 - t) / 0.08) }; });
  }
}
/** Containers go from one place to another, one after another. */
function boxes(all: readonly number[], racks: number, from: (i: number) => Spot | null, to: (i: number) => Spot | null, k: number): void {
  all.forEach((i, nth) => {
    const start = from(i);
    if (start === null) return;
    const path = way(start, () => to(i), 0.09);
    move(drawn(<Box i={i} racks={racks} size={13} />), leaves("box", nth, all.length), FLIGHT.box.ms * k, (t) => { const p = path(t); return p === null ? null : { ...p, scale: 1 + 1.5 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)), turn: 14 * some(i) * Math.sin(Math.PI * t), seen: Math.min(1, t / 0.1) }; });
  });
}

/** Says when each number begins to count. */
function goes(before: Observation, obs: Observation, was: Purse, purse: Purse, press: Pressed, k: number): Partial<Record<"blood" | "containers", Steps>> {
  if (before === obs || fighting(before)) return {};
  const { x, y, width, height } = press.source, source = middle(press.source);
  const about = (i: number): Spot => ({ x: x + width * (0.5 + 0.6 * some(i)), y: y + height * (0.5 + 0.5 * some(i * 5 + 2)) });
  obs.deck.filter((c) => !before.deck.some((b) => b.uid === c.uid && b.level === c.level && b.way === c.way)).forEach((c, i, all) => {
    const card = press.cards.get(c.id);
    if (card !== undefined) part(card, cardPart(c.uid), leaves("part", i, all.length), k);
  });
  const when: { blood?: Steps; containers?: Steps } = {};
  const blood = purse.blood - was.blood, boxed = purse.containers - was.containers;
  const atSea = "at" in before.page && before.page.at === "chart";
  if (blood > 0) {
    const n = Math.max(5, Math.min(10, Math.round(blood / 2)));
    drops(n, about, () => inBar(".hf-blood .hf-mark"), k);
    when.blood = { first: lands("blood"), apart: (leaves("blood", n - 1, n) + 120 * k) / blood };
  } else if (blood < 0 && !atSea) {
    const from = inBar(".hf-blood .hf-mark");
    if (from !== null) drops(Math.max(4, Math.min(8, Math.round(-blood / 2))), () => from, () => source, k);
  }
  if (boxed > 0) {
    boxes(Array.from({ length: boxed }, (_, i) => was.containers + i), obs.racks.all, about, rack, k);
    when.containers = { first: lands("box"), apart: leaves("box", 1, boxed) };
  } else if (boxed < 0) {
    boxes(Array.from({ length: -boxed }, (_, i) => was.containers - 1 - i), before.racks.all, rack, () => source, k);
    when.containers = { first: 0, apart: leaves("box", 1, -boxed) };
  }
  return when;
}

/** The days of a journey go by one after another, and with them the lights go out. */
function journey(was: Purse, purse: Purse, k: number): Partial<Record<Counted, Steps>> {
  const n = purse.day - was.day, all = sails(n) * k, out = Math.max(1, was.lights - purse.lights);
  return { day: { first: all / n, apart: all / n }, lights: { first: all / out, apart: all / out } };
}

/** How many lights are seen burning now. */
export const useLights = (now: number): number => useSyncExternalStore(numbers.subscribe, numbers.get, numbers.get)?.lights ?? now;
/** The numbers as the bar shows them now. While she fights they are what the board says. */
export function useNumbers(obs: Observation, purse: Purse): Purse {
  const shown = useSyncExternalStore(numbers.subscribe, numbers.get, numbers.get);
  const now = fighting(obs);
  useLayoutEffect(() => {
    const before = last, was = numbers.get(), press = pressed(), k = pace();
    last = { obs, purse };
    // Time goes back only where a step is taken back: this is another run.
    if (now || before === null || was === null || press === null || k === 0 || (!press.undo && obs.day < before.obs.day)) return numbers.set(purse);
    if (press.undo) return numbers.go(purse, {}, 160 * k);
    numbers.go(purse, before.obs === obs && purse.day > was.day ? journey(was, purse, k) : goes(before.obs, obs, was, purse, press, k), 320 * k);
  }, [obs, purse, now]);
  return now || shown === null ? purse : shown;
}
