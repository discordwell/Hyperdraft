/** The light that falls through the glass onto the stone and the table: painted very small, spread wide, and changed only
 *  when something is lit or goes dark. */
import { useEffect, useRef } from 'react';
import { baked, bake, type Job } from './bake';
import { beds, type Box, type Layout } from './layout';
import { jobOf, useScale } from './Pane';
import { known, type Hearthstone } from './types';

const SMALL = 14; // units in one pixel of it

export function Light({ l, board }: { l: Layout; board: Hearthstone }) {
  const own = useRef<HTMLCanvasElement>(null), k = useScale();
  useEffect(() => {
    const sheet = own.current;
    if (!sheet) return;
    const mine = board.active === 'you';
    const all: { job: Job; box: Box; much: number }[] = [];
    const put = (job: Job, box: Box, much: number) => all.push({ job, box, much });
    for (const who of ['you', 'foe'] as const) {
      const side = board[who], edge = who === 'you' ? 'warm' as const : 'cool' as const, now = board.active === who, hero = board.cards[side.hero];
      put({ what: 'field', whose: who, w: l.half[who].w, h: l.half[who].h, k, rise: who === 'foe' ? l.window.rise : 0, quarry: l.quarry }, l.half[who], now ? 0.8 : 0.35);
      if (hero) put(jobOf(hero.art, 'hero', edge, k, [l.hero[who].w, l.hero[who].h]), l.hero[who], now ? 1 : 0.45);
      const step = Math.min(l.pane[0] + 20, l.window.w / Math.max(1, side.minions.length)), middle = l.window.x + l.window.w / 2;
      side.minions.forEach((id, i) => {
        const c = board.cards[id];
        if (known(c)) put(jobOf(c.art, 'pane', edge, k, l.pane), { x: middle + (i - (side.minions.length - 1) / 2) * step - l.pane[0] / 2, y: l.half[who].y + 12, w: l.pane[0], h: l.pane[1] }, c.can_attack ? 1 : 0.35);
      });
      const lit = now ? Math.min(side.stones - side.dim_now, side.mana - 1) : side.stones - side.dim_next, places = beds(l.trough[who], side.stones_max), [w, h] = l.trough[who].bed;
      side.hearth.forEach((id, i) => {
        const c = board.cards[id];
        if (i < lit && places[i] && known(c)) put(jobOf(c.art, 'stone', edge, k, [w, h]), { x: l.trough[who].x + places[i][0] - w / 2, y: l.trough[who].y + places[i][1] - h / 2, w, h }, 1);
      });
    }
    const W = Math.ceil(l.W / SMALL), H = Math.ceil(l.H / SMALL);
    let live = true;
    const draw = () => {
      if (!live) return;
      sheet.width = W;
      sheet.height = H;
      const x = sheet.getContext('2d');
      if (!x) return;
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
        x.transform(1, 0, mine ? -0.22 : 0.22, 1, mine ? l.H * 0.18 : -l.H * 0.18, 0);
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
  }, [board, l, k]);
  return <canvas ref={own} className="hs-light" aria-hidden />;
}
