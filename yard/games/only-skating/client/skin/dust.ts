import * as T from 'three';
import { DRAWN_SHARE, FEET_DROP } from '../shape.tsx';

/**
 * What comes up where a heavy foot comes down (goes.ts, figures.ts): a low grey puff that spreads along the stones and is
 * gone. It lies where the foot fell, however far he has walked on by then. `of`: how many tufts are in one; the rest in ms
 * and in his heights.
 */
const PUFF = { ms: 300, of: 8, high: .075, wide: .15, out: .2, lit: .5 } as const;
/** Where the stones are, as he stands on them (theatre.tsx `fightCast`). */
const GROUND = FEET_DROP-.53/DRAWN_SHARE;

let tuft: T.DataTexture | null = null;
/** One tuft: whole in its middle and nothing at its edge. */
function tuftOf(): T.DataTexture {
  if (tuft) return tuft;
  const n = 32, px = new Uint8Array(n*n*4);
  for (let i = 0; i < n*n; i++) {
    const far = Math.hypot((i%n+.5)/n*2-1, (Math.floor(i/n)+.5)/n*2-1), a = Math.max(0, 1-far);
    px.set([255, 255, 255, 255*a*a*(3-2*a)], i*4);
  }
  tuft = new T.DataTexture(px, n, n);
  tuft.magFilter = T.LinearFilter; tuft.needsUpdate = true;
  return tuft;
}
const roll = (i: number, k: number) => { const v = Math.sin(i*91.7+k*47.3)*24634.6345; return v-Math.floor(v); };

/** What a blow shakes loose of who stands there: so far to the right of his middle, from so high up him, in his heights. What comes from high up falls. */
export type Shaken = { readonly at: number; readonly up: number; readonly size: number };
/** How long that hangs in the air, ms, and how far it has come down by then, in his heights. */
const SHAKEN = { ms: 620, falls: .16 } as const;

/** Dust under whoever walks at `root`. */
export function dustUnder(root: T.Object3D, shaken = false) {
  type Puff = { readonly tufts: readonly T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>[]; began: number; gone: number; size: number; up: number };
  const puffs: Puff[] = [], unit = 1/DRAWN_SHARE;
  let next = 0;
  const made = (): Puff => {
    const tufts = Array.from({ length: PUFF.of }, () => {
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: tuftOf(), color: 0x9aa3b0, transparent: true, depthWrite: false }));
      m.visible = false; m.frustumCulled = false; root.add(m);
      return m;
    });
    return { tufts, began: Number.NaN, gone: 0, size: 1, up: 0 };
  };
  return {
    /** A foot comes down at `time`, s, when he is `gone` of his heights to the right of where he set out from. */
    comes(time: number, gone: number, size = 1, up = 0): void {
      // One foot after the other: two of them at a time, and the third where the first has settled.
      const puff = puffs[next%3] ?? (puffs[next%3] = made());
      next++;
      Object.assign(puff, { began: time, gone, size, up });
    },
    draw(time: number, gone: number): void {
      for (const { tufts, began, gone: fell, size, up } of puffs) tufts.forEach((m, i) => {
        const u = (time-began)*1000/(shaken ? SHAKEN.ms : PUFF.ms);
        m.visible = u >= 0 && u < 1;
        if (!m.visible) return;
        const side = i%2 ? 1 : -1, out = 1-(1-u)**3, big = size*unit*PUFF.wide*(.55+.6*roll(i, 1))*(.55+.75*out);
        m.position.set((fell-gone)*unit+side*size*unit*(.03+PUFF.out*(.35+.65*roll(i, 2))*out), GROUND+big*.22+size*unit*PUFF.high*roll(i, 3)*out+(up === 0 ? 0 : up-SHAKEN.falls*u*u*(.5+roll(i, 5)))*unit, .32);
        m.scale.set(big*1.5, big*.8, 1);
        m.material.opacity = PUFF.lit*(1-u)**1.4*(.6+.4*roll(i, 4));
      });
    },
  };
}
