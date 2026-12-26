// The One Before You: a freighter grown like her lies dead over her, nose to nose: her own painted body, cold and grey, with no light in its eyes. All cubicles are empty but one, and two hands are still shut round what is in that; two more hang (asked for so, 2026-12-24).
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Art, type Call, type G, hung, placed } from './call.ts';

/** In the dots of her body, that is seen the other way round here: the one container, in its cubicle; her hands on it and those that hang, each the way of its arm from its post to its wrist, how large the hand is and where in its picture its wrist is; and where she is cut to be drunk from. */
const DEAD = { k: 0.55, w: 1736, mid: [868, 201], turn: -0.05, box: (inked ? [1062, 130, 128, 74] : [1019, 103, 186, 82]) as readonly [number, number, number, number], cut: [900, 372], /** The bend of the arm that can be taken, in ink. */ bend: [505, 100] } as const;
type Arm = { readonly foot: P; readonly over: P; readonly wrist: P; readonly turned?: true };
const HOLDS: readonly Arm[] = [{ foot: [783, 62], over: [830, -86], wrist: [925, 60] }, { foot: [1440, 40], over: [1412, -96], wrist: [1313, 60], turned: true }];
const HANGS: readonly Arm[] = [{ foot: [565, 66], over: [592, -58], wrist: [668, 78] }, { foot: [365, 84], over: [386, -30], wrist: [462, 96] }];
const HAND = { hold: { picture: 'hand-hold', wrist: [128, 104], k: 0.34 }, hang: { picture: 'hand-tired', wrist: [14, 74], k: 0.42 } } as const;
/** Cold hide: dark at the post, and at the wrist as grey as the hand. */
const HIDE = { foot: '#2b2530', wrist: '#6b6268', edge: 'rgba(214,206,214,0.2)', wide: [36, 25] } as const;

/** Each picture of hers as it is when she is cold, made once out of the one that has come; one that is still coming in is as it is. */
const COLD = { 'bays-sperm-bare': 'grayscale(0.86) brightness(0.46)', 'hand-hold': 'grayscale(0.86) brightness(0.56)', 'hand-tired': 'grayscale(0.86) brightness(0.64)', 'box-1': 'brightness(0.78)' } as const, colds = new Map<string, readonly [of: ReturnType<Art>, is: HTMLCanvasElement]>();
function cold(art: Art, name: keyof typeof COLD): ReturnType<Art> {
  const im = art(name), had = colds.get(name); if (had?.[0] === im) return had[1]; if (!('naturalWidth' in im)) return im;
  const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d') as G; g.filter = COLD[name]; g.drawImage(im, 0, 0); colds.set(name, [im, c]); return c;
}
/** Draws it, and once more over itself where it is pointed at. */
const lit = (g: G, near: number, what: () => void): void => { what(); if (near < 0.02) return; g.globalCompositeOperation = 'lighter'; const was = g.globalAlpha; g.globalAlpha = was * 0.4 * near; what(); g.globalAlpha = was; g.globalCompositeOperation = 'source-over'; };

function arm(g: G, art: Art, { foot, over, wrist, turned }: Arm, hand: (typeof HAND)[keyof typeof HAND]): void {
  const tone = g.createLinearGradient(...foot, ...wrist); tone.addColorStop(0, HIDE.foot); tone.addColorStop(1, HIDE.wrist);
  const line = (by: number): void => { g.beginPath(); g.moveTo(foot[0] + by, foot[1] + by); g.quadraticCurveTo(foot[0] + by, over[1] + by, over[0] + by, over[1] + by); g.quadraticCurveTo(wrist[0] + by, over[1] + by, wrist[0] + by, wrist[1] + by); g.stroke(); };
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = tone; g.lineWidth = (HIDE.wide[0] + HIDE.wide[1]) / 2; line(0); g.strokeStyle = HIDE.edge; g.lineWidth = 4; line(-9);
  g.save(); g.translate(...wrist); g.scale(turned === true ? -hand.k : hand.k, hand.k); g.translate(-hand.wrist[0], -hand.wrist[1]); g.drawImage(cold(art, hand.picture), 0, 0); g.restore();
}

export const before: Call = {
  pictures: () => (inked ? ['before-ink', 'before-ink-arm'] : ['bays-sperm-bare', 'box-1', HAND.hold.picture, HAND.hang.picture]),
  desk: { mid: [1096, 214], unit: 1, her: lies, answers: { arm: { at: [96, 230, 400], thing: [1190, 70, 130, 130, 0] }, drink: { at: [96, 342, 400], thing: [1010, 246, 200, 80, 0] }, open: { at: [96, 436, 400], thing: [880, 126, 170, 90, 0] } } },
  phone: { mid: [566, 108], unit: 0.44, answers: { arm: { at: [16, 110, 200], thing: [607, 45, 58, 58, 0] }, drink: { at: [16, 172, 200], thing: [528, 122, 90, 36, 0] }, open: { at: [16, 226, 200], thing: [471, 70, 76, 40, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const q = comes(0, AT.there, t), k = DEAD.k * unit, at: Spot = { x: mid.x + 120 * (1 - q) * unit, y: mid.y + (5 * Math.sin(now * 0.23) - 30 * (1 - q)) * unit }, turn = DEAD.turn + 0.012 * Math.sin(now * 0.17) - 0.05 * (1 - q);
    const there = placed(at, turn, k, DEAD.mid), on = (x: number, y: number): Spot => there(DEAD.w - x, y), [bx, by, bw, bh] = DEAD.box, [first] = HANGS as readonly [Arm, ...Arm[]], bend = inked ? on(...DEAD.bend) : on(first.over[0], first.over[1]), off = moved?.id === 'arm' ? { x: moved.at.x - bend.x, y: moved.at.y - bend.y } : null, box = on(bx + bw / 2, by + bh), cut = on(...DEAD.cut);
    const comesUp = soft(0, 900, t);
    /** Whatever is hers is seen the other way round. */
    const hers = (g: G, where: Spot, what: () => void): void => hung(g, where, turn, k, DEAD.mid, () => { g.globalAlpha = comesUp; g.translate(DEAD.w, 0); g.scale(-1, 1); what(); });
    return {
      hands: [],
      deeds: {
        arm: { takes: 'thing', from: bend, r: 13 * k, to: { x: bend.x - 40 * unit, y: bend.y + 150 * unit }, ms: 760, rests: 260, heavy: 130, heard: 'flesh' },
        drink: { takes: 'hand', to: { x: cut.x, y: cut.y + 12 * unit }, ms: 640, rests: 520 },
        open: { takes: 'hand', to: { x: box.x, y: box.y + 20 * unit }, ms: 640, rests: 520 },
      },
      // Hands that are laid on her lie on her, so she is behind them; the arm that comes off is in the hand that has it.
      behind(g, art, near) {
        // In ink she is one picture with all her hands but that one (`fleet/lay_signals.py`).
        if (inked) return hers(g, at, () => g.drawImage(art('before-ink'), 0, 0));
        hers(g, at, () => {
          lit(g, near('drink'), () => g.drawImage(cold(art, 'bays-sperm-bare'), 0, 0)); lit(g, near('open'), () => g.drawImage(cold(art, 'box-1'), bx, by, bw, bh));
          HANGS.slice(1).forEach((a) => arm(g, art, a, HAND.hang)); HOLDS.forEach((a) => arm(g, art, a, HAND.hold));
        });
      },
      draw(g, art, _web, near) { hers(g, off === null ? at : { x: at.x + off.x, y: at.y + off.y }, () => (inked ? g.drawImage(art('before-ink-arm'), 0, 0) : lit(g, near('arm'), () => arm(g, art, first, HAND.hang)))); },
    };
  },
};
