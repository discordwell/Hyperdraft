// A gable four floors high with her own face on it, badly drawn, and a price. The Provost pays by the poster, so they are
// pasted one over another: at the wall's foot they have come away a hand thick and curl over like a wave, and she rides that.
// One sulphur lamp, drizzle, the paste still in its bucket.

import * as T from 'three';
import { box, cord, egg, loft, plate, ring, rod } from '../materials.ts';
import { P } from '../palette.ts';
import { drawing, glow, pasted, type Sheet } from '../citykit.ts';
import type { SpotSet } from '../spot.ts';

/** The poster: cream paper, three inks, and somebody's idea of her. */
function poster(c: CanvasRenderingContext2D, r: () => number): void {
  c.fillStyle = '#cdbf97'; c.fillRect(0, 0, 512, 680);
  c.fillStyle = '#17171b'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 118px Impact, "Arial Narrow", sans-serif'; c.fillText('WANTED', 256, 78, 462);
  c.fillStyle = '#8f2b2f'; c.fillRect(40, 146, 432, 350);
  // Lines behind her head, each ruled by hand.
  c.strokeStyle = '#6e1f27'; c.lineWidth = 7; for (let i = 0; i<17; i++) { const a = Math.PI*(1.02+i*.06); c.beginPath(); c.moveTo(256+90*Math.cos(a), 420+90*Math.sin(a)); c.lineTo(256+430*Math.cos(a), 420+430*Math.sin(a)); c.save(); c.beginPath(); c.rect(40, 146, 432, 350); c.clip(); c.beginPath(); c.moveTo(256, 440); c.lineTo(256+430*Math.cos(a), 440+430*Math.sin(a)); c.stroke(); c.restore(); }
  const blob = (fill: string, pts: readonly (readonly [number, number])[]) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  c.save(); c.beginPath(); c.rect(40, 146, 432, 350); c.clip();
  // Shoulders in her coat, a collar of sheepskin like a dead cat, a neck too long.
  blob('#1f5257', [[70, 500], [96, 430], [190, 396], [330, 392], [430, 432], [452, 500]]);
  blob('#a06c50', [[218, 350], [214, 420], [300, 420], [296, 350]]);
  blob('#a08f6c', [[120, 440], [142, 404], [168, 418], [186, 388], [212, 412], [240, 396], [262, 418], [292, 392], [318, 414], [344, 388], [372, 416], [398, 408], [404, 446], [330, 462], [250, 470], [176, 460]]);
  // Hair nobody has ever combed, the head, all jaw, and one ear.
  blob('#1f1b20', [[156, 420], [122, 396], [140, 362], [106, 334], [134, 300], [108, 262], [142, 236], [130, 196], [176, 192], [190, 156], [232, 172], [262, 148], [298, 170], [342, 160], [350, 196], [394, 206], [376, 244], [410, 274], [380, 306], [408, 342], [376, 368], [392, 412], [340, 398], [326, 300], [186, 300], [178, 404]]);
  blob('#b57d5e', [[166, 232], [160, 318], [182, 372], [234, 404], [292, 400], [338, 362], [352, 300], [348, 226]]);
  blob('#a06c50', [[346, 282], [374, 272], [380, 306], [350, 326]]);
  blob('#1f1b20', [[156, 288], [150, 214], [256, 190], [358, 208], [360, 282], [342, 250], [322, 266], [304, 244], [280, 272], [254, 246], [228, 268], [208, 246], [188, 276], [174, 250]]);
  // Her goggles, pushed up: he has remembered those.
  c.strokeStyle = '#6a4a2b'; c.lineWidth = 19; c.beginPath(); c.moveTo(146, 226); c.quadraticCurveTo(254, 196, 366, 218); c.stroke();
  for (const [x, y] of [[208, 208], [298, 202]] as const) { for (const [fill, q] of [['#17171b', 41], ['#a27a3a', 36], ['#17171b', 26], ['#93a096', 22]] as const) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } c.strokeStyle = '#e2d9bd'; c.lineWidth = 6; c.beginPath(); c.moveTo(x-12, y+4); c.lineTo(x+2, y-13); c.stroke(); }
  // Eyes that never met, one brow for the two of them, a nose from the side, teeth.
  c.fillStyle = '#e2d9bd'; c.beginPath(); c.ellipse(218, 314, 27, 20, .1, 0, 7); c.fill(); c.beginPath(); c.ellipse(298, 306, 19, 15, -.2, 0, 7); c.fill();
  c.fillStyle = '#17171b'; c.beginPath(); c.arc(226, 318, 9, 0, 7); c.fill(); c.beginPath(); c.arc(291, 303, 7, 0, 7); c.fill();
  c.lineWidth = 14; c.beginPath(); c.moveTo(180, 292); c.lineTo(254, 306); c.lineTo(326, 278); c.stroke();
  c.lineWidth = 8; c.beginPath(); c.moveTo(256, 310); c.lineTo(276, 346); c.lineTo(250, 350); c.stroke();
  c.beginPath(); c.moveTo(210, 370); c.lineTo(232, 362); c.lineTo(290, 366); c.lineTo(308, 356); c.stroke();
  c.fillStyle = '#e2d9bd'; for (const x of [238, 252, 278]) c.fillRect(x, 364, 10, 10);
  c.restore();
  c.fillStyle = '#17171b'; c.lineWidth = 9; c.strokeStyle = '#17171b'; c.strokeRect(40, 146, 432, 350);
  c.font = '900 56px Impact, "Arial Narrow", sans-serif'; c.fillText('FOR SKATING', 256, 530, 420);
  c.font = '900 118px Impact, "Arial Narrow", sans-serif'; c.fillStyle = '#8f2b2f'; c.fillText('500', 226, 618, 250);
  c.fillStyle = '#17171b'; c.beginPath(); c.arc(388, 616, 42, 0, 7); c.fill(); c.fillStyle = '#cdbf97'; c.beginPath(); c.arc(388, 616, 31, 0, 7); c.fill(); c.fillStyle = '#17171b'; c.fillRect(372, 598, 32, 36);
  // Creases where the sheets meet, and what the weather had of the edges.
  c.strokeStyle = 'rgba(40,34,30,.5)'; c.lineWidth = 3; for (const y of [170, 340, 510]) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y+r()*6-3); c.stroke(); } c.beginPath(); c.moveTo(256, 0); c.lineTo(258, 680); c.stroke();
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
  for (let i = 0; i<46; i++) { const e = i%4, a = r(), d = 5+r()*r()*26; c.beginPath(); c.arc(e<2 ? a*512 : e === 2 ? 0 : 512, e === 0 ? 0 : e === 1 ? 680 : a*680, d, 0, 7); c.fill(); }
  blobOut(c, [[512, 560], [452, 604], [470, 640], [400, 680], [512, 680]]); blobOut(c, [[0, 0], [58, 0], [36, 30], [40, 52], [0, 74]]);
  c.globalCompositeOperation = 'source-over';
}
function blobOut(c: CanvasRenderingContext2D, pts: readonly (readonly [number, number])[]): void { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }

const set: SpotSet = {
  ground: 'street',
  skyline: { at: [190, -44] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), paper = drawing([512, 680], poster);
    const U = .388, V = .335, W = 440, H = 584;

    // ---- the gable: brick with its courses, two windows bricked up, a downpipe ----
    const gable = k.pin(U-.015, .72, .55);
    box(gable, P.shadow, 0, 380, -60, 900, 960, 100);
    for (let i = 0; i<27; i++) {
      box(gable, P.deep, 0, 12+i*27, -8, 898, 3, 4);
      for (let j = 0; j<5; j++) box(gable, [P.stone, P.boot, P.tomb, P.clay][Math.floor(r()*4)]!, -430+r()*860, 25+i*27, -9, 44+r()*20, 21, 4);
    }
    for (const [a, h] of [[-372, 420], [-372, 170], [372, 330]] as const) { box(gable, P.boot, a, h, -5, 86, 136, 8); box(gable, P.stone, a, h-74, 4, 112, 12, 26); box(gable, P.stone, a, h+74, 2, 104, 16, 14); for (let j = 0; j<5; j++) box(gable, P.deep, a, h-54+j*27, 0, 84, 3, 3); }
    rod(gable, P.iron, [434, 0, 8], [434, 760, 8], 11); for (const h of [90, 300, 520]) box(gable, P.scrap, 434, h, 8, 34, 9, 24);
    box(gable, P.stone, 0, 6, 6, 930, 30, 40);

    // ---- the poster, in three pieces so that it can come away from the top ----
    const sheet = k.pin(U, V, .72), q = H/4, strip = (p: T.Object3D, from: number, n: number, y0: number, light: number) => pasted(p, paper, [{ at: [0, y0, 0], w: W, h: q*n, part: [0, from/4, 1, n/4], light }], LAMP);
    const LAMP = [.76, .7, .52] as const;
    strip(sheet, 2, 2, -q, .86);
    const upper = k.part(sheet, 0, 0, 2); strip(upper, 1, 1, q/2, 1);
    const last = k.part(upper, 0, q, 0); strip(last, 0, 1, q/2, .96);
    for (const [g, h] of [[upper, q/2], [last, q/2]] as const) box(g, P.khaki, 0, h, -2.4, W*.97, q, 1);
    // What was there before it: older ones, showing at the edges.
    const more: Sheet[] = [];
    for (const [a, b, w, lean, light] of [[-.6, .12, 170, .05, .42], [-.62, -.32, 150, -.08, .36], [.6, .3, 160, -.05, .5], [.63, -.06, 140, .07, .42], [.58, -.38, 170, -.03, .36], [-.5, -.52, 190, .04, .3]] as const) more.push({ at: [a*W, b*H, -7], w, h: w*1.33, lean, light });
    pasted(sheet, paper, more, LAMP);
    plate(sheet, P.linen, [[W/2-44, -H/2+70], [W/2-6, -H/2+96], [W/2+14, -H/2+44], [W/2-22, -H/2+30]], 6, 2, 0);

    // ---- under her: the pile, sheet on sheet, and its lip curling down to the street ----
    const drop = top-walk, bend = .25, end = .43;
    const line = (u: number, less = 0): number => { const t = Math.min(1, Math.max(0, (u-bend)/(end-bend-less))); return walk+3+(drop-3)*(1-t)*(1-t)*(1+.62*t); };
    const dyes = [P.linen, P.khaki, P.aged, P.scrap, P.linen, P.hide, P.khaki, P.aged];
    dyes.forEach((dye, i) => {
      const off = i*8.6, less = i*.006+r()*.006;
      for (let j = 0; j<16; j++) {
        const a = j ? bend+(end-bend-less)*(j-1)/15 : -.05, b = j ? bend+(end-bend-less)*j/15 : bend, ha = line(a, less)-off, hb = line(b, less)-off;
        if (hb<walk-6) break;
        const w = x(b)-x(a);
        box(deck, dye, (x(a)+x(b))/2, (ha+hb)/2-3.6, -26-i*2, Math.hypot(w, hb-ha)+3, 7.2, 50+r()*5, 0, Math.atan2(hb-ha, w));
      }
      // Ends that came unstuck.
      if (i%2) { const u = bend+(i-4)*.026-.05, h = top-off-6; plate(deck, dye, [[x(u), h+4], [x(u)+30, h+2], [x(u)+46, h-16], [x(u)+40, h-34], [x(u)+26, h-14]], 1, 2, 0); }
    });
    for (let j = 0; j<16; j++) { const a = j ? bend+(end-bend-.05)*(j-1)/15 : -.05, b = j ? bend+(end-bend-.05)*j/15 : bend, h = (line(a, .05)+line(b, .05))/2-70; if (h>walk-30) box(deck, j%3 ? P.hide : P.stain, (x(a)+x(b))/2, (h+walk-60)/2, -30, x(b)-x(a)+2, h-walk+60, 40); }
    for (let i = 0; i<10; i++) box(deck, i%2 ? P.khaki : P.scrap, x(-.03+i*.03), top-76-i*13%34, -6, 60+r()*30, 4, 6, 0, (r()-.5)*.1);

    k.ground(-.06, end, floor+.03, P.shadow, P.stain, 36);

    // ---- the street, and a pile of posters still in their string, to stand on ----
    k.ground(end-.012, 1.06, floor, P.shadow, P.pewter);
    for (let u = end+.03; u<1.05; u += .038) box(deck, P.deep, x(u), walk-24, 5, 3, 30, 2);
    for (const p of k.perches) for (let i = -2; i <= 2; i++) {
      const h = y(p.y)-walk, m = x(p.x)+i*78;
      for (let j = 0; j<5; j++) box(deck, [P.khaki, P.scrap, P.hide][(i+j+5)%3]!, m+r()*4-2, walk+h*(j+.5)/5-(j === 4 ? .4 : 0), -12, 74, h/5-1.4, 26);
      box(deck, P.deep, m, walk+h/2, 2, 5, h, 2); box(deck, P.linen, m, y(p.y)-2, -11, 74, 4, 26);
    }

    // ---- the fence across the yard, papered over and over ----
    const fence = k.back(1.7), sheets: Sheet[] = [];
    for (let i = 0; i<22; i++) { const a = 92+i*54, h = 176+r()*34; box(fence, i%3 ? P.tomb : P.hide, a, -236+h/2, r()*4, 50, h, 10, 0, (r()-.5)*.03); }
    for (let i = 0; i<17; i++) sheets.push({ at: [120+i*68+r()*16, -148+(r()-.5)*44, 8+i*.2], w: 74+r()*22, h: 98+r()*30, lean: (r()-.5)*.16, light: .24+r()*.1 });
    pasted(fence, paper, sheets, [.62, .66, .74]);
    box(fence, P.tomb, 700, -94, -8, 1300, 12, 10);
    // The end of the next house, at the picture's edge.
    const next = k.pin(1.0, .74, 2.35);
    box(next, P.shadow, 20, 330, -60, 150, 760, 110); for (let i = 0; i<22; i++) box(next, i%2 ? P.stone : P.tomb, -40+r()*30, 20+i*31, -2, 50, 25, 8); box(next, P.stone, 10, 330, 0, 176, 16, 30);
    pasted(next, paper, [{ at: [-12, 180, 6], w: 84, h: 112, lean: -.06, light: .4 }, { at: [6, 86, 7], w: 78, h: 104, lean: .08, light: .32 }], [.62, .66, .74]);

    // ---- who put it up: his ladder, his bucket, his brush ----
    const ladder = k.pin(.487, floor-.002, 2.35); ladder.rotation.set(-.1, 0, .1);
    for (const s of [-1, 1]) rod(ladder, P.bark, [s*30, 0, 0], [s*24, 470, 0], 6.4); for (let i = 0; i<11; i++) rod(ladder, P.hide, [-29, 30+i*41, 0], [29, 30+i*41, 0], 4.2);
    const pail = k.part(ladder, -4, 246, 26);
    loft(pail, P.nickel, [[-50, 20, 20], [0, 26, 26]]); ring(pail, P.scrap, 0, -2, 0, 26, 2.4, true); cord(pail, P.iron, [[-26, 0, 0], [-15, 30, 0], [0, 38, 0], [15, 30, 0], [26, 0, 0]], 1.8, false);
    rod(pail, P.wood, [8, -8, 8], [30, 48, 16], 4); plate(pail, P.linen, [[-24, 0], [-14, -2], [-12, -38], [-18, -30], [-22, -44]], 24, 2, 0);

    // ---- the lamp ----
    const post = k.pin(.262, .7, 1.9);
    rod(post, P.iron, [0, 0, 0], [0, 520, 0], 11, 7); for (const [h, w] of [[8, 26], [70, 17], [440, 13]] as const) rod(post, P.iron, [0, h-8, 0], [0, h+8, 0], w);
    cord(post, P.iron, [[0, 500, 0], [10, 560, 0], [50, 592, 0], [92, 580, 0], [104, 556, 0]], 6);
    plate(post, P.deep, [[74, 528], [134, 528], [118, 556], [90, 556]], -26, 52, 2); egg(post, P.wick, 104, 526, 0, 20, 9, 16);
    const cone = glow(k.pin(.262, .7, 2), 760, 640, [190, 220, 0], '.95,.76,.32', 's=.34*(1.-smoothstep(0.,.1+.86*(1.-st.y),abs(q.x+.24-.3*(1.-st.y))))*st.y*(.5+.5*st.y);');

    const pose = (t: number) => {
      // The top lets go first, comes over, and takes the rest of the upper half with it; the face is folded down on itself.
      const a = Math.min(1, t/.6), b = Math.max(0, (t-.35)/.65), ease = (q: number) => q*q*(3-2*q);
      last.rotation.x = ease(a)*2.3*(1-.72*ease(b)); upper.rotation.x = ease(b)*3.02;
    };
    pose(0);
    return { play: { poster: pose }, idle(time) {
      cone.on = time === 0 ? 1 : .94+.06*Math.sin(time*11.3)*Math.sin(time*3.1);
      pail.rotation.z = time === 0 ? 0 : .03*Math.sin(time*1.1);
    } };
  },
};
export default set;
