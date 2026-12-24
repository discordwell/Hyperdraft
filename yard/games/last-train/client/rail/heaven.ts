// The sky of the title: the moon, and the Devil, who has noticed, riding before it as its shadow.
// He gallops with the train and now and then tips his hat. While the train stands he is his painting, so the page's own
// (../night.tsx) and this are one picture.

import { Container, Point, Sprite, Texture } from "pixi.js";
import { again } from "../../../../packages/shell/src/art/again.ts";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import type { Night } from "../front.ts";
import { horse } from "./horse.ts";
import type { Gear, Going } from "./parts.ts";
import { BOUND } from "./ride.ts";
import { makeShade } from "./shade.ts";
import { SHADOW } from "./shadow.ts";

/** How often he tips his hat, when first after the train is under way, and how long it takes. */
const TIP = { every: 11000, first: 2600, ms: 1500 } as const;
/** How long the moon takes from its place on one page to its place on the next, and he to come or go. */
const MOVE_MS = 900;

/** The moon's picture (page/moon), a disc to its edges: `load` asks for it once, and again where the line refused it. After `stop` nothing is put any more: one that comes to a scene that is gone has nobody to wear it. */
export function moonPicture(art: ArtTable, put: (texture: Texture) => void): { load(): Promise<void>; stop(): void } {
  let stop = (): void => {};
  let gone = false;
  let coming: Promise<void> | null = null;
  const load = (): Promise<void> =>
    (coming ??= new Promise((done) => {
      const url = art.picture("page/moon");
      if (url === null) return done();
      const get = (): void => {
        const image = new Image();
        image.src = url;
        image.decode().then(
          () => {
            if (!gone) put(Texture.from(image));
            done();
          },
          () => {
            if (!gone) stop = again(url, get);
          },
        );
      };
      get();
    }));
  return {
    load,
    stop: () => {
      gone = true;
      stop();
    },
  };
}

/** He is gone from the moon before he rides in beside the train, and there again only once he has ridden off: never two of him. */
const alone = (u: number): number => Math.max(0, 2.5 * u - 1.5);
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export function makeHeaven(art: ArtTable, gear: Gear): { readonly root: Container; place(night: Night | null, now: boolean): readonly Promise<unknown>[]; draw(g: Going): void; destroy(): void } {
  const root = new Container();
  const moon = root.addChild(new Sprite(Texture.EMPTY));
  moon.anchor.set(0.5);
  const rider = root.addChild(new Container());
  const shade = makeShade();
  rider.filters = [shade.filter];
  let stand: ReturnType<typeof horse> | null = null;
  const picture = moonPicture(art, (t) => void (moon.texture = t));
  let night: Night | null = null;
  let was: Night | null = null;
  let since = Number.NEGATIVE_INFINITY;
  let clock = 0;

  return {
    root,
    place(to, now) {
      if (to !== null && JSON.stringify(to) !== JSON.stringify(night)) {
        was = now || night === null ? null : night;
        since = clock;
        night = to;
      }
      root.visible = to !== null;
      return to === null ? [] : [picture.load()];
    },
    draw(g) {
      clock = g.clock;
      if (night === null || !root.visible) return;
      const u = was === null || !g.moving ? 1 : smooth((g.clock - since) / MOVE_MS);
      const from = was ?? night;
      const mix = (a: number, b: number): number => a + (b - a) * u;
      moon.position.set(mix(from.moon.x, night.moon.x), mix(from.moon.y, night.moon.y));
      moon.width = moon.height = 2 * mix(from.moon.r, night.moon.r);
      const here = night.rider ?? from.rider;
      const there = night.rider !== null && from.rider !== null ? 1 : alone(night.rider === null ? 1 - u : u);
      const horses = gear.horses();
      if (stand === null && horses !== null) stand = horse("devil", horses, rider, { fires: false, rim: false });
      rider.visible = here !== null && there > 0.01 && stand !== null;
      if (!rider.visible || here === null) return;
      const k = here.w / SHADOW.w;
      // He goes with the moon, and by it a little as the train does.
      rider.position.set(here.x + (moon.x - (night.rider === null ? from : night).moon.x), here.y + (moon.y - (night.rider === null ? from : night).moon.y));
      rider.scale.set(k);
      const gone = g.stride / BOUND;
      const lap = g.clock - TIP.first;
      const at = lap < 0 ? 0 : (lap % TIP.every) / TIP.ms;
      stand!(gone % 1, 0, g.moving && at < 1 ? smooth(Math.min(at, 1 - at) * 3) : 0);
      rider.y -= (0.034 - 0.034 * Math.cos(gone * Math.PI * 2)) * SHADOW.h * k * 0.6;
      const over = rider.toGlobal(new Point(0, SHADOW.h * SHADOW.from));
      const under = rider.toGlobal(new Point(0, SHADOW.h * SHADOW.to));
      shade.fades(over.y, under.y);
      shade.there(there);
    },
    destroy() {
      picture.stop();
      moon.texture.destroy(true);
      root.destroy({ children: true });
    },
  };
}
