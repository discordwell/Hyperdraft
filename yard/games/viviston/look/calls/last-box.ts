// The One Before You, once her fingers are open: the container that she held, and its long side comes down. Somebody of her crew is asleep in there, under the last warmth she had; or it is full to the roof (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, hung, type Lay, placed, shines } from './call.ts';

/** In dots of both pictures: how large one is, their middle, and where the container is that stands open there: left, top, wide, high. */
const BOX = { k: 0.58, mid: [620, 310], is: [25, 0, 1190, 520] } as const, MID = { desk: { mid: [1100, 240], unit: 1 }, phone: { mid: [590, 128], unit: 0.44 } } as const, WORDS = { desk: [96, 236, 400], phone: [16, 116, 204] } as const;
/** `at`: where it is touched, in dots of the picture; `glows`: from there it is warm. */
function opens({ picture, answer, at, glows }: { readonly picture: string; readonly answer: string; readonly at: P; readonly glows: P | null }): Call {
  const lay = (form: 'desk' | 'phone'): Lay => { const { mid: [x, y], unit } = MID[form], k = BOX.k * unit, [l, u, w, h] = BOX.is; return { ...MID[form], ...(form === 'desk' ? { her: lies } : {}), words: form === 'desk' ? 470 : 306, answers: { [answer]: { at: WORDS[form], thing: [x + (l - BOX.mid[0]) * k, y + (u - BOX.mid[1]) * k, w * k, h * k, 0] } } }; };
  return {
    pictures: () => [picture, 'box-1'], desk: lay('desk'), phone: lay('phone'),
    at({ mid, unit, now }, t, moved) {
      const k = BOX.k * unit, open = soft(AT.falls, AT.falls + 260, t), hangs = 0.012 * Math.sin(now * 0.5) + 0.02 * rings(AT.falls + 200, 900, t, 1.6), where = { x: mid.x, y: mid.y + 4 * Math.sin(now * 0.4) * unit }, hand = placed(where, hangs, k, BOX.mid as P)(...at), done = moved?.done ?? 0, [l, u, w, h] = BOX.is;
      return {
        hands: [], deeds: { [answer]: { takes: 'hand', to: { x: hand.x, y: hand.y + 20 * unit }, ms: 680, rests: 620 } },
        draw(g, art, _web, near) {
          const dark = mix(0.16, 1, soft(0, 420, t)), more = 1 + 0.14 * near(answer) + 0.14 * soft(0, 300, done);
          hung(g, where, hangs, k, BOX.mid as P, () => {
            // Shut first; then its side comes down, and what is in it is seen from above on.
            shines(g, (inked ? 1 : dark * 0.8) * more); if (open < 1) g.drawImage(art('box-1'), l, u, w, h);
            if (open > 0) { g.save(); g.beginPath(); g.rect(-60, -60, 2000, 60 + mix(u, 1400, open)); g.clip(); shines(g, dark * more); g.drawImage(art(picture), 0, 0); g.restore(); }
            if (inked || glows === null || open === 0) return; const [x, y] = glows, wide = 520, much = open * (0.3 + 0.05 * Math.sin(now * 1.3) + 0.2 * near(answer)), glow = g.createRadialGradient(x, y, 0, x, y, wide); g.filter = 'none'; g.globalCompositeOperation = 'lighter'; glow.addColorStop(0, `rgba(255,130,130,${much.toFixed(3)})`); glow.addColorStop(1, 'rgba(255,90,110,0)'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, wide, 0, 7); g.fill();
          });
        },
      };
    },
  };
}
export const beforeCrew = opens({ picture: 'box-asleep', answer: 'wake', at: [560, 350], glows: [270, 230] }), beforeCargo = opens({ picture: 'box-full', answer: 'take', at: [768, 176], glows: null });
