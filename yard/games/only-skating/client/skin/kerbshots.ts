import * as T from 'three';
import { type At, C, type Kit, type PartShot, glow } from './partkit.ts';
import { random } from './palette.ts';

/**
 * The frame round a page (kerb.tsx): the kerb she skates along, the end of a board that is the way on, and the signs of
 * what she has on it. Drawn by `render/parts.ts` with everything else cut out. The kerb's two pieces are seen straight
 * from the front by a lens of an exact window (`frame`, wide by high) and stand side by side along a page, joint to joint.
 */
const LONG = 8.64, IRON = .56, STONE = 1.04;
const COLD: At = [.34, .46, .62];

/** Bumps that a hand would not feel and light does: a few waves of noise across a face. */
function rough(seed: number): (x: number, y: number) => number {
  const r = random(seed), grid = Array.from({ length: 4096 }, () => r()), at = (x: number, y: number) => grid[(((x%64)+64)%64)*64+(((y%64)+64)%64)]!;
  const soft = (t: number) => t*t*(3-2*t);
  const one = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = soft(x-i), v = soft(y-j); return (at(i, j)*(1-u)+at(i+1, j)*u)*(1-v)+(at(i, j+1)*(1-u)+at(i+1, j+1)*u)*v-.5; };
  return (x, y) => one(x*1.3, y*2.1)*.6+one(x*4.1+9, y*4.7+5)*.3+one(x*13+3, y*13+7)*.16+one(x*31, y*31)*.1;
}
/** A face `w` by `h` about (x, y), its edges broken and its middle worn, each point pushed in by `deep`. */
function face(k: Kit, c: number, x: number, y: number, z: number, w: number, h: number, fine: number, deep: (x: number, y: number) => number): void {
  const geo = new T.PlaneGeometry(w, h, Math.round(w*fine), Math.round(h*fine)), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) pos.setZ(i, -deep(pos.getX(i), pos.getY(i)));
  geo.computeVertexNormals(); k.put(geo, c, { at: [x, y, z] });
}

/** Iron along the kerb's edge: its lip ground bright by every board that came by, its face dark under it, a seam where two lengths meet. */
const iron: PartShot & { readonly frame: readonly [number, number] } = { frame: [LONG, IRON], edge: COLD, build(k) {
  const bump = rough(5), r = random(21);
  // The lip is round, the face under it falls back and comes out again to its lower edge.
  face(k, C.dark, 0, 0, 0, LONG+.02, IRON+.02, 34, (x, y) => { const t = (IRON/2-y)/IRON, lip = t < .26 ? 1-Math.cos((t-.13)/.13*1.35) : .78+.34*Math.sin((t-.26)/.74*Math.PI); return lip*.12+bump(x*1.4, y*3)*.022; });
  k.rod(C.honed, [-LONG/2, IRON/2-.075, -.028], [LONG/2, IRON/2-.075, -.028], .034, .034, 20);
  for (let i = 0; i < 46; i++) { const x = (r()-.5)*(LONG-.5), w = .12+r()*.7, y = IRON/2-.03-r()*.13; k.rod(r() > .3 ? C.honed : C.black, [x-w/2, y, -.006], [x+w/2, y-.01*(r()-.5), -.006], .0045+r()*.004, .003, 6); }
  for (const x of [-LONG/2, LONG/2]) k.box(C.black, .035, IRON+.1, .06, { at: [x, 0, 0] });
} };

/** The kerb's stone, two blocks of it: dark granite, its corners knocked off where they meet, black where wheels have rubbed it. */
const stone: PartShot & { readonly frame: readonly [number, number] } = { frame: [LONG, STONE], edge: COLD, build(k) {
  k.box(C.black, LONG+.2, STONE+.2, .1, { at: [0, 0, -.3] });
  for (const [i, x] of [-LONG/4, LONG/4].entries()) {
    const bump = rough(11+i*7), w = LONG/2-.035, h = STONE+.12;
    face(k, C.slate, x, -.06, 0, w, h, 30, (u, v) => {
      const side = w/2-Math.abs(u)+bump(u*.6+3, v*2.2)*.09, top = h/2-v+bump(u*1.7, 4)*.03, near = Math.max(0, .075-side)/.075, up = Math.max(0, .05-top)/.05;
      // A corner that a truck has knocked off, on each block another.
      const chip = Math.max(0, 1-Math.hypot(u-(i === 0 ? w/2 : -w/2), (v-h/2+.02)*1.3)/(.2+.1*i))*.12;
      return bump(u, v)*.055+near*near*.09+up*up*.05+chip;
    });
  }
  const r = random(8);
  for (let i = 0; i < 7; i++) { const x = (r()-.5)*(LONG-1.6), y = .1+r()*.32, w = .3+r()*.5, up = (r()-.4)*.14; k.put(new T.TubeGeometry(new T.CatmullRomCurve3([[-w, 0], [-w*.2, up], [w, up*.4]].map(([a, b]) => new T.Vector3(x+a!, y+b!, .012))), 20, .009+r()*.008, 5), C.black, {}); }
} };

/** The way on: a board's tail, grip side up, its plies seen along the lower edge, two bolts where the truck was. */
const tail: PartShot = { from: [-3, -30], edge: COLD, build(k) {
  const long = 4.6, wide = 1.04, part = [.16, 1] as const;
  for (const [i, ply] of [C.ply, 0x2f6f63, C.wood, C.red, C.ply].entries()) k.deck(i === 0 ? C.grip : C.wood, long-i*.012, wide-i*.012, { at: [0, 0, -i*.075] }, ply, part);
  for (const y of [-.22, .22]) { k.rod(C.bright, [.56, y, .02], [.56, y, .075], .062, .05); k.rod(C.black, [.56, y, .07], [.56, y, .08], .026, .026, 6); }
} };

/** Six-sided, a hole through it, its edge broken where the spanner took it. */
function nut(k: Kit, r: number): void {
  const six = (q: number, from = 30) => Array.from({ length: 6 }, (_, i) => [Math.cos((from+i*60)*Math.PI/180)*q, Math.sin((from+i*60)*Math.PI/180)*q] as const), hole = Array.from({ length: 36 }, (_, i) => [Math.cos(-i*Math.PI/18)*r*.52, Math.sin(-i*Math.PI/18)*r*.52] as const);
  k.cut(C.brass, six(r), r*.62, {}, [hole], r*.07); k.ring(C.gold, r*.62, r*.06, { at: [0, 0, r*.36] });
  for (const z of [-.2, 0, .2]) k.ring(C.dark, r*.52, r*.03, { at: [0, 0, z*r] });
}
/** Two of them, one leaning on the other. */
const nuts: PartShot = { from: [-16, 14], build(k) {
  nut(k.sub({ at: [.74, .42, -.3], turn: [-12, -10, 12] }), .84); nut(k.sub({ at: [-.46, -.28, .34], turn: [8, 14, -9] }), .98);
} };

/** The army's own small set, in worn olive: a speaker, a dial, three keys, a handle and an aerial that has been sat on. */
const radio: PartShot = { from: [-14, 10], edge: COLD, build(k) {
  const green = 0x9fb283;
  k.box(green, 3, 1.72, .8); k.box(0x7f9166, 3.04, .2, .84, { at: [0, -.78, 0] });
  k.rod(C.black, [-.72, .02, .38], [-.72, .02, .46], .62, .62, 48); k.ring(C.bright, .62, .055, { at: [-.72, .02, .46] }); for (const r of [.2, .36, .5]) k.ring(C.dark, r, .025, { at: [-.72, .02, .47] }); k.ball(C.steel, .15, { at: [-.72, .02, .44] });
  k.box(C.cream, 1.24, .46, .08, { at: [.72, .42, .42] }); k.box(C.black, 1.34, .56, .06, { at: [.72, .42, .4] }); k.box(C.red, .07, .5, .06, { at: [.98, .42, .48] }); for (const x of [.24, .44, .64, .84, 1.18]) k.box(C.dark, .025, .16, .04, { at: [x, .52, .455] });
  for (const x of [.32, .72, 1.12]) k.box(C.cream, .3, .42, .22, { at: [x, -.3, .44] });
  for (const x of [-.92, .92]) k.rod(C.steel, [x, .84, 0], [x, 1.18, 0], .055); k.rod(C.dark, [-.98, 1.2, 0], [.98, 1.2, 0], .09);
  k.wire(C.bright, [[1.3, .84, -.1], [1.42, 1.3, -.1], [1.72, 1.66, -.1], [1.78, 2.05, -.1]], .035); k.ball(C.bright, .075, { at: [1.78, 2.08, -.1] });
} };

/** Her board from underneath, its middle bare: her cards lie there (kerb.tsx). */
const deck: PartShot = { from: [0, -8], edge: COLD, build(k) { k.under(C.wood, {}, 4.1, 1.08, C.cream, C.ply); } };

/** Her book of the city, years in a coat pocket: a red cloth cover with a corner gone, its spine mended with grip tape, the way she means to go painted across it. */
const book: PartShot = { from: [24, 16], lean: -7, edge: COLD, build(k) {
  const w = 2.3, h = 2.9, thick = .62;
  k.box(C.red, w, h, .13, { at: [0, 0, -thick/2] }); k.rod(C.red, [-w/2+.02, -h/2, 0], [-w/2+.02, h/2, 0], thick/2+.06);
  k.box(C.cream, w-.2, h-.2, thick-.1, { at: [.02, 0, 0] });
  for (const z of [-.18, -.06, .07, .19]) k.box(C.stone, .02, h-.24, .022, { at: [w/2-.075, 0, z] });
  // Leaves put in later stand out of it.
  k.box(C.yellow, .5, .34, .02, { at: [w/2-.1, .62, .12], turn: [0, 0, 6] }); k.box(C.sky, .46, .3, .02, { at: [w/2-.12, -.5, -.08], turn: [0, 0, -4] });
  k.cut(C.red, [[-w/2, -h/2], [w/2-.02, -h/2], [w/2, h/2-.62], [w/2-.3, h/2-.44], [w/2-.5, h/2], [-w/2, h/2]], .13, { at: [0, 0, thick/2] });
  const front = thick/2+.1;
  for (const y of [-.86, .8]) { k.box(C.grip, .84, .4, .04, { at: [-w/2+.34, y, front], turn: [0, 0, y > 0 ? 3 : -2] }); k.rod(C.grip, [-w/2+.02, y-.2, 0], [-w/2+.02, y+.2, 0], thick/2+.1); }
  k.wire(C.cream, [[-.34, -1.02, front], [-.1, -.4, front], [.42, -.3, front], [.3, .3, front], [.7, .62, front]], .085);
  k.ball(C.cream, .17, { at: [-.34, -1.02, front], size: [1, 1, .4] }); for (const t of [45, -45]) k.box(C.yellow, .52, .13, .07, { at: [.72, .72, front+.05], turn: [0, 0, t] });
} };

/** Paper by a street lamp: as bright as the numbers sprayed beside it. */
const PAPER = glow(0xd9cdb2);
/** A scrap torn off something, a question painted on it with the wide brush, stuck up with a strip of tape. */
const help: PartShot = { from: [-8, 6], lean: 5, edge: COLD, build(k) {
  k.cut(PAPER, [[-1.15, -1.36], [-.7, -1.44], [-.3, -1.34], [.12, -1.46], [.62, -1.36], [1.1, -1.42], [1.2, -.7], [1.1, .1], [1.22, .8], [1.12, 1.4], [.5, 1.34], [-.2, 1.44], [-.8, 1.36], [-1.2, 1.42], [-1.12, .5], [-1.24, -.4]], .07);
  k.wire(C.red, [[-.56, .42, .07], [-.5, .84, .07], [0, 1.02, .07], [.5, .78, .07], [.46, .3, .07], [.08, -.04, .07], [.02, -.42, .07]], .19); k.ball(C.red, .24, { at: [.02, -.94, .06], size: [1, 1, .5] });
  k.wire(C.red, [[.5, .4, .06], [.52, 0, .06], [.51, -.26, .06]], .04); k.ball(C.red, .07, { at: [.51, -.3, .06] });
  k.box(C.sky, 1.1, .36, .05, { at: [-.1, 1.4, .08], turn: [0, 0, -5] });
} };

export const KERB_SHOTS: Readonly<Record<string, PartShot & { readonly frame?: readonly [number, number] }>> = { 'thing.kerb_iron': iron, 'thing.kerb_stone': stone, 'thing.kerb_tail': tail, 'thing.kerb_nuts': nuts, 'thing.kerb_radio': radio, 'thing.kerb_deck': deck, 'thing.kerb_book': book, 'thing.kerb_help': help };
