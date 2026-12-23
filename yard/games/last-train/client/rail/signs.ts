// A status on its way from who has it to its sign on the plate (gains.tsx): it is clenched at the chest while he draws
// himself up, and flies from there; one still on his way home from a blow carries it over his head till he is back, where
// whoever he passes behind does not seem to have it. It is drawn on the stage, which stands behind the page's plates, so it
// never covers a health: it goes in behind the plate, and the sign there jumps.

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
/** How large it is over the head of one who runs, a share of that, and how long it takes down to his chest once he is home, ms. */
const CARRIED = { size: 0.6, down: 110 } as const;
const BOWS = 0.22;
const EDGE = 2.6;

/** What is gained and by whom; from a chest to its sign, both read as it goes; `carried`: the top of his head while he is on his way home, null once he is there. */
type Gained = { readonly who: FigureId; readonly glyph: string; readonly from: () => Point | null; readonly to: () => Point | null; readonly carried: () => Point | null };
/** `kept`: how long he has carried it; `head`: where his head was last as he did; `home`: he does not, or no longer. */
type Flight = Gained & { readonly at: number; readonly k: number; readonly g: Graphics; kept: number; head: Point | null; home: boolean; start: Point | null; end: Point | null };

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
    this.list.push({ ...it, at, k, g, kept: 0, head: null, home: false, start: null, end: null });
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
      const head = f.home ? null : f.carried();
      f.home = head === null;
      f.head = head ?? f.head;
      if (!f.home) keeps(f.who, f.glyph, (f.kept = Math.max(0, up)));
      const age = up - f.kept, large = Math.max(LARGE * f.k, SMALL);
      // It goes with him, and is not left hanging over the train, nor over the grass he has run on from.
      const carried = f.head === null ? 0 : 1 - out(over(age, 0, CARRIED.down));
      const chest = f.from();
      if (chest !== null) f.start = f.head === null ? chest : { x: chest.x + (f.head.x - chest.x) * carried, y: chest.y + (f.head.y - 0.5 * CARRIED.size * large - chest.y) * carried };
      if (age >= GAIN_MS.leaves) f.end ??= f.to();
      const u = over(age, GAIN_MS.leaves, GAIN_MS.lands - GAIN_MS.leaves), goes = u ** 1.6;
      const { start: a, end: b } = f;
      f.g.visible = up >= 0 && age < GAIN_MS.lands && a !== null && (u === 0 || b !== null);
      if (!f.g.visible || a === null) continue;
      const to = b ?? a, far = Math.hypot(to.x - a.x, to.y - a.y);
      f.g.position.set(a.x + (to.x - a.x) * goes, a.y + (to.y - a.y) * goes - 4 * BOWS * far * goes * (1 - goes));
      // It comes up large and is clenched as he stamps.
      const comes = out(over(up, 0, 0.6 * GAIN_MS.leaves)), clench = 0.16 * Math.sin(Math.PI * over(up, 0.6 * GAIN_MS.leaves, 0.4 * GAIN_MS.leaves));
      const here = large * (1 - (1 - CARRIED.size) * carried) * comes * (1 - clench);
      f.g.scale.set((here + (SMALL - here) * goes) / 24);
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
