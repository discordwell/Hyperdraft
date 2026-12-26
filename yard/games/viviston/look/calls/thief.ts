// A Hand That Steals: one of her own hands comes in over her bow out of the dark, with all in it that it has carried off, and stops as she looks at it. It gives that up to her; or it has to go out again.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { mix, rings, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { bowed, type Call, hung, placed, shines } from './call.ts';

/** In dots of the picture: how large one is, its middle, where the hand has it from below, and half as thick as it is there. */
const LOOT = { k: 0.52, mid: [500, 312], hold: [470, 500], thick: 120 } as const;
/** One of those it was taken from, far off: where he looks for it, and how large a dot of his ship is. */
const OWNER = inked ? ({ picture: 'raider-ink', at: [380, -140], k: 0.14, mid: [600, 247], fires: [[1132, 166], [1122, 352]], fire: [190, 116] } as const) : ({ picture: 'slick', at: [350, -150], k: 0.18, mid: [600, 60], fires: [[1150, 60]], fire: [420, 100] } as const);
export const thief: Call = {
  pictures: () => ['loot', OWNER.picture, 'fire'],
  hears: [{ at: AT.there, say: () => sound.skin() }],
  desk: { mid: [1130, 246], unit: 1, her: lies, words: 500, answers: { keep: { at: [96, 242, 400], thing: [880, 90, 500, 310, 0] }, send: { at: [96, 370, 366] } } },
  phone: { mid: [588, 116], unit: 0.44, words: 320, answers: { keep: { at: [16, 126, 210], thing: [476, 48, 224, 136, 0] }, send: { at: [16, 190, 210] } } },
  at({ mid, unit, now }, t, moved) {
    const sent = moved?.id === 'send' ? moved : null, keeps = moved?.id === 'keep' ? moved : null, k = LOOT.k * unit;
    // It steals along in three short goes, and stops dead.
    const goes = 0.38 * soft(0, 240, t) + 0.34 * soft(320, 520, t) + 0.28 * soft(590, AT.there, t), caught = soft(AT.there - 30, AT.there + 40, t), way: Spot = { x: mid.x + (640 * (1 - goes) - 9 * rings(AT.there, 420, t, 2)) * unit, y: mid.y + (-60 * (1 - goes) + 3 * Math.sin(now * 0.8)) * unit };
    const at = sent !== null ? { x: way.x + 760 * soft(0, 1, sent.go) * unit, y: way.y - 60 * sent.go * unit } : keeps !== null ? keeps.at : way, turn = 0.05 * Math.sin(now * 0.7) * caught - 0.12 * (1 - goes), hold = placed(at, turn, k, LOOT.mid as P)(...LOOT.hold), r = LOOT.thick * k;
    return {
      hands: [{ near: mid.x + 330 * unit, does: (own, rest) => {
        const size = own.size * 1.45, palm = { x: hold.x, y: hold.y + 0.5 * r + 0.3 * size }; return { ...own, size, palm: bowed(rest.palm, palm, 1, 0), on: { ...hold, r, is: 'thing', hull: 'up' }, lit: 1, tremble: 0.22 * caught * (1 - soft(1400, 2600, t)) };
      } }],
      deeds: { keep: { takes: 'thing', from: way, r, by: 0, to: { x: way.x - 60 * unit, y: way.y + 190 * unit }, ms: 700, rests: 460, heavy: 120, heard: 'iron' }, send: { takes: 'hand', to: { x: mid.x + 820 * unit, y: mid.y - 40 * unit }, by: 0, ms: 620, rests: 160 } },
      draw(g, art, _web, near) {
        const seen = soft(AT.there + 100, 1150, t), anger = Math.max(near('keep'), keeps === null ? 0 : 1), hunts = { x: mid.x + (OWNER.at[0] - 120 * anger) * unit, y: mid.y + (OWNER.at[1] + 30 * anger) * unit };
        // He is far off, and small, and turns this way.
        g.globalAlpha = 0.85 * seen; shines(g, inked ? 1 : 0.62 + 0.3 * anger); hung(g, hunts, -0.1, OWNER.k * unit * (1 + 0.35 * anger), [...OWNER.mid], () => { for (const [x, y] of OWNER.fires) g.drawImage(art('fire'), x, y - OWNER.fire[1] / 2, OWNER.fire[0], OWNER.fire[1]); g.drawImage(art(OWNER.picture), 0, 0); }); g.globalAlpha = 1;
        shines(g, mix(0.5, 1, goes) * (1 + 0.16 * Math.max(near('keep'), near('send')))); hung(g, at, turn, k, LOOT.mid as P, () => g.drawImage(art('loot'), 0, 0)); g.filter = 'none';
      },
    };
  },
};
