// From page to page: what was written on the last one is gone before the words of the next one come; the chart, the sky
// and the light of the place go as those of the next come. She stays, and the bar over her. Nothing waits for it: the new
// page is there at once and can be pressed, and whatever still goes lies over it unseen by the pointer.

import { useLayoutEffect } from "react";
import { comes } from "../../../../packages/shell/src/app/finished.ts";
import { under } from "../her-layer.tsx";
import { TURN, opening, pace, settles } from "./pace.ts";
import { pressed } from "./press.ts";

/** How long a page's chart takes to go with its light, and its sky; ms as drawn. */
const GOES = { sheet: 380, water: 700 } as const;

/** What React has taken away is put back by its picture alone, and fades. */
function fade(el: HTMLElement, into: HTMLElement, ms: number): void {
  el.dataset["leaves"] = "";
  if (el.parentNode !== into) into.append(el);
  el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
function layer(): HTMLElement {
  const old = document.getElementById("hf-leaving");
  if (old !== null) return old;
  const el = Object.assign(document.createElement("div"), { id: "hf-leaving", inert: true });
  el.setAttribute("aria-hidden", "true");
  document.body.append(el);
  return el;
}
/** Her arms and what they hold are taken out of her layers with their page: a picture of them goes with her, and is gone as its words are (asked for so, 2026-12-24). */
function armsGo(ms: number): void {
  const { hold, front } = under();
  for (const host of [hold, front]) for (const el of host.querySelectorAll<HTMLElement>(":scope > .hf-hold-layer:not([data-leaves])")) {
    if (el.childElementCount === 0) continue;
    const copy = el.cloneNode(true) as HTMLElement, sheets = el.querySelectorAll("canvas");
    copy.querySelectorAll("canvas").forEach((c, i) => { const of = sheets[i]; if (of !== undefined && of.width > 0) c.getContext("2d")?.drawImage(of, 0, 0); });
    for (const x of copy.querySelectorAll("[data-find]")) x.removeAttribute("data-find");
    fade(copy, host, ms);
  }
}
/** All that is drawn on a fight's board, as one picture; null: nothing is. */
export function pictureOf(host: HTMLElement): HTMLCanvasElement | null {
  const all = [...host.querySelectorAll("canvas")].filter((c) => c.width > 0), first = all[0]; if (first === undefined) return null;
  const it = Object.assign(document.createElement("canvas"), { width: first.width, height: first.height }), g = it.getContext("2d");
  for (const c of all) if (g !== null) { g.globalAlpha = Number(getComputedStyle(c).opacity); g.drawImage(c, 0, 0, it.width, it.height); }
  it.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  return it;
}
/** A fight's board, ships and hands and numbers, goes the same way: as one picture, before it is cleared. It is dark where she died. */
export function boardGoes(host: HTMLElement): void {
  const k = opening(); if (k === 0 || document.hidden || host.dataset["over"] === "lost" || /* the end of the battle over the city stands by itself until the comic lies there */ host.querySelector(".hff-freed") !== null || /* it was put away before */ getComputedStyle(host).opacity === "0") return;
  const it = pictureOf(host); if (it !== null) fade(it, under().front, TURN.goes * k);
}
/** The scenery of a place, behind all that is in its layer, goes as softly as its page does. Where the next page is at the same place it has put in its own, and nothing goes. */
export function sceneryGoes(all: readonly (readonly [HTMLElement, HTMLElement])[], stays: () => boolean): void {
  queueMicrotask(() => {
    const k = opening(); if (k === 0 || document.hidden || stays()) return;
    for (const [el, host] of all) {
      const holder = document.createElement("div");
      holder.style.cssText = "position:absolute;inset:0"; holder.append(el);
      drift(el); host.prepend(holder); fade(holder, host, TURN.goes * k);
    }
  });
}
/** Where a page lies in the window. Read at the press, while nothing has changed yet and it costs nothing. */
const lies = (page: HTMLElement): DOMRect => { const p = pressed(); return p?.page?.el === page ? p.page.at : page.getBoundingClientRect(); };

/** The style sheet goes by the same count. */
function paced(): void {
  const k = pace();
  document.body.style.setProperty("--pace", String(k));
  document.body.toggleAttribute("data-still", k === 0);
}
/** The `ref` of a page's root: as the page goes, it is kept for as long as it takes to fade. */
export const leaving = (page: HTMLElement | null): (() => void) | undefined => {
  if (page === null) return undefined;
  return () => {
    const from = page.dataset["page"] ?? "", k = opening();
    paced();
    document.body.dataset["came"] = from;
    // What stood on the board of a fight goes with the board.
    if (k === 0 || from === "fight" || document.hidden) return;
    const { left, top, width } = lies(page), scale = width / page.offsetWidth;
    // The shell lets go of a button as the page turns: what was pressed on the title goes as it stood, and does not come up again on its way.
    // Pressed before the script was there it is known only on the page from then, which still lies over this one.
    const kept = document.querySelector<HTMLElement>("[data-early] [data-kept-press]")?.dataset["control"];
    for (const el of page.querySelectorAll<HTMLElement>(".hf-start")) if (el.matches("[data-down]") || (kept !== undefined && el.dataset["control"] === kept)) el.setAttribute("data-taken", "");
    armsGo(TURN.goes * k);
    queueMicrotask(() => {
      if (page.isConnected) return;
      for (const el of page.querySelectorAll(".hf-bar, .hf-undo, .hf-tendon, .hf-onher, .hf-further")) el.remove();
      for (const el of page.querySelectorAll("[data-held]")) el.removeAttribute("data-held");
      const holder = document.createElement("div");
      holder.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
      holder.append(page);
      // Two at once is enough: whoever goes on faster sees the last one.
      layer().replaceChildren();
      fade(holder, layer(), TURN.goes * k);
    });
  };
};

/** What drifts goes on from where it is, though it is put in anew: its time is that of the window. */
function drift(el: HTMLElement): void {
  for (const x of [el, ...el.querySelectorAll<HTMLElement>(".hf-fog")]) if (x.matches(".hf-sky, .hf-fog, .lk-dust")) x.style.animationDelay = `${-Math.round(performance.now())}ms`;
}
/** The layers behind the pages: what is taken out of them goes softly, and what is put into them comes so. */
export function softly(): void {
  const { water, sheet } = under();
  paced();
  const watch = (host: HTMLElement, ms: number): void => new MutationObserver((all) => {
    const k = opening(), gone = all.flatMap((m) => [...m.removedNodes]), come = all.flatMap((m) => [...m.addedNodes]);
    for (const el of come) if (el instanceof HTMLElement && el.dataset["leaves"] === undefined) {
      drift(el);
      if (host === sheet && k > 0) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * k, easing: "ease-in-out" });
    }
    if (k > 0) for (const el of gone) if (el instanceof HTMLElement && el.dataset["leaves"] === undefined) { drift(el); fade(el, host, ms * k); }
  }).observe(host, { childList: true });
  watch(water, GOES.water);
  watch(sheet, GOES.sheet);
}
/** The shell ends the sheet's animations on such a page in its first two pictures (`app/finished.ts`). Here its transitions end too, and both of what is put in after that. */
export function useFinished(jump: number | undefined): void {
  useLayoutEffect(() => {
    const since = performance.now(); let frame = 0;
    const ends = (): void => {
      if (!settles(since)) return;
      frame = requestAnimationFrame(ends);
      for (const a of document.getAnimations()) if (comes(a) || a instanceof CSSTransition) a.finish();
    };
    ends();
    return () => cancelAnimationFrame(frame);
  }, [jump]);
}
