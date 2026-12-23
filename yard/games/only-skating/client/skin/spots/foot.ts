// Half way up the holy stair a saint stands so high that a hem and one bronze foot are all anybody sees of her. The foot is
// as big as a tram, and its great toe is kissed bright: they do it for luck, with a stool to reach it.
// She rides the handrail up the middle, polished by hands. At night the candles are all the light there is, and the steps
// are worn hollow by knees.

import * as T from 'three';
import { box, buildAt, cord, egg, loft, ring, type Pt, rod } from '../materials.ts';
import { P } from '../palette.ts';
import { candles, drape, glow, hooded } from '../citykit.ts';
import type { Kit, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** Old bronze, gone green where nobody touches it. */
const GREEN = 0x4d5a50;

/** The foot, its heel at the group's zero and its toes at -x; the sole is at 0. */
function foot(p: Group): void {
  buildAt('close', () => {
    const g = new T.Group(); p.add(g); g.rotation.z = Math.PI/2;
    // Laid along its length: heel, ankle, instep, ball. The first number of a section is how far from the heel it is.
    loft(g, P.rubbed, [[-52, 20, 30, 34], [-40, 52, 58, 56], [0, 78, 74, 80], [70, 96, 78, 98], [150, 98, 84, 98], [240, 76, 96, 76], [330, 56, 112, 56], [410, 44, 120, 44], [446, 30, 108, 32]], .92, 0, 0, 26);
    loft(p, P.rubbed, [[70, 84, 72, -50], [150, 74, 64, -52], [230, 70, 62, -46], [330, 76, 66, -40]], .94, 0, 0, 24);
    egg(p, P.rubbed, -58, 138, 62, 30, 34, 20);
    // The toes: the great one worn to gold, the rest as they were cast.
    ([[-72, 172, 48, P.brass], [-8, 146, 35, P.rubbed], [35, 124, 32, GREEN], [73, 98, 29, P.rubbed], [105, 70, 26, GREEN]] as const).forEach(([z, long, w, dye], i) => {
      const at = -392+i*19, tip = at-long*.86;
      loft(g, dye, [[-at, w*.9, w*.92, w*.95, z], [-at+long*.36, w*.78, w*.86, w*.92, z], [-at+long*.62, w*.92, w, w*.95, z], [-at+long*.84, w*.76, w*.88, w*.8, z], [-at+long*.96, w*.36, w*.5, w*.6, z]], .95, 0, 0, 18);
      egg(p, i ? P.tomb : P.gum, tip+w*.26, w*1.46, z, w*.62, w*.34, w*.62, .5);
    });
  });
  // A strap over the instep and its buckle.
  cord(p, P.tomb, [[-300, 20, 118], [-262, 90, 104], [-226, 148, 40], [-216, 160, -20], [-226, 130, -88]], 15);
  cord(p, P.tomb, [[-180, 10, 104], [-158, 100, 98], [-132, 180, 40], [-126, 196, -20]], 15);
  ring(p, P.bronze, -262, 92, 118, 20, 5);
}

const set: SpotSet = {
  ground: 'none',
  skyline: { at: [120, -70], without: ['future:walking-nave'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), night = k.id === 'foot-night', U = .447;

    // ---- the broad steps, right across, up to where the saint stands ----
    const ROWS = 9, rise = .098, going = .4, rows = Array.from({ length: ROWS }, (_, i) => ({ h: -.9+i*rise, z: 1.9-i*going }));
    const steps = k.back(0), low = Math.min(...rows.map((q) => q.z));
    for (const { h, z } of rows) {
      const u = 1000/5;
      box(steps, P.slate, 0, (h-.6)*u, z*u-going*u*.5, 5200, 1.2*u, going*u);
      // The edge, hollowed where the knees go: more by the middle than by the walls.
      for (let j = -13; j<13; j++) {
        const a = j*74, d = (n: number) => -rise*u*.34*Math.max(0, Math.cos(n*1.9+z*5))*Math.exp(-(n*n)/90), t = Math.atan2(d(j+1)-d(j), 74);
        box(steps, j%3 ? P.steps : P.stone, a+37, h*u+(d(j)+d(j+1))/2-2, z*u+1, 75, 5, 9, 0, t);
      }
    }
    // The other end of the steps: the corner of the next chapel, and an iron stand of candles before it.
    const corner = k.pin(1.0, .72, 1.9);
    box(corner, P.shadow, 10, 330, -60, 130, 700, 120); box(corner, P.stone, 0, 20, -40, 170, 40, 130); box(corner, P.stone, 0, 318, -40, 156, 18, 130); for (const s of [-1, 1]) box(corner, P.stone, 10+s*62, 170, 6, 14, 280, 14);
    // Behind the last of them, the black wall of the church and its buttresses.
    const back = k.back(low-.6);
    for (let i = -4; i <= 6; i++) { if (i>1) continue; box(back, P.shadow, -760+i*170, 260, 0, 74, 700, 90); box(back, P.deep, -675+i*170, 230, -40, 110, 640, 30); }

    // ---- the saint: a plinth, her hem, and the foot out from under it ----
    const plinth = k.pin(U, .628, .5);
    box(plinth, P.stone, -70, -30, -60, 780, 130, 380); box(plinth, P.slate, -70, 32, -60, 820, 22, 410); box(plinth, P.rubbed, -70, -90, -60, 850, 26, 440);
    const her = k.part(plinth, 118, 44, 40); her.rotation.y = .5; her.scale.setScalar(.92);
    foot(her);
    // The robe, in folds as thick as trees, up and out of the picture.
    const robe = k.pin(U+.028, .39, .5);
    const hem = drape(robe, GREEN, { rx: 196, rz: 150, top: 520, foot: 0, folds: 9, deep: .2, flare: 1.22, rag: 9, lean: -10, seed: 4 });
    drape(robe, P.tomb, { rx: 176, rz: 132, top: 60, foot: -34, folds: 12, deep: .22, flare: 1.1, rag: 6, lean: -4, rows: 2, seed: 2 });
    cord(robe, P.rubbed, Array.from({ length: 41 }, (_, i): Pt => { const [a, b, c] = hem((i/20-1)*1.6); return [a, b+16, c+3]; }), 4.5, false);
    loft(robe, P.deep, [[-10, 170, 110, 0, -40], [500, 150, 90, 0, -40]]);
    // Her girdle's end, with a knot the size of a man.
    cord(robe, P.rubbed, [[70, 520, 156], [78, 340, 172], [94, 170, 190], [88, 74, 194]], 11, false); egg(robe, P.bronze, 88, 48, 194, 20, 32, 20);

    // ---- the kissers: one at the toe on a stool, and the rest waiting, so that one sees how big she is ----
    box(plinth, P.bark, -524, -52, 60, 96, 60, 90); box(plinth, P.hide, -524, -20, 60, 104, 8, 98);
    for (const [a, h, dye, kneel, turn] of [[-492, -16, P.hide, true, 1.35], [-566, -76, P.boot, false, 1.1], [190, -76, P.shadow, false, -.6]] as const) {
      const one = new T.Group(); plinth.add(one); one.position.set(a, h, 60); one.rotation.y = turn; hooded(one, 138, dye, P.deep, kneel);
    }
    for (const [a, i, dye] of [[250, 3, P.shadow], [382, 5, P.boot], [560, 4, P.hide], [-560, 5, P.shadow], [-690, 3, P.boot]] as const) {
      const one = new T.Group(); steps.add(one); one.position.set(a, rows[i]!.h*200, rows[i]!.z*200-40); one.rotation.y = 2.6; hooded(one, 118, dye, P.deep, true);
    }

    // ---- under her: the rail, held on turned posts, down over the steps it is for ----
    const bend = .258, end = .43, drop = top-walk;
    const rail = (u: number): number => u<bend ? top : top-(drop-52)*(u-bend)/(end-.03-bend);
    const bar: [number, number][] = [[-.05, top], [bend-.016, top], [bend+.006, top-5], [end-.03, walk+52]];
    k.bar(bar.map(([u, h]) => [x(u), h] as const), 9, P.bronze, P.gum);
    const curl = k.pin(end-.03, .5-(walk+43)/1000, 3.2);
    cord(curl, P.bronze, [[-4, 2, 0], [16, -14, 0], [30, -32, 0], [28, -50, 0], [10, -54, 0], [2, -42, 0], [10, -34, 0]], 8.4); egg(curl, P.brass, 8, -42, 4, 9);
    const tread = (u: number): number => u<bend-.03 ? walk+drop*.42 : walk+drop*.42*(1-Math.floor((u-bend+.03)/(end-bend+.03)*4+1)/4);
    for (let u = .012; u<end-.03; u += .046) {
      const h = rail(u)-9, b = tread(u);
      rod(deck, P.iron, [x(u), b, -4], [x(u), h, -4], 4.4); egg(deck, P.bronze, x(u), (h+b)/2, -4, 8, 11, 8); box(deck, P.iron, x(u), b+3, -4, 20, 7, 18);
    }
    k.ground(-.06, bend-.03, .5-(walk+drop*.42)/1000, P.slate, P.steps);
    for (let i = 0; i<4; i++) {
      const from = bend-.03+i*(end-bend+.03)/4, h = walk+drop*.42*(1-(i+1)/4);
      box(deck, P.slate, (x(from)+x(end+.01))/2, h-150, -14, x(end+.01)-x(from), 300, 16); box(deck, P.steps, (x(from)+x(end+.01))/2, h-3, -7, x(end+.01)-x(from), 7, 16);
    }

    // ---- the landing they stand on ----
    k.ground(end-.012, 1.06, floor, P.shadow, P.steps);
    for (const p of k.perches) { box(deck, P.slate, x(p.x), (y(p.y)+walk)/2-2, -12, 410, y(p.y)-walk-2, 16); box(deck, P.steps, x(p.x), y(p.y)-4, -8, 424, 8, 18); }

    // ---- the candles: on every step, thick by the walls and round the foot ----
    const flames = [k.part(steps), k.part(steps), k.part(steps)], always = k.part(steps), wax = new T.Group(); steps.add(wax);
    rows.slice(0, 8).forEach(({ h, z }, i) => {
      const u = 1000/5, f = flames[Math.min(2, Math.floor(i/3))]!;
      const n = 14;
      for (let j = 0; j<n; j++) {
        // None in the lanes people climb by, none right behind a man's chest.
        const side = j%2 ? 1 : -1, a = side>0 ? 40+r()*520 : -(150+r()*420);
        const tall = 12+r()*r()*40;
        candles(wax, j%5 === 0 ? always : f, [[a, h*u+1, z*u-20-r()*36, tall]], 3.4+r()*1.4, j%4 ? P.linen : P.aged);
      }
    });
    const near = k.pin(U-.01, .652, 1.35), lit = k.part(near);
    for (let i = 0; i<17; i++) candles(near, lit, [[-330+i*40+r()*18, -12-r()*16, 30+r()*60, 16+r()*46]], 5+r()*2, i%3 ? P.linen : P.aged);
    const warm = glow(k.pin(U-.06, .56, 1.9), 900, 520, [0, 0, 0], '1.,.55,.24', 's=.34*pow(max(0.,1.-length(q)),1.7);');

    // ---- each step's edge lit, from the top one down ----
    const edges = rows.slice(0, 8).reverse().map(({ h, z }) => { const g = k.part(steps), u = 1000/5; box(g, P.wick, 0, h*u+1, z*u+6, 2600, 2.4, 2); return g; });
    const level = [1, 1, 1];
    const show = () => { if (night) flames.forEach((f, i) => { f.visible = level[i]!>0; }); warm.on = night ? .7+.25*level.reduce((a, b) => a+b, 0) : 1; };
    if (night) level.fill(0);
    show();
    const name = night ? 'flight' : 'steps';
    for (const e of edges) e.visible = false;
    return {
      play: {
        [name]: night
          // A third for each of the three flights, the lowest first.
          ? (t: number) => { level.forEach((_, i) => { level[i] = t*3>i+.02 ? 1 : 0; }); show(); }
          : (t: number) => edges.forEach((e, i) => { e.visible = t*edges.length>i+.02; }),
      },
      idle(time) {
        const f = time === 0 ? 0 : .05*Math.sin(time*7.3)*Math.sin(time*2.9);
        warm.on = (night ? .7+.25*level.reduce((a, b) => a+b, 0) : 1)+f;
      },
    };
  },
};
export default set;
