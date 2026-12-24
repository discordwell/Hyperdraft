// An answer to the dark water, seen before the chart comes (deed.ts has its order and its times): a heart drops into the
// water, coins sink, a card burns or goes under; then a flame hops into Pip's lantern, a card goes to the deck, a relic
// to its row, gold to the purse. Where the place itself stands on the stage, what is done in it is the stage's to show
// (skin/scenes/scene.ts), and only what flies is drawn here, between the points the stage says. It is drawn in a layer over the page, so that what flies gets to the boat and the line; the layer
// is gone with the replay, which a press ends at once. What is left of it, a light more or a light less, stays in the
// picture until the picture goes.

import type { CSSProperties } from "react";
import { useLayoutEffect, useRef } from "react";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { Glyph } from "../../../../packages/shell/src/ui/Glyph.tsx";
import { Card } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import type { Shape } from "../engine.tsx";
import { HERO, faceOf } from "../table.tsx";
import { HOOK, bump, lastRelic, pickedAt } from "../taken.ts";
import { middle } from "../turning.ts";
import { GLYPH } from "../token.tsx";
import type { Deed, PartKind } from "./deed.ts";
import { LIGHT_MS } from "./deed.ts";
import { HIGH, OUT_W, RelicPicture, livesIn, paintedNow, pictureOf } from "./place.tsx";
import type { DeedPicture } from "./skin/deeds.ts";
import { DEED, deedStyle, rimOf } from "./skin/deeds.ts";
import type { Marks } from "./marks.ts";
import { marksNow } from "./marks.ts";
import type { Into, Spot, Spots } from "./spots.ts";
import { PLAIN, SPOTS } from "./spots.ts";
import { grows } from "../skin/grows.ts";

/** A card as the page draws it before it is sent on its way, and a relic. */
const CARD = { w: 168, h: 235 } as const, RELIC = 92;

export function Deeds({ deed, act, pace, send }: { readonly deed: Deed; readonly act: number; readonly pace: number; readonly send: ViewProps<Shape>["send"] }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const layer = ref.current, page = [...document.querySelectorAll<HTMLElement>('[data-region="dark"]')].find(el => el.dataset["leaving"] === undefined);
    if (layer === null || page === undefined || pace === 0 || typeof layer.animate !== "function") return;
    perform(new Scene(layer, page, deed, act, pace), deed, part => send({ kind: "local", msg: { t: "landed", part } }));
  }, []);
  return (
    <div ref={ref} aria-hidden="true" className="deeds" style={{ "--rim": rimOf(act) } as CSSProperties}>
      <style>{grows(deedStyle)}</style>
      {deed.parts.map((part, i) => part.kind === "relic" ? <div key={i} data-part={i}><div style={sized(RELIC, RELIC)}><RelicPicture relic={part.relic!} size={RELIC} /></div></div>
        : part.kind === "ahead" ? <div key={i} data-part={i}><div className="deed-mark" data-cost={part.gives ? "" : undefined} style={sized(54, 54)}><Glyph name={GLYPH[part.icon]} size={30} /></div></div>
        : part.cards.map(card => <div key={card.uid} data-part={i}><div style={sized(CARD.w, CARD.h)}><Card face={faceOf(card)} w={CARD.w} h={CARD.h} />{part.kind === "better" && <span className="deed-shine"><i /></span>}</div></div>))}
    </div>
  );
}
const sized = (w: number, h: number) => ({ left: -w / 2, top: -h / 2, width: w, height: h });

type Piece = { readonly outer: HTMLElement; readonly inner: HTMLElement };
type Way = { readonly from: Spot; readonly to: Spot; /** How far over the higher end it goes. */ readonly up: number; readonly at: number; readonly ms: number; /** The scale it sets out and gets there at. */ readonly size?: readonly [number, number]; readonly turn?: number };

/** The layer, the picture under it, and how things go over them. Times are in ms at the plain speed, from the press. */
class Scene {
  readonly k: number;
  /** How large the small things are drawn: a phone's picture is half the size, and they a little less so. */
  readonly s: number;
  readonly pip: Spot;
  readonly lamp: Spot;
  readonly spots: Spots;
  readonly pace: number;
  /** The picture without what this answer takes from it, where it is painted. */
  private readonly without: HTMLCanvasElement | null;
  private readonly layer: HTMLElement;
  private readonly page: HTMLElement;
  private readonly at0: Spot;
  /** The points of the place on the stage, in the layer's px; null over a painting. */
  readonly staged: Marks | null;
  constructor(layer: HTMLElement, page: HTMLElement, deed: Deed, act: number, pace: number) {
    this.layer = layer; this.page = page; this.pace = pace;
    const picture = page.querySelector(".road-picture") ?? page, r = this.box(picture);
    this.k = Math.max(r.w / 1728, r.h / 898);
    this.s = Math.max(0.68, Math.min(1.15, this.k));
    // As `.road-picture canvas` lies: over the whole page, from its left edge, as much cut off above as below.
    this.at0 = { x: r.x, y: r.y + r.h / 2 - 449 * this.k };
    this.spots = SPOTS[deed.choice] ?? PLAIN;
    this.staged = page.dataset["overSea"] === undefined && page.dataset["sea"] === undefined ? null : this.inLayer(marksNow());
    this.without = this.staged === null && this.spots.out?.includes(deed.answer) === true ? paintedNow(pictureOf(deed.choice, act, true)) : null;
    const pip = livesIn(`${deed.choice}-${act}`)?.pip ?? { x: 206, y: 700, h: 118, lamp: { x: 236, y: 660 } };
    this.pip = this.staged?.pip ?? this.on({ x: pip.x, y: pip.y - pip.h * 0.42 });
    this.lamp = this.staged?.lamp ?? this.on(pip.lamp);
  }
  private inLayer(all: Marks | null): Marks | null {
    if (all === null) return null;
    const on = ({ x, y }: Spot): Spot => { const at = this.box(new DOMRect(x, y, 0, 0)); return { x: at.x, y: at.y }; }, { takes, ...rest } = all;
    return { ...Object.fromEntries(Object.entries(rest).map(([name, at]) => [name, on(at)])) as Omit<Marks, "takes">, ...(takes === undefined ? {} : { takes: Object.fromEntries(Object.entries(takes).map(([id, at]) => [id, on(at)])) }) };
  }
  /** Where what is given goes and what is got comes from. */
  mark(name: "gives" | "from" | "burns" | "flame"): Spot {
    const { spots, staged } = this, other = name === "burns" ? "gives" : name === "flame" ? "from" : name;
    return staged === null ? this.on(spots[name] ?? spots[other]!) : staged[name] ?? staged[other]!;
  }
  /** Who gets the light an answer gives away, if anybody does. */
  taker(answer: string): Spot | undefined {
    const at = this.staged === null ? this.spots.takes?.[answer] : this.staged.takes?.[answer];
    return at === undefined || this.staged !== null ? at : this.on(at);
  }
  /** A place in the picture, in the layer's px. */
  on({ x, y }: Spot): Spot { return { x: this.at0.x + x * this.k, y: this.at0.y + y * this.k }; }
  /** Where an element lies, in the layer's px. */
  box(el: Element | DOMRect): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
    const a = this.layer.getBoundingClientRect(), r = el instanceof Element ? el.getBoundingClientRect() : el, k = this.layer.offsetWidth === 0 ? 1 : a.width / this.layer.offsetWidth;
    return { x: (r.left - a.left) / k, y: (r.top - a.top) / k, w: r.width / k, h: r.height / k };
  }
  find(...asked: readonly string[]): Element | null { for (const ask of asked) { const el = document.querySelector(ask); if (el !== null) return el; } return null; }
  place(el: Element | null): Spot { return el === null ? { x: this.pip.x, y: -40 } : middle(el, this.layer); }
  /** What the page still shows of it: the row that was pressed. */
  shown(ask: string): Element | null { return this.page.querySelector(ask); }

  play(el: Element, frames: Keyframe[], at: number, ms: number, easing = "linear"): Animation {
    return el.animate(frames, { delay: at * this.pace, duration: ms * this.pace, easing, fill: "both" });
  }
  /** Something small of the page's own: a picture, or a shape by its class. */
  piece(what: DeedPicture | `deed-${string}`, at: Spot, w: number, h = w): Piece {
    const outer = document.createElement("div"), inner = document.createElement("div");
    if (what in DEED) inner.innerHTML = DEED[what as DeedPicture]; else inner.className = what;
    Object.assign(inner.style, { left: `${-w / 2}px`, top: `${-h / 2}px`, width: `${w}px`, height: `${h}px` });
    outer.append(inner);
    this.layer.append(outer);
    return this.put({ outer, inner }, at);
  }
  put(piece: Piece, at: Spot): Piece {
    Object.assign(piece.outer.style, { left: `${at.x}px`, top: `${at.y}px` });
    return piece;
  }
  /** The parts of the deed drawn by React, in order. */
  drawn(i: number): readonly Piece[] {
    return [...this.layer.querySelectorAll<HTMLElement>(`:scope > [data-part="${i}"]`)].map(outer => ({ outer, inner: outer.firstElementChild as HTMLElement }));
  }

  /** Up out of where it is and down to where it goes, as a thing thrown: quick to rise, slow at the top, and falling as it gets there. */
  throw(p: Piece, { from, to, up, at, ms, size: [a, b] = [1, 1], turn = 0 }: Way): void {
    const x = to.x - from.x, y = to.y - from.y, top = Math.min(0, y) - up, rise = Math.max(0.24, Math.min(0.66, Math.sqrt(-top) / (Math.sqrt(-top) + Math.sqrt(Math.max(1, y - top)))));
    this.put(p, from);
    this.play(p.outer, [{ opacity: 0, translate: "0 0" }, { opacity: 1, offset: 0.12 }, { opacity: 1, translate: `${x}px 0` }], at, ms, "cubic-bezier(0.4, 0.1, 0.7, 0.9)");
    this.play(p.inner, [
      { translate: "0 0", scale: a * 0.4, rotate: "0deg", easing: "cubic-bezier(0.15, 0.7, 0.45, 1)" },
      { translate: `0 ${top}px`, scale: Math.max(a, b) * 1.06, offset: rise, easing: "cubic-bezier(0.5, 0, 0.85, 0.6)" },
      { translate: `0 ${y}px`, scale: b, rotate: `${turn}deg` },
    ], at, ms);
  }
  /** Gone where it got to: `down` px further, and thin. */
  sinks(p: Piece, at: number, down: number, ms = 220): void {
    p.outer.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateY(${down}px)` }], { delay: at * this.pace, duration: ms * this.pace, fill: "forwards", easing: "ease-out" });
  }
  /** Light that opens at a place and thins away. */
  bloom(at: Spot, w: number, from: number, ms = 420, strong = 1): void {
    const p = this.piece("deed-bloom", at, w);
    this.play(p.outer, [{ opacity: 0 }, { opacity: strong, offset: 0.2 }, { opacity: 0 }], from, ms);
    this.play(p.inner, [{ scale: 0.35 }, { scale: 1 }], from, ms, "cubic-bezier(0.1, 0.7, 0.3, 1)");
  }
  /** The water shuts over something. */
  splash(at: Spot, big: number, from: number): void {
    // On the stage the water itself has them.
    if (this.staged === null) for (const [i, late] of [0, 90].entries()) {
      const p = this.piece("deed-ring", { x: at.x, y: at.y + 4 * this.s }, 170 * big * this.s, 40 * big * this.s);
      this.play(p.outer, [{ opacity: 0 }, { opacity: 0.95 - i * 0.25, offset: 0.08 }, { opacity: 0 }], from + late, 460);
      this.play(p.inner, [{ scale: 0.12 }, { scale: 1 - i * 0.28 }], from + late, 460, "cubic-bezier(0.1, 0.6, 0.4, 1)");
    }
    for (let i = 0; i < 7; i++) {
      const p = this.piece("deed-drop", at, (4 + (i % 3) * 2) * this.s, (7 + (i % 3) * 3) * this.s), side = (i - 3) * 13 * big * this.s;
      this.throw(p, { from: at, to: { x: at.x + side, y: at.y + 4 }, up: (52 - Math.abs(i - 3) * 9) * big * this.s, at: from - 10, ms: 300 });
      this.sinks(p, from + 270, 0, 40);
    }
  }
  /** A fire takes something. */
  flares(at: Spot, from: number): void {
    this.bloom(at, 340 * this.s, from - 20, 480);
    for (let i = 0; i < 9; i++) {
      const p = this.piece("deed-spark", at, (4 + (i % 3) * 2) * this.s), x = (i - 4) * 14 * this.s + ((i * 37) % 11) - 5;
      this.play(p.outer, [{ opacity: 0, translate: "0 0" }, { opacity: 1, offset: 0.1 }, { opacity: 0, translate: `${x}px ${-(70 + ((i * 53) % 90)) * this.s}px` }], from + i * 12, 420, "cubic-bezier(0.1, 0.6, 0.5, 1)");
    }
  }
  takes(into: Into, at: Spot, big: number, from: number): void {
    if (into === "water") this.splash(at, big, from);
    else if (into === "fire") this.flares(at, from);
    else if (into === "mouth") { this.splash({ x: at.x, y: at.y + 20 * this.s }, big * 1.2, from); }
    else {
      const p = this.piece("deed-smoke", at, 110 * big * this.s, 40 * big * this.s);
      this.play(p.outer, [{ opacity: 0 }, { opacity: 0.7, offset: 0.2 }, { opacity: 0 }], from, 380);
    }
  }
  /** How much, over where it is given or got. */
  says(n: number, at: Spot, from: number, cost: boolean): void {
    const outer = document.createElement("div"), b = document.createElement("b");
    b.className = "display";
    b.textContent = `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
    if (cost) b.dataset["cost"] = "";
    outer.append(b);
    this.layer.append(outer);
    this.put({ outer, inner: b }, { x: at.x, y: at.y });
    this.play(outer, [{ opacity: 0, translate: "-50% 0" }, { opacity: 1, translate: "-50% -10px", offset: 0.14 }, { opacity: 1, translate: "-50% -26px", offset: 0.72 }, { opacity: 0, translate: "-50% -34px" }], from, 620, "ease-out");
  }
  /** The number or the row it belongs to answers as it gets there. */
  answers(at: Element | null, from: number): void { this.then(from, () => bump(at, this.pace)); }
  then(from: number, does: () => void): void {
    void this.layer.animate([{ opacity: 1 }, { opacity: 1 }], { duration: from * this.pace }).finished.then(() => { if (this.layer.isConnected) does(); }, () => {});
  }
  /** What stays in the picture, which a page on its way out is copied with. */
  stays(is: "dark" | "lit", at: Spot, w: number, from: number, ms: number): void {
    const picture = this.page.querySelector(".road-picture");
    if (picture === null) return;
    const el = document.createElement("i"), r = this.box(picture);
    el.className = "road-stays";
    el.dataset["is"] = is;
    Object.assign(el.style, { left: `${at.x - r.x - w / 2}px`, top: `${at.y - r.y - w / 2}px`, width: `${w}px`, height: `${w}px` });
    // The dark comes over the painting's light around Pip, and he stands in it still; over him too where a hull stands before him, that is one with the painting's.
    picture.insertBefore(el, is === "dark" ? picture.querySelector(".road-cast:not(:has(canvas))") : null);
    this.then(from, () => picture.querySelector('.road-figure[data-who="pip"]')?.setAttribute("data-lamp", is === "dark" ? "out" : "full"));
    this.comes(el, from, ms);
  }
  private comes(el: HTMLElement, from: number, ms: number): void {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { delay: from * this.pace, duration: ms * this.pace, fill: "backwards", easing: "ease-out" });
  }
  /** The picture's own light, or what else was taken from it, is gone. */
  goesOut(from: number, ms = 260): boolean {
    const picture = this.page.querySelector(".road-picture"), el = this.without;
    if (picture === null || el === null) return false;
    const r = this.box(picture), at = this.on({ x: 0, y: 0 });
    el.className = "road-out";
    Object.assign(el.style, { left: `${at.x - r.x}px`, top: `${at.y - r.y}px`, width: `${OUT_W * this.k}px`, height: `${HIGH * this.k}px` });
    // Over the painting and what moves in it, and under whatever else stands there.
    (picture.querySelector(".road-living") ?? picture.firstElementChild)?.after(el);
    const { within } = this.spots;
    if (within !== undefined) el.style.maskImage = `radial-gradient(circle ${within.r * this.k}px at ${within.x * this.k}px ${within.y * this.k}px, #000 82%, transparent)`;
    this.comes(el, from, ms);
    return true;
  }
}

const DECK = '[data-value-of="deck"]', PURSE = '[data-value-of="gold"]', LANTERN = '[data-value-of="lantern"]', MAP = '[data-control="map"]';
/** The most buttons seen on their way at once; up to here each is one. */
const LOTS = 12;
const HEALTH = `[data-value-of="${valueField.hp(HERO)}"]`;

function perform(z: Scene, deed: Deed, landed: (part: PartKind) => void): void {
  const { s, pip, lamp, spots } = z, gives = z.mark("gives"), from = z.mark("from"), taken = pickedAt();
  /** When a light given that gets there at `t` has left Pip's lantern: it flies to who is given it, or gutters out. */
  const gone = (t: number): number => t - (z.taker(deed.answer) === undefined ? 40 : 320);
  const over = (at: Spot, up: number): Spot => ({ x: at.x, y: at.y - up * s });
  deed.parts.forEach((part, i) => {
    const t = part.at;
    // A light given is gone from the lantern on the string as it leaves Pip's hand.
    if (part.kind === "most" || part.kind === "light" || part.kind === "relic") z.then(part.kind === "light" && part.n < 0 ? gone(t) : t, () => landed(part.kind));
    switch (part.kind) {
      case "health": {
        z.answers(z.find(HEALTH), t);
        if (part.n < 0) {
          const p = z.piece("heart", pip, 46 * s);
          z.throw(p, { from: pip, to: gives, up: 74 * s, at: t - 370, ms: 370, turn: -16 });
          z.sinks(p, t, 26 * s);
          z.takes(spots.gives.into, gives, 1, t - 10);
          z.says(part.n, over(pip, 74), t - 300, true);
        } else {
          for (let j = 0; j < 5; j++) {
            const p = z.piece("warmth", from, (18 + (j % 3) * 5) * s), at = t - 440 + j * 36;
            z.throw(p, { from: { x: from.x + (j - 2) * 16 * s, y: from.y + (j % 2) * 12 * s }, to: { x: pip.x + (j - 2) * 5 * s, y: pip.y }, up: (46 + (j % 3) * 22) * s, at, ms: 420 });
            z.sinks(p, at + 420, 0, 80);
          }
          z.bloom(pip, 330 * s, t - 60, 460, 0.8);
          z.says(part.n, over(pip, 78), t - 60, false);
        }
        break;
      }
      case "most":
        z.answers(z.find(HEALTH), t);
        if (part.n < 0) {
          // It breaks, and both halves go.
          for (const side of [-1, 1]) {
            const p = z.piece("heart", pip, 74 * s);
            p.inner.style.clipPath = side < 0 ? "polygon(-10% -10%, 50% -10%, 42% 30%, 58% 52%, 46% 110%, -10% 110%)" : "polygon(110% -10%, 50% -10%, 42% 30%, 58% 52%, 46% 110%, 110% 110%)";
            z.throw(p, { from: pip, to: { x: gives.x + side * 40 * s, y: gives.y }, up: 88 * s, at: t - 380, ms: 380, size: [1, 0.8], turn: side * 16 });
            z.sinks(p, t, 26 * s);
          }
          z.takes(spots.gives.into, gives, 1.25, t - 10);
          z.says(part.n, over(pip, 88), t - 300, true);
        } else {
          const p = z.piece("heart", from, 84 * s);
          z.throw(p, { from, to: pip, up: 60 * s, at: t - 440, ms: 440, size: [0.6, 0.62] });
          z.sinks(p, t, 0, 120);
          z.bloom(pip, 420 * s, t - 40, 520);
          z.says(part.n, over(pip, 84), t - 40, false);
        }
        break;
      case "gold": {
        const purse = z.find(PURSE), out = part.n < 0;
        z.answers(purse, t);
        if (!out) z.answers(purse, t + 200);
        for (let j = 0; j < Math.min(LOTS, Math.abs(part.n)); j++) {
          const p = z.piece("button", out ? pip : from, (22 + (j % 2) * 4) * s), aside = (((j * 37) % 11) - 5) * 5 * s;
          const at = out ? t - 370 + j * 26 : t - 430 + j * 40, ms = out ? 340 : 430;
          if (out) z.throw(p, { from: pip, to: { x: gives.x + aside * 1.4, y: gives.y + (j % 3) * 5 * s }, up: (56 + (j % 3) * 20) * s, at, ms, turn: 200 });
          else sent(z, p, { x: from.x + aside, y: from.y - (j % 3) * 9 * s }, z.place(purse), 1.15, 0.6, at, ms, 40);
          z.sinks(p, at + ms, out ? 14 * s : 0, out ? 120 : 40);
        }
        if (out) z.takes(spots.gives.into, gives, 0.8, t);
        z.says(part.n, over(out ? pip : from, 70), out ? t - 300 : t - 400, out);
        break;
      }
      case "light":
        if (part.n > 0) {
          const source = z.mark("flame");
          for (let j = 0; j < part.n; j++) {
            const at = t + j * LIGHT_MS - 400;
            z.answers(z.find(LANTERN), at + 400);
            for (let ghost = 2; ghost >= 0; ghost--) {
              const p = z.piece("flame", source, (46 - ghost * 11) * s);
              if (ghost === 0) p.inner.className = "deed-lit";
              p.inner.style.opacity = String([1, 0.5, 0.25][ghost]);
              z.throw(p, { from: source, to: lamp, up: (64 + j * 18) * s, at: at + ghost * 26, ms: 400, size: [1, 0.5] });
              z.sinks(p, at + ghost * 26 + 400, 0, 50);
            }
            z.bloom(lamp, (260 + j * 90) * s, at + 390, 460);
          }
          z.stays("lit", lamp, 520 * z.k, t - 10, 260);
          z.goesOut(t - 360 + (part.n - 1) * LIGHT_MS);
        } else {
          const to = z.taker(deed.answer), p = z.piece("flame", lamp, 44 * s);
          p.inner.className = "deed-lit";
          if (to === undefined) {
            // It gutters, and is smoke.
            z.play(p.outer, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.45, offset: 0.3 }, { opacity: 1, offset: 0.42 }, { opacity: 0.35, offset: 0.66 }, { opacity: 0.8, offset: 0.76 }, { opacity: 0 }], t - 340, 340);
            z.play(p.inner, [{ scale: 0.7 }, { scale: 1.1, offset: 0.12 }, { scale: 0.7, offset: 0.32 }, { scale: 0.96, offset: 0.44 }, { scale: 0.42, offset: 0.7 }, { scale: 0.6, offset: 0.78 }, { scale: 0.05 }], t - 340, 340);
          } else {
            z.throw(p, { from: lamp, to, up: 70 * s, at: t - 360, ms: 380, size: [0.6, 1] });
            z.sinks(p, t + 20, 0, 160);
            z.bloom(to, 300 * s, t, 460);
          }
          const goes = gone(t);
          for (let j = 0; j < 3; j++) {
            const puff = z.piece("deed-smoke", lamp, (22 + j * 12) * s);
            z.play(puff.outer, [{ opacity: 0, translate: "0 0" }, { opacity: 0.9, offset: 0.2 }, { opacity: 0, translate: `${(j - 1) * 14 * s}px ${-(70 + j * 26) * s}px` }], goes + j * 60, 480, "ease-out");
            z.play(puff.inner, [{ scale: 0.4 }, { scale: 1.6 }], goes + j * 60, 480);
          }
          z.stays("dark", lamp, 560 * z.k, goes, 240);
          z.answers(z.find(LANTERN), t);
        }
        break;
      case "burn": {
        const p = z.drawn(i)[0];
        if (p === undefined) break;
        const where = spots.burns ?? spots.gives, to = z.mark("burns"), r = taken === null ? null : z.box(taken), a = r === null ? over(pip, 120) : { x: r.x + r.w / 2, y: r.y + r.h / 2 };
        // From where it lay as it was pressed, up beside what takes it, clear of Pip; and then in.
        const held = { x: to.x + 70 * s, y: Math.max(130 * s, to.y - 250 * s) }, up = t * 0.48, size = 0.9 * s;
        z.put(p, a);
        z.play(p.outer, [{ opacity: 1, translate: "0 0", easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }, { opacity: 1, translate: `${held.x - a.x}px ${held.y - a.y}px`, offset: up / t, easing: "cubic-bezier(0.6, 0, 0.8, 0.5)" }, { opacity: 1, translate: `${to.x - a.x}px ${to.y - a.y}px` }], 0, t);
        z.play(p.inner, [{ scale: r === null ? 0 : r.w / CARD.w, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }, { scale: size, rotate: "6deg", offset: up / t, easing: "ease-in" }, { scale: 0.42 * s, rotate: "-18deg" }], 0, t);
        z.sinks(p, t - 10, where.into === "water" ? 44 * s : 8 * s, where.into === "water" ? 300 : 160);
        z.takes(where.into, to, 1.35, t - 20);
        z.answers(z.find(DECK), t);
        break;
      }
      case "soot":
        z.drawn(i).forEach((p, j) => {
          const a = { x: from.x + j * 46 * s, y: from.y - j * 10 * s }, at = t - 400 + j * 90, black = z.piece("deed-black", a, 190 * s);
          z.play(black.outer, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], at - 20, 420);
          z.play(black.inner, [{ scale: 0.3 }, { scale: 1.2 }], at - 20, 420, "ease-out");
          sent(z, p, a, z.place(z.find(DECK)), 0.62 * s, 0.12, at, 400, 10);
          z.answers(z.find(DECK), at + 400);
          z.sinks(p, at + 400, 0, 40);
        });
        break;
      case "card":
      case "relic": {
        const p = z.drawn(i)[0], row = z.shown(part.kind === "card" ? '[data-given] .card, .ph-dark-gives .card' : '[data-given] [data-art^="relic/"]');
        if (p === undefined) break;
        const own = part.kind === "card" ? CARD.w : RELIC, r = row === null ? null : z.box(row);
        const to = part.kind === "card" ? z.find(DECK) : z.find(HOOK, DECK), a = r === null ? over(from, 40) : { x: r.x + r.w / 2, y: r.y + r.h / 2 }, big = r === null ? 0.7 * s : r.w / own;
        // It stands where it was offered until it goes, but where a phone's choice of a card to burn lay over it.
        const seen = r !== null && (row!.closest(".ph-dark-gives") === null || !deed.parts.some(q => q.kind === "burn"));
        if (seen) z.play(p.outer, [{ opacity: 1 }, { opacity: 1 }], 0, 1);
        sent(z, p, a, z.place(to), big, part.kind === "card" ? 0.12 : 0.3, t - 460, 460, 6, seen);
        if (part.kind === "card") z.answers(to, t); else z.then(t + 40, () => bump(lastRelic() ?? to, z.pace));
        z.sinks(p, t, 0, 60);
        z.bloom(a, 300 * s, t - 480, 420, 0.5);
        break;
      }
      case "better": {
        const all = z.drawn(i), size = 0.92 * s, wide = Math.min(CARD.w * size * 1.08, (620 * z.k) / Math.max(1, all.length)), mid = z.on({ x: 440, y: 350 });
        all.forEach((p, j) => {
          const a = { x: mid.x + (j - (all.length - 1) / 2) * wide, y: mid.y }, up = t - 600 + j * 40;
          z.put(p, a);
          p.inner.style.scale = String(size);
          z.play(p.outer, [{ opacity: 0, transform: `translateY(${30 * s}px)` }, { opacity: 1, transform: "none" }], up, 150, "ease-out");
          const shine = p.inner.querySelector(".deed-shine i");
          if (shine !== null) z.play(shine, [{ translate: "0 0" }, { translate: "360% 0" }], up + 130, 260, "ease-in-out");
          z.bloom(a, 380 * s, up + 40, 460, 0.6);
          const to = z.place(z.find(DECK));
          p.outer.animate([{ translate: "0 0" }, { translate: `${to.x - a.x}px ${to.y - a.y}px` }], { delay: (t - 200) * z.pace, duration: 260 * z.pace, easing: "cubic-bezier(0.6, 0, 0.8, 0.5)", fill: "forwards" });
          p.inner.animate([{ scale: String(size) }, { scale: "0.1" }], { delay: (t - 200) * z.pace, duration: 260 * z.pace, easing: "cubic-bezier(0.6, 0, 0.8, 0.5)", fill: "forwards" });
          z.sinks(p, t + 60, 0, 40);
        });
        z.answers(z.find(DECK), t + 60);
        break;
      }
      case "sail": {
        // A wake of light, out from Pip and over the edge of the sea; on the stage he is seen to go.
        const a = gives, b = z.on({ x: 1250, y: 540 });
        if (z.staged === null) for (let j = 0; j < 14; j++) {
          const f = j / 13, p = z.piece("deed-streak", { x: a.x + (b.x - a.x) * f + (((j * 37) % 11) - 5) * 6 * s * (1 - f), y: a.y + (b.y - a.y) * f }, (120 - 104 * f) * s, Math.max(1.5, 4 * s * (1 - f * 0.6)));
          z.play(p.outer, [{ opacity: 0 }, { opacity: 1 - f * 0.3, offset: 0.25 }, { opacity: 0 }], t - 420 + j * 26, 420);
          z.play(p.inner, [{ scale: "0.2 1" }, { scale: "1 1" }], t - 420 + j * 26, 200, "ease-out");
        }
        z.answers(z.find(MAP), t);
        break;
      }
      case "ahead": {
        const p = z.drawn(i)[0], chart = z.find(MAP);
        if (p === undefined) break;
        sent(z, p, from, z.place(chart), 1.25 * s, 0.4, t - 440, 440, 0);
        z.answers(chart, t);
        z.sinks(p, t, 0, 50);
        z.bloom(from, 240 * s, t - 460, 380, part.gives ? 0.35 : 0.7);
        z.goesOut(t - 420);
        break;
      }
    }
  });
  leaves(z, deed);
}

/** What else was taken from the picture is gone from it as what is got sets out; and a thing that is seen on its way flies to Pip. */
function leaves(z: Scene, { parts }: Deed): void {
  const got = parts.find(p => !p.gives), { off } = z.spots, a = z.on(z.spots.from);
  if (got === undefined || parts.some(p => p.kind === "ahead" || (p.kind === "light" && p.n > 0)) || !z.goesOut(got.at - 440, off === undefined ? undefined : 50) || off === undefined) return;
  const p = z.piece(off, a, 150 * z.k, 68 * z.k), x = z.pip.x - a.x, y = z.pip.y - a.y;
  z.play(p.outer, [{ opacity: 0, translate: "0 0" }, { opacity: 1, translate: "0 0", offset: 0.02, easing: "cubic-bezier(0.4, 0, 0.6, 1)" }, { opacity: 1, translate: `${x * 0.5}px ${y * 0.5 - 90 * z.k}px`, offset: 0.55, easing: "cubic-bezier(0.4, 0, 0.7, 1)" }, { opacity: 1, translate: `${x}px ${y}px`, offset: 0.92 }, { opacity: 0, translate: `${x}px ${y}px` }], got.at - 440, 640);
  z.play(p.inner, [{ rotate: "24deg", scale: 1 }, { rotate: "-28deg", scale: 1.15, offset: 0.4 }, { rotate: "16deg", scale: 0.8, offset: 0.75 }, { rotate: "-8deg", scale: 0.5 }], got.at - 440, 640, "ease-in-out");
}

/** A card or a find on its way: toward you first, then off and small as it gets there. `seen`: it stands there already. */
function sent(z: Scene, p: Piece, a: Spot, to: Spot, big: number, small: number, at: number, ms: number, turn: number, seen = false): void {
  z.put(p, a);
  if (!seen) z.play(p.outer, [{ opacity: 0 }, { opacity: 1 }], at, 70);
  p.inner.animate([{ scale: String(big * (seen ? 1 : 0.8)), rotate: "0deg", easing: "ease-out" }, { scale: String(big * 1.08), offset: 0.26, easing: "ease-in" }, { scale: String(small), rotate: `${turn}deg` }], { delay: at * z.pace, duration: ms * z.pace, fill: "both" });
  p.outer.animate([{ translate: "0 0", easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" }, { translate: `0 ${-22 * z.s}px`, offset: 0.26, easing: "cubic-bezier(0.55, 0, 0.8, 0.5)" }, { translate: `${to.x - a.x}px ${to.y - a.y}px` }], { delay: at * z.pace, duration: ms * z.pace, fill: "both" });
}
