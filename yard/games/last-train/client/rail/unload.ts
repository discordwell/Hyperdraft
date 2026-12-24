// The cards a train carries over the act's chart go back to the deck as she runs to a fight, which she starts with bare
// carriages: each load leaves its flatcar for the deck in the bar, one close behind another from the front. What flies is
// the load's own part of the carriage's drawing, over the flatcar that stands there already.

import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Outlines } from "./outline.ts";
import type { Going } from "./parts.ts";

/** How long a load is on its way, how long after the one before it, and how small it gets there; ms at Normal, by the train's clock. */
export const UNLOADS = { ms: 300, apart: 45, small: 0.22 } as const;

type Load = { readonly who: FigureId; readonly at: number; readonly sprite: Sprite; readonly to: { readonly x: number; readonly y: number }; readonly tall: number; readonly deck: number; from: { readonly x: number; readonly y: number; readonly k: number } | null };

export class Unload {
  readonly front = new Container();
  private loads: Load[] = [];

  /** The loads of `cars`, each by the drawing it was, set off for `to`; one whose drawing is not in is gone. */
  start(cars: readonly { readonly who: FigureId; readonly art: string }[], to: { readonly x: number; readonly y: number }, outlines: Outlines, clock: number): void {
    this.clear();
    cars.forEach(({ who, art }, i) => {
      const o = outlines.of(art);
      if (o === null) return;
      const { art: a } = o;
      const tall = a.bottom - a.top;
      const { frame, source } = a.texture;
      // The drawing's top down to its deck.
      const sprite = new Sprite(new Texture({ source, frame: new Rectangle(frame.x + a.left, frame.y + a.top, a.right - a.left, tall - o.deck) }));
      sprite.anchor.set(0.5);
      this.front.addChild(sprite);
      this.loads.push({ who, at: clock + i * UNLOADS.apart, sprite, to, tall, deck: o.deck, from: null });
    });
  }

  draw(g: Going): void {
    this.loads = this.loads.filter((l) => {
      const u = (g.clock - l.at) / UNLOADS.ms;
      const on = g.standing.find((s) => s.id === l.who);
      if (u >= 1 || !g.moving) {
        this.drop(l);
        return false;
      }
      if ((l.from === null || u <= 0) && on !== undefined) {
        const wide = l.sprite.texture.frame.width;
        const k = on.w / wide;
        l.from = { x: on.x, y: on.y - (l.deck + (l.tall - l.deck) / 2) * k, k };
      }
      if (l.from === null) return true;
      const t = Math.max(0, u);
      // Lifted off its deck first, then away.
      const go = t * t * (3 - 2 * t);
      const { from, to } = l;
      l.sprite.position.set(from.x + (to.x - from.x) * go, from.y + (to.y - from.y) * go - 16 * Math.sin(Math.min(1, t * 2.2) * Math.PI));
      l.sprite.scale.set(from.k * (1 + (UNLOADS.small - 1) * go));
      l.sprite.alpha = t < 0.85 ? 1 : (1 - t) / 0.15;
      return true;
    });
  }

  clear(): void {
    for (const l of this.loads) this.drop(l);
    this.loads = [];
  }

  private drop(l: Load): void {
    l.sprite.removeFromParent();
    l.sprite.destroy({ texture: true, textureSource: false });
  }

  destroy(): void {
    this.clear();
    this.front.destroy({ children: true });
  }
}
