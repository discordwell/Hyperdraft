// The title's picture: Scuff on her board, over the city, in 3D and alive. She rolls along the oldest rail and every
// second or so does a trick, each one the fight's own (tricks.ts), its sparks and its swoosh with it.

import { useEffect, useRef, useState } from 'react';
import { Group } from 'three';
import { useDesignBox } from '../../../../packages/shell/src/app/box.ts';
import { WAITS } from '../../../../packages/shell/src/app/turn.ts';
import type { Clock } from '../../../../packages/shell/src/game.ts';
import { unavailable } from '../../../../packages/shell/src/cinema/available.ts';
import { world, type Cinema } from '../../../../packages/shell/src/cinema/scene.tsx';
import type { Act } from '../../../../packages/shell/src/stage/director.ts';
import { graphicsOf } from '../../../../packages/shell/src/stage/graphics.ts';
import { GOLDEN, TITLE_STILL } from '../shape.tsx';
import { lampAt } from './lamp.ts';
import { trickFor } from './plays.ts';
import { vigil } from './theatre.tsx';

/** The title's set: the look's, seen from a camera that sways a little, so the near stone slides over the far spires. */
const set: Cinema = {
  ...vigil,
  // The shell calls whoever rides here its hero: she is the one of the fights, in the body and the light she has there.
  makeCast: (key) => vigil.makeCast(key.replace(/^hero/, 'player')),
  titleLit: lampAt('title'),
  makeWorld(name, title) {
    const { root, animate } = vigil.makeWorld(name, title);
    return { root, animate(time) { root.position.x = -.9 * Math.sin(time * .16); animate(time); } };
  },
};

/** Her alone in the picture's first frame, on nothing: what stands on the page until the picture does (final/vigil/char.player.title, by render/page.ts). The city is built all the same, for the light and the bodies are of its time. */
export function drawStill(canvas: HTMLCanvasElement): void {
  const scene = world(canvas, { ...set, over: true, makeWorld: (...place) => { set.makeWorld(...place); return { root: new Group(), animate() {} }; } }, 'title', true), { high, x, wheels } = TITLE_STILL, tall = 5 / high;
  scene.size();
  scene.place('hero', 'hero', scene.camera.right * (2 * x - 1), 2.5 - 5 * wheels + tall * .5, tall, 0, 0, 0, 0, 1, 1, null);
  scene.draw(0);
}

/** What she does on the title, in this order and round again, by the cards' names; between two she rolls. */
export const SHOW = ['kickflip', 'long_rail', 'three_sixty', 'indy', 'laser_flip', 'darkslide', 'nine_hundred', 'handplant'] as const;
/** How long she rolls before each, in ms. */
const ROLLS = 1300;

/** How long the picture takes to come up over the still of her, in ms; she stands in the still's own stride until all of it is seen, and the still goes only then. */
export const FADE = 160;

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

/** She rides out of the picture to the right: she pushes off, and from then on goes faster and faster. */
export const LEAVES = { push: 120, ms: 540, by: 'bomb_the_hill' } as const;
/** So long into it, how far she is on her way out, 0 to 1; a little back as she pushes off. */
const outAt = (ms: number): number => {
  const pushed = Math.min(1, ms / LEAVES.push), rode = Math.max(0, ms - LEAVES.push) / (LEAVES.ms - LEAVES.push);
  return -.035 * Math.sin(Math.PI * pushed) + rode ** 1.8;
};

/** Where she rides: her middle as a share of the picture's width, her wheels and her height as shares of its height. */
export type Place = { readonly x: number; readonly wheels: number; readonly tall: number };

/**
 * The picture, filling the box it stands in. `still`: one picture of her rolling, for a page with motion off. The page
 * is painted before the city is built, so its words and its buttons never wait for it, and the picture comes up behind
 * them.
 */
export function CoverPicture(props: {
  readonly still: boolean;
  /** She rides the golden board (../done.ts). */
  readonly golden: boolean;
  readonly at: Place;
  readonly clock: Clock;
  /** When she began to ride out of it, on the clock, and what its times are multiplied by; null while she stays. */
  readonly leaves?: { readonly began: number; readonly pace: number } | null;
  /** It stands: what stood in its place may go. */
  readonly onUp?: () => void;
  /** She begins a trick of her show, by its card's name; or she is down again and rolls (null). */
  readonly onTrick?: (slug: string | null) => void;
}) {
  const surface = useRef<HTMLCanvasElement>(null);
  const [up, setUp] = useState(false);
  const box = useDesignBox();
  const scale = box?.scale ?? 1, form = box?.form ?? 'desk';
  const now = { scale, form, at: props.at, leaves: props.leaves ?? null, onUp: props.onUp, onTrick: props.onTrick };
  const laid = useRef(now);
  laid.current = now;
  const again = useRef<() => void>(() => {});
  const { still, golden, clock } = props;
  useEffect(() => {
    const canvas = surface.current;
    if (canvas === null || unavailable()) return;
    let stop = (): void => {};
    const build = (): void => {
      let scene: ReturnType<typeof world>;
      try { scene = world(canvas, set, 'title', true); } catch { return; }
      let on = true, last = -100, doing: string | null = null, start: number | null = null;
      const draw = (): void => {
        const { scale, form, at, leaves } = laid.current, ms = still || start === null ? 0 : clock.now() - start, tall = 5 * at.tall;
        // She goes when she is asked to, whatever she was in the middle of (theatre.tsx `skating` takes her from there).
        const gone = leaves === null ? null : Math.min(LEAVES.ms, (clock.now() - leaves.began) / leaves.pace);
        const act = still ? null : gone === null ? showAt(ms) : { name: LEAVES.by, began: leaves!.began - (start ?? leaves!.began), at: .5 * gone / LEAVES.ms, to: null, blows: { landed: 0, of: 0, next: 0 } };
        const x = at.x + (1.3 - at.x) * (gone === null ? 0 : outAt(gone));
        scene.size(scale, form);
        scene.place('hero', golden ? `hero~${GOLDEN}` : 'hero', scene.camera.right * (2 * x - 1), 2.5 - 5 * at.wheels + tall * .5, tall, ms / 1000, 0, 0, 0, 1, 1, act);
        scene.draw(ms / 1000);
        last = clock.now();
        const does = gone === null ? act?.name ?? null : LEAVES.by;
        if (does !== doing) { doing = does; if (gone === null) laid.current.onTrick?.(does); }
      };
      draw();
      setUp(true);
      // Regression (the owner, 2026-12-24): the still went as this came up out of nothing, and for as long as a slow page took for that nobody stood there.
      const seen = (frames: number): void => {
        wait = requestAnimationFrame(() => {
          if (frames < 2 || getComputedStyle(canvas).opacity !== '1') return seen(frames + 1);
          start = clock.now();
          laid.current.onUp?.();
        });
      };
      seen(0);
      again.current = draw;
      const sized = new ResizeObserver(draw);
      sized.observe(canvas);
      const graphics = graphicsOf(canvas, clock, draw);
      if (!still) clock.loop(() => {
        if (on && !graphics.gone() && clock.now() - last >= (laid.current.leaves === null ? 32 : 15)) draw();
        return on;
      });
      stop = () => { on = false; again.current = () => {}; sized.disconnect(); graphics.stop(); scene.destroy(); };
    };
    // Two frames on, the page has been painted. A page she has left stands there only until the next one can, or until the browser has its picture (app/turn.ts): its own place, begun then, would hold the next one up for as long as it takes to build.
    const { documentElement: root } = document;
    const left = (): boolean => root.hasAttribute(WAITS) || root.dataset['goesTo'] !== undefined;
    const stays = new MutationObserver(() => { if (!left()) { stays.disconnect(); wait = requestAnimationFrame(unlessLeft); } });
    const unlessLeft = (): void => { if (left()) stays.observe(root, { attributes: true, attributeFilter: [WAITS, 'data-goes-to'] }); else build(); };
    let wait = requestAnimationFrame(() => { wait = requestAnimationFrame(unlessLeft); });
    return () => { cancelAnimationFrame(wait); stays.disconnect(); stop(); };
  }, [still, golden, clock]);
  // A new scale or form leaves the canvas's own size as it was, so no resize is seen: drawn again at its resolution.
  useEffect(() => { again.current(); }, [scale, form]);
  return <canvas ref={surface} aria-hidden="true" data-cinema="title" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none', opacity: up ? 1 : 0, transition: still ? undefined : `opacity ${FADE}ms linear` }} />;
}
