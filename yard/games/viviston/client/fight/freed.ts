// The battle over the city is won, on the battle's own page (asked for so, 2026-12-27): two of three winners did not know that they had won. The ships were simply gone, the city had not changed, and a page about earlier days opened.
// Viviston comes up from below with the lamps that burn, one after the other: with the fortieth light all of them, and won by force as many as she held, for so many stand on the last page as well (2026-12-28). Won by the lights its guns fire once more, and the flagship turns and leaves, whole, the small ones after it; won by breaking him he breaks as large as he is, and whatever is left turns and runs. Then a few large words say it.
// Told by the seconds since it began (`t`), so that it can be cut at any time. In ink and in plain light: lamps that are on, no beam and no glow.

import { picture } from "../../look/art.ts";
import { CityCanvas, OVER } from "../../look/city/canvas.ts";
import { CITY, comes as cityComes, has as cityHas, lamp, lampOf } from "../../look/city/draw.ts";
import { staysOf } from "../../look/city/order.ts";
import type { Painting } from "../../look/softly.ts";
import { INKS } from "../ink/inks.ts";
import { sound } from "../sound/mouth.ts";
import type { Spot } from "./arms-types.ts";
import type { Portrait } from "./hulls-types.ts";
import { chance, ease, type P, share } from "./stone.ts";

export type Freeing = {
  /** `lit`: with the fortieth light; `broken`: with the flagship. */ readonly why: "lit" | "broken";
  /** The flagship: as a ship, or the picture of all that the board drew of it where it is a house or a wall. Null: the board breaks it in its own way. */
  readonly crown: Portrait | { readonly wall: HTMLCanvasElement; readonly rises: "house" | "wall" } | null;
  readonly small: readonly Portrait[];
  readonly page: { readonly w: number; readonly h: number; readonly z: number; readonly phone: boolean };
  /** Where the board breaks it: seconds until nothing of it is there any more, for no word lies on what still falls. */ readonly falls?: number;
  /** So many lights are lit as it is won. */ readonly lights: number;
  /** Nothing moves: how it is in the end stands there at once. */ readonly calm: boolean;
  readonly words: readonly string[];
  /** He was broken in the middle of her turn: the page stays afterwards, and she goes in when she likes. */ readonly stays: boolean;
};

/** What is said then. */
export const FREE = ["Viviston is free.", "The siege is over."] as const;
/** Seconds. */
type Times = { readonly breaks: number; readonly runs: number; readonly rises: number; readonly lamps: number; readonly guns: number | null; readonly says: number };
const TIMES: Readonly<Record<Freeing["why"], Times>> = {
  lit: { breaks: -1, rises: 0.1, lamps: 0.7, guns: 1.9, runs: 2.5, says: 3.75 },
  broken: { breaks: 0, runs: 1.7, rises: 1.7, lamps: 2.4, guns: null, says: 4.4 },
};
/** So long the city needs to come up, and so long the lamps need, all of them; a shell to its mark; a ship to turn, and until the next one does. */
const RISES = 1.3, LAMPS = 1.35, FLIES = 0.55, BURST = 0.4, TURNS = 0.6, NEXT = 0.28, SPLITS = 0.42;
const LIGHTS = 40, SHELLS = 13;
/** The lamps that come on, from the left to the right, and the greatest of them, over the middle, last: those that burn on every other picture of the city with so many. */
export function comesOn(lights: number): readonly number[] {
  const stays = staysOf(LIGHTS), all = Array.from({ length: LIGHTS }, (_, q) => ({ q, l: lampOf("near", q) })).filter(({ q }) => stays[q]! < lights).toSorted((a, b) => a.l.x - b.l.x), great = all.toSorted((a, b) => a.l.y - b.l.y)[0];
  return [...all.filter((x) => x !== great), ...(great === undefined ? [] : [great])].map(({ q }) => q);
}
/** So far up she goes, in heights of the page, and so small she is there. */
const SMALL = { phone: { up: 0.2, k: 0.5 }, desk: { up: 0.205, k: 0.54 } } as const;
/** The longest it waits for the comic, ms. */
const LINGERS = 7000;
/** The sky behind the city, from where on it covers the small one that is painted there: by the share of the page's height (sky3 in client/ink/art). */
const SKY: readonly (readonly [number, string])[] = [[0.6, "rgba(169,224,216,0)"], [0.7, "rgb(196,228,214)"], [0.79, "rgb(218,229,209)"], [0.85, "rgb(235,227,203)"], [0.91, "rgb(249,223,191)"], [1, "rgb(254,220,184)"]];
/** All of it, for the picture that stands until the comic is there. */
const WHOLE_SKY: readonly (readonly [number, string])[] = [[0, "rgb(111,202,203)"], [0.15, "rgb(124,208,208)"], [0.34, "rgb(141,214,212)"], [0.53, "rgb(161,221,216)"], [0.6, "rgb(169,224,216)"], ...SKY.slice(1)];
const smooth = (from: number, long: number, t: number): number => ease((t - from) / long);
/** A star with so many points, as a comic has it where something bursts. */
function star(g: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, points = 11): void {
  g.beginPath(); for (let i = 0; i < 2 * points; i++) { const far = i % 2 === 0 ? r * (0.8 + 0.2 * Math.cos(i * 2.4 + turn)) : 0.54 * r, a = turn + (i * Math.PI) / points; g.lineTo(x + far * Math.cos(a), y + far * Math.sin(a)); } g.closePath();
}
/** It is there at once, stands, and goes small. `q`: how far on, 0 to 1. */
function bursts(g: CanvasRenderingContext2D, x: number, y: number, r: number, q: number, seed: number, line: number): void {
  if (q <= 0 || q >= 1) return; const k = r * Math.min(1, 5 * q) * (q < 0.6 ? 1 : 1 - (q - 0.6) / 0.4); g.lineJoin = "round"; g.strokeStyle = INKS.black; g.lineWidth = line;
  star(g, x, y, k, seed); g.fillStyle = INKS.paper; g.fill(); g.stroke(); star(g, x, y, 0.55 * k, seed + 0.3); g.fillStyle = "#c4532f"; g.fill(); g.lineWidth = 0.7 * line; g.stroke();
}
/** The ship cut across into so many pieces, each a band of its picture with broken sides, and where its middle is. */
function bands({ im }: Portrait, n: number): readonly { readonly line: readonly P[]; readonly mid: P }[] {
  const cut = (i: number): readonly P[] => Array.from({ length: 7 }, (_, k): P => { const x = (im.width * i) / n; return [i === 0 ? -9 : i === n ? im.width + 9 : x + (chance(i * 31, k * 17) - 0.5) * 0.7 * (im.width / n) + (k % 2 === 0 ? 1 : -1) * 0.07 * (im.width / n), (im.height * k) / 6]; });
  return Array.from({ length: n }, (_, i) => ({ line: [...cut(i), ...cut(i + 1).toReversed()], mid: [(im.width * (i + 0.5)) / n, im.height / 2] }));
}

export class Freed {
  readonly canvas = document.createElement("canvas");
  private readonly g: CanvasRenderingContext2D; private readonly o: Freeing; private readonly t: Times;
  /** She and her arms, which go up and grow small before the city: how each of them was. */ private readonly hers: readonly HTMLElement[];
  private readonly city = new CityCanvas(); private fire: Painting | null = null; private readonly heard = new Set<string>();
  private readonly pieces: ReturnType<typeof bands>; /** The hand all large words of the page are in. */ private readonly letters: string;
  constructor(host: HTMLElement, o: Freeing, hers: readonly HTMLElement[]) {
    this.o = o; this.t = o.falls === undefined ? TIMES[o.why] : { ...TIMES[o.why], says: o.falls }; this.hers = hers; this.pieces = o.why === "broken" && o.crown !== null && "im" in o.crown ? bands(o.crown, 7) : [];
    const { canvas } = this, d = Math.min(2, devicePixelRatio || 1); canvas.className = "hff-freed"; canvas.width = Math.round(o.page.w * d); canvas.height = Math.round(o.page.h * d); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; this.g = canvas.getContext("2d") as CanvasRenderingContext2D; host.append(canvas);
    document.body.dataset["freed"] = o.why; for (const by of ["pointerdown", "keydown"] as const) addEventListener(by, this.rush, true); void cityComes("near"); void picture("fire").then((im) => { this.fire = im; }).catch(() => undefined);
    this.letters = getComputedStyle(document.querySelector(".hf") ?? document.body).getPropertyValue("--font-display").trim() || "serif";
    // Up to where the ships were, and as small as from the city: the picture of a page, and no camera.
    for (const el of hers) { el.style.transformOrigin = "50% 55.5%"; el.style.transition = o.calm ? "none" : `transform ${RISES}s cubic-bezier(.35,0,.2,1) ${this.t.rises}s`; const { up, k } = SMALL[o.page.phone ? "phone" : "desk"]; el.style.transform = `translate(0,${-100 * up}%) scale(${k})`; }
  }
  /** Pressed, or a key: whoever has seen enough has the end of it, and the words, at once; the page goes on by itself. */
  private readonly rush = (): void => { if (performance.now() - this.began > 350) this.rushed = true; }; private rushed = false; /** By the real clock, as the page goes by it: the board's own loses time where a picture takes half a second, and there the page turned before a word was said (2026-12-27). */ private readonly began = performance.now();
  /** The page turns. All of it stands as it is until the comic's first page lies there, for between the two there was an empty sky with her in it (2026-12-27); without a comic it goes after a while. */
  lingers(): void {
    const { canvas, g, o } = this, { w, h } = o.page, d = canvas.width / w;
    // One whole picture of it: she and her arms as they lie there, and the sky. Under it the next page can be what it is.
    const sheets = this.sheets().map(({ c, el }) => ({ c, m: new DOMMatrixReadOnly(getComputedStyle(el).transform) }));
    g.globalCompositeOperation = "destination-over"; for (const { c, m } of sheets.toReversed()) { g.setTransform(d, 0, 0, d, 0, 0); g.translate(0.5 * w, 0.555 * h); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.translate(-0.5 * w, -0.555 * h); g.drawImage(c, 0, 0, w, h); }
    g.setTransform(d, 0, 0, d, 0, 0); const sky = g.createLinearGradient(0, 0, 0, h); for (const [y, ink] of WHOLE_SKY) sky.addColorStop(y, ink); g.fillStyle = sky; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over"; this.lets();
    document.body.append(canvas); canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8999"; const since = performance.now();
    const look = (): void => {
      const there = document.querySelector(".hf-album-page") !== null; if (!there && performance.now() - since < LINGERS) return void requestAnimationFrame(look);
      canvas.style.zIndex = "9001"; const over = (): void => this.dispose(); if (o.calm) return over(); canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: there ? 260 : 0, easing: "ease-in", fill: "both" }).finished.then(over, over);
    }; look();
  }
  /** All canvases that she and her arms are painted on, each as large as the page. */
  private sheets(): readonly { readonly c: HTMLCanvasElement; readonly el: HTMLElement }[] { return this.hers.flatMap((el) => (el instanceof HTMLCanvasElement ? [el] : [...el.querySelectorAll("canvas")]).filter((c) => c.width > 0).map((c) => ({ c, el }))); }
  /** How far up she reaches there with her hands and doors, as near to the middle as the words go. Null: nothing of her is painted. */
  private reaches(half: number): number | null {
    const { w, h, phone } = this.o.page, { up, k } = SMALL[phone ? "phone" : "desk"], c = document.createElement("canvas"), fine = 240 / w; c.width = 240; c.height = Math.ceil(h * fine); const g = c.getContext("2d", { willReadFrequently: true }); if (g === null) return null;
    g.setTransform(fine * k, 0, 0, fine * k, 0.5 * w * fine * (1 - k), (0.555 * (1 - k) - up) * h * fine); for (const { c: sheet } of this.sheets()) g.drawImage(sheet, 0, 0, w, h);
    const { data } = g.getImageData(0, 0, c.width, c.height); for (let y = 0; y < c.height; y++) for (let x = Math.floor((w / 2 - half) * fine); x < (w / 2 + half) * fine; x++) if (data[(y * c.width + x) * 4 + 3]! > 60) return y / fine; return null;
  }
  /** Another moment is looked at, or the page goes: she lies as she did, at once. */
  dispose(): void { this.canvas.remove(); this.lets(); }
  /** She lies again as she did, at once, and the page is the page's. */
  private lets(): void { for (const by of ["pointerdown", "keydown"] as const) removeEventListener(by, this.rush, true); delete document.body.dataset["freed"]; delete document.body.dataset["freedSaid"]; for (const el of this.hers) { el.style.transition = "none"; el.style.transform = el.style.transformOrigin = ""; void el.offsetWidth; el.style.transition = ""; } }
  /** Each sound of it once, as its moment comes. */
  private says(name: string, at: number, t: number, what: () => void): void { if (t < at || this.heard.has(name)) return; this.heard.add(name); if (t - at < 0.4) what(); }

  draw(): void {
    const { g, o, t: at } = this, { w, h, z, phone } = o.page, d = this.canvas.width / w, t = o.calm || this.rushed ? 99 : (performance.now() - this.began) / 1000; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingQuality = "high";
    const wide = phone ? 1.2 * h : Math.min(0.72 * w, 1.24 * h), px = wide / 1000, up = smooth(at.rises, RISES, t), mid = { x: w / 2, y: h * 1.045 - 272 * px + (1 - up) * 0.75 * h };
    if (up > 0) this.viviston(mid, px, up, t);
    this.flagship(t); for (const [i, one] of o.small.entries()) this.leaves(one, t - at.runs - NEXT * (i + (o.why === "lit" ? 1 : 0)), i + 1);
    if (at.guns !== null) this.guns(mid, px, t - at.guns);
    this.written(t - at.says, w, h, z, phone); if (o.stays && t > at.says + 0.7) document.body.dataset["freedSaid"] = "";
  }
  private viviston(mid: Spot, px: number, up: number, t: number): void {
    const { g, o, t: at } = this, { w, h } = o.page, sky = g.createLinearGradient(0, 0, 0, h); for (const [y, ink] of SKY) sky.addColorStop(y, ink); g.globalAlpha = up; g.fillStyle = sky; g.fillRect(0, 0.6 * h, w, 0.4 * h); g.globalAlpha = 1;
    if (!cityHas("near")) return; const fine = Math.min(2, devicePixelRatio || 1); this.city.draw({ near: "near", px, fine, of: LIGHTS, drawn: 1, lit: 0, to: 0 });
    g.drawImage(this.city.canvas, mid.x - (500 + OVER) * px, mid.y - (500 * CITY + OVER) * px, (1000 + 2 * OVER) * px, (1000 * CITY + 2 * OVER) * px);
    const row = comesOn(o.lights), last = Math.max(1, row.length - 1);
    g.save(); g.translate(mid.x - 500 * px, mid.y - 500 * CITY * px); g.scale(px, px); row.forEach((q, i) => { const on = share((t - at.lamps - (LAMPS * i) / last) / 0.14); lamp(g, q, px, "near", on); if (i % 5 === 0 || i === row.length - 1) this.says(`lamp${i}`, at.lamps + (LAMPS * i) / last, t, () => sound.lamp({ gain: i === row.length - 1 ? 2 : -3, rate: 0.9 + (0.35 * i) / LIGHTS })); }); g.restore();
  }
  /** A ship on its way: it turns about its own middle until its bow points the other way, and is gone. */
  private leaves(one: Portrait, u: number, n: number): void {
    const { g, o } = this, { w, z } = o.page, turns = ease(u / TURNS), fast = Math.max(0, u - 0.55 * TURNS), far = 1500 * z * fast ** 2.1 + 90 * z * fast; if (one.at.x + far > w + 900 * z || u > 6) return;
    this.says(`runs${n}`, 0, u, () => sound.comes({ whose: "melk", gain: -2 - 2 * n, rate: 1.05 + 0.08 * n }));
    const shudder = u < 0 && u > -0.5 && o.why === "lit" ? 3 * z * Math.sin(u * 60) : 0, way = one.turn * (1 + 0.5 * turns); g.save(); g.translate(one.at.x + far * Math.cos(way) + shudder, one.at.y + far * Math.sin(way)); g.rotate(way);
    const flat = Math.cos(Math.PI * turns); g.scale(one.k * (Math.abs(flat) < 0.06 ? 0.06 * Math.sign(flat || 1) : flat), one.k); g.translate(-one.mid[0], -one.mid[1]);
    if (this.fire !== null) for (const [i, [x, y, high]] of one.fires.entries()) { const long = high * (u <= 0 ? 1.7 : 1.7 + 3.4 * share(fast * 2)) * (0.92 + 0.1 * Math.sin(u * 43 + 2 * i)); g.drawImage(this.fire, x - high / 6, y - (high * 0.62), long, 1.24 * high); }
    g.drawImage(one.im, 0, 0);
    // Quick lines behind it, as a pen draws them.
    if (fast > 0.1) { g.strokeStyle = INKS.black; g.lineCap = "round"; g.globalAlpha = share(3 * (fast - 0.1)); for (const [y, from, long] of [[0.2, 1.08, 0.5], [0.45, 1.15, 0.75], [0.7, 1.1, 0.4]] as const) { g.lineWidth = (3.4 * z) / one.k; g.beginPath(); g.moveTo(from * one.im.width, y * one.im.height); g.lineTo((from + long * share(2 * fast)) * one.im.width, y * one.im.height); g.stroke(); } }
    g.restore();
  }
  private flagship(t: number): void {
    const { g, o, t: at } = this, { crown } = o, { w, h, z } = o.page; if (crown === null) return;
    if ("wall" in crown) {
      // A house and a wall don't turn: the house goes back the way it came, small and level, and the wall goes up as a curtain does.
      const u = t - at.runs, q = ease(u / (crown.rises === "wall" ? 1.9 : 1.6)); if (q >= 1) return; this.says("runs0", at.runs, t, () => sound.stone(1)); const shudder = u > -0.35 && u < 0 ? 2.5 * z * Math.sin(u * 70) : 0;
      g.save(); if (crown.rises === "wall") g.translate(shudder, -0.75 * h * q ** 1.6); else { const k = 1 - 0.8 * q; g.translate(w / 2 + shudder + 0.1 * w * q, 0.16 * h - 0.3 * h * q ** 2); g.scale(k, k); g.translate(-w / 2, -0.16 * h); } g.drawImage(crown.wall, 0, 0, w, h); g.restore(); return;
    }
    if (o.why === "lit") return this.leaves(crown, t - at.runs, 0);
    // He is broken: for a moment nothing moves but one crack, from his middle to both ends; then he goes, piece by piece.
    const long = crown.im.width * crown.k, put = ([x, y]: P): Spot => { const a = (x - crown.mid[0]) * crown.k, b = (y - crown.mid[1]) * crown.k, c = Math.cos(crown.turn), s = Math.sin(crown.turn); return { x: crown.at.x + a * c - b * s, y: crown.at.y + a * s + b * c }; }, n = this.pieces.length, line = 3.6 * z;
    this.says("cracks", 0, t, () => sound.strains(0)); this.says("breaks", SPLITS, t, () => { sound.hull({ whose: "melk", gain: 3 }); sound.burst(30, { gain: 2 }); }); this.says("burst1", SPLITS + 0.3, t, () => sound.burst(30)); this.says("burst2", SPLITS + 0.75, t, () => sound.burst(20));
    this.pieces.forEach(({ line: edge, mid }, i) => {
      const out = (i + 0.5) / n - 0.5, u = Math.max(0, t - SPLITS - 0.22 * Math.abs(out) * 2), far = 1 - Math.exp(-2.2 * u), seen = 1 - smooth(2.5, 1.5, u); if (seen <= 0) return; const p = put(mid), side = i % 2 === 0 ? -1 : 1, shudder = t < SPLITS ? 3 * z * Math.sin(t * 75 + i) * share(t / 0.2) : 0;
      g.save(); g.globalAlpha = seen; g.translate(p.x + 0.46 * long * out * far + shudder, p.y + (side * 34 * far + 30 * u * u * 0.6) * z); g.rotate(crown.turn + side * (0.22 + 0.5 * Math.abs(out)) * far + 0.05 * u * side); g.scale(crown.k, crown.k); g.translate(-mid[0], -mid[1]);
      g.save(); g.beginPath(); edge.forEach(([x, y], k) => (k === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.clip(); g.drawImage(crown.im, 0, 0);
      // Where it broke one sees its edge, black, and only on it.
      if (t > 0.12) { g.globalCompositeOperation = "source-atop"; g.strokeStyle = INKS.black; g.lineWidth = (2 * line * share((t - 0.12) / 0.3)) / crown.k; g.stroke(); } g.restore(); g.restore();
    });
    // Three great bursts and many small ones along him, larger than any other ship has.
    for (const [i, [x, r, from]] of ([[0.5, 1.5, 0], [0.24, 1.15, 0.3], [0.78, 1.25, 0.5], [0.08, 0.7, 0.7], [0.62, 0.8, 0.85], [0.93, 0.75, 1], [0.38, 0.6, 1.15]] as const).entries()) { const p = put([crown.im.width * x, crown.im.height * (0.5 + 0.16 * (i % 3 - 1))]); bursts(g, p.x, p.y, 0.135 * long * r, (t - SPLITS - from) / 0.62, 0.8 * i, line); }
    // And what flies off goes over half of the page.
    for (let i = 0; i < 26; i++) { const u = t - SPLITS - 0.02 * (i % 9); if (u <= 0 || u > 2.6) continue; const from = put([crown.im.width * chance(i, 3), crown.im.height / 2]), way = 2 * Math.PI * chance(i, 11), v = (190 + 420 * chance(i, 23)) * z, far = v * (1 - Math.exp(-1.5 * u)), r = (0.008 + 0.018 * chance(i, 41)) * long; g.save(); g.globalAlpha = 1 - smooth(1.6, 1, u); g.translate(from.x + far * Math.cos(way), from.y + far * Math.sin(way) * 0.7 + 60 * z * u * u); g.rotate(way + 5 * u * (chance(i, 7) - 0.5)); g.beginPath(); g.moveTo(-r, -0.4 * r); g.lineTo(0.5 * r, -0.7 * r); g.lineTo(r, 0.3 * r); g.lineTo(-0.3 * r, 0.6 * r); g.closePath(); g.fillStyle = ["#8f3029", "#6f6a72", "#c9b9a4"][i % 3]!; g.fill(); g.lineWidth = 0.6 * line; g.strokeStyle = INKS.black; g.stroke(); g.restore(); }
  }
  /** The city's guns once more: shells from its roofs up to where the ships are, and they burst behind them. */
  private guns(mid: Spot, px: number, u: number): void {
    if (u <= 0 || u > FLIES + BURST + 0.6) return; const { g, o } = this, { w, h, z } = o.page, marks: readonly Spot[] = [...(o.crown !== null && "at" in o.crown ? [o.crown.at] : [{ x: 0.3 * w, y: 0.2 * h }, { x: 0.7 * w, y: 0.2 * h }]), ...o.small.map((q) => q.at)], line = 3 * z;
    this.says("guns", 0, u, () => sound.blow("missile", 40, { gain: 4, dip: 9 })); this.says("hits", FLIES, u, () => sound.burst(26, { gain: 1 }));
    for (let i = 0; i < SHELLS; i++) {
      const q = (u - 0.035 * ((i * 5) % SHELLS)) / FLIES, to = marks[i % marks.length]!, from = { x: mid.x + (chance(i, 5) - 0.5) * 760 * px, y: mid.y + (chance(i, 9) - 0.3) * 160 * px }, b = { x: to.x + (chance(i, 13) - 0.5) * 210 * z, y: to.y + (chance(i, 19) - 0.35) * 120 * z }; if (q <= 0) continue;
      if (q < 1) { const x = from.x + (b.x - from.x) * q, y = from.y + (b.y - from.y) * q, s = 26 * z; g.save(); g.translate(x, y); g.rotate(Math.atan2(b.y - from.y, b.x - from.x)); g.strokeStyle = INKS.black; g.lineCap = "round"; g.lineWidth = 0.8 * line; for (const side of [-0.24, 0.24]) { g.beginPath(); g.moveTo(-0.8 * s, side * s); g.lineTo(-2.6 * s, side * s); g.stroke(); } g.beginPath(); g.moveTo(-0.5 * s, -0.22 * s); g.lineTo(0.2 * s, -0.22 * s); g.quadraticCurveTo(0.62 * s, -0.1 * s, 0.72 * s, 0); g.quadraticCurveTo(0.62 * s, 0.1 * s, 0.2 * s, 0.22 * s); g.lineTo(-0.5 * s, 0.22 * s); g.closePath(); g.fillStyle = INKS.black; g.fill(); g.restore(); }
      else bursts(g, b.x, b.y, (30 + 26 * chance(i, 29)) * z, ((q - 1) * FLIES) / BURST, i, line);
    }
  }
  /** Over her, and no larger than there is room for: "The siege is over." lay on her raised hands (a player, 2026-12-28). */
  private words: { readonly px: number; readonly y: number } | null = null;
  private written(u: number, w: number, h: number, z: number, phone: boolean): void {
    if (u <= 0) return; const { g, o } = this, [first = "", ...more] = o.words, k = o.calm ? 1 : 1 + 0.16 * (1 - ease(u / 0.22)) ** 2, most = (phone ? 62 : 104) * z, over = 0.62, under = more.length === 0 ? over : 0.72 + 0.4 * (more.length - 1) + 0.21; this.says("words", 0, u, () => sound.chord());
    if (this.words === null) { const free = (this.reaches(0.27 * first.length * most) ?? Infinity) - 0.015 * h, px = Math.max(0.6 * most, Math.min(most, (free - 0.02 * h) / (over + under))); this.words = { px, y: Math.max(0.02 * h + over * px, Math.min((phone ? 0.19 : 0.17) * h, free - under * px)) }; }
    const { px, y } = this.words;
    g.save(); g.globalAlpha = o.calm ? 1 : share(u / 0.12); g.translate(w / 2, y); g.scale(k, k); g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    const line = (text: string, at: number, size: number): void => { g.font = `700 ${size}px ${this.letters}`; g.strokeStyle = INKS.paper; g.lineWidth = 0.24 * size; g.strokeText(text, 0, at); g.fillStyle = INKS.black; g.fillText(text, 0, at); }; line(first, 0, px); more.forEach((text, i) => line(text, (0.72 + 0.4 * i) * px, 0.34 * px)); g.restore();
  }
}
