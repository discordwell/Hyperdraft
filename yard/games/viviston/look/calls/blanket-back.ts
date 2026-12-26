// The Sentry Again: he sleeps at his post in the blankets that were left him, and beside him his ship stands on its tail, the first of a row that shuts the way. His ship is pushed aside, softly; or a container is set down for the lance he has to spare.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, type G, hung, placed } from './call.ts';

/** In dots of the ship: how large one is; the end it stands on, where a hand pushes it, half as thick as it is there, and its two engines. The row: from one to the next, and how many. */
const SHIP = { k: 0.6, foot: [1128, 68], push: [560, 68], thick: 60, fires: [[1190, 38], [1190, 98]], lean: 0.27 } as const, ROW = { next: 146, many: 5 } as const, UP = Math.PI / 2;
/** The spare lance, upright too: where a dot of it lies from the foot of his ship, and how large one is. */
const LANCE = { at: [92, -330], k: 0.86, mid: [253, 10] } as const;
export const blanketBack: Call = {
  pictures: () => ['sentry', 'lance', 'fire'],
  hears: [{ at: 1500, say: () => sound.sleeper() }],
  desk: { mid: [975, 800], unit: 1, who: { cut: 'who-sentry', at: [1106, 232, 634], whole: 844 }, her: (box) => ({ ...lies(box), x: 478, y: box.size.h * 0.706, w: 780 }), words: 760, answers: { dark: { at: [62, 238, 380], thing: [926, 130, 100, 430, 0] }, coat: { at: [474, 238, 400], thing: [1040, 236, 52, 440, 0] } } },
  phone: { mid: [528, 352], unit: 0.43, who: { cut: 'who-sentry', at: [584, 74, 304], whole: 844 }, her: (box) => ({ ...lies(box), x: 258, y: box.size.h * 0.66, w: 360 }), words: 470, answers: { dark: { at: [14, 112, 204], thing: [506, 62, 44, 190, 0] }, coat: { at: [236, 112, 256], thing: [556, 112, 24, 190, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const pushed = moved?.id === 'dark' ? moved : null, buys = moved?.id === 'coat' ? moved : null, k = SHIP.k * unit;
    // They stand there already, and put their engines down one after another; his own rocks on its tail.
    const own = placed(mid, UP + 0.006 * Math.sin(now * 0.7), k, SHIP.foot), push = own(...SHIP.push), long = Math.hypot(push.x - mid.x, push.y - mid.y), leans = pushed === null ? 0 : Math.max(-0.05, Math.min(SHIP.lean, (pushed.at.x - push.x) / long)), turn = UP + leans + 0.006 * Math.sin(now * 0.7) + 0.02 * rings(1, 900, pushed?.done ?? 0, 1.5), r = SHIP.thick * k;
    const ship = (g: G, art: (name: string) => CanvasImageSource, at: Spot, way: number, lit: number, burns: number, seen = 1): void => hung(g, at, way, k, SHIP.foot, () => {
      g.filter = 'none'; SHIP.fires.forEach(([x, y], i) => { const l = 210 * burns * (1 + 0.1 * Math.sin(now * 19 + 2 * i) + 0.07 * Math.sin(now * 37 + i)); g.globalAlpha = seen * Math.min(1, 0.35 + burns); g.drawImage(art('fire'), x, y - 27, l, 54); }); g.globalAlpha = seen;
      g.filter = `brightness(${lit.toFixed(2)})`; g.drawImage(art('sentry'), 0, 0); g.filter = 'none'; g.globalAlpha = 1;
    });
    const low = (i: number): number => mix(1, 0.2, soft(AT.stands + 110 * i, AT.stands + 110 * i + 420, t)), dark = inked ? 1 : mix(0.12, 1, soft(0, 620, t)), tip = own(SHIP.foot[0], 0).x - mid.x;
    return {
      hands: [], beside: true,
      deeds: { dark: { takes: 'thing', from: push, r, faces: 0, to: { x: push.x + Math.sin(SHIP.lean) * long, y: push.y + (1 - Math.cos(SHIP.lean)) * long }, ms: 900, rests: 360, heavy: 170, heard: 'iron' }, coat: { takes: 'box', to: { x: mid.x - tip - 116 * unit, y: mid.y - (unit < 0.6 ? 244 : 268) * unit }, turn: 0.04, wide: 128 * unit, ms: 540, rests: 460 } },
      behind(g, art) { for (let i = ROW.many - 1; i > 0; i--) ship(g, art, { x: mid.x + ROW.next * i * unit, y: mid.y + (14 * (i % 2) - 6) * unit }, UP + 0.004 * Math.sin(now * 0.5 + i), inked ? 1 : 0.34 * dark, 0.7 * low(i), inked ? 0.55 : 1); },
      draw(g, art, _web, near) {
        ship(g, art, mid, turn, dark * (1 + 0.16 * near('dark')), low(0));
        const come = comes(300, 900, t), at = { x: mid.x + (LANCE.at[0] + 5 * Math.sin(now * 0.4)) * unit, y: mid.y + (LANCE.at[1] + 40 * (1 - come)) * unit }, middle: P = [...LANCE.mid]; g.globalAlpha = come;
        g.filter = `brightness(${(dark * (1 + 0.5 * Math.max(near('coat'), buys?.go ?? 0))).toFixed(2)})`; hung(g, at, UP + 0.03 + 0.02 * Math.sin(now * 0.31), LANCE.k * unit, middle, () => g.drawImage(art('lance'), 0, 0)); g.filter = 'none'; g.globalAlpha = 1;
      },
    };
  },
};
