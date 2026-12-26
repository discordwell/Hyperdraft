// The grown body behind the seam (`client/ship.ts`): what she is told and asked there, in the words of `index.ts`.
import type { Answers, HerBody } from '../client/ship.ts';
import { dims } from './dead.ts';

/** She takes this much of the window's width when she is seen whole at a zoom of 1. */
const WHOLE = 0.86;

/** What she is drawn on now: her arms grow out of what is seen there. */
let drawn: HTMLCanvasElement | null = null;
/** What makes her is large, and only this body needs it: it comes as she is prepared. */
let by: typeof import('./index.ts') | null = null, arms: typeof import('../client/fight/arms.ts') | null = null;

export const grown: HerBody = {
  high: 0.37,
  // Late in a run her fins stand higher than her arms hang.
  rise: (far) => 0.05 * Math.min(1, Math.max(0, (far - 0.35) / 0.25)),
  arms(host) { if (arms === null) throw new Error('her arms have not been prepared'); return arms.makeArms(host, () => (drawn?.isConnected === true ? drawn : null)); },
  async prepare() { [by, arms] = await Promise.all([import('./index.ts'), import('../client/fight/arms.ts')]); await by.prepare(); },
  make(host, { still, quality }) {
    if (by === null) throw new Error('she has not been prepared'); const ship = by.createShip(host, { bare: true, still, quality }), canvas = host.lastElementChild as HTMLCanvasElement; drawn = canvas;
    const place: Answers['place'] = (id, level) => { const at = ship.place(id, level); return at.r === 0 ? null : at; };
    return {
      place, under: ship.under, pick: ship.pick, paint: ship.paint,
      coming: () => canvas.dataset['her'] === 'coming', canvas: () => canvas, /* she has no doors */ falls: () => Infinity, grown: () => 1,
      async tell({ parts, wounds, hang, view, struck, beats, handled, gapes, dead }) {
        if (view !== undefined) {
          const x = view.at.x / innerWidth - 0.5, y = view.at.y / innerHeight - 0.5;
          ship.view(view.is === 'whole' ? { from: 'side', zoom: view.long / innerWidth / WHOLE, turn: 0, x, y } : { from: 'close', part: view.part, zoom: view.near, most: view.most, turn: 0, x, y });
        }
        for (const [rib, open] of Object.entries(wounds ?? {})) ship.wound(Number(rib), open);
        if (hang !== undefined) ship.arms(hang);
        if (beats === true) ship.beat();
        if (handled !== undefined) ship.handle(handled.box, handled.out, handled.roll);
        if (gapes !== undefined) ship.gape(gapes);
        if (struck === null) ship.lies(); else if (struck !== undefined) ship.hit(struck.at, struck.harm, struck.room);
        if (dead !== undefined) { ship.dies(dead); dims(canvas, dead, still); }
        if (parts !== undefined) await ship.set([...parts]);
      },
    };
  },
};
