// What he takes is seen to become his: from where it lay it flies to its place on the run bar, which counts it as it
// lands. One layer over every page outside a fight; it reads the run's events by their cue table (cues.ts). The thing
// that flies is the picture itself, taken as it stood on the page (`data-flies`).

import { useEffect, useRef } from "react";
import { sound } from "../audio/door.ts";
import { leaves } from "../shared/app/air.ts";
import type { Landing } from "../shared/app/air.ts";
import { useStore } from "../shared/app/context.tsx";
import { paced } from "../shared/app/pace.ts";
import type { Action, GameEvent } from "@yard/core";
import { actionKey, isAsking } from "@yard/core";
import { isAnswer } from "./hub/Caller.tsx";
import type { RunCue } from "./cues.ts";
import { runCues } from "./cues.ts";

const FLY_MS = 320;

const cueOf = (e: GameEvent): RunCue | null => {
  const cue = runCues[e.e] as ((e: GameEvent) => RunCue | null) | null;
  return cue === null ? null : cue(e);
};

/** What an event flies, as its picture's `data-flies` names it, and where it lands. */
function flightOf(e: GameEvent): { readonly what: string; readonly to: Landing } | null {
  const effect = cueOf(e)?.effect;
  if (effect === "fly-to-deck" && e.e === "cardGained") return { what: `card:${e.def}`, to: "deck" };
  if (effect === "fly-to-shelf" && e.e === "relic") return { what: `relic:${e.relic}`, to: "shelf" };
  return null;
}

/** Where on the bar each lands; on the shelf, at the end of the row. */
export function placeOf(at: Landing): DOMRect | null {
  const el = document.querySelector(PLACE[at]);
  if (el === null) return null;
  const r = el.getBoundingClientRect();
  if (at !== "shelf" || el.lastElementChild === null) return r;
  const last = el.lastElementChild.getBoundingClientRect();
  return new DOMRect(last.right, last.top, last.width, last.height);
}

const PLACE: { readonly [L in Landing]: string } = { deck: "[data-control=deck]", purse: "[data-gold]", shelf: ".relic-shelf", heart: ".leaf-hp" };

/** How much larger the page is drawn than it is laid out. */
const zoomOf = (layer: HTMLElement): number => layer.getBoundingClientRect().width / layer.offsetWidth || 1;

/** A picture of `el` as it stands, laid in `layer` where it stands: only its look, nothing that can be pressed or read. */
function pictureOf(el: HTMLElement, layer: HTMLElement): HTMLElement {
  const zoom = zoomOf(layer);
  const copy = el.cloneNode(true) as HTMLElement;
  for (const x of [copy, ...copy.querySelectorAll("*")]) for (const a of [...x.attributes]) if (/^(data-(?!card|find|relic-face|tone|fact|bar\b)|id$|role$|aria-label|tabindex)/.test(a.name)) x.removeAttribute(a.name);
  const r = el.getBoundingClientRect();
  const o = layer.getBoundingClientRect();
  Object.assign(copy.style, { position: "absolute", margin: "0", left: `${(r.left - o.left) / zoom}px`, top: `${(r.top - o.top) / zoom}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, animation: "none" });
  copy.style.setProperty("--face-k", getComputedStyle(el).getPropertyValue("--face-k") || "1");
  layer.append(copy);
  return copy;
}

/** How many coins are seen to pay `gold`, how far apart they leave, and how long each flies, in ms at Normal. */
const coinsOf = (gold: number): number => Math.max(3, Math.min(8, Math.round(gold / 15)));
const COIN = { apart: 60, fly: 240 } as const;

/** What the action under way pays for, by its price on the page: where the coins go. */
function payeeOf(a: Action | null): HTMLElement | null {
  const at = a === null ? null : isAnswer(a) ? `.caller-way[data-action-key="${actionKey(a)}"] [data-side="pays"]` : a.t === "buyCard" ? `[data-offer="${a.card}"] .price` : a.t === "buyRelic" ? `[data-relic-id="${a.relic}"] .price` : a.t === "removeCard" ? ".ware-remove .price" : isAsking(a) ? ".exchange-price" : null;
  return at === null ? document.querySelector<HTMLElement>("[data-control=door] .door-tag-price") : document.querySelector<HTMLElement>(at);
}

/** Coins from the purse he holds out to what he pays for; the purse falls by what each one carries. */
function pay(layer: HTMLElement, gold: number, to: HTMLElement): void {
  const purse = [...document.querySelectorAll<HTMLElement>("[data-gold]")].at(-1);
  const coin = purse?.querySelector<SVGElement>("svg");
  if (purse === undefined || !coin) return;
  const o = layer.getBoundingClientRect();
  const zoom = zoomOf(layer);
  const [a, b] = [coin.getBoundingClientRect(), to.getBoundingClientRect()];
  const n = coinsOf(gold);
  const left = leaves("purse", -gold);
  for (let k = 0; k < n; k++) {
    const c = document.createElement("span");
    c.className = "flying-coin";
    Object.assign(c.style, { left: `${(a.left + a.width / 2 - o.left) / zoom}px`, top: `${(a.top + a.height / 2 - o.top) / zoom}px` });
    c.append(coin.cloneNode(true));
    layer.append(c);
    const x = (b.left + b.width / 2 - a.left - a.width / 2) / zoom;
    const y = (b.top + b.height / 2 - a.top - a.height / 2) / zoom;
    const flown = c.animate(
      [
        { translate: "0 0", visibility: "visible", easing: "cubic-bezier(0.2, 0.6, 0.6, 1)" },
        { offset: 0.5, translate: `${x * 0.5}px ${y * 0.5 - 60}px`, visibility: "visible", easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
        { translate: `${x}px ${y}px`, visibility: "visible" },
      ],
      { delay: paced(COIN.apart * k), duration: paced(COIN.fly) },
    );
    const lands = () => {
      left(Math.round((gold * (k + 1)) / n) - Math.round((gold * k) / n));
      c.remove();
    };
    flown.finished.then(() => {
      lands();
      sound("coin", { nth: k });
    }, lands);
  }
}

/** A card given up goes into the basket the shop burns it in. */
function burn(layer: HTMLElement): void {
  const card = document.querySelector<HTMLElement>("[data-region=remove-dialog] [data-selected] > *");
  const basket = document.querySelector(".remove-pic")?.getBoundingClientRect();
  if (card !== null && basket !== undefined) fly(layer, pictureOf(card, layer), basket, 0, () => undefined);
}

/** Flies `copy`, a picture in `layer`, to the middle of `b`; `lands` as it lands, or as it is let go. It lies there until `stays` ms after it left. */
function fly(layer: HTMLElement, copy: HTMLElement, b: DOMRect, stays: number, lands: () => void): void {
  const zoom = zoomOf(layer);
  const a = copy.getBoundingClientRect();
  const x = (b.left + b.width / 2 - a.left - a.width / 2) / zoom;
  const y = (b.top + b.height / 2 - a.top - a.height / 2) / zoom;
  const small = Math.max(0.06, (b.height / a.height) * 0.9);
  sound("fly");
  const flown = copy.animate(
    [
      { translate: "0 0", scale: "1", rotate: "0deg", easing: "cubic-bezier(0.5, 0, 0.7, 0.4)" },
      { offset: 0.55, translate: `${x * 0.45}px ${y * 0.4 - 24}px`, scale: String(1 - (1 - small) * 0.5), rotate: "7deg", easing: "cubic-bezier(0.3, 0.6, 0.6, 1)" },
      { translate: `${x}px ${y}px`, scale: String(small), rotate: "0deg" },
    ],
    { duration: paced(FLY_MS), fill: "both" },
  );
  const end = () => {
    lands();
    setTimeout(() => copy.remove(), stays - paced(FLY_MS));
  };
  flown.finished.then(end, end);
}

/** What the page shows of a thing he takes: where it shows it twice the one lying on top, the one he holds. */
const lies = (what: string): HTMLElement | undefined => [...document.querySelectorAll<HTMLElement>("[data-flies]")].filter((el) => el.dataset["flies"] === what).at(-1);

export function Flights() {
  const store = useStore();
  const layer = useRef<HTMLDivElement>(null);
  /** What he is paying for: it stays where he held it until it is paid, and then goes. */
  const paid = useRef<{ readonly what: string; readonly copy: HTMLElement } | null>(null);
  useEffect(
    () =>
      store.timeline.subscribe((d) => {
        if (d.snap || d.cue.t !== "event" || layer.current === null || paced(1) === 0) return;
        const e = d.cue.event;
        if (e.e === "cardRemoved") return burn(layer.current);
        if (e.e === "gold" && e.delta < 0) {
          const a = store.getSnapshot().acting;
          const to = payeeOf(a);
          if (to !== null) pay(layer.current, -e.delta, to);
          const what = a?.t === "buyCard" ? `card:${a.card}` : a?.t === "buyRelic" ? `relic:${a.relic}` : null;
          const from = what === null ? undefined : lies(what);
          paid.current?.copy.remove();
          paid.current = what === null || from === undefined ? null : { what, copy: pictureOf(from, layer.current) };
          return;
        }
        const flight = flightOf(e);
        if (flight === null) return;
        const from = lies(flight.what);
        const to = placeOf(flight.to);
        const held = paid.current?.what === flight.what ? paid.current.copy : null;
        paid.current = null;
        if (to === null || (held === null && from === undefined)) return void held?.remove();
        const lands = leaves(flight.to, 1);
        // A relic has no place on the shelf until its event is over.
        fly(layer.current, held ?? pictureOf(from!, layer.current), to, flight.to === "shelf" ? d.dur : 0, () => {
          lands();
          if (flight.to === "deck") sound("taken");
        });
        // It has left: its place is empty until the page turns.
        if (from !== undefined) from.dataset["flown"] = "true";
      }),
    [store],
  );
  return <div ref={layer} className="flights" aria-hidden="true" />;
}
