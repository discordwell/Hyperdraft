import * as T from 'three';
import { TALL } from './tricks.ts';

/**
 * What a round of No Brakes leaves on the ground (round.md, "What one sees"): a ring scratched round all of them, one more
 * pass of the wheel over it with each round of the turn. It is drawn as she rides it, stays while the turn's rounds do,
 * and is gone with them. It lies under everybody: nobody stands in it but on it. The stage is seen from straight in
 * front, so its depth is drawn as height: `tilt` before and behind its middle, in her heights; `past`: how far it goes
 * round behind her and past the last of them.
 */
const RING = { tilt: .12, past: .78, back: 1.3 } as const;
/** Where they stand, from her feet, in her heights: how far off the last of them is, and how far under her ground theirs lies. `bold`: how much broader the lines are than on a large page, where she is drawn small. `stands`: where on the page she does. */
export type Round = { readonly far: number; readonly down: number; readonly bold: number; readonly stands: number };
/** How much of the way from her ground down to theirs is behind her `x` heights along. */
export const slopes = (x: number, far: number): number => { const k = Math.min(1, Math.max(0, (x-.7)/Math.max(.4, far-1.7))); return k*k*(3-2*k); };
/** From so much on there is nothing between the two grounds to scratch. */
const APART = .12;
/** So many passes are told apart; a round more goes over them again. */
const PASSES = 8, STEPS = 168;
/** What the wheel takes off the ground. */
const SCRAPED = '#d9d2c0';
/** How long the ring is there after its rounds are not, and how long it takes to go, s. */
const GOES = { after: .5, in: .45 } as const;
const roll = (i: number, k: number) => { const v = Math.sin(i*91.7+k*271.3)*43758.5453; return v-Math.floor(v); };

/** One pass: a few hair lines beside each other, broken where the wheel ran over a joint, on the ellipse from her feet, past in front of them and home behind. */
function pass(n: number, { far, down, bold }: Round): T.Mesh<T.BufferGeometry, T.MeshBasicMaterial> {
  const pos: number[] = [], ink: number[] = [], at: number[] = [], c = new T.Color(SCRAPED);
  const hairs = [-1.1, 0, .8].map((o, i) => ({ off: o*2.6+(roll(n, i)-.5)*4+(n%2 ? 1 : -1)*Math.ceil(n/2)*4.5, wide: (i === 1 ? 1.7 : .9)*bold, lit: i === 1 ? .95 : .55 }));
  const mid = far/2, long = mid+RING.past, begins = Math.acos(mid/long);
  for (let i = 0; i <= STEPS; i++) {
    // It begins under her wheels and goes the way she goes: to the right in front, to the left behind.
    const a = begins+i/STEPS*Math.PI*2, wave = Math.sin(a*3+n*1.7)*2+Math.sin(a*7+n)*1.1, x = mid-Math.cos(a)*long;
    const there = down > APART ? Math.abs(slopes(x, far)*2-1)**3 : 1;
    hairs.forEach((h, k) => {
      const out = h.off+wave, px = x*TALL-Math.cos(a)*out, py = ((Math.sin(begins)-Math.sin(a))*RING.tilt-slopes(x, far)*down)*TALL-Math.sin(a)*out*.2;
      const nx = -Math.cos(a)*h.wide, ny = -Math.sign(Math.sin(a)||1)*Math.max(.45, Math.abs(Math.sin(a)))*h.wide*.8, skips = roll(Math.floor(i/3)+n*57, k+3) < .16 ? .12 : 1;
      const lit = h.lit*skips*there*(.6+.4*roll(i, n+k));
      pos.push(px-nx, py-ny, 0, px+nx, py+ny, 0);
      ink.push(c.r, c.g, c.b, lit, c.r, c.g, c.b, lit);
    });
    if (i) for (let k = 0; k < hairs.length; k++) { const b = ((i-1)*hairs.length+k)*2, t = (i*hairs.length+k)*2; at.push(b, b+1, t, b+1, t+1, t); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(ink, 4)); g.setIndex(at);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = -1; m.visible = false; return m;
}

export function ringOf(rig: T.Object3D) {
  const base = rig.getObjectByName('stance')!, root = new T.Group();
  root.name = 'ring'; root.scale.copy(base.scale); root.position.set(0, -.5, -RING.back*TALL*base.scale.z); base.parent!.add(root);
  const passes: ReturnType<typeof pass>[] = [];
  let lain: Round = { far: 3.9, down: 0, bold: 1, stands: 0 };
  /** How many passes lie there, and since when the turn has had another number of rounds than that, s. */
  let lies: number | null = null, other: number | null = null;
  /** Where she stood as it was scratched: it stays there while the stage moves her over to them. */
  const home = new T.Vector3(), feet = root.position.clone(), off = new T.Vector3(); let homeOf: number | null = null;
  return {
    /** `rounds` of this turn lie there; `rides`: she is so much of the way round that one. */
    draw(rounds: number, round: Round, rides: { readonly n: number; readonly at: number } | null, time: number) {
      if (rides) { lies = rides.n; other = null; }
      // Nothing moves, or the page has only just come: the ground is as it is.
      else if (lies === null || time === 0) { lies = rounds; other = null; }
      else other = rounds === lies ? null : other ?? time;
      const gone = other === null || lies! < rounds ? 0 : Math.min(1, Math.max(0, (time-other-GOES.after)/GOES.in));
      if (other !== null && (gone === 1 || (lies! < rounds && time-other > GOES.after))) { lies = rounds; other = null; }
      const n = Math.min(PASSES, lies!);
      if (rides || n === 0 || time < 1 || homeOf !== round.stands) { root.parent!.getWorldPosition(home); homeOf = round.stands; }
      root.position.copy(feet).add(root.parent!.worldToLocal(off.copy(home)));
      // It goes round whoever stands there as the first of them is ridden, and stays where it was scratched.
      if (n <= 1 && (Math.abs(lain.far-round.far) > .02 || Math.abs(lain.down-round.down) > .02 || lain.bold !== round.bold)) { lain = round; for (const m of passes.splice(0)) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } }
      while (passes.length < n) { const m = pass(passes.length, lain); root.add(m); passes.push(m); }
      passes.forEach((m, i) => {
        m.visible = i < n;
        m.material.opacity = 1-gone;
        // She is out of the picture for a breath in the middle of it, and the ring goes on behind them.
        const drawn = rides && i === n-1 && lies! <= PASSES ? Math.min(1, rides.at*1.12) : 1;
        m.geometry.setDrawRange(0, Math.round(drawn*STEPS)*3*6);
      });
    },
  };
}
