// A status on its way from who has it to its sign on the plate (gains.tsx): it is clenched at the chest while he draws
// himself up, and flies from there. It is drawn on the stage, which stands behind the page's plates, so it never covers a
// health: it goes in behind the plate, and the sign there jumps.

import { Container, Graphics } from "pixi.js";
import { GAIN_MS } from "../gains.tsx";
import { glyphs } from "../glyphs.tsx";
import { DRAW } from "../skin.tsx";
import type { Point } from "./marks.ts";
import { out, over } from "./marks.ts";

/** How large it is at the chest and at the plate, px at scale 1; how far its way bows up, as a share of its length. */
const LARGE = 74;
const SMALL = 24;
const BOWS = 0.22;
const EDGE = 2.6;

type Flight = { readonly from: () => Point | null; readonly to: () => Point | null; readonly at: number; readonly pace: number; readonly k: number; readonly g: Graphics; start: Point | null; end: Point | null };

/** A glyph in white fire inside the game's plum line, its middle at 0, 1 px large. */
function drawn(name: string): Graphics {
  const svg = glyphs[name]?.svg ?? "";
  const inked = (ink: string, edge: string): string => svg.replaceAll("currentColor", ink).replaceAll("<path ", `<path ${edge}`).replaceAll("<circle ", `<circle ${edge}`);
  const g = new Graphics().svg(`<svg viewBox="0 0 24 24">${inked(DRAW.line, `stroke="${DRAW.line}" stroke-width="${2 * EDGE}" stroke-linejoin="round" `)}${inked(DRAW.white, "")}</svg>`);
  g.pivot.set(12, 12);
  return g;
}

export class Signs {
  readonly root = new Container();
  private list: Flight[] = [];

  /** `glyph` gained at `at`, `pace` ms of the stage's time to one at Normal; from a chest to its sign, both read as it goes. */
  gained(glyph: string, at: number, pace: number, from: () => Point | null, to: () => Point | null, k: number): void {
    const g = drawn(glyph);
    g.visible = false;
    this.root.addChild(g);
    this.list.push({ from, to, at, pace, k, g, start: null, end: null });
  }

  clear(): void {
    for (const f of this.list) f.g.destroy();
    this.list = [];
  }

  draw(t: number, moving: boolean): void {
    if (this.list.length === 0) return;
    if (!moving) return this.clear();
    for (const f of this.list) {
      const age = (t - f.at) / f.pace;
      if (age < GAIN_MS.leaves || f.start === null) f.start = f.from() ?? f.start;
      if (age >= GAIN_MS.leaves) f.end ??= f.to();
      const u = over(age, GAIN_MS.leaves, GAIN_MS.lands - GAIN_MS.leaves), goes = u ** 1.6;
      const { start: a, end: b } = f;
      f.g.visible = age >= 0 && age < GAIN_MS.lands && a !== null && (u === 0 || b !== null);
      if (!f.g.visible || a === null) continue;
      const to = b ?? a, far = Math.hypot(to.x - a.x, to.y - a.y);
      f.g.position.set(a.x + (to.x - a.x) * goes, a.y + (to.y - a.y) * goes - 4 * BOWS * far * goes * (1 - goes));
      // It comes up large and is clenched as he stamps.
      const comes = out(over(age, 0, 0.6 * GAIN_MS.leaves)), clench = 0.16 * Math.sin(Math.PI * over(age, 0.6 * GAIN_MS.leaves, 0.4 * GAIN_MS.leaves));
      const large = Math.max(LARGE * f.k, SMALL) * comes * (1 - clench);
      f.g.scale.set((large + (SMALL - large) * goes) / 24);
    }
    this.list = this.list.filter((f) => {
      const goes = t - f.at < GAIN_MS.lands * f.pace;
      if (!goes) f.g.destroy();
      return goes;
    });
  }

  destroy(): void {
    this.clear();
    this.root.destroy({ children: true });
  }
}
