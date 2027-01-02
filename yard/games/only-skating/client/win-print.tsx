// A won fight, for a moment, as the graphic printed under a skateboard. The owner, 31 December 2026: "when you beat the last
// enemy, if the whole style transitioned briefly to the skate graphic colorful version!", and 2 January 2027, of EVERY FIGHT THAT IS WON, in
// every act and on both settings, and not the last one of the game alone: "okay so remember how I wanted skate graphics for when you
// win a fight?" and "it should be like the whole background redrawn in skate graphic colors, plus the beaten enemy".
//
// So each fight has one picture of its own (art/painted/wins.json): its place, and whoever is beaten in it, printed. On the blow's own
// frame it spreads out of the one who was struck over the whole page, in three or four frames; it stands; and it is scraped off as
// a graphic is, along her way, with the bare board showing for a blink at the edge of each scratch, and the painted world is under it.
// It lies over the page and takes no press; for it the page turns a fifth of a second later than it did (beats.tsx `LIES`), and a press
// goes on at once, as ever. Its picture is fetched once the
// fight's own are here, for the fight one is in alone; one that is not here yet is not missed, and the fight is won as it is painted.
// With motion off it is one still picture until the page turns.

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { quiet } from "../../../packages/shell/src/art/coming.ts";
import type { Point } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { EnemyView } from "../../../packages/core/src/index.ts";
import { FIGHTS } from "../content/keys.ts";
import type { FightLayout, Model } from "./shape.tsx";
import { encounterOf } from "./table.tsx";
import { SEEN } from "./win-seen.ts";

const PICTURES = import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/vigil/wins/*.webp", { query: "?url", import: "default", eager: true });
/** A fight's picture, by its case or its key; null for one that has none. */
export const winPicture = (fight: string): string | null => PICTURES[`../../../../art-runs/yard-only-skating/final/vigil/wins/${keyOf(fight)}.webp`] ?? null;
const keyOf = (fight: string): string => fight.replace(/_/g, "-");

/** How long it stands, ms at Normal: an ordinary fight's comes forty times in a run, a boss's has his fall under it. The last of it is the scraping, and it is off before the page turns (test/ends-wait.test.tsx). */
export const STANDS = { normal: 880, elite: 880, boss: 1300 } as const;
/** How soon it is over the whole page, and how long the scraping takes, ms; how far it has spread as it is first seen, in heights of the page. */
const SPREADS = { ms: 62, step: 21, from: 0.5, to: 4 } as const, SCRAPES = 240;
/** How much larger it is as it hits than as it stands, and how soon that is gone, ms. */
const HITS = { by: 0.07, ms: 55 } as const;
/** Its canvas is as many px wide as its picture and no more: with the picture that is 11 MB on a phone, as long as the fight is on. */
const MOST = 1536;
/** How many scratches take it off, in how many teeth each of them ends, how steep they run uphill, and how much of the page's width of bare board is seen behind each. */
const SCRATCHES = 44, TEETH = 4, UPHILL = 0.07, BOARD = { wide: 0.055, inks: ["#e0b27a", "#c99a62", "#ecc793"] } as const;

/** The same scatter for the same number. */
const roll = (n: number): number => ((s) => s - Math.floor(s))(Math.sin(n * 91.7 + 4.1) * 43758.5);
const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));

/** What the picture is at a moment: how far it has spread, in heights of the page, how much larger than the page it is drawn, and how far its scraping is, 0 to 1; null once it is off. */
export function printAt(ms: number, stands: number): { readonly spread: number; readonly large: number; readonly scraped: number } | null {
  if (ms >= stands) return null;
  return { spread: SPREADS.from + (SPREADS.to - SPREADS.from) * clamp01(ms / SPREADS.ms) ** 2, large: 1 + HITS.by * Math.exp(-ms / HITS.ms), scraped: clamp01(1 - (stands - ms) / SCRAPES) };
}

/**
 * Lays the picture on a page `w` by `h`, `large` times as large as it is to stand. As wide as the page it is cut above and below, round whoever is beaten and she (`seen`, in
 * shares of its height). On a page too wide for the two of them it is drawn smaller, and the flat inks at its sides run on to the page's.
 */
export function laidOn(picture: { readonly width: number; readonly height: number }, w: number, h: number, [from, to]: readonly [number, number], large = 1): { readonly x: number; readonly y: number; readonly w: number; readonly h: number } {
  const k = Math.max(h / picture.height, Math.min(w / picture.width, h / ((to - from) * picture.height))) * large, high = picture.height * k;
  return { x: (w - picture.width * k) / 2, y: -Math.min(high - h, Math.max(0, ((from + to) / 2) * high - h / 2)), w: picture.width * k, h: high };
}

/** Draws it so on a page `w` by `h`. `seen`: as `laidOn` has it; `at`: where the blow was; `turn`: a number of its own, so that no two spread and come off alike. */
function draws(pen: CanvasRenderingContext2D, picture: CanvasImageSource & { readonly width: number; readonly height: number }, w: number, h: number, seen: readonly [number, number], at: Point, turn: number, now: NonNullable<ReturnType<typeof printAt>>): void {
  pen.globalAlpha = 1;
  pen.clearRect(0, 0, w, h);
  pen.save();
  // Out of him in teeth, as a thing bursts, with the graphic's own line round it.
  const star = new Path2D(), teeth = 13, far = now.spread * h;
  for (let i = 0; i < teeth * 2; i++) {
    const a = ((i + turn * 2) / (teeth * 2)) * Math.PI * 2, r = far * (i % 2 ? 0.62 : 0.9 + 0.35 * roll(i + turn * 9));
    star.lineTo(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r);
  }
  star.closePath();
  const all = now.spread >= SPREADS.to;
  if (!all) pen.clip(star);
  const on = laidOn(picture, w, h, seen, now.large);
  if (on.x > 0) for (const [edge, x] of [[1, 0], [picture.width - 2, w - on.x - 1]] as const) pen.drawImage(picture, edge, 0, 1, picture.height, x, on.y, on.x + 1, on.h);
  pen.drawImage(picture, on.x, on.y, on.w, on.h);
  pen.restore();
  if (!all) {
    pen.lineWidth = h * 0.022;
    pen.lineJoin = "round";
    pen.strokeStyle = "#141112";
    pen.stroke(star);
  }
  if (now.scraped <= 0) return;
  for (let i = 0, y = -UPHILL * w; i < SCRATCHES; i++) {
    const high = ((h + 2 * UPHILL * w) / SCRATCHES) * (0.35 + 1.3 * roll(i + turn * 31)), begins = 0.5 * roll(i * 3 + turn * 17), x = clamp01((now.scraped - begins) / 0.5) * w * (1 + 5 * BOARD.wide);
    // Up to there it is off, in teeth as uneven as grit leaves them, some of them long and fine.
    const band = (to: number, seed: number): void => {
      pen.beginPath();
      pen.moveTo(-9, y + UPHILL * w);
      for (let t = 0; t <= TEETH * 2; t++) {
        const far = to - w * (t % 2 ? 0.004 + 0.02 * roll(t + seed) : 0.05 * roll(t * 5 + seed) ** 2);
        pen.lineTo(far, y + UPHILL * (w - far) + (high * t) / (TEETH * 2) + (t === TEETH * 2 ? 1 : 0));
      }
      pen.lineTo(-9, y + UPHILL * w + high + 1);
      pen.fill();
    };
    if (x > 0) {
      pen.fillStyle = BOARD.inks[i % BOARD.inks.length]!;
      band(x, i * 7);
      pen.globalCompositeOperation = "destination-out";
      band(x - w * BOARD.wide * (0.2 + 1.1 * roll(i + 130)), i * 7 + 3);
      pen.globalCompositeOperation = "source-over";
    }
    y += high;
  }
}

const OVER: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: "calc(var(--z-flight) + 3)", pointerEvents: "none" };
/** Gives the canvas as many px as the screen has, for a page that is laid out larger or smaller than it is shown; answers with how many there are to one of the page's. */
function fits(el: HTMLCanvasElement): number {
  const px = Math.min(el.getBoundingClientRect().width * devicePixelRatio, MOST) / (el.clientWidth || 1), [w, h] = [Math.round(el.clientWidth * px), Math.round(el.clientHeight * px)];
  if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h];
  return px;
}

/** What stands over every page is not in the picture as long as it is whole, and can be pressed all the same. */
const ALONE = `body:has([data-region="win-print"][data-on]) :is([data-region="corner"], [data-region="run-bar"]) { opacity: 0; }`;
let prints = 0;

/**
 * Whether the blow that wins the fight has landed on the page: on its own frame (`Ends`), and where nobody's blow did it, or nothing moves, as the last
 * of them has no health left. One whose last foe went off on his own legs beat nobody.
 */
export const isWon = (m: Pick<Model, "ends" | "obs" | "view">): boolean => m.ends?.how === "won" || (m.obs !== null && encounterOf(m.obs) === null && m.obs.run.hp > 0 && ((all) => all.length > 0 && all.every((e) => e.hp <= 0))(m.view?.encounter?.enemies ?? []));
/** The middle of whoever stands furthest to the right of them, px of the page: whoever falls last. Null once nobody stands. */
export const lastOf = (foes: readonly Pick<EnemyView, "uid">[], l: FightLayout): Point | null => ((f) => (f === undefined ? null : { x: f.feet.x, y: f.feet.y - f.height / 2 }))(l.foes.findLast((f) => foes.some((e) => e.uid === f.uid)));

/** `fight`: its case. `won`: `isWon`. `at`: `lastOf`. */
export function WinPrint({ fight, won: beaten, at }: { readonly fight: string; readonly won: boolean; readonly at: Point | null }) {
  const { speed, motion } = useSnap().shell.settings, still = levelOf(motion) === "off", url = winPicture(fight);
  const canvas = useRef<HTMLCanvasElement>(null), picture = useRef<ImageBitmap | null>(null), blow = useRef<Point | null>(null);
  // Once it is won it stays so, whatever is taken off the page after that, until somebody stands there again: a turn taken back, or another fight.
  const over = useRef(false);
  if (beaten) over.current = true;
  else if (at !== null) over.current = false;
  const won = over.current;
  if (at !== null && !won) blow.current = at;
  useEffect(() => {
    if (url === null || sparing()) return;
    let here = true;
    void quiet().then(async () => {
      if (!here) return;
      const img = await createImageBitmap(await (await fetch(url)).blob()), el = canvas.current, pen = el?.getContext("2d");
      if (!here || el === null || pen == null) return img.close();
      // It is unpacked, and drawn once where nobody sees it: on the blow nothing is left to do but to show it.
      fits(el);
      pen.globalAlpha = 0.004;
      pen.drawImage(img, 0, 0, el.width, el.height);
      picture.current = img;
    }).catch(() => undefined);
    return () => {
      here = false;
      picture.current?.close();
      picture.current = null;
    };
  }, [url]);
  useLayoutEffect(() => {
    const el = canvas.current, img = picture.current, pen = won && img !== null ? el?.getContext("2d") : null;
    if (el === null || img === null || pen == null) return;
    const px = fits(el);
    const from = blow.current ?? { x: el.clientWidth * 0.6, y: el.clientHeight * 0.4 }, struck = { x: from.x * px, y: from.y * px }, seen = SEEN[keyOf(fight)] ?? [0, 1], turn = (++prints * 0.618) % 1;
    const stands = STANDS[FIGHTS[keyOf(fight)]?.tier as keyof typeof STANDS] ?? STANDS.normal, pace = speedFactor[speed] || 1;
    const off = (): void => {
      pen.clearRect(0, 0, el.width, el.height);
      delete el.dataset["on"];
    };
    el.dataset["on"] = "";
    if (still) return draws(pen, img, el.width, el.height, seen, struck, turn, { spread: SPREADS.to, large: 1, scraped: 0 });
    let frame = 0, was = performance.now(), ms = 0;
    const draw = (): void => {
      // The picture after the blow takes a slow machine long, and the spreading is seen all the same: until it is over the page no picture of it is left out.
      const t = performance.now(), past = (t - was) / pace;
      ms += ms < SPREADS.ms ? Math.min(past, SPREADS.step) : past;
      was = t;
      const now = printAt(ms, stands);
      if (now === null) return off();
      draws(pen, img, el.width, el.height, seen, struck, turn, now);
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      off();
    };
  }, [won]);
  return url === null ? null : (
    <>
      <style>{ALONE}</style>
      <canvas ref={canvas} width={0} height={0} data-region="win-print" aria-hidden="true" style={OVER} />
    </>
  );
}
