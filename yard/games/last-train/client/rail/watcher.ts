// The Devil, where another than he waits at the end of an act (a fight's row asks for him, content/fights/rows.ts `watched`):
// he rides beside the train on his black horse the whole fight, far off beyond the line and as tall as her engine there. He
// does nothing, and touches his hat as whoever waited falls.

import { Container } from "pixi.js";
import { DRAW } from "../skin.tsx";
import { horse } from "./horse.ts";
import type { Gear, Going } from "./parts.ts";
import { BOUND } from "./ride.ts";
import { SHADOW } from "./shadow.ts";

/** Where he rides: his horse's middle, the ground under it, and how tall he and it stand, in stage px. */
export type Watching = { readonly x: number; readonly y: number; readonly h: number };

/** How long he takes to touch his hat, and when after the fall begins he does. */
const TOUCH = { after: 500, ms: 1700 } as const;
/** He gains a little and falls back a little, a share of his height. */
const DRIFT = { by: 0.16, ms: 5200 } as const;

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export class Watcher {
  readonly root = new Container();
  private stand: ReturnType<typeof horse> | null = null;
  private at: Watching | null = null;
  private since: number | null = null;

  /** `now`: a page that comes with nobody fallen on it yet, or none with him. */
  place(at: Watching | null, fresh: boolean): void {
    this.at = at;
    if (at === null || fresh) this.since = null;
    this.root.visible = at !== null;
  }

  /** Whoever waited falls, at `clock`. */
  falls(clock: number): void {
    this.since ??= clock;
  }

  /** How far his hand is at his hat, 0 to 1; where nothing moves it stays there. */
  static hat(since: number | null, clock: number, moving: boolean): number {
    if (since === null) return 0;
    if (!moving) return 1;
    const u = (clock - since - TOUCH.after) / TOUCH.ms;
    return u <= 0 || u >= 1 ? 0 : smooth(Math.min(u, 1 - u) * 3);
  }

  draw(g: Going, gear: Gear): void {
    const { at } = this;
    if (at === null) return;
    const horses = gear.horses();
    if (this.stand === null && horses !== null) {
      this.stand = horse("devil", horses, this.root, { fires: false, rim: false });
      // The night between them lies on him.
      this.root.tint = DRAW.steel;
    }
    if (this.stand === null) return;
    const k = at.h / SHADOW.h;
    const gone = g.moving ? g.stride / BOUND : 0;
    this.stand(gone % 1, 0, Watcher.hat(this.since, g.clock, g.moving));
    this.root.scale.set(k);
    const drift = g.moving ? Math.sin((g.clock / DRIFT.ms) * Math.PI * 2) * DRIFT.by * at.h : 0;
    this.root.position.set(at.x + drift - (SHADOW.w * k) / 2, at.y - at.h - (0.034 - 0.034 * Math.cos(gone * Math.PI * 2)) * at.h);
  }
}
