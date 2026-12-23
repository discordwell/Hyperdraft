// The shade the train throws on the track under it: one soft dark band from the cowcatcher to the last car, where the
// shell would draw an oval under each vehicle (art.tsx `stage.looks`, `floor`).

import { Container, Sprite, Texture } from "pixi.js";
import { DRAW } from "../skin.tsx";
import type { Going } from "./parts.ts";

const DEEP = 26;

function shade(): Texture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 32;
  const g = c.getContext("2d");
  if (g !== null) {
    const down = g.createLinearGradient(0, 0, 0, 32);
    down.addColorStop(0, `${DRAW.ironDeep}00`);
    down.addColorStop(0.3, `${DRAW.ironDeep}ff`);
    down.addColorStop(1, `${DRAW.ironDeep}00`);
    g.fillStyle = down;
    g.fillRect(0, 0, 128, 32);
    // Its two ends fade.
    g.globalCompositeOperation = "destination-in";
    const along = g.createLinearGradient(0, 0, 128, 0);
    along.addColorStop(0, `${DRAW.ironDeep}00`);
    along.addColorStop(0.08, `${DRAW.ironDeep}ff`);
    along.addColorStop(0.92, `${DRAW.ironDeep}ff`);
    along.addColorStop(1, `${DRAW.ironDeep}00`);
    g.fillStyle = along;
    g.fillRect(0, 0, 128, 32);
  }
  return Texture.from(c);
}

export class Under {
  readonly root = new Container();
  private readonly texture = shade();
  private readonly bands: Sprite[] = [];

  /** One band a vehicle, so a gap between two cars lets the light through; `ids` in the order they stand. */
  draw(g: Going, vehicle: (id: string) => boolean): void {
    let n = 0;
    for (const s of g.standing) {
      if (!vehicle(s.id)) continue;
      let b = this.bands[n];
      if (b === undefined) {
        b = new Sprite(this.texture);
        b.anchor.set(0.5, 0.3);
        this.bands.push(b);
        this.root.addChild(b);
      }
      n++;
      b.visible = true;
      b.alpha = 0.55;
      b.position.set(s.x, g.rail);
      b.setSize(s.w * 1.02, DEEP * (0.5 + 0.5 * g.scale));
    }
    for (let i = n; i < this.bands.length; i++) this.bands[i]!.visible = false;
  }

  destroy(): void {
    this.texture.destroy(true);
  }
}
