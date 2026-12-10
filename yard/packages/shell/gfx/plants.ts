// A live plant of the cover reading (cover.ts, `screen.hand-veiled`), laid on a game's own page: the cards in reach in
// overlapping wrappers. Regression (ask T7-cover-wrapper, the HG check's defect 2, 2026-12-09): an element that holds a
// card (a game's wrapper carrying the card's tooltip) and reaches over the card before it was lifted as a layer, so the
// card inside it vanished from the second photograph: on the second game's hall at 1024, Pick and Drive Home read 0%
// shown where about 80% showed. gfx/input/cover.spec.ts holds a fan drawn by hand on a page of its own; this lays the
// same fan on a game's frame, so the reading is held on the game's real cards, sizes and layers (what HH-B left,
// harness-HH.md "Not built"). The facts step lays it beside its veils (loops/facts.ts), and gfx/input/fan.spec.ts on
// every `pnpm gfx:input`.

import type { Page } from "@playwright/test";
import type { Lifted, Pixels } from "./cover.ts";
import { liftOver, putBack, shownOf } from "./cover.ts";

/** The plant's name, as the facts step lists it. */
export const WRAPPER_FAN = "cards in reach in overlapping wrappers";

/** A card in its wrapper reads at least this shown: about all of it (the cover reading of a bare card is 1). */
export const FAN_SHOWN = 0.9;

/**
 * In the page: wraps each card in reach but the first, left to right, in a wrapper of its own that reaches 0.6 of a
 * card's width over the card before it, each card held exactly where it was drawn. Returns how many wrappers it laid,
 * or -1 when a card moved (the plant could not be laid without changing the page). Self-contained, for
 * `page.evaluate`.
 */
export function layWrapperFan(): number {
  const share = 0.6;
  const hooks = (window as unknown as { __yard?: { facts?(): { reach?: readonly string[] } } }).__yard;
  const reach = hooks?.facts?.().reach ?? [];
  const cards = [...document.querySelectorAll<HTMLElement>("[data-card-uid]")]
    .filter((el) => reach.includes(el.getAttribute("data-card-zone") ?? "") && el.closest("[data-drag-ghost], [data-drag-back]") === null && el.getBoundingClientRect().width > 0)
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  if (cards.length < 2) return 0;
  const was = cards.map((c) => c.getBoundingClientRect());
  // Every card first held where it stands, in its offset parent, so taking one out of the flow moves no other.
  const at = cards.map((c) => ({ left: c.offsetLeft, top: c.offsetTop, width: c.offsetWidth, height: c.offsetHeight, z: Number.parseInt(getComputedStyle(c).zIndex, 10) || 0 }));
  cards.forEach((c, i) => {
    const a = at[i]!;
    Object.assign(c.style, { position: "absolute", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: "0" });
  });
  let laid = 0;
  for (let i = 1; i < cards.length; i++) {
    const c = cards[i]!;
    const a = at[i]!;
    const over = Math.round(a.width * share);
    const wrap = document.createElement("div");
    wrap.setAttribute("data-planted-wrapper", String(i));
    Object.assign(wrap.style, { position: "absolute", left: `${a.left - over}px`, top: `${a.top}px`, width: `${a.width + over}px`, height: `${a.height}px`, zIndex: String(a.z + i), pointerEvents: "auto" });
    c.parentElement!.insertBefore(wrap, c);
    wrap.appendChild(c);
    Object.assign(c.style, { left: `${over}px`, top: "0px" });
    laid++;
  }
  const moved = cards.some((c, i) => {
    const r = c.getBoundingClientRect();
    return Math.abs(r.left - was[i]!.left) > 1 || Math.abs(r.top - was[i]!.top) > 1;
  });
  return moved ? -1 : laid;
}

/** A photograph of the page, decoded in the page: a canvas reads the PNG's pixels back. */
export async function photo(page: Page): Promise<Pixels> {
  const png = (await page.screenshot()).toString("base64");
  const raw = await page.evaluate(async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext("2d")!;
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, bmp.width, bmp.height).data;
    let s = "";
    for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode(...d.subarray(i, i + 0x8000));
    return { width: bmp.width, height: bmp.height, rgba: btoa(s) };
  }, png);
  return { width: raw.width, height: raw.height, rgba: new Uint8Array(Buffer.from(raw.rgba, "base64")) };
}

/** Each card in reach's reading, as the facts step reads it (loops/facts.ts `coverOf`): lifted, photographed, put back. */
export async function coverReading(page: Page): Promise<readonly { readonly uid: number; readonly shown: number | null; readonly layers: Lifted["layers"] }[]> {
  const drawn = await photo(page);
  const lifted = await page.evaluate(liftOver);
  let bare: Pixels;
  try {
    bare = await photo(page);
  } finally {
    await page.evaluate(putBack);
  }
  return shownOf(drawn, bare, lifted).map((c) => ({ uid: c.uid, shown: c.shown, layers: c.layers }));
}

/**
 * The plant's verdict from what `layWrapperFan` returned and the reading after it: shown (the reading is right) when the
 * fan was laid and every card in its wrapper reads at least `FAN_SHOWN`. A card that reads nothing (null: its lifted
 * picture flat) fails too: a card's face is never flat, and a card the lift took away over a plain ground reads so.
 */
export function fanVerdict(laid: number, cover: { readonly cards: readonly { readonly uid: number; readonly shown: number | null }[] } | readonly { readonly uid: number; readonly shown: number | null }[]): { readonly shown: boolean; readonly saw: readonly string[] } {
  if (laid === 0) return { shown: false, saw: ["fewer than two cards in reach to wrap"] };
  if (laid < 0) return { shown: false, saw: ["the wrappers moved a card: the plant could not be laid as drawn"] };
  const cards = "cards" in cover ? cover.cards : cover;
  const low = cards.filter((c) => c.shown === null || c.shown < FAN_SHOWN);
  return { shown: cards.length > 1 && low.length === 0, saw: [`${laid} wrappers laid; ${cards.length - low.length} of ${cards.length} cards read at least ${FAN_SHOWN} shown (${cards.map((c) => c.shown).join(", ")})`] };
}
