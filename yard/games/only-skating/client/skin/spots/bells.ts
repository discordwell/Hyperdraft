// The Bell Tower: the open top of a tower the war has taken the roof off, high over the smoke. The great bell hangs cracked
// and stapled in what is left of its frame. Her way down is a ramp somebody made of the old bells: the tallest at the wall,
// each one after it smaller, and an iron strip laid over their crowns. Three more still hang, one over each man.

import { box, cord, egg, loft, plate, ring, rod, type Pt } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';

type Group = ReturnType<Kit['pin']>;

/** A bell with its crown at the group's zero, `h` high: the shape every one of them has. */
function bell(p: Group, h: number, dye: number, lip: number): void {
  const w = h*.47;
  loft(p, dye, [[-h, w, w], [-h*.955, w*1.01, w*1.01], [-h*.86, w*.83, w*.83], [-h*.6, w*.62, w*.62], [-h*.3, w*.53, w*.53], [-h*.13, w*.47, w*.47], [-h*.04, w*.3, w*.3], [0, w*.08, w*.08]], 1, 0, 0, 24);
  loft(p, P.deep, [[-h*1.005, w*.93, w*.93], [-h*.9, w*.7, w*.7]], 1, 0, 0, 20);
  for (const [at, r] of [[.955, 1.03], [.84, .82], [.8, .775], [.27, .54], [.23, .525]] as const) ring(p, lip, 0, -h*at, 0, w*r, h*.012, true);
  for (const s of [-1, 1]) cord(p, P.iron, [[s*w*.1, -h*.03, 0], [s*w*.24, h*.09, 0], [0, h*.13, 0]], h*.026);
}
const clapper = (p: Group, h: number): void => { rod(p, P.iron, [0, -h*.6, 0], [0, -h*1.02, 0], h*.02); egg(p, P.iron, 0, -h*1.045, 0, h*.07, h*.08, h*.07); };

/** What is left of the belfry's wall at one side of the picture: a pier, the stump of its arch, and louvres hanging by a nail. `s`: 1 at the left, -1 at the right. */
function pier(p: Group, s: number, top: number, r: () => number): void {
  for (let y = -30, i = 0; y<top; i++) {
    const h = 74+r()*44, w = 104+r()*22;
    box(p, i%3 === 1 ? P.stone : P.shadow, s*(58+r()*10), y+h/2, r()*16, w, h-5, 120, 9, (r()-.5)*.03);
    y += h;
  }
  for (let i = 0; i<4; i++) box(p, P.shadow, s*(112+i*i*9+i*22), top*.72+i*47, 6, 58, 50, 96, 9, -s*(.24+i*.2));
  for (const y of [top*.3, top*.66]) box(p, P.stone, s*62, y, 14, 148, 20, 140, 9);
}

const set: SpotSet = {
  ground: 'smoke',
  skyline: { at: [-60, -118], without: ['future:walking-nave'] },
  build(k) {
    const { x, y, deck, hero, floor, r } = k, top = y(hero.y), walk = y(floor), foot = .436, under = walk-62;

    // ---- the ramp: bells side by side under an iron strip, each smaller, the strip worn bright where wheels go ----
    const drop = top-walk, edge = .262;
    const line = (u: number): number => { const t = Math.min(1, Math.max(0, (u-edge)/(foot-edge))); return walk+drop*(1-t)*(1-t)*(1+.62*t); };
    const strip: Pt[] = [[x(-.05), top, 0]];
    for (let i = 0; i <= 14; i++) { const u = edge+(foot-edge)*i/14; strip.push([x(u), line(u), 0]); }
    for (let i = 1; i<strip.length; i++) {
      const [a, b] = [strip[i-1]!, strip[i]!], w = Math.hypot(b[0]-a[0], b[1]-a[1]), tilt = Math.atan2(b[1]-a[1], b[0]-a[0]);
      box(deck, P.iron, (a[0]+b[0])/2, (a[1]+b[1])/2-7, -26, w+3, 13, 52, 0, tilt);
      box(deck, P.pewter, (a[0]+b[0])/2, (a[1]+b[1])/2-1.5, -13, w+2, 3, 27, 0, tilt);
    }
    // Behind it the ringers' gallery, as deep as the tower: whoever comes along with her has boards under him.
    box(deck, P.shadow, (x(-.06)+x(.236))/2, top-22, -860, x(.236)-x(-.06), 16, 1620);
    for (let i = 0; i<13; i++) box(deck, i%3 ? P.hide : P.bark, x(-.045)+(x(.23)-x(-.045))*i/12, top-13, -860, (x(.23)-x(-.045))/12-4, 6, 1600);
    for (let u = .012; u<foot; u += .034) rod(deck, P.bronze, [x(u), line(u)-7, 1], [x(u), line(u)-7, 4], 3.4);
    // The bells stand on their lips on the course below the floor.
    [.018, .112, .208, .288, .34, .378, .404, .423].forEach((u, i) => {
      const crown = line(u)-20, g = k.pin(u, .5-crown/1000, 3.13);
      bell(g, crown-under+4, [P.scrap, P.tomb, P.rubbed, P.tomb, P.scrap, P.rubbed, P.tomb, P.brass][i]!, i%3 === 2 ? P.brass : P.rubbed);
      g.rotation.set(.02, r()*3, (r()-.5)*.05);
    });

    // ---- the floor the ringers stand on: a course of stone, and the beam ends the shell sawed off ----
    k.ground(foot-.02, 1.06, floor, P.shadow, P.rubbed);
    k.ground(-.06, foot, .5-under/1000, P.shadow, P.scrap);
    for (let u = foot+.004; u<1.04; u += .029) {
      box(deck, P.hide, x(u), walk-19-r()*7, 3, 50, 25+r()*16, 9);
      egg(deck, P.nickel, x(u)-14, walk-13, 8, 2.2);
    }
    for (const p of k.perches) {
      box(deck, P.bark, x(p.x), (y(p.y)+walk)/2-2, -12, 420, y(p.y)-walk-2, 16);
      box(deck, P.rubbed, x(p.x), y(p.y)-4, -8, 432, 8, 18);
    }

    // ---- what is left of the belfry's walls ----
    pier(k.pin(-.012, floor+.06, 2.4), 1, 640, r);
    pier(k.pin(1.012, floor+.02, 2.4), -1, 560, r);
    const wall = k.back(2.4);
    for (let at = 40; at<1500; ) {
      const w = 58+r()*44, h = 34+r()*r()*62;
      box(wall, r()<.3 ? P.shadow : P.deep, at+w/2, walk+h/2-20, r()*14, w-3, h+40, 60, 0, (r()-.5)*.05);
      at += w;
    }

    // ---- the great bell in its broken frame: the crack stapled shut, the clapper gone quiet ----
    const frame = k.pin(.395, .06, .4), great = k.part(frame, 0, -40, 0), tongue = k.part(great);
    bell(great, 440, P.tomb, P.bronze);
    clapper(tongue, 440);
    const crack: Pt[] = [[-38, -434, 200], [-52, -362, 180], [-20, -316, 156], [-36, -250, 131], [-12, -196, 122], [-20, -160, 116]];
    cord(great, P.deep, crack, 4.6, false);
    cord(great, P.deep, [crack[2]!, [16, -280, 140], [22, -258, 134]], 3, false);
    crack.slice(1, 5).forEach(([a, b, c], i) => { box(great, P.nickel, a, b-18, c+7, 50-i*4, 7, 6, 0, .3-i*.17); for (const s of [-1, 1]) egg(great, P.steel, a+s*21, b-18+s*4, c+9, 5); });
    plate(great, P.scrap, [[66, -300], [126, -292], [122, -232], [70, -238]], 112, 14, 3);
    for (const [a, b] of [[74, -290], [116, -284], [114, -240], [78, -246]] as const) egg(great, P.nickel, a, b, 130, 4);
    for (const s of [-1, 1]) {
      box(frame, P.bark, s*244, -330, -10, 48, 840, 54, 0, s*.055);
      box(frame, P.iron, s*234, -90, 22, 60, 26, 12, 0, s*.055);
      box(frame, P.iron, s*254, -470, 22, 60, 26, 12, 0, s*.055);
      rod(frame, P.bark, [s*222, -170, 0], [s*70, 18, 0], 17);
    }
    box(frame, P.bark, -40, 26, 0, 660, 58, 66, 0, -.045);
    box(frame, P.iron, 0, 24, 36, 84, 74, 12);

    // ---- the ringers' washing, on a line from the wall to the frame ----
    const washing = k.part(k.pin(.395, .25, .7));
    const dries = [[-300, 0], [-384, 1], [-448, 2]] as const, sag = (a: number): number => -40*Math.sin(Math.PI*Math.min(1, (-a-240)/420));
    cord(washing, P.hide, Array.from({ length: 9 }, (_, i): Pt => [-240-i*52, sag(-240-i*52), 0]), 2.4, false);
    for (const [a, what] of dries) {
      const b = sag(a);
      if (what === 0) plate(washing, P.khaki, [[a-26, b], [a+26, b], [a+40, b-46], [a+27, b-50], [a+21, b-74], [a+26, b-140], [a+8, b-142], [a+1, b-92], [a-9, b-140], [a-26, b-137], [a-20, b-74], [a-27, b-48], [a-40, b-43]], 0, 3, 1);
      else if (what === 1) plate(washing, P.scar, [[a-9, b], [a+8, b], [a+9, b-44], [a+28, b-58], [a+25, b-70], [a-6, b-66]], 0, 3, 1);
      else plate(washing, P.ash, [[a-24, b], [a+22, b+1], [a+27, b-62], [a+12, b-54], [a+2, b-66], [a-10, b-56], [a-21, b-64]], 0, 3, 1);
    }

    // ---- three bells over three men, each on its own frayed rope ----
    const SIZE = 250, swing = [0, 0, 0], hung = [.555, .743, .912].map((u, i) => {
      const at = { x: u, y: .19 }, pin = k.pin(at.x, at.y, 2.3), body = k.part(pin, 0, SIZE, 0), tongue = k.part(body), boots = k.part(pin);
      bell(body, SIZE, [P.tomb, P.clay, P.tomb][i]!, P.rubbed);
      clapper(tongue, SIZE);
      // His soles, toes up: on the floor as the eye meets it in front of the lip.
      for (const s of [-1, 1]) {
        rod(boots, P.drab, [s*27, 26, 96], [s*31, 28, 140], 15);
        const splay = -s*(.2+r()*.1);
        box(boots, P.boot, s*34, 42, 146, 30, 52, 16, 9, splay);
        box(boots, P.hide, s*34, 42, 156, 25, 47, 6, 0, splay);
        for (const [a, c] of [[-6, 14], [6, 14], [-6, 3], [6, 3], [0, -15]] as const) egg(boots, P.nickel, s*34+a, 42+c, 160, 2.2);
      }
      boots.visible = false;
      return { at, pin, body, tongue, boots, down: false };
    });
    const ringing = (i: number): Move => (t) => { swing[i] = t<=0 || t>=1 ? 0 : .3*Math.sin(t*19)*(1-t)*(1-t); };
    const falling = (i: number): Move => (t, where) => {
      const b = hung[i]!, to = where ?? { x: b.at.x, y: floor };
      // With nobody named it comes down on the bare floor under it, and there are no boots.
      // Down in the first half, faster and nearer as it comes; one hop; then it only hums.
      const down = Math.min(1, t/.5)**2, hop = t<=.5 ? 0 : 26*Math.abs(Math.sin((t-.5)*4*Math.PI))*Math.max(0, 1-(t-.5)*2.4);
      k.move(b.pin, { x: b.at.x+(to.x-b.at.x)*down, y: b.at.y+(to.y-b.at.y)*down-hop/1000 });
      b.pin.children.forEach((g) => g.scale.set(1+.42*down, 1+.68*down, 1+.42*down));
      b.body.position.y = SIZE*(1+.68*down);
      b.body.rotation.z = t<=0 ? 0 : .05*Math.sin(t*9)*(1-t);
      b.down = t>0; b.boots.visible = t>=.5 && where !== undefined;
    };
    return {
      play: {
        'great-bell': (t) => { great.rotation.z = .2*Math.sin(t*15)*(1-t); tongue.rotation.z = -.5*Math.sin(t*15-.6)*(1-t); },
        'bell-1': ringing(0), 'bell-2': ringing(1), 'bell-3': ringing(2),
        'fall-1': falling(0), 'fall-2': falling(1), 'fall-3': falling(2),
      },
      idle(time) {
        hung.forEach((b, i) => { if (b.down) return; const wind = time === 0 ? 0 : .014*Math.sin(time*.9+i*1.7); b.body.rotation.z = wind+swing[i]!; b.tongue.rotation.z = -1.7*swing[i]!; });
        washing.rotation.x = .1+(time === 0 ? 0 : .13*Math.sin(time*2.1)+.06*Math.sin(time*5.3));
      },
    };
  },
};
export default set;
