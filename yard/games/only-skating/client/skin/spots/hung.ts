// The Deep End with his collection hung over it: four pieces of the park she lost, one for each kind of trick, each on a
// chain from the dome's crane. One comes off its rail and rides over her head; it comes down on her, goes over the edge,
// and lies in the pool from then on, where it can be skated.

import { both, box, cord, egg, group, loft, plate, ring, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { follows, type Kit, type Move, type SpotSet } from '../spot.ts';
import { HAULS } from '../../../mechanics/line/spots-bosses.ts';
import { KINDS, type Kind } from '../../../mechanics/types.ts';
import { ASIDE, COMES_DOWN, FALL, FLOOR, HAUL, HAULS_MS, PIECES, SWINGS_ON, TALL, overHer, overScale, pieceIs, type PieceIs } from '../../hung-at.ts';
import { halo, push, sheet } from '../front-parts.ts';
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
/** How far from one moment to another, 0 to 1. */
const along = (ms: number, from: number, to: number): number => Math.min(1, Math.max(0, (ms-from)/(to-from)));

/** A piece as a slab, in shares of the stage's height at its own size: its middle under its ring, and half its height and width. */
const MID = .16, HALF = TALL-MID, WIDE = .135;
/** How high its middle is over the ground it lies on, turned so far: on its foot, on a corner, on its side. */
const middle = (turn: number): number => Math.abs(Math.cos(turn))*HALF+Math.abs(Math.sin(turn))*WIDE;
/** Stood on its corner it is as likely to go one way as the other: from there on it falls. */
const CORNER = Math.atan2(WIDE, HALF);
/** ms of a fall: how long it is drawn up before its chain lets it go, and how long it lies on her before it slides off. */
const LETS = 600, ON_HER = 70;
/** How high her head is over the coping; how far up it is drawn first, and how it leans as it slides off her. */
const HEAD = .2, DRAWN = .04, LEANS = -.3;
/** How fast the four make room, or have it again: the whole way in so much of a second. */
const MAKES_ROOM = 2;

/** What a thing as heavy as that knocks out of the ground: it goes out flat to both sides, before it and past its ends, and thins. */
const DUST = `float n=.85+puff(vec2(q.x*1.5-sign(q.x)*push*.9,q.y*1.1+push*.5)), wide=.42+.56*sqrt(push), high=(.45+.5*push)*(1.-.4*abs(q.x));
  c=vec3(.8,.78,.7)*(.72+.35*n); a=.8*n*(1.-push)*(1.-smoothstep(wide*.4,wide,abs(q.x)))*smoothstep(-.1,.35,abs(q.x))*(1.-smoothstep(high*.25,high,st.y));`;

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
      const dust = sheet(k.pin(at.stands, FLOOR, 3.62), 860, 230, [0, 100, 0], { value: i*7 }, false, DUST);
      // Over her head it hangs before the dome's ribs, as dark as it is: a light goes there with it.
      const lamp = halo(k.pin(at.hangs.x, at.hangs.y, 3.2), 230, [0, 0, 0], '.62,.58,.42', { value: 0 });
      push(dust, 0); push(lamp, 0);
      return { i, kind, at, pin, chain, body, rig, dust, lamp, loose: 0, falls: 0, rises: false, wind: 0 };
    });
    type Hung = typeof hung[number];
    /** The stage's width by its height, and how far the four have made room for whoever stands beside him. */
    let aspect = 2, aside = 0;
    /** Where each has its places now. */
    let places = {} as Readonly<Record<Kind, PieceIs>>;
    const placed = (): void => { places = Object.fromEntries(KINDS.map((kind) => [kind, pieceIs(kind, aspect, ease(aside))])) as typeof places; };
    type Spot = { readonly x: number; readonly y: number; readonly turn: number };
    type Piece = Spot & { readonly grown: number };
    /** A piece turned about its middle, which is here: where its ring is then. */
    const about = (x: number, y: number, turn: number, grown: number): Piece => ({ x: x-Math.sin(turn)*MID*grown/aspect, y: y-Math.cos(turn)*MID*grown, turn, grown });
    /** Off its catch with a jerk, along the rail to her, and swinging where it stops. */
    const hangs = ({ kind, at: { over }, wind }: Hung, loose: number): Piece => {
      const { hangs, size } = places[kind];
      const jerk = Math.min(1, loose/.18), goes = ease(along(loose, .18, .78)), there = overScale(aspect);
      const swings = loose<=0 ? 0 : (loose<.18 ? .09*Math.sin(jerk*Math.PI*3) : 0)+.2*Math.sin((loose-.18)*11)*(1-loose)*Number(loose>.18);
      return { x: between(hangs.x, over, goes), y: between(hangs.y+.03*jerk, overHer(aspect)-TALL*there, goes), turn: swings+wind*(loose>0 ? 1.7 : 1), grown: between(size, there, goes) };
    };
    /**
     * So many ms into its fall: drawn up a little, creaking; let go, and down on her head faster and faster; there it lies
     * till she gives under it or throws it off; over the edge, turning as it drops; and down on a corner with all its
     * weight. From there it falls flat, or goes over once and then flat, and rocks till it lies.
     */
    const fallen = (b: Hung, ms: number): Piece => {
      const from = hangs(b, 1), { comes, stands, floor, stood } = places[b.kind], { lands, flat, over } = COMES_DOWN[b.kind], size = from.grown;
      const drawn = DRAWN*ease(along(ms, 0, LETS*.8));
      if (ms<=LETS) return { ...from, y: from.y-drawn, turn: from.turn+.04*Math.sin(ms*.045)*along(ms, 0, 200) };
      const lean = from.turn, y0 = from.y-DRAWN+MID*size, her = { x: k.hero.x+.012, y: k.hero.y-HEAD-HALF*size*.8 };
      if (ms<=FALL.strikes) { const t = along(ms, LETS, FALL.strikes)**2; return about(between(from.x, her.x, t), between(y0, her.y, t), between(lean, -.06, t), size); }
      const slides = FALL.strikes+ON_HER, sinks = .035;
      if (ms<=slides) { const t = along(ms, FALL.strikes, slides); return about(her.x+.004*t, her.y+sinks*ease(t), between(-.06, LEANS, t*t), size); }
      const end = over ? -2*Math.PI : 0, meets = over ? -1.25 : -.5;
      if (ms<=lands) {
        const t = along(ms, slides, lands), grown = between(size, stood, t);
        return about(between(her.x+.004, comes, t), between(her.y+sinks, floor-middle(meets)*stood, .25*t+.75*t*t), between(LEANS, meets, t), grown);
      }
      // On the ground: how far it has turned says how high its middle is, so that it is always on a corner or its foot.
      const tips = end+(over ? CORNER : 0), t = along(ms, lands, flat);
      const turn = over ? (t<.68 ? between(meets, tips, 1-(1-t/.68)**1.8) : between(tips, end, ((t-.68)/.32)**2)) : between(meets, end, t*t);
      const after = Math.max(0, ms-flat)/(FALL.ms-flat), rocks = ms<=flat ? 0 : .07*Math.sin(after*Math.PI*3)*(1-after)**2;
      return about(between(comes, stands, 1-(1-along(ms, lands, flat+60))**2), floor-middle(turn+rocks)*stood, turn+rocks, stood);
    };
    /** Its dust, so many ms into its fall: where it first comes down, and again where it falls flat. */
    const dusty = (b: Hung, ms: number): { readonly x: number; readonly t: number } => {
      const { lands, flat, over } = COMES_DOWN[b.kind], { comes, stands } = places[b.kind];
      return over && ms>=flat ? { x: stands, t: along(ms, flat, FALL.ms+260) } : { x: between(comes, stands, .3), t: along(ms, lands, over ? flat : FALL.ms) };
    };
    /** What stood in the pool as he got up (`rises`) on its way back up (`HAULS`), in ms: what he lets go of meanwhile comes down past it. */
    let hauls = 0;
    /**
     * The chain comes down for it with a rattle and has it; it is pulled taut, and the piece tips before it leaves the
     * ground; and up it goes, slowly and then not, stops hard under the beam and swings there till it is still.
     */
    const hauled = (b: Hung, home: Piece): { readonly piece: Piece; readonly chain: Spot } => {
      const ms = hauls-HAUL.apart*b.i, down = fallen(b, FALL.ms), has = along(ms, 0, HAUL.hooks), up = ms-HAUL.lifts, side = b.i%2 ? 1 : -1;
      const tips = .13*side*ease(along(ms, HAUL.hooks+40, HAUL.lifts)), t = along(up, 0, HAUL.takes), high = t*t*(2.2-1.2*t);
      const late = Math.max(0, up-HAUL.takes)/1000, stops = .02*Math.exp(-late*7)*Math.sin(late*26)*Number(up>HAUL.takes);
      const swings = up<=0 ? tips : (.13*side*Math.cos(up/1000*7.4))*Math.exp(-up/1000*1.5)*(1-along(hauls, HAULS_MS+SWINGS_ON*.7, HAULS_MS+SWINGS_ON));
      const piece = { x: between(down.x, home.x, ease(t)), y: between(down.y, home.y, high)+stops-.012*ease(along(ms, HAUL.hooks+40, HAUL.lifts))*(1-t), turn: swings, grown: between(down.grown, home.grown, high) };
      const rattles = has<1 ? .16*Math.sin(ms*.05)*(1-has) : 0;
      return { piece, chain: has<1 ? { x: between(home.x, down.x, has), y: between(-.1, down.y, has*has), turn: rattles } : { x: piece.x, y: piece.y, turn: 0 } };
    };
    const pose = (b: Hung): void => {
      const ms = b.falls*FALL.ms, down = b.falls>0, home = hangs(b, 0);
      let piece = down ? fallen(b, ms) : hangs(b, b.loose), chain: Spot = { ...piece, turn: 0 }, dust = down ? dusty(b, ms) : { x: places[b.kind].stands, t: 0 };
      if (down && ms>LETS) {
        // It lets go, whips and goes up out of the picture.
        const held = hangs(b, 1), t = along(ms, LETS, FALL.ms);
        chain = { x: held.x, y: held.y-DRAWN-.07*Math.min(1, t*9)-.5*ease(along(t, .25, 1)), turn: .34*Math.sin(t*26)*(1-t)**2 };
      }
      if (hauls>0 && b.rises) { ({ piece, chain } = hauled(b, home)); dust = { x: piece.x, t: along(hauls-HAUL.apart*b.i, HAUL.lifts-40, HAUL.lifts+700)*.9 }; }
      b.rig.visible = !down || ms<=LETS || (b.rises && hauls-HAUL.apart*b.i>=HAUL.hooks);
      k.move(b.chain, chain); b.chain.rotation.z = chain.turn;
      k.move(b.pin, piece); b.pin.scale.setScalar((5-3.3)*.001*piece.grown);
      b.body.rotation.z = piece.turn;
      const lit = down ? 1-along(ms, LETS, FALL.strikes) : ease(along(b.loose, .3, .9));
      k.move(b.lamp.parent as Group, { x: piece.x, y: piece.y+MID*piece.grown }); b.lamp.visible = lit>0; push(b.lamp, lit*.9);
      k.move(b.dust.parent as Group, { x: dust.x, y: places[b.kind].floor }); b.dust.visible = dust.t>0 && dust.t<1; push(b.dust, dust.t);
    };
    const room = follows(MAKES_ROOM, (t) => { aside = t; placed(); for (const b of hung) pose(b); });
    const moves = (set: (b: typeof hung[number], t: number) => void) => (i: number): Move => (t) => { set(hung[i]!, t); pose(hung[i]!); };
    const loosens = moves((b, t) => { b.loose = t; }), falls = moves((b, t) => { if (b.falls<=0 && t>0) b.rises = false; b.falls = t; });
    return {
      fit(a) { made.fit?.(a); aspect = a; placed(); for (const b of hung) pose(b); },
      play: { ...Object.fromEntries(KINDS.flatMap((kind, i) => [[`loose-${kind}`, loosens(i)], [`fall-${kind}`, falls(i)]])), [HAULS](t: number) {
        if (hauls === 0 && t>0) for (const b of hung) b.rises = b.falls>=1;
        hauls = t*(HAULS_MS+SWINGS_ON); for (const b of hung) pose(b);
      }, [ASIDE]: room.to },
      idle(time) {
        made.idle?.(time);
        room.idle(time);
        for (const b of hung) if (b.falls<=0) { b.wind = time === 0 ? 0 : .017*Math.sin(time*.8+b.i*1.9); pose(b); }
      },
    };
  },
};
export default set;
