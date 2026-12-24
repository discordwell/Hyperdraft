// The Deep End with his collection hung over it: four pieces of the park she lost, one for each kind of trick, each on a
// chain from the dome's crane. One comes off its rail and rides over her head; it comes down on her, goes over the edge,
// and stands in the pool from then on, where it can be skated.

import { both, box, cord, egg, group, loft, plate, ring, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';
import { HAULS } from '../../../mechanics/line/spots-bosses.ts';
import { KINDS, type Kind } from '../../../mechanics/types.ts';
import { FALL, FLOOR, PIECES, TALL } from '../../hung-at.ts';
import pool from './pool.ts';

type Group = ReturnType<Kit['pin']>;

/** Each piece's paint: its kind's own ink, sixty winters worn. */
const DYE: Readonly<Record<Kind, number>> = { spin: 0xcfa83f, grind: 0xc87f3c, hands: 0x8fae5c, flip: 0x5f9bcf };
const CONCRETE = 0x8b908c, FACE = 0xa9ada4, TREAD = 0xc9ccc0, BROKEN = 0x5d625f;

/** The edge it was torn out along: lumps of what it stood on, and the iron that was in it. */
function torn(p: Group, w: number, y: number, r: () => number): void {
  for (let i = 0; i<9; i++) { const u = (i/8*2-1)*w*.94; box(p, i%2 ? BROKEN : P.shadow, u, y-4-r()*7, (r()-.5)*50, w*.24, 16+r()*14, 62, 0, (r()-.5)*.5); }
  for (const u of [-.74, -.2, .43, .86]) cord(p, P.scar, [[u*w, y, 14], [u*w+(r()-.5)*16, y-22, 16], [u*w+(r()-.5)*34, y-36-r()*10, 18]], 1.7, false);
}
/** What holds a piece up, and stays on the chain when it goes. */
const RIG = 'rig';
/** Two slings from the ring to where a piece is held. */
function slings(on: Group, to: readonly (readonly [number, number])[]): void {
  const p = on.children.find((c) => c.name === RIG)! as Group;
  ring(p, P.iron, 0, 0, 0, 13, 4);
  for (const [x, y] of to) { rod(p, P.scrap, [0, -11, 0], [x, y, 4], 2.6, 2.6, 5); box(p, P.iron, x, y, 5, 15, 11, 12); }
}

const PIECE: Readonly<Record<Kind, (p: Group, r: () => number) => void>> = {
  // A bowl, cut out whole, tipped so that one looks into it.
  spin(p, r) {
    slings(p, [[-104, -112], [104, -112]]);
    const b = group(p, 0, -122); b.rotation.x = .5;
    loft(b, CONCRETE, [[-104, 44, 40], [-98, 74, 68], [-70, 112, 104], [-34, 132, 122], [0, 140, 130]], 1, 0, 0, 20);
    loft(b, FACE, [[1, 139, 129], [2, 124, 114], [-26, 116, 106], [-58, 86, 78], [-74, 44, 40], [-77, 4, 4]], 1, 0, 0, 20);
    ring(b, P.edge, 0, 4, 0, 131, 6.5, true); ring(b, DYE.spin, 0, -12, 0, 119, 7, true);
    for (let i = 0; i<14; i++) { const a = i/14*Math.PI*2; box(b, P.dusk, Math.sin(a)*119, -12, Math.cos(a)*112, 3, 15, 3); }
    torn(p, 50, -212, r);
  },
  // A handrail on the slab it was set in, bent where the lorry took it.
  grind(p, r) {
    slings(p, [[-112, -96], [112, -112]]);
    const rail: [number, number, number][] = [[-146, -128, 0], [-128, -98, 0], [-20, -101, 0], [40, -106, 0], [124, -113, 0], [146, -142, 0]];
    cord(p, DYE.grind, rail, 8.5, false); cord(p, P.edge, rail.map(([x, y]) => [x, y+6, 4]), 3.4, false);
    for (const x of [-104, 4, 106]) { rod(p, DYE.grind, [x, -104, 0], [x, -196, 0], 6); box(p, P.iron, x, -194, 0, 30, 7, 30); }
    box(p, CONCRETE, 0, -210, 0, 296, 27, 92); box(p, FACE, 0, -196.5, 0, 290, 3, 88);
    torn(p, 144, -222, r);
  },
  // Six stairs with the paint still on their edges, turned so that one could walk up them.
  hands(p, r) {
    slings(p, [[-108, -92], [112, -176]]);
    const b = group(p, 0, -222); b.rotation.set(.3, -.62, 0);
    const n = 6, w = 272, h = 132, deep = 130, steps: XY[] = [[-w/2, 0], [-w/2, h]];
    for (let i = 0; i<n; i++) { const x = -w/2+w*(i+1)/n, y = h*(n-i)/n; steps.push([x, y], [x, y-h/n]); }
    plate(b, CONCRETE, steps, -deep/2, deep, 0);
    for (let i = 0; i<n; i++) { const x = -w/2+w*(i+.5)/n, y = h*(n-i)/n; box(b, TREAD, x, y, 0, w/n, 3, deep+2); box(b, DYE.hands, x+w/n/2-6, y+.8, 0, 13, 4.6, deep+4); box(b, DYE.hands, x+w/n/2+.8, y-h/n/2, 0, 2.4, h/n, deep+4); }
    box(b, DYE.hands, -w/2+7, h+1, 0, 15, 4, deep+4);
    torn(p, 128, -222, r);
  },
  // A little halfpipe on its ribs, both lips worn bright.
  flip(p, r) {
    slings(p, [[-128, -98], [128, -98]]);
    const at = (t: number): XY => { const a = Math.PI*t; return [-108*Math.cos(a), -104-88*Math.sin(a)**.8]; }, curve = Array.from({ length: 15 }, (_, i) => at(i/14));
    for (const z of [-46, 40]) plate(p, z<0 ? P.bark : P.wood, [[-144, -222], [-144, -102], ...curve.map(([x, y]): XY => [x, y]), [144, -102], [144, -222]], z, 6, 0);
    for (let i = 0; i<14; i++) { const [a, b] = [curve[i]!, curve[i+1]!]; box(p, DYE.flip, (a[0]+b[0])/2, (a[1]+b[1])/2, 0, Math.hypot(b[0]-a[0], b[1]-a[1])+2, 5, 88, 0, Math.atan2(b[1]-a[1], b[0]-a[0])); }
    for (const s of both) { box(p, P.maple, s*126, -100, 0, 38, 5, 90); rod(p, P.edge, [s*108, -100, -46], [s*108, -100, 48], 5); for (const y of [-130, -196]) box(p, P.hide, s*122, y, 47, 36, 9, 4); egg(p, P.nickel, s*136, -112, 48, 3); }
    torn(p, 134, -222, r);
  },
};

const ease = (t: number): number => t*t*(3-2*t);
const between = (a: number, b: number, t: number): number => a+(b-a)*t;

const set: SpotSet = {
  ...pool,
  build(k) {
    const made = pool.build(k), root = k.deck.parent!;
    // Nobody is tipping sand while his things hang there.
    for (const g of [...root.children]) if (g.name === 'pours') g.removeFromParent();

    const beam = k.back(1.6); box(beam, P.iron, 0, 486, 0, 3000, 20, 26); box(beam, P.scrap, 0, 474, 14, 3000, 5, 4);
    for (let i = -11; i<12; i++) { box(beam, P.shadow, i*130, 497, 0, 60, 9, 40); egg(beam, P.nickel, i*130+20, 486, 15, 3.4); }

    const hung = KINDS.map((kind, i) => {
      const at = PIECES[kind], pin = k.pin(at.hangs.x, at.hangs.y, 3.3), chain = k.pin(at.hangs.x, at.hangs.y, 3.28), body = k.part(pin), rig = k.part(body); rig.name = RIG;
      PIECE[kind](body, k.r);
      // Every second link seen edge on.
      for (let y = 22, n = 0; y<560; y += 15, n++) { if (n%2) rod(chain, P.iron, [0, y-9, 0], [0, y+9, 0], 2.7, 2.7, 5); else ring(chain, P.scrap, 0, y, 0, 7, 2.4); }
      cord(chain, P.iron, [[0, 14, 0], [0, -2, 0], [9, -10, 0], [4, -19, 0], [-6, -17, 0]], 3.6, false);
      return { i, at, pin, chain, body, rig, loose: 0, falls: 0, wind: 0 };
    });
    type Hung = typeof hung[number];
    type Spot = { readonly x: number; readonly y: number; readonly turn: number };
    /** Where a piece and the end of its chain are, so far loose and so far fallen. */
    const placed = ({ at, wind }: Hung, loose: number, falls: number): { readonly piece: Spot & { readonly grown: number }; readonly chain: Spot } => {
      // Off its catch with a jerk, along the rail to her, and swinging where it stops.
      const jerk = Math.min(1, loose/.18), goes = ease(Math.min(1, Math.max(0, (loose-.18)/.6)));
      const x = between(at.hangs.x, at.over.x, goes), y = between(at.hangs.y+.03*jerk, at.over.y, goes);
      const swings = loose<=0 ? 0 : (loose<.18 ? .09*Math.sin(jerk*Math.PI*3) : 0)+.2*Math.sin((loose-.18)*11)*(1-loose)*Number(loose>.18);
      const chain = { x, y: y-HAULED*ease(Math.min(1, falls/LETS))-(falls>LETS ? .12*Math.min(1, (falls-LETS)*5) : 0), turn: falls>LETS ? .3*Math.sin(falls*24)*(1-falls) : 0 };
      if (falls<=0) return { piece: { x, y, turn: swings+wind*(loose>0 ? 1.7 : 1), grown: 1 }, chain };
      // Hauled up a little, creaking; down on her head as his blow is, faster and faster; over the edge in an arc,
      // turning once on its corner; and one short hop where it stands.
      const up = ease(Math.min(1, falls/LETS)), down = Math.min(1, Math.max(0, (falls-LETS)/(HITS-LETS)))**2, over = Math.min(1, Math.max(0, (falls-HITS)/(LANDS-HITS))), hop = falls<=LANDS ? 0 : Math.abs(Math.sin((falls-LANDS)/(1-LANDS)*Math.PI*2))*(1-falls)*.2;
      const her = { x: k.hero.x+.012, y: k.hero.y-HEAD }, grown = between(1, STANDS, over);
      const px = between(between(x, her.x, down), at.stands, ease(over));
      const py = falls<HITS ? between(y+TALL-HAULED*up, her.y, down) : between(her.y, FLOOR, over*over)-.12*Math.sin(Math.PI*over)-hop;
      return { piece: { x: px, y: py-TALL*grown, turn: falls<LETS ? .05*Math.sin(falls*60)*up : falls<HITS ? .12*down : over<1 ? .12*(1-over)-.5*Math.sin(Math.PI*over) : 0, grown }, chain };
    };
    /** All of it on its way back up (`HAULS`), 0 to 1. */
    let hauls = 0;
    const pose = (b: Hung): void => {
      const now = placed(b, b.loose, b.falls), home = placed(b, 0, 0);
      let { piece, chain } = now;
      if (hauls>0 && (b.loose>0 || b.falls>0)) {
        // The chain comes for one that stands in the pool, and takes it up swinging; one over her goes back the way it came.
        const hooks = b.falls>0 ? HOOKS : 0, hooked = ease(Math.min(1, hauls/(hooks || 1))), up = ease(Math.max(0, (hauls-hooks)/(1-hooks)));
        const swings = .14*Math.sin(up*Math.PI*3)*(1-up);
        piece = { x: between(piece.x, home.piece.x, up), y: between(piece.y, home.piece.y, up), turn: between(piece.turn, home.piece.turn, up)+swings, grown: between(piece.grown, 1, up) };
        chain = hauls<hooks ? { x: between(chain.x, piece.x, hooked), y: between(chain.y, piece.y, hooked), turn: chain.turn*(1-hooked) } : { x: piece.x, y: piece.y, turn: 0 };
      }
      b.rig.visible = b.falls<=LETS || hauls>=HOOKS;
      k.move(b.chain, chain); b.chain.rotation.z = chain.turn;
      k.move(b.pin, piece); b.pin.scale.setScalar((5-3.3)*.001*piece.grown);
      b.body.rotation.z = piece.turn;
    };
    const moves = (set: (b: typeof hung[number], t: number) => void) => (i: number): Move => (t) => { set(hung[i]!, t); pose(hung[i]!); };
    const loosens = moves((b, t) => { b.loose = t; }), falls = moves((b, t) => { b.falls = t; });
    return {
      play: { ...Object.fromEntries(KINDS.flatMap((kind, i) => [[`loose-${kind}`, loosens(i)], [`fall-${kind}`, falls(i)]])), [HAULS](t: number) { hauls = t; for (const b of hung) pose(b); } },
      idle(time) {
        made.idle?.(time);
        for (const b of hung) if (b.falls<=0 && hauls<=0) { b.wind = time === 0 ? 0 : .017*Math.sin(time*.8+b.i*1.9); pose(b); }
      },
    };
  },
};
/** The shares of a fall (`FALL`) at which the chain lets go of it, it is on her with his blow, and it is on the pool's bottom; how much larger it stands there, nearer than it hung; how high her head is over the coping, and how far up it is hauled first. And the share of their way back up at which a chain has hold of one that stood there. */
const LETS = .4, HITS = FALL.strikes/FALL.ms, LANDS = .807, STANDS = 1.16, HEAD = .2, HAULED = .05, HOOKS = .3;
export default set;
