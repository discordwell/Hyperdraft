// The picture a fight opens with, made while the page before it stands (game.ts `Theatre.ahead`): the canvas, the place,
// those who stand in it, their shaders, and one picture of it all that nobody sees. Regression (a game's lead filmed every
// press, 2026-12-25): from a stop on the map to its fight took 5 s on a good line, and on a slow one the fight came 10 to
// 16 s after the last of its files. Two thirds of that the page stood waiting for shaders, which a graphics card links
// beside everything else once it is asked, and nothing of the rest needed the press either.

import type { NextScene } from "../game.ts";
import type { Easel, Easels } from "./easel.ts";
import type { world } from "./scene.tsx";

type World = ReturnType<typeof world>;
/** A canvas with a place and whoever stands in it, for the stage that shows it. */
export type Made = { readonly backdrop: string; readonly on: Easel; readonly scene: World; readonly small: boolean };

/** How often it is looked whether the shaders are linked, ms, and for how long: whoever goes into the fight sooner waits for them there. */
const LINKS = { every: 100, most: 30_000 } as const;

/** `build`: a place on a canvas; `opens`: draws its first picture there, everybody in his place. */
export function madeAhead(easels: Easels, build: (on: Easel, backdrop: string) => World, opens: (scene: World, next: NextScene) => void) {
  let made: Made | null = null;
  /** Counts what is wanted: another fight ends what is being made for the one before it, and so does the stage that shows it. */
  let wanted = 0;
  const drop = (): void => {
    if (made === null) return;
    const { on, scene, small } = made;
    made = null;
    scene.destroy();
    easels.back(on, small, scene.own());
  };
  const start = (backdrop: string, small: boolean): void => {
    if (easels.lent()) return;
    const on = easels.take();
    try {
      made = { backdrop, on, scene: build(on, backdrop), small };
    } catch (error) {
      easels.back(on, small, [1, 1]);
      throw error;
    }
  };
  async function make(next: NextScene, wants: () => boolean): Promise<void> {
    /** Does the next piece of it once the page has a moment to spare; false where it is wanted no more. */
    const piece = async (does: () => void): Promise<boolean> => {
      await next.spare();
      if (wants()) does();
      return wants();
    };
    const { backdrop, figures } = next.scene;
    if (made !== null && made.backdrop !== backdrop && !(await piece(drop))) return;
    if (made === null && !(easels.lent() ? false : (await piece(easels.open)) && (await piece(() => start(backdrop, next.form === "phone"))))) return;
    if (made === null) return;
    const { scene } = made as Made;
    for (const { id, art } of figures) if (!scene.built(id) && !(await piece(() => void scene.stand(id, art)))) return;
    if (!(await piece(scene.ask))) return;
    for (const until = performance.now() + LINKS.most; !scene.linked() && performance.now() < until; ) {
      await new Promise((on) => setTimeout(on, LINKS.every));
      if (!wants()) return;
    }
    if (!(await piece(() => opens(scene, next)))) return;
    while (scene.linked() && scene.rehearses()) if (!(await piece(scene.rehearse))) return;
  }
  return {
    /** Makes what `next` opens with, a piece in each moment the page has to spare; null: no fight comes next. */
    ahead(next: NextScene | null): Promise<void> {
      const mine = ++wanted;
      if (next === null) return Promise.resolve(drop());
      // What fails here fails again as the fight comes, and is told there (available.ts).
      return make(next, () => mine === wanted).catch(() => void (mine === wanted && drop()));
    },
    /** What was made for a fight in this place, as far as it is; null where nothing was. */
    take(backdrop: string): Made | null {
      wanted++;
      const it = made;
      if (it === null || it.backdrop !== backdrop || it.on.renderer.getContext().isContextLost()) return drop(), null;
      made = null;
      return it;
    },
  };
}
