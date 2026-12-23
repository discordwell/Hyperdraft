// Where Old No keeps them: every NO SKATING there ever was, in one heap, from the ones cut in stone to the ones on a
// pole. He goes and gets each himself, from wherever it was she was sent away. She rides the rim of the biggest.

import * as T from 'three';
import { box, mesh, plate, rod, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import { drawing, letters, pasted, type Sheet } from '../citykit.ts';
import type { SpotSet } from '../spot.ts';

/** Eight of them, four across: enamel, a road's, a plank, a wax-sealed one, brass, a yellow one, stone, and one that is only the word. */
function faces(c: CanvasRenderingContext2D): void {
  const say = (words: readonly string[], size: number, y: number, dye: string, font = '"Arial Narrow", Arial, sans-serif', wide = 196): void => { c.fillStyle = dye; c.font = `bold ${size}px ${font}`; words.forEach((w, i) => c.fillText(w, 0, y+i*size*1.02, wide)); };
  const board = (y: number, k: number, dye: string): void => { c.save(); c.translate(0, y); c.scale(k, k); c.rotate(-.1); c.lineCap = 'round'; c.strokeStyle = c.fillStyle = dye; c.lineWidth = 17; c.beginPath(); c.moveTo(-68, -14); c.lineTo(-46, 4); c.lineTo(46, 4); c.lineTo(68, -14); c.stroke(); for (const x of [-34, 34]) { c.beginPath(); c.arc(x, 27, 13, 0, 7); c.fill(); } c.restore(); };
  const ban = (y: number, r: number, w: number): void => { c.strokeStyle = '#c4201d'; c.lineWidth = w; c.beginPath(); c.arc(0, y, r, 0, 7); c.stroke(); c.beginPath(); c.moveTo(-r*.7, y-r*.7); c.lineTo(r*.7, y+r*.7); c.stroke(); };
  const at: (() => void)[] = [
    () => { c.fillStyle = '#d9d3b8'; c.fillRect(-116, -120, 232, 240); c.strokeStyle = '#b3201f'; c.lineWidth = 8; c.strokeRect(-106, -110, 212, 220); board(-34, 1, '#191715'); ban(-28, 68, 18); say(['NO SKATING'], 40, 82, '#191715'); },
    () => { c.fillStyle = '#e2dcc6'; c.beginPath(); c.arc(0, 0, 120, 0, 7); c.fill(); board(-6, 1.2, '#191715'); ban(0, 104, 28); },
    () => { c.fillStyle = '#8b6a42'; c.fillRect(-122, -76, 244, 152); c.fillStyle = '#6f5233'; for (const y of [-28, 22]) c.fillRect(-122, y, 244, 4); say(['NO', 'SKATING'], 66, -30, '#e8dfc4'); },
    () => { c.fillStyle = '#cbb683'; c.fillRect(-92, -120, 184, 236); say(['By Order', 'no Person', 'shall skate'], 34, -76, '#3a2417', 'Georgia, serif', 160); c.fillStyle = '#6b4a30'; for (let i = 0; i<4; i++) c.fillRect(-70, 24+i*12, 140-i*16, 3); c.fillStyle = '#a3231f'; c.beginPath(); c.arc(38, 88, 22, 0, 7); c.fill(); },
    () => { c.fillStyle = '#b08d43'; c.fillRect(-120, -62, 240, 124); c.strokeStyle = '#5f4a20'; c.lineWidth = 5; c.strokeRect(-110, -52, 220, 104); say(['STRICTLY NO', 'SKATING'], 40, -20, '#2d230f', 'Georgia, serif', 204); },
    () => { c.fillStyle = '#d6a92c'; c.beginPath(); c.moveTo(0, -124); c.lineTo(124, 0); c.lineTo(0, 124); c.lineTo(-124, 0); c.fill(); c.strokeStyle = '#191715'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -108); c.lineTo(108, 0); c.lineTo(0, 108); c.lineTo(-108, 0); c.closePath(); c.stroke(); say(['NO', 'SKATING'], 46, -20, '#191715', undefined, 150); },
    () => { c.fillStyle = '#8f949a'; c.beginPath(); c.moveTo(-92, 122); c.lineTo(-92, -60); c.quadraticCurveTo(-88, -122, 0, -122); c.quadraticCurveTo(88, -122, 92, -60); c.lineTo(92, 122); c.fill(); say(['NON', 'ROTABIS'], 44, -30, '#33383f', 'Georgia, serif', 150); },
    () => { c.fillStyle = '#b3201f'; c.fillRect(-118, -84, 236, 168); say(['NO'], 168, 8, '#efe8d2'); },
  ];
  c.textAlign = 'center'; c.textBaseline = 'middle'; at.forEach((draw, i) => { c.save(); c.translate(i%4*256+128, Math.floor(i/4)*256+128); draw(); c.restore(); });
}

const set: SpotSet = {
  ground: 'none',
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), end = .434, drop = top-walk;

    // ---- the heap ----
    const heap = k.pin(.4, .72, .5), sheets: Sheet[] = [], poles: [number, number, number, number, number][] = [];
    const hill = (a: number): number => 390*Math.exp(-(((a+20)/250)**2))+150*Math.exp(-(((a-420)/240)**2))+130*Math.exp(-(((a+420)/210)**2));
    // The hill itself, black, so nothing of the drain comes through it.
    const line: XY[] = [[-720, -120]]; for (let a = -720; a<=900; a += 60) line.push([a, hill(a)*.86-30+(a/60%2 ? 14 : 0)]); line.push([900, -120]); plate(heap, P.deep, line, -90, 20, 0);
    for (let i = 0; i<104; i++) {
      const t = ((i*.618034)%1), a = -640+1480*t, h = hill(a), b = h*Math.sqrt(((i*.754878)%1))-24, s = 92+r()*66, kind = [0, 1, 2, 7, 0, 3, 1, 5, 4, 0, 6, 2, 1, 0, 5][i%15]!, up = b/Math.max(1, h);
      sheets.push({ at: [a, b, 80*(1-up)+r()*50-60], w: s, h: s, lean: (r()-.5)*1.5, turn: (r()-.5)*.9, part: [kind%4/4, Math.floor(kind/4)/2, .25, .5], light: (a>180 ? .34 : .62)*(.6+.5*up)*(.85+r()*.3) });
      if (i%7 === 2 && up>.3) poles.push([a, b, (r()-.5)*.9, 130+r()*110, kind]);
    }
    for (const [a, b, t, h] of poles) { const c = Math.sin(t)*h, d = Math.cos(t)*h; rod(heap, P.nickel, [a, b-30, -30], [a+c, b+d, -20], 4.6, 4.6, 5); const i = a>180 ? .34 : .66; sheets.push({ at: [a+c, b+d, -14], w: 104, h: 104, lean: -t, turn: (r()-.5)*.6, part: [.25*(r()<.5 ? 0 : 1), 0, .25, .5], light: i }); }
    pasted(heap, drawing([1024, 512], faces), sheets, [.6, .72, .6], 1.2);

    // ---- under her: the biggest of them all, stood up in the water, its red rim worn to the iron where she comes over it ----
    const edge = (u: number, off = 0): number => top-drop*((u-hero.x)/(end-hero.x))**2-off, arc = (off: number, a = -.05, b = end): XY[] => Array.from({ length: 25 }, (_, i): XY => { const u = a+(b-a)*i/24; return [x(u), edge(u, off)]; });
    const band = (a: number, b: number): XY[] => [...arc(a), ...arc(b).reverse()];
    plate(deck, 0xb5271f, band(3, 62), -24, 18, 0); plate(deck, P.pewter, band(0, 5), -24, 20, 0); plate(deck, P.deep, band(62, 68), -24, 15, 0);
    plate(deck, P.alabaster, [...arc(66, -.05, .40), [x(.40), -520], [x(-.05), -520]], -30, 16, 0); plate(deck, 0xb5271f, [[x(.262), edge(.262, 60)], [x(.312), edge(.312, 60)], [x(.24), -520], [x(.19), -520]], -13, 3, 0);
    letters(deck, P.deep, 'NO', x(.037), top-116, -12, 60, 13); letters(deck, P.deep, 'SKATING', x(.184), top-112, -12, 55, 12);
    for (const u of [-.01, .09, .2, .3, .37]) { mesh(deck, P.nickel, new T.CylinderGeometry(7, 8, 5, 8).rotateX(Math.PI/2), x(u), edge(u, 33), -3); box(deck, P.scar, x(u)+2, edge(u, 58), -5, 5, 34, 1); }
    k.ground(end-.004, 1.06, floor, P.shadow, P.moss);
    for (let u = end+.006; u<1.05; u += .064) box(deck, r()<.4 ? P.stone : P.deep, x(u+.03), walk-27, 5, x(.061)-x(0), 30, 2);
    for (const p of k.perches) { const h = y(p.y)-walk, c = x(p.x); box(deck, P.shadow, c, walk+h/2-2, -12, 300, h-2, 16); box(deck, P.moss, c, y(p.y)-4, -8, 316, 8, 20); }
    return {};
  },
};
export default set;
