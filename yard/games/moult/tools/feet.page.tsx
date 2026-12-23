// Every card of the pack, plain and upgraded, at every size the game lays one, drawn in the running page and read back:
// how far its words stand over the mark at its foot. Called by feet.mjs.

import type { Context, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { game } from "../content/index.ts";
import { cardFace, upgradesOf } from "../client/pack.tsx";
import { FACE, Face } from "../client/pages/face.tsx";

type Size = { readonly w: number; readonly h: number; readonly hand?: boolean };
export type Foot = { readonly card: string; readonly at: string; /** The least air between the words and the mark, in px of the card; null where the mark is not drawn. */ readonly air: number | null; readonly px: number; /** How much of its picture's window the words left it. */ readonly art: string; readonly cut: boolean; /** The air between its name and the card's right edge, px of the card. */ readonly side: number };

type Fiber = { readonly type: unknown; readonly memoizedProps: { readonly value?: unknown } | null; readonly child: Fiber | null; readonly sibling: Fiber | null };
/** What the page's own parts are handed from above: its store, and what stands round it. */
function given(): (readonly [Context<unknown>, unknown])[] {
  const out: (readonly [Context<unknown>, unknown])[] = [];
  const root = [...document.querySelectorAll("*")].find((e) => Object.keys(e).some((k) => k.startsWith("__reactContainer")))!;
  let at = (root as unknown as Record<string, Fiber | null>)[Object.keys(root).find((k) => k.startsWith("__reactContainer"))!]!;
  for (let i = 0; i < 12 && at !== null; i++, at = at.child as Fiber) {
    const of = at.type as { readonly $$typeof?: symbol; readonly _context?: Context<unknown> } | null;
    if (of !== null && typeof of === "object" && String(of.$$typeof).includes("context")) out.push([of._context ?? (of as unknown as Context<unknown>), at.memoizedProps?.value]);
  }
  return out;
}

const frames = (n: number): Promise<void> => new Promise((done) => { const next = (left: number): void => { left === 0 ? done() : requestAnimationFrame(() => next(left - 1)); }; next(n); });

/** The mark of its kind at a card's foot, where look.ts draws it; null where it draws none. */
function mark(card: HTMLElement): DOMRect | null {
  const plate = getComputedStyle(card, "::after"), side = Number(plate.getPropertyValue("--side")) / 100, b = card.getBoundingClientRect();
  if (card.dataset["cardSpine"] !== undefined) return null;
  return new DOMRect(b.left + (b.width * (1 - side)) / 2, b.bottom - Number(plate.getPropertyValue("--up")) - b.width * side, b.width * side, b.width * side);
}

/** Lays these cards out at one size, plain, and leaves them there to be looked at. */
export async function show(ids: readonly string[], { w, h, hand }: Size, gap = 8, cols = 10): Promise<void> {
  document.getElementById("shown")?.remove();
  const at = document.createElement("div");
  at.id = "shown";
  at.style.cssText = "position:fixed;inset:0;z-index:99999;background:#e8ebe5";
  document.body.append(at);
  const all = <>{ids.flatMap((id) => cardFace(id) ?? []).map((f, i) => <span key={i} className={hand === true ? "" : "m-face"} style={{ position: "absolute", left: 14 + (i % cols) * (w + gap), top: 14 + Math.floor(i / cols) * (h + gap + 6), width: w, height: h }}><span><Card face={f} w={w} h={h} tips textLeast={hand === true ? 13 : 14} kindWord={hand !== true} /></span></span>)}</>;
  createRoot(at).render(given().reduceRight((inner: ReactNode, [Of, value]) => <Of.Provider value={value}>{inner}</Of.Provider>, all));
  await frames(6);
}

export async function measure(sizes: readonly Size[]): Promise<Foot[]> {
  const faces = Object.keys(game.content.cards).flatMap((id): CardFace[] => { const f = cardFace(id); return f === null ? [] : [f, ...(upgradesOf(f) ?? [])]; });
  const at = document.createElement("div"), wrap = given(), out: Foot[] = [];
  at.style.cssText = "position:absolute;left:0;top:0;z-index:99999;background:#fff";
  document.body.append(at);
  const root = createRoot(at);
  for (const { w, h, hand } of sizes) {
    const all = <>{faces.map((f, i) => <span key={i} style={{ position: "absolute", left: (i % 14) * (w + 8), top: Math.floor(i / 14) * (h + 8), width: w, height: h }}>{hand === true ? <Card face={f} w={w} h={h} tips textLeast={14} /> : <Face face={f} scale={w / FACE.w} laid={w} />}</span>)}</>;
    root.render(wrap.reduceRight((inner: ReactNode, [Of, value]) => <Of.Provider value={value}>{inner}</Of.Provider>, all));
    await frames(6);
    for (const card of at.querySelectorAll<HTMLElement>("[data-card]")) {
      const text = card.querySelector<HTMLElement>(".card-text")!, m = mark(card), words = document.createRange();
      words.selectNodeContents(text);
      const lines = [...words.getClientRects()].filter((r) => r.width > 0.5), box = text.getBoundingClientRect();
      const over = m === null ? null : Math.min(...lines.filter((r) => r.right > m.left - 1 && r.left < m.right + 1).map((r) => m.top - r.bottom), 99);
      const name = card.querySelector("[data-card-name]"), title = name?.textContent ?? "", named = document.createRange();
      if (name !== null) named.selectNodeContents(name);
      const side = card.getBoundingClientRect().right - Math.max(...[...named.getClientRects()].map((r) => r.right));
      out.push({ card: title, at: `${w}x${Math.round(h)}${hand === true ? " hand" : ""}`, air: over === null ? null : Math.round(over * 10) / 10, px: Number.parseFloat(getComputedStyle(text).fontSize), side: Math.round(side * 10) / 10, art: text.dataset["fitArt"] ?? "", cut: lines.some((r) => r.bottom > box.bottom + 0.5 || r.top < box.top - 0.5) });
    }
  }
  root.unmount();
  at.remove();
  return out;
}
