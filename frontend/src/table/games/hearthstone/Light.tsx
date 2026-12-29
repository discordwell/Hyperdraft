/** The wall, and the light that falls through the glass onto its stone and onto the table. The light is painted very small and
 *  spread wide, into the wall's own picture, and only when something is lit or goes dark: laid over it by the page it would be
 *  blended anew for every flicker of the fire. */
import { useEffect, useRef } from 'react';
import { still } from '../../kit/motion';
import { bake, baked, useBaked, type Job } from './bake';
import { beds, type Box, type Layout } from './layout';
import { jobOf, useScale } from './Pane';
import { field, room } from './stage';
import { arrived, known, type Hearthstone } from './types';

const SMALL = 14; // units in one pixel of the light
const DEPTH = 0.5, COLOUR = 1.7;

interface Ray {
  job: Job;
  box: Box;
  much: number;
}

/** Every piece of glass that throws light, where it stands, and how much of the day comes through it. */
function rays(l: Layout, board: Hearthstone, k: number): Ray[] {
  const all: Ray[] = [], put = (job: Job, box: Box, much: number) => all.push({ job, box, much });
  for (const who of ['you', 'foe'] as const) {
    const side = board[who], edge = who === 'you' ? 'warm' as const : 'cool' as const, now = board.active === who, hero = board.cards[side.hero];
    put(field(l, who, k, known(hero) ? hero.art : null), l.half[who], now ? 0.8 : 0.35);
    if (hero) put(jobOf(hero.art, 'hero', edge, k, [l.hero[who].w, l.hero[who].h]), l.hero[who], now ? 1 : 0.45);
    const step = Math.min(l.pane[0] + 20, l.window.w / Math.max(1, side.minions.length)), middle = l.window.x + l.window.w / 2;
    side.minions.forEach((id, i) => {
      const c = board.cards[id];
      if (known(c)) put(jobOf(c.art, 'pane', edge, k, l.pane), { x: middle + (i - (side.minions.length - 1) / 2) * step - l.pane[0] / 2, y: l.half[who].y + 12, w: l.pane[0], h: l.pane[1] }, c.can_attack ? 1 : arrived(board, who, c) ? 0.74 : 0.35);
    });
    const lit = now ? Math.min(side.stones - side.dim_now, side.mana - 1) : side.stones - side.dim_next, places = beds(l.trough[who], side.stones_max), [w, h] = l.trough[who].bed;
    side.hearth.forEach((id, i) => {
      const c = board.cards[id];
      if (i < lit && places[i] && known(c)) put(jobOf(c.art, 'stone', edge, k, [w, h]), { x: l.trough[who].x + places[i][0] - w / 2, y: l.trough[who].y + places[i][1] - h / 2, w, h }, 1);
    });
  }
  return all;
}

function light(all: Ray[], l: Layout, leans: number): HTMLCanvasElement | null {
  const sheet = document.createElement('canvas');
  sheet.width = Math.ceil(l.W / SMALL);
  sheet.height = Math.ceil(l.H / SMALL);
  const x = sheet.getContext('2d', { willReadFrequently: true });
  if (!x) return null;
  x.scale(1 / SMALL, 1 / SMALL);
  x.imageSmoothingQuality = 'high';
  for (const { job, box, much } of all) {
    const small = baked(job)?.small;
    if (!small) continue;
    x.globalAlpha = much;
    x.drawImage(small, box.x, box.y, box.w, box.h);
    // On the table it lies long, and leans away from the sun.
    x.save();
    x.globalAlpha = much * 0.8;
    x.beginPath();
    x.rect(0, l.table, l.W, l.H);
    x.clip();
    x.transform(1, 0, leans * -0.22, 1, leans * l.H * 0.18, 0);
    x.scale(1, -1);
    x.drawImage(small, box.x, -(l.table + (l.table - box.y) * 0.36), box.w, box.h * 0.36);
    x.restore();
  }
  x.globalAlpha = 1;
  const { x: kx, y: ky, w: kw, h: kh } = l.kiln, glow = x.createRadialGradient(kx + kw / 2, ky + kh * 0.66, 0, kx + kw / 2, ky + kh * 0.66, kw * 0.75);
  glow.addColorStop(0, 'rgba(255,146,52,.95)');
  glow.addColorStop(1, 'rgba(255,110,30,0)');
  x.fillStyle = glow;
  x.fillRect(kx - kw, ky - kh, kw * 3, kh * 3);
  const seen = x.getImageData(0, 0, sheet.width, sheet.height), d = seen.data;
  for (let i = 0; i < d.length; i += 4) {
    const grey = 0.213 * d[i] + 0.715 * d[i + 1] + 0.072 * d[i + 2];
    for (let j = 0; j < 3; j++) d[i + j] = grey + (d[i + j] - grey) * COLOUR;
  }
  x.putImageData(seen, 0, 0);
  return sheet;
}

export function Wall({ l, board }: { l: Layout; board: Hearthstone }) {
  const own = useRef<HTMLCanvasElement>(null), old = useRef<HTMLCanvasElement>(null), k = useScale();
  const stone = useBaked(room(l))?.on;
  const all = rays(l, board, k), leans = board.active === 'you' ? 1 : -1, lit = JSON.stringify([all, leans]);
  useEffect(() => {
    const sheet = own.current;
    if (!sheet || !stone) return;
    // The light it had goes slowly, and lies over the new one until then.
    const was = old.current;
    if (was?.animate && !still() && sheet.dataset.lit && sheet.width === stone.width) {
      was.width = sheet.width;
      was.height = sheet.height;
      was.getContext('2d')?.drawImage(sheet, 0, 0);
      const fades = was.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 460, easing: 'ease-in-out', fill: 'forwards' });
      fades.onfinish = () => { was.width = 0; };
    }
    sheet.width = stone.width;
    sheet.height = stone.height;
    const x = sheet.getContext('2d');
    if (!x) return;
    let live = true;
    const draw = () => {
      if (!live) return;
      x.globalCompositeOperation = 'source-over';
      x.globalAlpha = 1;
      x.drawImage(stone, 0, 0);
      const falls = light(all, l, leans);
      if (!falls) return;
      x.globalCompositeOperation = 'hard-light';
      x.globalAlpha = DEPTH;
      x.imageSmoothingQuality = 'high';
      x.drawImage(falls, 0, 0, sheet.width, sheet.height);
      sheet.dataset.lit = '';
    };
    draw();
    let waiting = 0;
    for (const { job } of all) {
      if (baked(job) !== undefined) continue;
      waiting++;
      void bake(job).then(() => --waiting % 6 === 0 && draw());
    }
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lit, l, stone]);
  return (
    <>
      <canvas ref={own} className="hs-wall" aria-hidden />
      <canvas ref={old} width={0} height={0} className="hs-wall" aria-hidden />
    </>
  );
}
