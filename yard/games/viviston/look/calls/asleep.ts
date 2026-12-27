// The Sleeping Sentry: his ship drifts over her, cold and shut but for its lance, and she has it in her hand. He does not wake, whatever she does.
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { inked } from '../dress.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, hairline, hung, placed } from './call.ts';

/** In dots of the ship: its size, how large a dot is, where a hand of hers lies on it, half as thick as it is there; where his deck is free, and the seam that is lit. */
const SHIP = { w: 1204, h: 136, k: 0.72, hold: [640, 68], thick: 62, deck: [inked ? 530 : 850, 10] } as const, SEAM: readonly P[] = [[142, 110.8], [180, 119.4], [232, 130.2]];
/** He lies on his ship, in ink: how large his picture is, how high in it the deck is that he lies on, and where the middle of his back is on the ship. Without him nobody saw who slept there (2026-12-27). */
const HE = { w: 720, back: 180, wide: 410, at: [842, 10] } as const;
/** The lance by itself, that goes on behind the hull: where it lies in the ship, and where a hand has it, in its own dots. */
const LANCE = { at: [-231, 109], hand: [178, 3] } as const;
export const asleep: Call = {
  pictures: () => ['sentry', 'lance', ...(inked ? ['sentry-sleeps'] : [])],
  // He breathes, once her hand has lain on him for a while.
  hears: [{ at: 2280, say: () => sound.sleeper() }],
  desk: { mid: [1204, inked ? 206 : 176], unit: 1, her: lies, answers: { blanket: { at: [1296, inked ? 286 : 256, 352], thing: [790, inked ? 96 : 96, 850, inked ? 160 : 130, -3.2] }, gun: { at: [96, 226, 462], thing: [590, inked ? 236 : 206, 250, 50, -3.2] } } },
  phone: { mid: [620, inked ? 98 : 86], unit: 0.44, answers: { blanket: { at: [662, inked ? 130 : 116, 176], thing: [440, 52, 380, inked ? 74 : 62, -3.2] }, gun: { at: inked ? [16, 132, 236] : [288, 122, 212], thing: [340, inked ? 104 : 92, 120, 32, -3.2] } } },
  at({ mid, unit, now }, t, moved) {
    // What is done to him rocks him a little, and he lies still again.
    const pulled = moved?.id === 'gun' ? moved : null, rocks = moved === null ? 0 : moved.done > 0 ? rings(1, 900, moved.done, 1.4) : pulled !== null ? 0.35 * Math.sin(now * 3.1) * pulled.go : 0;
    const q = comes(0, 950, t), k = SHIP.k * unit * mix(0.6, 1, q), turn = -0.055 + 0.012 * Math.sin(now * 0.34) + 0.02 * rocks, at = { x: mid.x + 240 * (1 - q) * unit, y: mid.y + (5 * Math.sin(now * 0.47) - 70 * (1 - q) + 5 * rocks) * unit }, middle: P = [SHIP.w / 2, SHIP.h / 2];
    const on = placed(at, turn, k, middle), hold = on(...SHIP.hold), thick = SHIP.thick * k, lance = on(LANCE.at[0] + LANCE.hand[0], LANCE.at[1] + LANCE.hand[1]);
    return {
      // One hand lies on it, so that it does not drift against her and wake him.
      hands: [{ near: hold.x - 150 * unit, does: (own, rest) => {
        const go = soft(700, 1180, t), size = own.size * mix(1, 1.3, go), there = { x: hold.x - 6 * unit, y: hold.y + thick + 0.5 * size };
        return { ...own, size, palm: bowed(rest.palm, there, go, 30 * unit), on: go > 0.9 ? { ...hold, r: thick, is: 'ship', hull: 'over' } : null, lit: go > 0.02 && go <= 0.9 ? 1 : 0 };
      } }],
      deeds: { blanket: { takes: 'box', to: on(...SHIP.deck), turn, wide: 128 * unit, ms: 520, rests: 520 }, gun: { takes: 'thing', from: lance, r: 9 * k, hangs: true, to: { x: lance.x - 40 * unit, y: lance.y + 150 * unit }, ms: 900, rests: 420, heavy: 150, heard: 'iron' } },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 0.94, soft(0, 760, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(3)})`;
        const weapon = (): void => { g.filter = shines(0.4 * near('gun')); hung(g, pulled?.at ?? lance, turn - 0.05 * (pulled?.go ?? 0), k, LANCE.hand, () => g.drawImage(art('lance'), 0, 0)); };
        if (pulled === null) weapon();
        hung(g, at, turn, k, middle, () => { g.filter = shines(0.12 * near('blanket')); g.drawImage(art('sentry'), 0, 0); if (inked) { const him = art('sentry-sleeps'), s = HE.wide / HE.w; g.translate(HE.at[0], HE.at[1]); g.scale(s, s * (1 + 0.014 * Math.sin(now * 1.15))); g.drawImage(him, -HE.w / 2, -HE.back); } });
        if (pulled !== null) weapon();
        // One hair-thin line of light along a seam: it comes and goes as he breathes, and goes out as his lance comes away.
        g.filter = 'none'; hung(g, at, turn, k, middle, () => hairline(g, SEAM, '255,220,176', soft(1000, 1700, t) * (0.55 + 0.45 * Math.sin(now * 1.15)) * (1 - (pulled?.go ?? 0))));
      },
    };
  },
};
