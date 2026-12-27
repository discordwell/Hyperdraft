// Appeal in the ink dress (asked for so by the owner, 2026-12-26): one long, low, white house with its door shut, and three niches cut right through it. One sees the sky behind whoever waits in one; in an
// empty one there is only sky. The third of it whose ship is broken goes, along straight lines; with the last of them the door opens, and nobody stands behind it. Told by the stage, as niches.ts is.

import { picture, type Painting } from "../../look/art.ts";
import { whenSharp } from "../../look/softly.ts";
import type { Fight } from "../fight/seam.ts";
import type { Page, Rises } from "../fight/niches.ts";
import { drifts, ease, type P, path } from "../fight/stone.ts";
import { INKS } from "./inks.ts";

/** x from the seam of its head, y down from its top, in pixels of a page 1728 wide (HOUSE in look/comic3d/fleet/last.py, from which it is painted). */
const HOUSE = { left: -300, w: 1440, high: 330, top: 44, floor: 262, half: 138, at: [190, 544, 898], thirds: [[0, 367], [367, 721], [721, 1140]], door: { x: -99, half: 67, top: 64, floor: 262 } } as const;
/** Seconds: a third of it leans out so long after its ship broke; it is seen so long; the door opens, and then all of it goes. */
const LEANS = 0.9, SEEN = 4.6, END = { opens: 0.5, falls: 1.5 } as const;
/** Along these it comes apart in the end, its head and each third: straight, and slanting a little. */
const CUTS: readonly (readonly P[])[] = [[-310, -150, -170], [-150, 0, 6], [0, 190, 176], [190, 367, 372], [367, 544, 552], [544, 721, 714], [721, 898, 908], [898, 1150, 1150]].flatMap(([a, b, c], i, all): (readonly P[])[] => { const d = i === 0 ? -310 : all[i - 1]![2]!; const y = i % 2 === 0 ? 150 : 178; return [[[a!, -10], [b!, -10], [(b! + c!) / 2, y], [(a! + d) / 2, y]], [[(a! + d) / 2, y], [(b! + c!) / 2, y], [c!, 345], [d, 345]]]; });
const WHOLE: Rises = { niches: [1, 1, 1], stone: 1, full: false }, DARK = "#2a313b", SHADE = "#a9aeac";
type State = "waits" | "out" | "broken";

export class InkNiches {
  private house: Painting | null = null; private readonly at: { is: State; since: number }[] = []; private readonly sheet = document.createElement("canvas"); private ended: number | null = null;
  /** What is on its sheet, as long as nothing of it moves: it was drawn anew for every picture, as wide as the page (2026-12-27). */ private drawn = "";
  constructor() { void picture("appeal-ink").then((im) => { this.house = im; whenSharp(im, () => { this.drawn = ""; }); }).catch(() => undefined); }
  private looks(v: Fight, now: number, gone: boolean, full: boolean): void {
    const first = this.at.length === 0;
    HOUSE.at.forEach((_, i) => { const slot = i + 1, had = this.at[i], waits = v.comes?.some((x) => x.slot === slot) === true, ship = v.foes.find((f) => f.slot === slot), again = ship?.memo?.["blood"] !== undefined, is: State = full && slot === 1 ? "waits" : gone ? "broken" : waits ? "waits" : again || (ship !== undefined && had?.is !== "broken") ? "out" : "broken"; if (had === undefined) this.at[i] = { is, since: -99 }; else if (had.is !== is) this.at[i] = { is, since: now }; });
    if (!gone) this.ended = null; else this.ended ??= first ? -99 : now;
  }
  /** Behind all that is drawn on `g` already. How hard the page is shaken by it in this picture, 0 to 1. */
  draw(g: CanvasRenderingContext2D, v: Fight, page: Page, now: number, dt: number, calm: boolean, gone: boolean, rises: Rises = WHOLE, back: (x: number) => number | null = () => null): number {
    this.looks(v, now, gone, rises.full); const im = this.house; if (im === null) return 0;
    const d = g.getTransform().a, { k } = page, left = page.w / 2 - (HOUSE.w / 2) * k - HOUSE.left * k, top = page.bar + 12 * k, c = this.sheet, w = Math.ceil(g.canvas.width), h = Math.ceil((top + (HOUSE.high + 260) * k) * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; this.drawn = ""; }
    const s = c.getContext("2d")!, stands = this.stands(now, rises, calm), key = stands === null ? "" : `${stands} ${d * k} ${left} ${top}`; if (key !== "" && key === this.drawn) { this.lays(g, page, back, h / d); return 0; } this.drawn = key;
    s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, w, h); s.imageSmoothingQuality = "high"; s.setTransform(d * k, 0, 0, d * k, left * d, top * d); s.lineJoin = "round";
    const lays = (): void => { s.drawImage(im, HOUSE.left, 0, HOUSE.w, HOUSE.high); }, line = (all: readonly P[]): void => { s.beginPath(); path(s, all); s.closePath(); };
    const part = (cut: readonly P[], t: number, away: number, seen = 1): void => {
      const x = cut.reduce((n, [a]) => n + a, 0) / cut.length, y = cut.reduce((n, [, b]) => n + b, 0) / cut.length, far = drifts(t, 0.4), fades = t <= 0 ? seen : seen * (1 - ease((t - 1.4) / (SEEN - 1.6))); if (fades <= 0) return;
      s.save(); s.globalAlpha = fades; s.translate(x + away * 34 * far, y - 18 * far + 6 * far * far); s.rotate(away * 0.035 * far); s.translate(-x, -y); line(cut); s.clip(); lays(); if (t > -0.35) { s.globalCompositeOperation = "source-atop"; s.strokeStyle = INKS.black; s.lineWidth = t > 0 ? 4 : 2; line(cut); s.stroke(); } s.restore();
    };
    let shakes = 0; const t = this.ended === null ? -9 : now - this.ended, { door } = HOUSE;
    const opens = (): void => {
      const far = calm ? 0 : ease(t / END.opens); if (far <= 0) return; s.save(); s.beginPath(); s.rect(door.x - door.half, door.top, 2 * door.half, door.floor - door.top); s.clip(); s.fillStyle = DARK; s.fillRect(door.x - door.half, door.top, 2 * door.half, door.floor - door.top); s.fillStyle = SHADE; s.beginPath(); path(s, [[door.x - door.half, door.floor], [door.x + door.half, door.floor], [door.x + 0.6 * door.half, door.floor - 26], [door.x - 0.6 * door.half, door.floor - 26]]); s.closePath(); s.fill();
      for (const side of [-1, 1]) { s.save(); s.translate(side * door.half * far, 0); s.beginPath(); s.rect(side < 0 ? door.x - door.half : door.x, door.top, door.half, door.floor - door.top); s.clip(); lays(); s.restore(); } s.restore();
    };
    if (this.ended === null) {
      const stone = rises.stone; s.save(); s.globalAlpha = stone; s.beginPath(); s.rect(HOUSE.left - 4, -4, -HOUSE.left + 4, HOUSE.high + 8); s.clip(); lays(); s.restore();
      this.at.forEach(({ is, since }, i) => {
        const [a, b] = HOUSE.thirds[i]!, cut: readonly P[] = [[a, -6], [b, -6], [b, 340], [a, 340]], u = is === "broken" ? now - since - LEANS : -9; if (is === "broken" && calm) return; if (is === "broken" && u >= 0 && u - dt < 0) shakes = 0.45; part(cut, u, [-0.4, 0.3, 1][i]!, stone);
        // Before the next one stands its own torn side, straight, in the shade.
        if (is === "broken" && u > 0) for (const [x, way] of [[a, -1], [b, 1]] as const) { const beside = this.at[i + way]; if ((way < 0 && i === 0) || (beside !== undefined && beside.is !== "broken")) { s.fillStyle = SHADE; s.strokeStyle = INKS.black; s.lineWidth = 2; line([[x, 0], [x - way * 9, 7], [x - way * 9, 323], [x, 330]]); s.fill(); s.stroke(); } }
      });
    } else {
      if (t > END.falls + SEEN + 1.4 || calm) return 0; const there = this.at.map(({ is, since }) => is !== "broken" || now - since < 0.05 || since === this.ended);
      if (t < END.falls) { s.save(); s.beginPath(); s.rect(HOUSE.left - 4, -4, -HOUSE.left + 4, HOUSE.high + 8); HOUSE.thirds.forEach(([a, b], i) => { if (there[i]) s.rect(a, -4, b - a, HOUSE.high + 8); }); s.clip(); lays(); s.restore(); opens(); }
      else CUTS.forEach((cut, i) => { const mid = cut.reduce((n, [x]) => n + x, 0) / 4, third = HOUSE.thirds.findIndex(([a, b]) => mid >= a && mid < b); if (third >= 0 && !there[third]) return; const u = t - END.falls - 0.12 * Math.abs(i - 2); if (u >= 0 && u - dt < 0) shakes = Math.max(shakes, 0.4); part(cut, u, (mid - door.x) / 700); });
    }
    this.lays(g, page, back, h / d); return shakes;
  }
  /** How it stands; null while a third of it goes, or it comes, or all of it breaks. */
  private stands(now: number, rises: Rises, calm: boolean): string | null { return this.ended !== null || rises.stone !== 1 || (!calm && this.at.some(({ is, since }) => is === "broken" && now - since - LEANS <= SEEN)) ? null : this.at.map(({ is }) => (is === "broken" ? 0 : 1)).join(""); }
  /** Its sheet, behind all that is there already and behind her. */
  private lays(g: CanvasRenderingContext2D, page: Page, back: (x: number) => number | null, low: number): void { g.save(); g.beginPath(); g.moveTo(-60, -60); for (let x = -60; x <= page.w + 60; x += 8) g.lineTo(x, back(x) ?? low); g.lineTo(page.w + 60, -60); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over"; g.drawImage(this.sheet, 0, 0); g.restore(); }
}
