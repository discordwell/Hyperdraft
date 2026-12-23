// The visible part of a carriage coupling. The card beat starts one pooled landing, and the link, spark and two cut
// dust puffs stay on the stage clock until the coupling window is over.

import { Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { BARE } from "../layout.tsx";
import { ART } from "../shape.tsx";
import { INK } from "../skin.tsx";
import type { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import { COUPLE_LAND_MS, COUPLE_SETTLE_MS } from "./ride.ts";

const MAX = 8;
const END_MS = COUPLE_SETTLE_MS;
/** How far above the rail a carriage starts, at the train's largest size. */
const DROP = 120;

type Effect = {
  readonly root: Container;
  readonly empty: Sprite;
  readonly carriage: Sprite;
  readonly spark: Graphics;
  readonly link: Graphics;
  readonly dust: Graphics;
  who: FigureId;
  at: number;
  stand: Standing | null;
  art: string | null;
  active: boolean;
};

function effectOf(): Effect {
  const root = new Container();
  const spark = new Graphics().poly([0, -17, 4, -4, 17, 0, 4, 4, 0, 17, -4, 4, -17, 0, -4, -4]).fill({ color: INK.white }).stroke({ color: INK.lemon, width: 2 });
  const link = new Graphics().roundRect(-20, -5, 40, 10, 3).fill({ color: INK.steel }).stroke({ color: INK.plum, width: 4 });
  const dust = new Graphics();
  // Low puffs under the wheels at both ends, not under its middle.
  for (const x of [-84, -66, 66, 84]) dust.poly([x - 9, 0, x - 6, -6, x, -8, x + 6, -6, x + 9, 0]).fill({ color: INK.boneDim }).stroke({ color: INK.plum, width: 2 });
  const empty = new Sprite(Texture.EMPTY);
  const carriage = new Sprite(Texture.EMPTY);
  empty.visible = false;
  carriage.visible = false;
  root.addChild(empty, carriage, dust, link, spark);
  root.visible = false;
  return {
    root,
    empty,
    carriage,
    spark,
    link,
    dust,
    who: "",
    at: 0,
    stand: null,
    art: null,
    active: false,
  };
}

export class Couplings {
  readonly front = new Container();
  private readonly outlines: Outlines;
  private readonly effects = Array.from({ length: MAX }, () => effectOf());

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    for (const e of this.effects) this.front.addChild(e.root);
  }

  /** `art`: the carriage that comes down, null where it is not known: then nothing falls and the page's own stands there as it has it. */
  start(who: FigureId, at: number, stand: Standing | null, art: string | null): void {
    const e = this.effects.find((x) => !x.active) ?? this.effects[0]!;
    e.who = who;
    e.at = at;
    e.stand = stand === null ? null : { ...stand };
    e.art = art;
    e.active = true;
  }

  /** Whether the page has the carriage itself before the copy of it has landed: then it waits, and the flatcar stands there. */
  hides(who: FigureId, art: string, now: number): boolean {
    return this.effects.some((e) => e.active && e.who === who && e.art !== null && art === e.art && now - e.at >= 0 && now - e.at < COUPLE_LAND_MS);
  }

  /** A picture of `art`, `w` px long on the stage, its feet at the effect's own middle. */
  private lay(s: Sprite, art: string, w: number): boolean {
    const o = this.outlines.of(art);
    if (o === null) return false;
    s.texture = o.art.texture;
    s.anchor.set(o.art.feetX / o.art.width, o.art.bottom / o.art.height);
    s.scale.set(w / Math.max(1, o.art.right - o.art.left));
    return true;
  }

  frame(g: Going): void {
    const now = g.stage ?? g.clock;
    for (const e of this.effects) {
      if (!e.active) continue;
      const age = now - e.at;
      const s = g.standing.find((x) => x.id === e.who) ?? e.stand;
      const live = s !== null && age >= 0 && age < END_MS + 120;
      e.root.visible = live;
      if (!live) {
        if (age > END_MS + 120 || s === null) e.active = false;
        continue;
      }
      const there = e.art !== null && s.art === e.art;
      const long = there ? s.w : s.w / BARE;
      const falling = age < COUPLE_LAND_MS;
      e.root.position.set(s.x, s.y);
      // It comes down onto the flatcar, and stands on it until the page has it.
      e.carriage.visible = e.art !== null && (falling || !there) && this.lay(e.carriage, e.art, long);
      const fall = Math.max(0, Math.min(1, age / COUPLE_LAND_MS));
      e.carriage.position.set(0, -DROP * g.scale * (1 - fall * fall));
      e.carriage.rotation = (1 - fall) * 0.035;
      e.empty.visible = there && falling && this.lay(e.empty, ART.flat, long * BARE);
      const joint = -long * 0.53;
      const since = age - COUPLE_LAND_MS;
      e.spark.position.set(joint, -14 * g.scale);
      e.spark.visible = since >= 0 && since < 90;
      e.spark.scale.set(g.scale * Math.max(0, 1 - since / 90));
      e.link.position.set(joint, -14 * g.scale);
      e.link.visible = since >= 0 && age < END_MS;
      e.link.scale.set(g.scale * Math.max(0, 1 - since / (END_MS - COUPLE_LAND_MS)));
      e.dust.visible = since >= 0 && since < 120;
      const puff = Math.max(0, Math.min(1, since / 120));
      e.dust.scale.set(g.scale * (1 + 0.25 * puff), g.scale * (1 - puff));
    }
  }

  clear(): void {
    for (const e of this.effects) {
      e.active = false;
      e.root.visible = false;
      e.empty.visible = false;
      e.carriage.visible = false;
    }
  }

  destroy(): void {
    this.clear();
    this.front.destroy({ children: true });
  }
}
