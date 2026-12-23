import * as T from 'three';
import type { Stage } from './stage.ts';
import { P } from './palette.ts';
import { ground, shadow, bearing, poolOfLight } from './pictures.ts';
import { oldestRail } from './world.ts';
import { wheel } from './props.ts';
import { group, rod, ring, box, cord, loft } from './materials.ts';
import { tr, svg, text, path, rect, ink, paper, gold, mono, titleFont, violet, line } from './ui.ts';

function stash(p: T.Group, i: number) {
  if (i === 0) {
    bearing(p, .32);
    const spare = bearing(p, .26); spare.position.set(.35, -.06, -.23);
    p.rotation.y = -.45;
  }
  if (i === 1) {
    rod(p, P.asphalt, [0, 0, -.28], [0, 0, .22], .325, .325, 28);
    rod(p, P.linen, [0, 0, .22], [0, 0, .23], .16);
    rod(p, P.shadow, [0, 0, .23], [0, 0, .24], .134);
    for (let j = 0; j<4; j++) ring(p, P.ash, 0, 0, .226, .2+j*.03, .009);
    box(p, P.asphalt, .35, -.3, -.02, .7, .032, .5);
    p.rotation.set(-.25, -.67, .05);
  }
  if (i === 2) {
    for (const k of [-1, 1]) {
      wheel(p, k*.22, -.069, 0, .245, P.khaki);
      wheel(p, k*.22, .17, -.39, .205, P.wax);
    }
    p.rotation.set(-.16, .32, .11);
  }
  if (i === 3) {
    loft(p, P.bone, [[-.32, .38, .24], [-.28, .48, .27], [.19, .47, .26], [.32, .39, .22], [.34, .26, .19]], .35, .048, .04);
    for (const d of [-1, 1]) {
      cord(p, P.boot, [[d*.28, .33, -.26], [d*.3, .35, .27], [d*.32, -.25, .31], [d*.28, -.34, -.21]], .015, false);
      cord(p, P.hide, [[d*.31, .36, .05], [d*.04, .4, .03], [d*.14, .54, .11], [d*.21, .47, .1], [d*.02, .4, .07]], .016);
    }
    p.rotation.z = -.07;
  }
}

export function home(s: Stage, mask: boolean) {
  s.contrast = true; s.interior = true; s.mist = .68;
  const w = 768*s.aspect, k = 5/768;
  if (!mask) {
    // Move the rail out of the distant city pass. It must share the focus
    // plane of the figures, immediately behind Velvet's seated thigh.
    const city = ground(s, 'home');
    city.root.getObjectByName('oldest-rail')!.visible = false;
    const rail = oldestRail(s.actors, w);
    rail.position.set(0, (384-409)*k, -1.19);
    rail.scale.setScalar(k);
    for (const t of [-.469, -.29, -.096, .151, .445])
      shadow(s, t*w*k, (384-528)*k, 83*k, 1.18);
  }
  const crew: [string, number, number, number][] = [
    ['wheels', w*.305, 498, 283], ['hero', w*.505, 502, 272], ['velvet', w*.823, 546, 350]
  ];
  let ui = rect(0, 0, w, 64, ink)+path('M0 62H'+w, 'none', gold, 2)+
    text(25, 39, 'HOLY GROUND', 16, gold, mono, 1.6, 'start')+
    text(w/2, 41, 'Under the Oldest Rail', 27, paper, titleFont, .3)+text(w-28, 39, 'HOME', 16, gold, mono, 2, 'end');
  for (const [id, x, y, h] of crew) {
    const xx = (x-w/2)*k, yy = (384-y)*k;
    const a = s.place(id, xx, yy, h*k, id === 'velvet' ? 'sit' : 'idle', .7);
    if (id === 'velvet') a.scale.x *= -1;
    if (mask) continue;
    shadow(s, xx, yy+(id === 'velvet' ? 19*k : 0), h*k, .84);
    if (id === 'velvet') {
      // The fissure in the deck casts a low violet pool across the wet flags.
      poolOfLight(s.actors, P.violet, xx-.11*h*k, yy+.081*h*k, -.58, 1.05*h*k, .267*h*k, .64);
    }
    if (id === 'wheels') shadow(s, xx-h*k*.72, yy, h*k, .61);
  }
  if (mask) return '';
  const names = ['Bell-Metal Bearings', 'Slate Grip Tape', 'Trench Wheels', ''];
  for (let i = 0; i<4; i++) {
    const px = w*(.142+i*.235), x = (px-w*.5)*k, y = (384-643)*k;
    const item = group(s.actors, x, y, 1.5);
    stash(item, i);
    shadow(s, x, y-.32, 1, 1.42);
    poolOfLight(s.actors, i === 3 ? P.violet : P.blush, x, y-.12, .93, 2.19, .91, i === 3 ? .63 : .16);
    if (i === 3) ui += tr(px, 650, rect(-46, -23, 92, 29, "#d9d1b990", "none", 5)+text(0, 0, "DON'T", 24, ink, mono, -1), 1, 4);
    else ui += tr(px, 715, rect(-105, -11, 210, 37, '#344765', line, 6)+text(0, 14, names[i]!, 17, paper, titleFont));
  }
  const choice = w*.377;
  ui += path(`M${w*.05} 556H${choice-102}M${choice+102} 556H${w*.705}`, 'none', '#96806f', 1)+
    tr(choice, 556, rect(-101, -16, 202, 32, '#344968', gold, 6)+text(0, 6, 'STASH  /  TAKE ONE', 15, gold, mono, 1))+
    tr(w*.847, 715, rect(-105, -11, 210, 37, '#383c5e', violet, 6)+text(0, 14, 'The Gift', 18, violet, titleFont));
  return svg(w, 768, ui);
}
