import * as T from 'three';
import { type At, C, type Kit, type PartShot, glow } from './partkit.ts';

/**
 * What stands in the places by the road (hide.ts), each thing cut out for the page to put there (standing.tsx): what it
 * does is what it is. In a Stash they stand; in a Rest and in the pump room they hang by ropes from a pipe. Drawn by
 * `render/parts.ts` in the parts' own paint, edged by the lamp behind them.
 */
const LAMP: At = [.72, .4, .16];

/** A rope from one place to another, a turn of it round what it holds where it is closed. */
const rope = (k: Kit, pts: readonly At[], r = .045, closed = false) => k.wire(C.cream, pts, r, closed);

/** A board stood on its tail, its top towards you, seen from underneath: a white star on worn paint. */
function twin(k: Kit, x: number, z: number, lean: number): void {
  const b = k.sub({ at: [x, 0, z], turn: [0, 0, 90+lean] });
  b.under(C.red, {}, 3, .92); b.cut(C.wood, [[-.5, -.4], [.4, -.4], [.5, -.1], [.36, .16], [.5, .4], [-.34, .4], [-.5, .12]], .02, { at: [0, 0, .08] });
  b.star(C.cream, .3, 5, { at: [0, 0, .1], turn: [0, 0, -90], size: [1, 1, .4] });
}

/** An iron box with its trays pulled open, a spanner as long as an arm, a hammer and a skate key stood in it. */
function tools(k: Kit): void {
  k.box(C.red, 2.5, .72, 1.1, { at: [0, -.72, 0] }); for (const x of [-1.16, 1.16]) for (const y of [-.96, -.5]) k.ball(C.steel, .06, { at: [x, y, .56] }); k.box(C.steel, 2.56, .1, 1.16, { at: [0, -1.06, 0] });
  k.box(C.bright, .42, .24, .1, { at: [0, -.6, .57] }); k.box(C.black, 2.3, .06, .9, { at: [0, -.34, 0] });
  for (const [y, z] of [[-.1, .66], [.12, .94]] as const) { k.box(C.red, 2.4, .2, .42, { at: [0, y, z] }); k.box(C.black, 2.2, .04, .3, { at: [0, y+.1, z] }); for (const x of [-1.22, 1.22]) k.box(C.steel, .05, .62, .08, { at: [x, y-.14, z-.24], turn: [40, 0, 0] }); }
  // Two bearings on their edge and two wheels, on the tray in front.
  for (const x of [-.88, -.46]) { k.ring(C.bright, .15, .06, { at: [x, .36, .94] }); k.ring(C.dark, .07, .035, { at: [x, .36, .94] }); } k.wheel(C.cream, .22, { at: [.46, .36, .94] }); k.wheel(C.cream, .22, { at: [.9, .34, .92] });
  const s = k.sub({ at: [.46, .5, -.14], turn: [0, 0, -17] });
  s.box(C.bright, .3, 2, .14, { at: [0, .1, 0] }); s.box(C.steel, .12, 1.3, .16, { at: [0, 0, 0] });
  s.cut(C.bright, [[-.5, 1.02], [.5, 1.02], [.62, 1.36], [.5, 1.86], [.24, 1.86], [.24, 1.42], [-.2, 1.42], [-.2, 1.78], [-.46, 1.7], [-.6, 1.36]], .22);
  const t = k.sub({ at: [-.62, .42, -.16], turn: [0, 0, 20] }); t.rod(0x8b95a2, [0, -.8, 0], [0, .9, 0], .13); t.rod(C.steel, [-.5, .9, 0], [.5, .9, 0], .13); for (const x of [-.5, .5]) t.rod(C.bright, [x, .9, 0], [x*1.24, .9, 0], .18, .18, 6);
  k.rod(C.wood, [-.1, -.3, -.2], [-.16, .98, -.3], .1); k.box(C.steel, .62, .26, .28, { at: [-.16, 1.04, -.3], turn: [0, 0, 4] });
}
const TOOLS: PartShot = { from: [-20, 14], edge: LAMP, build: tools };

/** Two boards alike to the last scrape, a rope led twice round the pair and tied in front. */
const TWINS: PartShot = { from: [-14, 7], edge: LAMP, build(k) {
  twin(k, -.58, -.04, -5); twin(k, .58, .04, 6);
  for (const [y, t] of [[-.14, .02], [.04, -.03]] as const) rope(k, [[-1.07, y, .02], [-.98, y+t, .2], [-.5, y-.05, .24], [0, y-.06, .32], [.5, y-.05, .26], [1.0, y-t, .22], [1.09, y, .02], [.9, y+.02, -.22], [0, y+.03, -.26], [-.9, y+.02, -.22]], .055, true);
  k.ball(C.cream, .13, { at: [0, -.1, .36] }); rope(k, [[0, -.1, .4], [-.16, -.4, .46], [-.1, -.7, .4]], .045); rope(k, [[0, -.1, .4], [.18, -.36, .46], [.12, -.8, .4]], .045);
} };

/** A ration tin with its lid off, heaped with coin. */
const COIN: PartShot = { from: [-18, 20], edge: [.36, .22, .1], build(k) {
  k.rod(C.steel, [0, -1.1, 0], [0, .34, 0], 1, 1, 56); for (const y of [-1.06, -.5, -.36, .3]) k.ring(C.bright, 1.01, .05, { at: [0, y, 0], turn: [90, 0, 0] });
  k.rod(C.green, [0, -.96, 0], [0, -.6, 0], 1.02, 1.02, 56); k.rod(C.green, [0, -.26, 0], [0, .16, 0], 1.02, 1.02, 56); k.rod(C.black, [0, .3, 0], [0, .345, 0], .94, .94, 48);
  // The heap: a dark core, and large coins leaning on it, each with its face to you.
  k.ball(0x7a5a20, .84, { at: [0, .3, -.05], size: [1, .66, .9] });
  for (const [x, y, z, up, round] of [[-.62, .5, .46, -34, -20], [-.18, .44, .72, -40, -6], [.3, .46, .68, -36, 8], [.7, .52, .4, -38, 24], [-.76, .62, .02, -46, -40], [.8, .66, -.02, -44, 40], [-.4, .76, .32, -34, -14], [.08, .74, .5, -30, 2], [.52, .8, .2, -36, 18], [-.5, .92, -.06, -44, -22], [-.06, 1.0, .18, -28, -4], [.32, 1.06, -.08, -36, 12], [-.1, 1.2, -.12, -40, 6]] as const) k.coin(.37, { at: [x, y, z], turn: [up, round, 0] });
  for (const [x, z, t] of [[1.1, .8, -70], [1.46, .5, -66], [-.62, 1.2, -72]] as const) k.coin(.34, { at: [x, -1.0, z], turn: [t, x*8, 0] });
  const lid = k.sub({ at: [-1.12, -.62, .5], turn: [8, -24, 18] }); lid.rod(C.steel, [0, 0, -.05], [0, 0, .05], .62, .62, 40); for (const r of [.5, .3]) lid.ring(C.bright, r, .03, { at: [0, 0, .05] });
} };

/** Fire: tongues of it, white at the root and red at the tip, with nothing solid in them. */
function flame(k: Kit, at: At, high: number, wide: number, lean: number): void {
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 128; const g = cv.getContext('2d')!, down = g.createLinearGradient(0, 0, 0, 128);
  for (const [t, c] of [[0, 'rgba(190,30,6,0)'], [.22, 'rgba(222,54,8,.5)'], [.5, 'rgba(250,112,20,.86)'], [.8, 'rgba(255,186,64,.95)'], [1, 'rgba(255,232,150,1)']] as const) down.addColorStop(t, c);
  g.fillStyle = down; g.fillRect(0, 0, 4, 128);
  const geo = new T.LatheGeometry(Array.from({ length: 24 }, (_, i) => { const t = i/23; return new T.Vector2(wide*Math.sin(Math.PI*Math.min(1, .16+t*.84))**.8*(1-t*.35), t*high); }), 20), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) { const t = pos.getY(i)/high; pos.setX(i, pos.getX(i)+lean*t*t+.09*wide*Math.sin(t*9+lean*20)); }
  k.put(geo, new T.MeshBasicMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, side: T.FrontSide }), { at });
}
/** An oil drum with a fire in it, and the end of a board going in. */
const BURN: PartShot = { from: [-16, 12], edge: [1, .42, .1], build(k) {
  k.rod(C.steel, [0, -1.3, 0], [0, .4, 0], .86, .86, 48); for (const y of [-1.26, -.72, -.18, .36]) k.ring(C.steel, .88, .055, { at: [0, y, 0], turn: [90, 0, 0] }); k.rod(C.red, [0, -.66, 0], [0, -.24, 0], .875, .875, 48);
  for (const [x, y] of [[-.4, -.96], [.02, -1], [.42, -.94], [-.2, .08], [.28, .1]] as const) k.box(glow(0xff8a24), .2, .13, .3, { at: [x, y, .74] });
  k.rod(glow(0xf26a14), [0, .3, 0], [0, .36, 0], .8, .8, 40); k.deck(C.sky, 1.9, .6, { at: [.34, .86, -.2], turn: [0, 24, 62] }, C.wood, [-.6, 1]);
  for (const [x, z, h, w, l] of [[-.42, -.1, 1.15, .3, -.12], [.1, -.2, 1.5, .36, .1], [.5, .02, .9, .26, .16], [-.16, .2, 1.25, .34, -.06], [.28, .3, .95, .28, .1], [-.5, .32, .7, .22, -.1], [.02, .46, .62, .22, .04]] as const) flame(k, [x, .3, z], h, w, l);
} };

/** A sheet of canvas hung by its two ends from the pipe, a blanket and a pillow in it. */
const HAMMOCK: PartShot = { from: [-9, 13], edge: LAMP, build(k) {
  const long = 1.75, deep = .5, low = (u: number): number => 1.1*u*u-.75;
  /** A stretch of cloth in it, from `a` to `b` along it, hanging `over` its sides, `off` from the canvas. */
  const cloth = (c: number, a: number, b: number, half: number, over: number, off: number) => {
    const n = 60, m = 26, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      // Across, a trough; what is laid over it goes over the near side and hangs.
      const u = a+(b-a)*i/n, v = j/m*2-1, g = 1-.82*Math.abs(u)**3.4, lap = over > 0 && v > .7 ? (v-.7)/.3 : 0, w = lap > 0 ? 1 : over > 0 ? Math.max(-1, v/.7) : v, fold = .02*Math.sin(u*31+v*3)+.016*Math.sin(v*17+u*5);
      pos.push(u*long, low(u)+deep*w*w*g+off-lap*over+fold, (half+(lap > 0 ? .07+.05*Math.sin(u*19) : 0))*w*g);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i*(m+1)+j; idx.push(p, p+m+1, p+1, p+1, p+m+1, p+m+2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); k.put(geo, c);
  };
  // A blue blanket and a white sheet turned down over it: in red with cream stripes it was read as meat on two hooks.
  cloth(0x8b9a68, -1, 1, .8, 0, 0); cloth(0x3a6fd0, -.3, .72, .8, .5, .05); cloth(C.white, -.4, -.16, .82, .52, .075);
  // A pillow: two skins of cloth sewn round their edge, its corners pulled out and its sides drawn in, dented where a head was.
  const pillow = (side: 1 | -1) => {
    const n = 34, pos: number[] = [], idx: number[] = [], w = (t: number, o: number): number => t*(1-.13*(1-o*o));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i/n*2-1, v = j/n*2-1, fat = Math.sqrt(Math.max(0, (1-u**4)*(1-v**4))); pos.push(w(u, v)*.52, side*fat*(.2-.03*Math.exp(-((u*u+v*v)*3)))+.006*Math.sin(u*6+v*4)*fat, w(v, u)*.68); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = i*(n+1)+j; idx.push(...(side > 0 ? [p, p+1, p+n+1, p+1, p+n+2, p+n+1] : [p, p+n+1, p+1, p+1, p+n+1, p+n+2])); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  };
  for (const side of [1, -1] as const) k.put(pillow(side), C.white, { at: [-1.02, .3, .12], turn: [22, 0, -26], size: [1.15, 1.25, 1.1] });
  for (const s of [-1, 1]) { const eye: At = [s*2.02, .92, 0]; for (const z of [-.14, -.05, .05, .14]) rope(k, [[s*long*.99, low(1)+.06, z], [s*1.9, .66, z*.5], eye], .022); k.ring(C.bright, .1, .035, { at: eye }); rope(k, [eye, [s*2.06, 1.3, 0], [s*2.08, 1.9, 0]], .05); rope(k, [[s*2.08, 1.9, -.16], [s*2.08, 2.06, 0], [s*2.08, 1.9, .16], [s*2.08, 1.72, 0]], .05, true); }
} };

/** The toolbox on a plank, the plank slung on two ropes. */
const SLUNG: PartShot = { from: [-14, 10], edge: LAMP, build(k) {
  tools(k.sub({ at: [0, 0, 0] })); k.box(C.wood, 3.7, .14, 1.3, { at: [0, -1.2, .1] });
  for (const s of [-1, 1]) { for (const z of [-.5, .7]) rope(k, [[s*1.68, -1.28, z], [s*1.7, -.9, z], [s*1.72, .8, .1]], .045); rope(k, [[s*1.68, -1.3, -.54], [s*1.68, -1.3, .74]], .045); k.ball(C.cream, .1, { at: [s*1.72, .82, .1] }); rope(k, [[s*1.72, .8, .1], [s*1.74, 2.3, .1]], .055); rope(k, [[s*1.74, 2.3, -.06], [s*1.74, 2.46, .1], [s*1.74, 2.3, .26], [s*1.74, 2.12, .1]], .05, true); }
} };

/** The pump room's last door: a hatch in the pipes, off its catch, and what is behind it showing round the edge. */
const HATCH: PartShot = { from: [-14, 4], build(k) {
  k.ring(C.dark, 1.3, .2); for (let i = 0; i < 12; i++) k.ball(C.bright, .075, { at: [Math.cos(i*Math.PI/6)*1.3, Math.sin(i*Math.PI/6)*1.3, .18] }); k.rod(glow(0xb48cff), [0, 0, -.1], [0, 0, -.04], 1.18, 1.18, 56);
  const door = k.sub({ at: [-1.12, 0, .06], turn: [0, -24, 0] }); door.rod(C.steel, [1.12, 0, 0], [1.12, 0, .16], 1.08, 1.02, 56); door.ring(C.bright, .98, .04, { at: [1.12, 0, .16] }); door.rod(C.dark, [1.12, 0, .16], [1.12, 0, .4], .12);
  door.ring(C.red, .56, .075, { at: [1.12, 0, .42] }); for (const a of [20, 80, 140]) door.rod(C.red, [1.12-Math.cos(a/57.3)*.56, -Math.sin(a/57.3)*.56, .42], [1.12+Math.cos(a/57.3)*.56, Math.sin(a/57.3)*.56, .42], .045); for (const y of [-.6, .6]) k.box(C.bright, .4, .22, .3, { at: [-1.2, y, .12] });
} };

/**
 * What Lord Alabaster's people leave where she has been (grid.tsx): two brass posts, his red rope between them, and on it
 * his card, white, with the little carved hand of his rod on it. Large and few, since the map has it a thumb's nail wide.
 */
const ROPED: PartShot = { from: [-10, 8], fill: 1, edge: LAMP, build(k) {
  for (const s of [-1, 1]) {
    k.rod(C.brass, [s*1.5, -1, 0], [s*1.5, -.9, 0], .42, .36); k.rod(C.brass, [s*1.5, -.92, 0], [s*1.5, -.78, 0], .3, .12);
    k.rod(C.brass, [s*1.5, -.9, 0], [s*1.5, .66, 0], .105); k.ball(C.gold, .2, { at: [s*1.5, .78, 0] }); k.ring(C.gold, .13, .05, { at: [s*1.5, .5, 0], turn: [90, 0, 0] });
  }
  k.wire(0xa8202c, [[-1.42, .5, .1], [-1.06, .16, .16], [-.52, -.12, .2], [0, -.2, .22], [.52, -.12, .2], [1.06, .16, .16], [1.42, .5, .1]], .15);
  for (const s of [-1, 1]) k.rod(C.gold, [s*1.45, .54, .08], [s*1.27, .34, .13], .16);
  const card = k.sub({ at: [0, -.42, .42], turn: [0, 0, -3] });
  card.box(C.white, 1.06, .92, .05); card.box(glow(0xe9e4d6), 1, .86, .02, { at: [0, 0, .03] });
  // The hand at the end of his rod, held up: a cuff, a palm, four fingers and a thumb.
  const hand = card.sub({ at: [.02, -.05, .05], size: [1.12, 1.12, .12] }), ink = glow(0x20242e);
  hand.rod(ink, [0, -.36, 0], [0, -.2, 0], .055); hand.box(ink, .24, .07, .1, { at: [0, -.24, 0] }); hand.ball(ink, .165, { at: [0, -.03, 0], size: [1, 1.12, .3] });
  for (const [x, y, x2, y2, r] of [[-.105, .04, -.15, .27, .036], [-.038, .08, -.055, .36, .04], [.035, .08, .045, .35, .04], [.1, .05, .135, .27, .036], [.1, -.1, .27, .08, .042]] as const) { hand.rod(ink, [x, y, 0], [x2, y2, 0], r*1.1, r); hand.ball(ink, r, { at: [x2, y2, 0] }); }
} };

/** By the picture's name in the art run. */
export const HIDE_SHOTS: Readonly<Record<'thing.hang_roped' | 'thing.hide_upgrade' | 'thing.hide_copy' | 'thing.hide_gold' | 'thing.hide_remove' | 'thing.hang_rest' | 'thing.hang_upgrade' | 'thing.hang_door', PartShot>> = {
  'thing.hide_upgrade': TOOLS, 'thing.hide_copy': TWINS, 'thing.hide_gold': COIN, 'thing.hide_remove': BURN, 'thing.hang_rest': HAMMOCK, 'thing.hang_upgrade': SLUNG, 'thing.hang_door': HATCH, 'thing.hang_roped': ROPED,
};
