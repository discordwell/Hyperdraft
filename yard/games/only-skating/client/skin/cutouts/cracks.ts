import * as T from 'three';
import { STROKES, TRACK } from '../strokes.ts';

/**
 * He and his floor are one stone: a mark on the floor is a crack in him, the same line at the same moment. This draws the
 * cracks as far as `count` of them, over the slabs he wears; whoever shows it lets them be seen on white stone alone (pane.ts).
 */
/** What of him the picture covers: from so far left of his feet, as wide and as high, in his heights. */
export const OVER_HIM = { left: -.62, wide: 1.24, high: 1.24 } as const;
/** The middles of the slabs as he stands at rest: his two shoulders and his collar; and how large a crack on each is. */
const SLABS = [[.082, .925, .25], [-.172, .92, .19], [.022, 1.07, .19]] as const;
const SIDE = 640;
const roll = (i: number, k: number): number => { const v = Math.sin(i*91.7+k*271.3)*43758.5453; return v-Math.floor(v); };

export function cracks() {
  const canvas = typeof document === 'undefined' ? null : Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  const texture = new T.CanvasTexture(canvas ?? ({ width: 1, height: 1 } as HTMLCanvasElement));
  let drawn = -1;
  return {
    texture,
    draw(count: number): void {
      const n = Math.min(STROKES.length, Math.round(count)), pen = canvas?.getContext('2d');
      if (n === drawn || !pen) return;
      drawn = n;
      pen.fillStyle = '#000'; pen.fillRect(0, 0, SIDE, SIDE); pen.lineCap = 'round'; pen.lineJoin = 'bevel';
      const at = (x: number, y: number): [number, number] => [(x-OVER_HIM.left)/OVER_HIM.wide*SIDE, (1-y/OVER_HIM.high)*SIDE];
      for (let i = 0; i < n; i++) {
        const [shape, , , w] = STROKES[i]!, [mx, my, size] = SLABS[i%SLABS.length]!, way = Math.sign(w), steps = 13;
        const line = Array.from({ length: steps+1 }, (_, k): [number, number] => {
          const [a, b] = TRACK[shape](k/steps), off = k === 0 || k === steps ? 0 : .013;
          // Laid across the slab, each at a slant of its own.
          const turn = (roll(i, 77)-.5)*1.5, x = a*way*.5, y = (b-.55)*.72;
          return at(mx+(x*Math.cos(turn)-y*Math.sin(turn))*size+(roll(i, k)-.5)*off*2, my+(x*Math.sin(turn)+y*Math.cos(turn))*size+(roll(i, k+40)-.5)*off*2);
        });
        const run = (points: readonly (readonly [number, number])[], wide: number): void => {
          pen.strokeStyle = '#fff';
          for (let k = 1; k < points.length; k++) { pen.lineWidth = wide*(1.25-.75*Math.abs(k/points.length*2-1)); pen.beginPath(); pen.moveTo(...points[k-1]!); pen.lineTo(...points[k]!); pen.stroke(); }
        };
        run(line, 7.5);
        // It has thrown out a few short ones to its sides.
        for (let k = 2; k < steps; k += 3) { const [x, y] = line[k]!, t = roll(i, k+9)*6.28, far = 9+roll(i, k+5)*17; run([[x, y], [x+Math.cos(t)*far*.6+2, y+Math.sin(t)*far*.6], [x+Math.cos(t+.5)*far, y+Math.sin(t+.5)*far]], 3.4); }
      }
      texture.needsUpdate = true;
    },
  };
}
