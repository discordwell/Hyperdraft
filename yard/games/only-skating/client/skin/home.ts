import * as T from 'three';
import type { Stage } from './stage.ts';
import { P } from './palette.ts';
import { ground, shadow, bearing, poolOfLight } from './pictures.ts';
import { oldestRail } from './world.ts';
import { wheel } from './props.ts';
import { group, rod, ring, box, cord, loft, plate, crack } from './materials.ts';
import { tr, svg, text, path, rect, godMark, ink, paper, gold, mono, titleFont, violet, line } from './ui.ts';

/** One of the four things in the stash under the rail, by its place (3 is the wrapped one, the gods' gift). */
export function stash(p: T.Group, i: number) {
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
    const wrap=group(p);
    loft(wrap,P.dusk,[[-.32,.38,.24],[-.28,.48,.27],[.19,.47,.26],[.32,.39,.22],[.34,.26,.19]],.35,.048,.04);
    plate(wrap,P.slate,[[-.43,.14],[-.31,.27],[.33,.24],[.41,.08],[.39,-.15],[.32,-.1],[.25,-.18],
      [.22,-.14],[.18,-.21],[.1,-.18],[.09,-.23],[-.05,-.16],[-.17,-.22],[-.29,-.12],[-.44,-.15]],.24,.045,.006);
    // Ragged folds of the page open onto a black fissure.
    const rent=group(wrap);
    rent.name='crack';
    crack(rent,[[-.45,-.22,.31],[-.27,-.14,.31],[-.12,-.21,.31],[.07,-.13,.31],[.16,-.16,.31],
      [.28,-.08,.31],[.33,.07,.31],[.43,.15,.31]],.022);
    crack(rent,[[.07,-.13,.31],[.12,-.23,.32],[.23,-.29,.29]],.011);
    const twine=group(p);
    twine.name='string';
    for(const d of [-1,1]){
      cord(twine,P.linen,[[d*.35,-.34,-.21],[d*.36,.27,-.27],[d*.32,.36,-.18],[d*.34,.34,.24],
        [d*.36,.23,.33],[d*.37,-.24,.35],[d*.34,-.34,.22],[d*.35,-.34,-.21]],.0105,false);
    }
    cord(twine,P.linen,[[-.33,.35,0],[.21,.36,.06],[.34,.34,.02]],.008,false);
    cord(twine,P.linen,[[.21,.36,.06],[.28,.37,.16],[.36,.25,.27]],.009,false);
    rod(twine,P.khaki,[.21,.36,.06],[.09,.37,-.05],.015);
    p.rotation.z = -.07;
  }
}

export function home(s: Stage, mask: boolean) {

  const w = 768*s.aspect, k = 5/768;
  if (!mask) {
    // Move the rail out of the distant city pass. It must share the focus
    // plane of the figures, immediately behind Velvet's seated thigh.
    const city = ground(s, 'home');
    city.root.getObjectByName('oldest-rail')!.visible = false;
    const rail = oldestRail(s.actors, w);
    rail.position.set(0, (384-309)*k, -1.19);
    rail.scale.set(k,k*.77,k);
    for (const t of [-.469, -.29, -.096, .151, .445])
      shadow(s, t*w*k, (384-404)*k, 83*k, 1.18);
  }
  const crew: [string, number, number, number][] = [
    ['wheels', w*.314, 399, 231], ['hero', w*.513, 403, 188], ['velvet', w*.795, 418, 279]
  ];
  let ui = rect(0, 0, w, 64, ink)+path('M0 62H'+w, 'none', gold, 2)+
    text(25, 39, 'HOLY GROUND', 16, gold, mono, 1.6, 'start')+
    text(w/2, 41, 'Under the Oldest Rail', 31, paper, titleFont, .3)+text(w-28, 39, 'HOME', 16, gold, mono, 2, 'end');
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
    const px = w*(.142+i*.235), x = (px-w*.5)*k, y = (384-651)*k;
    const item = group(s.actors, x, y, 1.5);
    stash(item, i);
    shadow(s, x, y-.32, 1, 1.42);
    poolOfLight(s.actors, i === 3 ? P.violet : P.blush, x, y-.12, .93, 2.19, .91, i === 3 ? .63 : .16);
    if (i === 3) {
      // Bone ink soaked through the page, with a few dry catches of the nib.
      const warning='M-43 10L-42 3L-39-12M-42-10Q-27-14-29-2Q-31 6-45 9M-19-8Q-26-5-24 6Q-15 14-12-5L-16-9L-20-8M-8 11L-6 2L-4-12L2 9L7-8M14-14L11-5M17-8L32-9L41-11M29-10L25 6L25 11';
      const catches='M-42 7L-41 3M-39-10L-35-11M-22 7L-19 8M-5-7L-4-11M4 4L6-3M19-7L24-8M25 10L27 2';
      ui+=tr(px-4,641,path(warning,'none','#bca17732',4.6)+path(warning,'none','#dac7a39e',2.5)+
        path(catches,'none','#e0ceb46b',1),.75,-7);
    }
    else ui += tr(px, 723, rect(-105, -11, 210, 37, '#344765', line, 6)+text(0, 14, names[i]!, 21, paper, titleFont));
  }
  const choice = w*.377;
  ui += path(`M${w*.05} 543H${choice-102}M${choice+102} 543H${w*.705}`, 'none', '#96806f', 1)+
    tr(choice, 543, rect(-101, -16, 202, 32, '#344968', gold, 6)+text(0, 6, 'STASH  /  TAKE ONE', 15, gold, mono, 1))+
    tr(w*.847, 723, rect(-105, -11, 210, 37, '#383c5e', violet, 6)+tr(-34,7,godMark('spin'))+text(13, 14, 'The Gift', 22, violet, titleFont));
  return svg(w, 768, ui);
}
