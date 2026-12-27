// The Fair Exchange: another freighter, grown like her and as large, has come so near that only her front half is on the page. In her empty body beats a red light, too weak and too seldom. One arm of hers hangs down to the one that is held up to it, and the two hands do not quite touch (asked for so, 2026-12-24).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { newBody } from '../dress.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, dyed, hung, placed, shines, standing } from './call.ts';
import { HAND, limb } from './limb.ts';

/** In dots of her body, that is seen the other way round, her brow to the left: its size, the tip of her brow, her openings from the first to the last, where her arm grows out of her belly, her cheek; and how large she is drawn. */
type She = { readonly picture: string; readonly w: number; readonly h: number; readonly k: number; readonly brow: P; readonly open: readonly [number, number, number, number]; readonly foot: P; readonly cheek: P };
/** In ink she is an older ship from the same yard as ours, in other paint, and one of her roofs is gone (asked for so, 2026-12-26). `open`: the hold under that, as she is painted, with her brow to the right; her heart is in it. */
const SHE: She = newBody ? { picture: 'exchange', w: 2172, h: 724, k: 0.6, brow: [106, 345], open: [794, 190, 230, 150], foot: [844, 655], cheek: [612, 560] } : { picture: 'whale-2', w: 1490, h: 388, k: 0.98, brow: [2, 178], open: [388, 46, 960, 214], foot: [566, 344], cheek: [214, 236] }, HEART = 'machine-own-1-above';
/** Her heart: so long from one beat to the next, s. */
const BEATS = 2.6;
const low = (x: number, y: number, w: number) => (box: DesignBox) => ({ ...lies(box), x: box.size.w * x, y: box.size.h * y, w: box.size.w * w });
export const fairExchange: Call = {
  pictures: () => [SHE.picture, HAND, ...(newBody ? [HEART] : [])],
  desk: { mid: [696, 250], side: [1056, 566], unit: 1, her: low(0.27, 0.655, 0.58), words: 620, answers: { sixty: { at: [96, 246, 400], thing: [966, 510, 190, 100, 0] }, pump: { at: [96, 384, 380], thing: [800, 300, 170, 120, 0] }, lend: { at: [1290, 560, 340], thing: [1190, 476, 100, 80, 0] } } },
  phone: { mid: [424, 98], side: [554, 222], unit: 0.36, her: (box) => { const at = standing(box); return { ...at, x: at.x - 44 }; }, words: 400, answers: { sixty: { at: [16, 116, 200], thing: [520, 190, 72, 44, 0] }, pump: { at: [16, /* clear of the words over it, when her blood is full and they are longer */ newBody ? 234 : 200, 180], thing: [462, 116, 60, 44, 0] }, lend: { at: [694, 206, 142], thing: [602, 168, 44, 36, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const q = comes(0, 1000, t), k = SHE.k * unit, turn = 0.035 + 0.01 * Math.sin(now * 0.19), at = { x: mid.x + 420 * (1 - q) * unit, y: mid.y + (5 * Math.sin(now * 0.27) - 40 * (1 - q)) * unit }, on = placed(at, turn, k, SHE.brow as P);
    const gives = moved?.id === 'pump' ? soft(0, 500, moved.done) : 0, off = moved?.id === 'lend' ? moved : null, met = moved?.id === 'sixty' ? moved : null, near_ = soft(300, AT.there + 300, t);
    // Hers comes down to the other as far as it can, and trembles there.
    const foot = on(...SHE.foot), rests = { x: foot.x - 70 * unit, y: foot.y + 44 * unit }, there = { x: side.x + 112 * unit, y: side.y - 4 * unit + 3 * Math.sin(now * 1.3) * unit }, hers = bowed(rests, there, near_, 0), palm = met !== null ? { x: mix(hers.x, side.x + 40 * unit, met.came), y: mix(hers.y, side.y - 14 * unit, met.came) } : off !== null ? { x: off.at.x - 72 * unit, y: off.at.y + 44 * unit } : hers;
    const wrist = { x: hers.x + 72 * unit, y: hers.y - 44 * unit }, cheek = on(...SHE.cheek);
    return {
      // The hand that is held out does what is done about the other's: it takes that, or has it by the wrist and pulls.
      hands: [{ near: side.x - 260 * unit, does: (own, rest) => {
        const go = soft(120, AT.there, t), to = { x: side.x - 86 * unit, y: side.y + (-26 + 2 * Math.sin(now * 0.8)) * unit }, goal = met !== null ? { x: side.x - 30 * unit, y: side.y - 8 * unit } : off !== null ? { x: off.at.x - 40 * unit, y: off.at.y + 6 * unit } : to, came = met?.came ?? off?.came ?? 0, has = off !== null && off.came > 0.96;
        return { ...own, palm: bowed(rest.palm, { x: mix(to.x, goal.x, came), y: mix(to.y, goal.y, came) }, go, 24 * unit), spread: has ? 0 : 0.7 * go, on: has ? { ...off.at, r: 12 * unit, is: 'thing', hull: 'over' } : null, lit: go > 0.02 ? 1 : 0 };
      } }],
      deeds: {
        sixty: { takes: 'hand', by: 0, to: { x: side.x - 30 * unit, y: side.y + 2 * unit }, ms: 520, rests: 760 },
        pump: { takes: 'hand', to: { x: cheek.x + 10 * unit, y: cheek.y + 26 * unit }, ms: 720, rests: 900 },
        lend: { takes: 'thing', by: 0, from: wrist, r: 12 * unit, to: { x: wrist.x - 120 * unit, y: wrist.y + 34 * unit }, ms: 820, rests: 420, heavy: 150, heard: 'flesh' },
      },
      behind(g, art, near) {
        const seen = soft(0, 560, t), body = art(SHE.picture), beat = (now / mix(BEATS, 1.1, gives)) % 1, pulse = Math.max(Math.exp(-((beat - 0.1) ** 2) / 0.003), 0.6 * Math.exp(-((beat - 0.26) ** 2) / 0.004)), [x, y, w, h] = SHE.open;
        // Its foot is behind the line of her belly, and nothing of it is there before she is: it was seen through her.
        shines(g, 1 + 0.16 * near('lend')); g.globalAlpha = soft(560, 760, t); limb(g, art, { foot: { x: foot.x, y: foot.y - 40 * unit }, out: { x: -0.1, y: 0.99 }, palm, aim: 2.72 - 0.3 * (1 - near_) - 0.5 * (off?.go ?? 0), turned: true, knuckles: 50 * unit, last: 2, ...(newBody ? { paint: 'sepia(.95) saturate(1.05) hue-rotate(2deg) brightness(.9)' } : {}) }); g.filter = 'none'; g.globalAlpha = 1;
        hung(g, at, turn, k, SHE.brow as P, () => {
          if (newBody) {
            // Her heart is seen in the hold that has no roof, and beats there, too weak and too seldom. With blood in her she and it have their colour back.
            const pump = art(HEART), more = Math.max(gives, 0.5 * near('pump')), ph = pump.width === 0 ? 0 : (0.9 * w * pump.height) / pump.width; g.translate(SHE.w, 0); g.scale(-1, 1);
            for (const [ship, heart, much] of [[dyed(body, 'saturate(.62) brightness(.93)'), dyed(pump, 'saturate(.45) brightness(.86)'), 1], [body, pump, more]] as const) { if (much < 0.01) continue; g.globalAlpha = seen * much; g.drawImage(ship, 0, 0, SHE.w, SHE.h); g.save(); g.beginPath(); g.rect(x, y - 60, w, h + 60); g.clip(); g.translate(x + w / 2, y + h); const big = 1 + 0.07 * pulse; g.scale(big, big); g.drawImage(heart, -0.45 * w, -ph, 0.9 * w, ph); g.restore(); }
            g.globalAlpha = 1; return;
          }
          // What beats in there is seen through all her openings, brightest where her heart is.
          const much = mix(0.3, mix(0.8, 1, gives), pulse) * q, red = g.createRadialGradient(x + 0.3 * w, y + 0.6 * h, 10, x + 0.3 * w, y + 0.6 * h, 0.72 * w); red.addColorStop(0, `rgba(255,86,74,${much.toFixed(3)})`); red.addColorStop(0.35, `rgba(196,34,52,${(0.7 * much).toFixed(3)})`); red.addColorStop(1, 'rgba(90,10,34,0)');
          g.globalAlpha = seen; g.fillStyle = '#14060f'; g.fillRect(x, y, w, h); g.fillStyle = red; g.fillRect(x, y, w, h);
          // With blood in her she has her colour back.
          g.translate(SHE.w, 0); g.scale(-1, 1); g.drawImage(dyed(body, 'brightness(.82) saturate(.72)'), 0, 0); const more = Math.max(gives, 0.5 * near('pump')); if (more > 0.01) { g.globalAlpha = seen * more; g.drawImage(body, 0, 0); } g.globalAlpha = 1;
        });
      },
    };
  },
};
