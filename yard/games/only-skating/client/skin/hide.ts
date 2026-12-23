import * as T from 'three';
import { poolOfLight } from './pictures.ts';
import { both, box, canvas, cord, egg, finish, group, mesh, plate, ring, rod, weather, type XY } from './materials.ts';
import { P, css, random } from './palette.ts';
import { wheel } from './props.ts';
import { horizon } from './sky.ts';
import { expose, stage } from './stage.ts';
import { HIDE, REST, type PlaceFrame } from './hole.ts';

/** The places by the road (hole.ts), each drawn by `render/hide.ts`: one lamp, what it lights, and the dark round it. */

const FRAME = { w: 5*HIDE.w/HIDE.h, h: 5 } as const;
const across = (share: number) => (share-.5)*FRAME.w, up = (share: number) => (.5-share)*FRAME.h;
type Block = readonly [x0: number, x1: number, y0: number, y1: number];
type Shade = Parameters<typeof finish>[4];
const ROSE = [1, .187, .534] as const, LANTERN = [.9, .46, .15] as const, NO_RIM = [.05, .07, .1] as const;

/** Paint out of a can on whatever it is laid on, `wide` by `high`: soft dots along the hand's way, thick where the hand waits, a mist round it, and what ran down; the stone's pores stay bare. */
function sprayed(p: T.Object3D, colour: number, at: readonly [number, number, number], wide: number, high: number, ways: readonly { readonly fat: number; readonly by: readonly XY[] }[], runs: readonly (readonly [number, number, number])[], seed: number, opacity = .84): T.Mesh {
  const W = 900, H = Math.round(W*high/wide), c = canvas(W, H), r = random(seed), ink = new T.Color(css(colour)), rgb = [ink.r, ink.g, ink.b].map(v => Math.round(255*Math.pow(v, 1/2.2))).join(',');
  const near = () => (r()+r()+r())/1.5-1;
  const dot = (x: number, y: number, size: number, a: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.55, `rgba(${rgb},${a*.62})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(x-size, y-size, size*2, size*2);
  };
  for (const { fat, by } of ways) {
    const line = new T.CatmullRomCurve3(by.map(([x, y]) => new T.Vector3(x*W, y*H, 0))), n = Math.round(line.getLength()/3.2);
    let shake = 0, press = .8;
    for (let i = 0; i <= n; i++) {
      const at = line.getPoint(i/n); shake = shake*.93+near()*.9; press = Math.max(.55, Math.min(1.12, press+near()*.06));
      dot(at.x+shake, at.y+shake*.8, fat*press, .34); for (let k = 0; k < 3; k++) dot(at.x+near()*fat*2.6, at.y+near()*fat*2.6, 1.2+r()*2.6, .5);
    }
  }
  for (const [x, y, h] of runs) { for (let i = 0; i < h; i += 2) dot(x*W+Math.sin(i*.05)*1.6, y*H+i, 4.4-1.6*i/h, .55); dot(x*W, y*H+h, 5.6, .7); }
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${.25+r()*.6})`; const w = 1+r()*r()*7; c.fillRect(r()*W, r()*H, w, .8+r()*2.4); }
  return mesh(p, new T.MeshBasicMaterial({ map: new T.CanvasTexture(c.canvas), transparent: true, depthWrite: false, opacity }), new T.PlaneGeometry(wide, high), ...at);
}
const board = (w: number): { readonly fat: number; readonly by: readonly XY[] }[] => {
  const round = (x: number, y: number, from: number) => Array.from({ length: 12 }, (_, i): XY => [x+.048*Math.cos(from+i*.53), y+.09*Math.sin(from+i*.53)]);
  return [{ fat: 28*w, by: [[.069, .204], [.124, .284], [.211, .324], [.467, .311], [.711, .333], [.824, .284], [.889, .178]] }, { fat: 19*w, by: round(.236, .47, -1.2) }, { fat: 19*w, by: round(.724, .476, -1.9) },
    { fat: 27*w, by: [[.471, .436], [.464, .6], [.484, .756], [.489, .916]] }, { fat: 24*w, by: [[.413, .764], [.449, .853], [.489, .924], [.527, .827], [.569, .733]] }];
};

/** Dressed stone over a stretch of wall, in courses `high` tall, no two blocks of one length; its joints are cut in, dark. */
function courses(p: T.Object3D, [x0, x1, y0, y1]: Block, high: number, seed: number, face = 0, thick = .5) {
  const r = random(seed), n = Math.max(1, Math.round((y1-y0)/high)), h = (y1-y0)/n;
  box(p, P.deep, (x0+x1)/2, (y0+y1)/2, face-.05-thick/2, x1-x0, y1-y0, thick);
  for (let j = 0; j < n; j++) for (let x = x0-r()*1.1; x < x1;) {
    const w = 1.35+r()*.8, a = Math.max(x, x0), b = Math.min(x+w, x1); x += w;
    if (b-a < .05) continue;
    const c = r();
    box(p, c < .3 ? P.slate : c < .5 ? P.steps : P.stone, (a+b)/2, y0+(j+.5)*h, face-.05, b-a-.022, h-.022, .1, .012);
    if (r() < .22) { const s = a+(b-a)*(.2+.6*r()); cord(p, P.deep, [[s, y0+j*h+.02, face+.004], [s+.06, y0+(j+.4)*h, face+.004], [s-.03, y0+(j+.7)*h, face+.004]], .006); }
  }
}
/** Lays the war's dirt on a group and sets how far off, how lit and by what it is edged from behind. */
const aged = (g: T.Object3D, distance: number, look: Shade, tide = -60, height = 4.4) => { weather(g, height, tide); finish(g, distance, 'asked', false, look); };

/** The lamp somebody left burning, hung by its bail at (x, y); the light it throws is the place's own to lay. */
function lamp(p: T.Object3D, x: number, y: number, z: number, size: number) {
  const g = group(p, x, y, z); g.scale.setScalar(size);
  ring(g, P.iron, 0, -.12, 0, .13, .016); rod(g, P.iron, [0, -.24, 0], [0, -.34, 0], .07, .16, 20); rod(g, P.nickel, [0, -.34, 0], [0, -.4, 0], .17, .17, 20);
  rod(g, P.wick, [0, -.78, 0], [0, -.4, 0], .1, .1, 20); egg(g, P.ice, 0, -.6, .06, .055, .12, .05); rod(g, P.iron, [0, -.92, 0], [0, -.78, 0], .19, .16, 20);
  for (let i = 0; i < 6; i++) { const a = i*Math.PI/3; rod(g, P.iron, [.155*Math.cos(a), -.8, .155*Math.sin(a)], [.155*Math.cos(a), -.38, .155*Math.sin(a)], .011); }
  weather(g, 1, -80); finish(g, 0, 'asked', false, { light: 1, rim: LANTERN });
}

// ---- a Stash -----------------------------------------------------------------------------------------------------------------------

/** A hole in a wall by the way: its plate has swung aside on the one bolt it has left, and the map's own cross is on the plate. */
function stash(root: T.Object3D) {
  const l = across(HIDE.left), r = across(HIDE.right), top = up(HIDE.top), floor = up(HIDE.ledge), mid = (l+r)/2, w = r-l, deep = 1.35, end = across(.905), side = FRAME.w/2+.4;

  // The war beyond the wall's broken end, high up; below it the wall runs on.
  mesh(root, new T.MeshBasicMaterial({ map: horizon(false, false, false), depthWrite: false }), new T.PlaneGeometry(60, 36), 0, -1.2, -19);
  const far = group(root, 0, 0, -14); for (const [x, h, w0] of [[15.0, 6.4, .5], [16.2, 4.8, .34], [17.2, 7.2, .42], [18.2, 5.2, .5]] as const) { box(far, P.tomb, x, -1.5+h/2, 0, w0, h, .1); rod(far, P.tomb, [x, -1.5+h, 0], [x, -.6+h, 0], w0*.4, .01); }
  finish(far, .5, 'beyond');

  const wall = group(root), at = (a: number, b: number, c: number, d: number, seed: number) => courses(wall, [a, b, c, d], .78, seed);
  at(-side, l, floor-.06, top+.02, 41); at(r, end, floor-.06, top+.02, 87); at(-side, end-.16, top+.02, 3, 133); at(-side, side, -3, floor-.06, 211); at(end, side, floor-.06, -.42, 63); at(end, end+.5, -.42, .3, 71);
  aged(wall, .05, { light: .66, rim: ROSE });

  // The room behind it: four sides of the wall's own stone, all the way to the back.
  const back = group(root, 0, 0, -deep); courses(back, [l-.1, r+.1, floor-.2, top+.2], .56, 301); aged(back, 0, { light: .8, rim: LANTERN });
  for (const s of both) {
    const x = s < 0 ? l+.05 : r-.05, wallIn = group(root, x, 0, 0); wallIn.rotation.y = -s*Math.PI/2; // its courses run into the depth
    courses(wallIn, s < 0 ? [.06, deep, floor-.1, top+.1] : [-deep, -.06, floor-.1, top+.1], .56, 400+s, 0, .04); aged(wallIn, 0, { light: s < 0 ? 1.1 : .42, rim: s < 0 ? LANTERN : NO_RIM });
  }
  const roof = group(root); box(roof, P.slate, mid, top+.1, -deep/2, w+.2, .2, deep, .02); aged(roof, 0, { light: .34, rim: NO_RIM });
  const ground = group(root); for (let i = 0; i < 3; i++) box(ground, i%2 ? P.stone : P.slate, mid, floor-.06, -deep+(i+.5)*deep/3, w, .12, deep/3-.02, .012); aged(ground, 0, { light: .7, rim: LANTERN }, -90);
  // The frame the plate sat in, rusted; on the right it takes the war's rose.
  for (const s of both) {
    const x = s < 0 ? l-.03 : r+.03, jamb = group(root); box(jamb, P.iron, x, (top+floor)/2, .02, .1, top-floor+.1, .16, .012); for (let i = 1; i < 5; i++) egg(jamb, P.nickel, x, floor+i*(top-floor)/5, .11, .024, .024, .016);
    if (s > 0) rod(jamb, P.vigil, [r+.075, floor+.06, .1], [r+.075, top+.06, .1], .008); aged(jamb, 0, { light: s < 0 ? .8 : .5, rim: s < 0 ? NO_RIM : ROSE });
  }
  const lintel = group(root); box(lintel, P.iron, mid, top+.04, .02, w+.16, .1, .16, .012); for (let i = 0; i <= 10; i++) egg(lintel, P.nickel, l+i*w/10, top+.04, .11, .024, .024, .016); aged(lintel, 0, { light: .8, rim: ROSE });

  // The pipe through it, and the lamp on the pipe.
  const pipe = group(root); rod(pipe, P.iron, [l, top-.3, -deep+.3], [r, top-.3, -deep+.3], .04); for (const x of [.2, .52, .84]) ring(pipe, P.bronze, l+w*x, top-.3, -deep+.3, .05, .016).rotation.y = Math.PI/2; aged(pipe, 0, { light: 1, rim: LANTERN });
  const fire = l+.5; lamp(root, fire, top-.26, -deep+.34, .84);

  // The sill: thick stone, its edge ground bright by what was pushed over it. The page writes on the face under it.
  const sill = group(root); box(sill, P.stone, mid, floor-.07, .16, w+.5, .14, .62, .02); box(sill, P.stone, mid, floor-.34, .06, w+.34, .42, .4, .02); box(sill, P.nickel, mid, floor-.012, .46, w+.5, .022, .03);
  aged(sill, 0, { light: .74, rim: [.2, .12, .06] }, -88);
  const left = group(root); wheel(left, l+.16, floor+.12, .3, .12, P.aged); rod(left, P.iron, [r-.44, floor+.03, .34], [r-.1, floor+.05, .28], .022); box(left, P.wax, r-.2, floor+.09, .2, .09, .18, .09, .02); egg(left, P.wick, r-.2, floor+.22, .2, .02, .045, .02); aged(left, 0, { light: .9, rim: LANTERN }, -90);

  // The plate.
  const cover = group(root, across(.842), .84, .22); cover.rotation.set(0, -.2, -.2);
  const cut: XY[] = [[-.6, -.96], [-.52, -1.03], [.52, -1.0], [.62, -.86], [.6, .88], [.5, 1.02], [-.52, .99], [-.6, .88]];
  plate(cover, P.iron, cut, 0, .07, .03); for (const [x, y, ww, hh] of [[0, .87, 1.02, .07], [0, -.87, 1.02, .07], [-.5, 0, .07, 1.7], [.5, 0, .07, 1.7]] as const) box(cover, P.nickel, x, y, .11, ww, hh, .03, .01);
  for (const [x, y] of [[-.5, -.87], [0, -.87], [.5, -.87], [.5, 0], [.5, .87], [0, .87], [-.5, 0]] as const) { egg(cover, P.nickel, x, y, .14, .045, .045, .03); }
  egg(cover, P.brass, -.5, .87, .17, .075, .075, .05); ring(cover, P.iron, -.5, .87, .15, .1, .016);
  aged(cover, 0, { light: .86, rim: ROSE }, -60, 3.4);
  sprayed(cover, 0x7fd8b8, [.02, -.02, .15], .98, 1.3, [{ fat: 62, by: [[.12, .14], [.45, .46], [.86, .86]] }, { fat: 62, by: [[.85, .12], [.55, .47], [.14, .88]] }], [[.3, .3, 170], [.62, .62, 230], [.8, .82, 90]], 91, .8);
  poolOfLight(root, 0x04060a, across(.842)-.1, .66, .03, 2.0, 2.7, .8, true);

  // Over the hole: a board, and in here.
  sprayed(root, 0x7fd8b8, [mid-.55, top+.2, .16], 1.64, .82, board(1), [[.218, .356, 92], [.489, .933, 26], [.622, .338, 118], [.767, .547, 70], [.831, .298, 46]], 481).rotation.z = .035;
  const chalk = group(root); for (let i = 0; i < 4; i++) rod(chalk, 0xb5b6a5, [mid+1.5+i*.08, top+.36, .13], [mid+1.53+i*.08, top+.58-(i%2)*.04, .13], .009, .005, 5); rod(chalk, 0xb5b6a5, [mid+1.44, top+.42, .13], [mid+1.84, top+.54, .13], .009, .005, 5); aged(chalk, .2, { light: .7, rim: NO_RIM });

  // Its light: along the back wall from the lamp, lower and redder as it goes; some of it on the floor, the sill and the near side.
  poolOfLight(root, 0xffb050, fire+1.1, top-1.15, -deep+.12, 5.4, 3.6, .46); poolOfLight(root, 0xff9440, mid+1.1, top-1.4, -deep+.125, 5.0, 3.2, .3);
  poolOfLight(root, 0xffc46a, fire, top-.8, -deep+.13, 2.1, 2.1, .5); poolOfLight(root, 0xfff1c0, fire, top-.76, -deep+.5, .6, .7, .75);
  poolOfLight(root, 0xffa14a, mid-.4, floor+.02, -.2, w*1.1, .44, .34); poolOfLight(root, 0xff9440, l+.12, top-1.1, -.5, .9, 2.6, .24);
  // Outside it is night, and the picture's edges more so.
  poolOfLight(root, 0x8fa9c6, -2.6, 2.1, .3, 5.7, 1.9, .1); poolOfLight(root, 0x04060a, -FRAME.w/2, -.3, .5, 3.6, 6, .8, true); poolOfLight(root, 0x04060a, 0, -2.6, .5, 11, 1.7, .72, true);
  poolOfLight(root, P.vigil, across(.93), 1.2, .1, 1.5, 3.4, .13);
}

// ---- a Rest -----------------------------------------------------------------------------------------------------------------------

/** A dry drain under the road: a round mouth in a wall, rings of stone going back from it to a grating full of the war's sky, and a pipe across the front to hang things from. */
function drain(root: T.Object3D) {
  const hang = up(REST.top), r = 3.15, step = 1.5, n = 7, y0 = .3, low = up(.79), tube = group(root, 0, y0, -.3), bend = (z: number): number => .035*z*z; // it bends away to the right
  for (let i = 0; i < n; i++) {
    const z = -(i+.5)*step, seg = group(tube, bend(z), 0, z);
    // Each ring of fourteen cut stones, its joints a finger wide.
    for (let j = 0; j < 14; j++) { const s = random(i*97+j*13)(), a = Math.PI*2/14, m = mesh(seg, j%3 === i%3 ? P.steps : j%2 ? P.stone : P.slate, new T.CylinderGeometry(r+.03*s, r+.03*s, step-.03, 7, 1, true, j*a+(i%2)*a/2+.005, a-.01)); m.rotation.x = Math.PI/2; }
    const joint = mesh(seg, P.deep, new T.CylinderGeometry(r+.1, r+.1, step+.4, 48, 1, true)); joint.rotation.x = Math.PI/2;
    if (i%2 === 1) mesh(seg, P.iron, new T.TorusGeometry(r-.03, .055, 10, 72), 0, 0, step/2-.05);
    aged(seg, Math.min(.5, .05+i*.07), { light: .44, rim: i > 2 ? ROSE : LANTERN }, -60);
  }
  const mouth = group(tube, bend(n*step), 0, -n*step-.2); mesh(mouth, new T.MeshBasicMaterial({ map: horizon(false, false, false), depthWrite: false, color: 0x9a8a98 }), new T.PlaneGeometry(44, 26), 4, 1.6, -6);
  for (const x of [-2.6, -1.7, -.8, .1, 1, 1.9, 2.8]) rod(mouth, P.deep, [x, -4, .2], [x, 4, .2], .06); for (const y of [-1.2, 1.2]) rod(mouth, P.deep, [-4, y, .2], [4, y, .2], .05); finish(mouth, .2, 'beyond');

  // The wall it opens in, and the stones round its mouth.
  const wall = group(root), start = Math.asin((low-y0)/r), shape = new T.Shape(([[-6, -4], [6, -4], [6, 4], [-6, 4]] as const).map(([x, y]) => new T.Vector2(x, y)));
  shape.holes.push(new T.Path(Array.from({ length: 73 }, (_, i) => { const a = start+(Math.PI-2*start)*i/72; return new T.Vector2(r*Math.cos(a), y0+r*Math.sin(a)); })));
  mesh(wall, P.slate, new T.ExtrudeGeometry(shape, { depth: .3, bevelEnabled: false, curveSegments: 64 }), 0, 0, -.32); aged(wall, .05, { light: .5, rim: NO_RIM });
  const arch = group(root), m = 17; for (let i = 0; i < m; i++) { const a = start+(Math.PI-2*start)*(i+.5)/m, len = (Math.PI-2*start)*(r+.2)/m; box(arch, i%3 ? P.steps : P.stone, (r+.2)*Math.cos(a), y0+(r+.2)*Math.sin(a), -.02, len-.025, .44, .2, .014, a+Math.PI/2); } aged(arch, 0, { light: .62, rim: LANTERN });
  const slab = group(root); box(slab, P.slate, 0, low-.12, .06, 9.6, .24, .5, .02); box(slab, P.nickel, 0, low-.01, .3, 9.6, .02, .03); aged(slab, 0, { light: .62, rim: LANTERN }, -88);

  // The floor of it: planks over what still runs there.
  const floor = group(root, 0, low, -.3); for (let k = 0; k < 7; k++) box(floor, P.deep, bend(.5+k*1.42), -.2, -.6-k*1.42, 6.4, .1, 1.5);
  for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) if ((i*5+k*3)%11 !== 0) box(floor, (i+k)%3 ? P.bark : P.hide, bend(.5+k*1.42)-1.72+i*.43, -.05+((i*7+k)%3)*.012, -.5-k*1.42, .4, .06, 1.38, .012, ((i*3+k)%5-2)*.006);
  aged(floor, .1, { light: .6, rim: LANTERN }, -90);

  // The pipe across the front that everything hangs from, with its brackets, and an old rope.
  const pipe = group(root); rod(pipe, P.iron, [-6, hang, .1], [6, hang, .1], .085, .085, 24); for (const x of [-3.7, -1.3, 1.3, 3.7]) { ring(pipe, P.bronze, x, hang, .1, .1, .03).rotation.y = Math.PI/2; box(pipe, P.iron, x, hang+.5, -.02, .1, 1, .06, .01); }
  cord(pipe, P.linen, [[3.55, hang-.05, .16], [3.6, hang-.55, .2], [3.72, hang-.78, .16], [3.66, hang-.5, .12], [3.62, hang-.05, .08]], .02); aged(pipe, 0, { light: .95, rim: ROSE });
  const fire = 0; lamp(root, fire, hang-.02, .02, 1.05);

  sprayed(root, 0x7fd8b8, [-4.05, .5, .02], .8, .4, board(1.1).slice(0, 3), [[.3, .5, 70], [.7, .45, 50]], 77, .55).rotation.z = -.05;

  poolOfLight(root, 0xffb050, fire, hang-.8, -1.3, 7.6, 5.4, .4); poolOfLight(root, 0xffc46a, fire, hang-.7, -.5, 3, 3, .34); poolOfLight(root, 0xfff1c0, fire, hang-.62, .16, .7, .84, .75); poolOfLight(root, 0xffa14a, -.2, up(.79), .1, 6.4, .8, .2);
    for (const s of both) poolOfLight(root, 0x04060a, s*FRAME.w/2, 0, .6, 3.0, 7, .8, true); poolOfLight(root, 0x04060a, 3.0, -.2, -.45, 2.6, 7, .72, true); poolOfLight(root, 0x04060a, 2.95, -.2, -.02, 1.5, 6, .82, true);
  poolOfLight(root, 0x04060a, 0, -2.7, .6, 12, 2.2, .8, true); poolOfLight(root, 0x04060a, 0, 2.7, .3, 12, 1.2, .6, true);
}

const BUILD: Readonly<Record<PlaceFrame['key'], (root: T.Object3D) => void>> = { hide: stash, rest: drain };

/** Draws a place over the whole of the renderer's canvas, through the lens the scenes are seen by. */
export function drawPlace(renderer: T.WebGLRenderer, key: PlaceFrame['key'], w: number, h: number): void {
  const s = stage(w, h), root = new T.Group(); s.sea.position.set(0, 0, 5); s.sea.updateMatrixWorld(true);
  BUILD[key](root); s.actors.add(root);
  expose(renderer, { ...s, eye: s.sea as unknown as T.OrthographicCamera });
}
