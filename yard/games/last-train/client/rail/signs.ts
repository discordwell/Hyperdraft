// A status on its way from who has it to its sign on the plate (gains.tsx): it is clenched at the chest while he draws
// himself up, and flies from there; one still on his way home from a blow carries it till he is back. It is drawn on the
// stage, which stands behind the page's plates, so it never covers a health: it goes in behind the plate, and the sign
// there jumps.

import { Container, Graphics } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { GAIN_MS, keeps } from "../gains.tsx";
import { glyphs } from "../glyphs.tsx";
import { DRAW } from "../skin.tsx";
import type { Point } from "./marks.ts";
import { out, over } from "./marks.ts";

/** How large it is at the chest and at the plate, px at scale 1; how far its way bows up, as a share of its length. */
const LARGE = 74;
const SMALL = 24;
const BOWS = 0.22;
const EDGE = 2.6;

/** What is gained and by whom; from a chest to its sign, both read as it goes; and whether he is away from his place. */
type Gained = { readonly who: FigureId; readonly glyph: string; readonly from: () => Point | null; readonly to: () => Point | null; readonly away: () => boolean };
/** `kept`: how long it has been at his chest because he was away; `home`: he is not, or no longer. */
type Flight = Gained & { readonly at: number; readonly k: number; readonly g: Graphics; kept: number; home: boolean; start: Point | null; end: Point | null };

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

  /** A status gained at `at`, of the stage's time. */
  gained(it: Gained, at: number, k: number): void {
    const g = drawn(it.glyph);
    g.visible = false;
    this.root.addChild(g);
    keeps(it.who, it.glyph, 0);
    this.list.push({ ...it, at, k, g, kept: 0, home: false, start: null, end: null });
  }

  clear(): void {
    for (const f of this.list) {
      f.g.destroy();
      keeps(f.who, f.glyph, 0);
    }
    this.list = [];
  }

  draw(t: number, moving: boolean): void {
    if (this.list.length === 0) return;
    if (!moving) return this.clear();
    for (const f of this.list) {
      const up = t - f.at;
      f.home ||= !f.away();
      // It goes with him, and is not left hanging over the train, nor over the grass he has run on from.
      if (!f.home) keeps(f.who, f.glyph, (f.kept = Math.max(0, up)));
      const age = up - f.kept;
      f.start = f.from() ?? f.start;
      if (age >= GAIN_MS.leaves) f.end ??= f.to();
      const u = over(age, GAIN_MS.leaves, GAIN_MS.lands - GAIN_MS.leaves), goes = u ** 1.6;
      const { start: a, end: b } = f;
      f.g.visible = up >= 0 && age < GAIN_MS.lands && a !== null && (u === 0 || b !== null);
      if (!f.g.visible || a === null) continue;
      const to = b ?? a, far = Math.hypot(to.x - a.x, to.y - a.y);
      f.g.position.set(a.x + (to.x - a.x) * goes, a.y + (to.y - a.y) * goes - 4 * BOWS * far * goes * (1 - goes));
      // It comes up large and is clenched as he stamps.
      const comes = out(over(up, 0, 0.6 * GAIN_MS.leaves)), clench = 0.16 * Math.sin(Math.PI * over(up, 0.6 * GAIN_MS.leaves, 0.4 * GAIN_MS.leaves));
      const large = Math.max(LARGE * f.k, SMALL) * comes * (1 - clench);
      f.g.scale.set((large + (SMALL - large) * goes) / 24);
    }
    this.list = this.list.filter((f) => {
      const goes = t - f.at - f.kept < GAIN_MS.lands;
      if (!goes) f.g.destroy();
      return goes;
    });
  }

  destroy(): void {
    this.clear();
    this.root.destroy({ children: true });
  }
}
