// The title's picture: Scuff on her board, over the city, in 3D and alive. She rolls along the oldest rail and every
// second or so does a trick, each one the fight's own (tricks.ts), its sparks and its swoosh with it.

import { useEffect, useRef, useState } from 'react';
import { useDesignBox } from '../../../../packages/shell/src/app/box.ts';
import type { Clock } from '../../../../packages/shell/src/game.ts';
import { unavailable } from '../../../../packages/shell/src/cinema/available.ts';
import { world, type Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Act } from '../../../../packages/shell/src/stage/director.ts';
import { graphicsOf } from '../../../../packages/shell/src/stage/graphics.ts';
import { trickFor } from './plays.ts';
import { vigil } from './theatre.tsx';

/** The title's set: the look's, seen from a camera that sways a little, so the near stone slides over the far spires. */
const set: Cinema = {
  ...vigil,
  makeWorld(name, title) {
    const { root, animate } = vigil.makeWorld(name, title);
    return { root, animate(time) { root.position.x = -.9 * Math.sin(time * .16); animate(time); } };
  },
};

/** What she does on the title, in this order and round again, by the cards' names; between two she rolls. */
export const SHOW = ['kickflip', 'long_rail', 'three_sixty', 'indy', 'laser_flip', 'darkslide', 'nine_hundred', 'handplant'] as const;
/** How long she rolls before each, in ms. */
const ROLLS = 1300;

/** The trick she is in the middle of, so long into the show; null while she rolls. */
export function showAt(ms: number): Act | null {
  const long = SHOW.reduce((n, slug) => n + ROLLS + trickFor(slug).ms, 0);
  let began = Math.floor(ms / long) * long;
  for (const name of SHOW) {
    began += ROLLS;
    const takes = trickFor(name).ms;
    if (ms < began) return null;
    if (ms < began + takes) return { name, began, at: (ms - began) / takes, to: null, blows: { landed: 0, of: 0, next: 0 } };
    began += takes;
  }
  return null;
}

/** Where she rides: her middle as a share of the picture's width, her wheels and her height as shares of its height. */
export type Place = { readonly x: number; readonly wheels: number; readonly tall: number };

/**
 * The picture, filling the box it stands in. `still`: one picture of her rolling, for a page with motion off. The page
 * is painted before the city is built, so its words and its buttons never wait for it, and the picture comes up behind
 * them.
 */
export function CoverPicture(props: { readonly still: boolean; readonly at: Place; readonly clock: Clock }) {
  const surface = useRef<HTMLCanvasElement>(null);
  const [up, setUp] = useState(false);
  const box = useDesignBox();
  const scale = box?.scale ?? 1, form = box?.form ?? 'desk';
  const laid = useRef({ scale, form, at: props.at });
  laid.current = { scale, form, at: props.at };
  const again = useRef<() => void>(() => {});
  const { still, clock } = props;
  useEffect(() => {
    const canvas = surface.current;
    if (canvas === null || unavailable()) return;
    let stop = (): void => {};
    const build = (): void => {
      let scene: ReturnType<typeof world>;
      try { scene = world(canvas, set, 'title', true); } catch { return; }
      const start = clock.now();
      let on = true, last = -100;
      const draw = (): void => {
        const { scale, form, at } = laid.current, ms = still ? 0 : clock.now() - start, tall = 5 * at.tall;
        scene.size(scale, form);
        scene.place('hero', 'hero', scene.camera.right * (2 * at.x - 1), 2.5 - 5 * at.wheels + tall * .5, tall, ms / 1000, 0, 0, 0, 1, 1, still ? null : showAt(ms));
        scene.draw(ms / 1000);
        last = clock.now();
      };
      draw();
      setUp(true);
      again.current = draw;
      const sized = new ResizeObserver(draw);
      sized.observe(canvas);
      const graphics = graphicsOf(canvas, clock, draw);
      if (!still) clock.loop(() => {
        if (on && !graphics.gone() && clock.now() - last >= 32) draw();
        return on;
      });
      stop = () => { on = false; again.current = () => {}; sized.disconnect(); graphics.stop(); scene.destroy(); };
    };
    // Two frames on, the page has been painted.
    let wait = requestAnimationFrame(() => { wait = requestAnimationFrame(build); });
    return () => { cancelAnimationFrame(wait); stop(); };
  }, [still, clock]);
  // A new scale or form leaves the canvas's own size as it was, so no resize is seen: drawn again at its resolution.
  useEffect(() => { again.current(); }, [scale, form]);
  return <canvas ref={surface} aria-hidden="true" data-cinema="title" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none', opacity: up ? 1 : 0, transition: still ? undefined : 'opacity 700ms ease-out' }} />;
}
