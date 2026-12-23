// The visible part of a carriage coupling. The card beat starts one pooled landing, and the link, spark and two cut
// dust puffs stay on the stage clock until the coupling window is over.

import { Container, Graphics } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { INK } from "../skin.tsx";
import type { Going } from "./parts.ts";

const MAX = 8;
const CLANK_MS = 70;
const END_MS = 210;

type Effect = { readonly root: Container; readonly spark: Graphics; readonly link: Graphics; readonly dust: Graphics; who: FigureId; at: number; active: boolean };

function effectOf(): Effect {
  const root = new Container();
  const spark = new Graphics().poly([0, -28, 12, 0, 0, 28, -12, 0]).fill({ color: INK.white }).stroke({ color: INK.lemon, width: 7 });
  const link = new Graphics().moveTo(-50, 0).lineTo(50, 0).stroke({ color: INK.steel, width: 20 }).stroke({ color: INK.plum, width: 6 });
  const dust = new Graphics();
  for (const x of [-54, 54]) dust.poly([x - 31, 0, x - 11, -28, x + 21, -16, x + 34, 4, x + 9, 20, x - 20, 17]).fill({ color: INK.boneDim }).stroke({ color: INK.plum, width: 6 });
  root.addChild(dust, link, spark);
  root.visible = false;
  return { root, spark, link, dust, who: "", at: 0, active: false };
}

export class Couplings {
  readonly front = new Container();
  private readonly effects = Array.from({ length: MAX }, () => effectOf());

  constructor() {
    for (const e of this.effects) this.front.addChild(e.root);
  }

  start(who: FigureId, at: number): void {
    const e = this.effects.find((x) => !x.active) ?? this.effects[0]!;
    e.who = who;
    e.at = at;
    e.active = true;
  }

  frame(g: Going): void {
    const now = g.stage ?? g.clock;
    for (const e of this.effects) {
      if (!e.active) continue;
      const age = now - e.at;
      const s = g.standing.find((x) => x.id === e.who);
      const live = g.moving && s !== undefined && age >= 0 && age < END_MS + 120;
      e.root.visible = live;
      if (!live) {
        if (age > END_MS + 120 || !g.moving) e.active = false;
        continue;
      }
      e.root.position.set(s.x - s.w * 0.53, g.rail - 12 * g.scale);
      e.root.scale.set(g.scale);
      e.spark.visible = age >= 0 && age < CLANK_MS + 70;
      e.spark.alpha = e.spark.visible ? 1 - Math.max(0, age - CLANK_MS) / 70 : 0;
      e.spark.scale.set(1.15 + 0.9 * Math.max(0, 1 - age / CLANK_MS));
      e.link.visible = age >= CLANK_MS && age < END_MS;
      e.link.alpha = e.link.visible ? 1 - Math.max(0, age - (END_MS - 45)) / 45 : 0;
      e.link.scale.set(e.link.visible ? 2.2 * Math.min(1, (age - CLANK_MS) / 50) : 0);
      e.dust.visible = age >= CLANK_MS && age < 160;
      e.dust.alpha = e.dust.visible ? 1 - Math.max(0, age - CLANK_MS) / 90 : 0;
      e.dust.scale.set(1.5 * (1 + 0.35 * Math.max(0, 1 - (age - CLANK_MS) / 90)));
    }
  }

  clear(): void {
    for (const e of this.effects) {
      e.active = false;
      e.root.visible = false;
    }
  }

  destroy(): void {
    this.clear();
    this.front.destroy({ children: true });
  }
}
