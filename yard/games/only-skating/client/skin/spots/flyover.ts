// The Flyover: two motorway decks over the front, one above the other, and one shell went down through both. She has the crash
// barrier on this side of the hole. They have the road on the other. The road menders came about the hole, and their lorry was
// halfway across the upper deck when the rest of it went; their cones stand in a row along the far lip, as the book says.

import { box, cord, egg, plate, ring, rod, type Pt, type XY } from '../materials.ts';
import { P } from '../palette.ts';
import type { Kit, Move, SpotSet } from '../spot.ts';

// The old speed signs at the two lips: what a landing has to come to, to get over and no further.
const SPEED_SIGNS = ['90', '120'] as const;
const DIGIT_SEGMENTS: Readonly<Record<string, readonly number[]>> = {
  '0': [0, 1, 2, 3, 4, 5], '1': [1, 2], '2': [0, 1, 6, 4, 3],
  '3': [0, 1, 6, 2, 3], '4': [5, 6, 1, 2], '5': [0, 5, 6, 2, 3],
  '6': [0, 5, 6, 4, 2, 3], '7': [0, 1, 2], '8': [0, 1, 2, 3, 4, 5, 6],
  '9': [0, 1, 2, 3, 5, 6],
};

type Part = ReturnType<Kit['part']>;

function disc(p: ReturnType<Kit['pin']>, dye: number, x: number, y: number, z: number, r: number, depth: number): void {
  const points: XY[] = [];
  for (let i = 0; i<24; i++) {
    const a = i*Math.PI*2/24;
    points.push([x+Math.cos(a)*r, y+Math.sin(a)*r]);
  }
  plate(p, dye, points, z, depth, 0);
}

function trafficCone(p: Part, dye = P.ochre, x = 0, y = 0, z = 0): void {
  rod(p, P.scar, [x, y+4, z], [x, y+58, z], 17, 3);
  rod(p, P.linen, [x, y+31, z+7], [x, y+39, z+7], 17.5, 4);
  box(p, dye, x, y, z, 44, 6, 44);
}

function house(p: ReturnType<Kit['pin']>, x: number, y: number, w: number, h: number, z: number, lit: boolean): void {
  const roof = h*.36;
  plate(p, P.shadow, [[x-w/2,y], [x-w*.36,y+h], [x,y+h+roof], [x+w*.36,y+h], [x+w/2,y], [x+w/2,y-h*.12], [x-w/2,y-h*.12]], z, 8, 0);
  if (!lit) return;
  plate(p, P.wick, [[x-w*.2,y+h*.2], [x-w*.04,y+h*.2], [x-w*.04,y+h*.48], [x-w*.2,y+h*.48]], z+10, 2, 0);
  plate(p, P.wick, [[x+w*.08,y+h*.16], [x+w*.22,y+h*.16], [x+w*.22,y+h*.43], [x+w*.08,y+h*.43]], z+10, 2, 0);
}

function wheel(p: Part, x: number, y: number): void {
  disc(p, P.tyre, x, y, -70, 46, 18);
  disc(p, P.nickel, x, y, -61, 28, 9);
  disc(p, P.iron, x, y, -50, 11, 7);
  disc(p, P.tyre, x, y, 60, 46, 18);
  disc(p, P.nickel, x, y, 80, 28, 9);
  disc(p, P.iron, x, y, 91, 11, 7);
  for (let i = 0; i<5; i++) {
    const a = i*Math.PI*2/5;
    egg(p, P.nickel, x+Math.cos(a)*20, y+Math.sin(a)*20, -42, 4, 4, 3);
    egg(p, P.nickel, x+Math.cos(a)*20, y+Math.sin(a)*20, 99, 4, 4, 3);
  }
}

function roadSign(sign: ReturnType<Kit['pin']>, text: string, centerV: number): void {
  // A pale inner disc makes the scratched speed number survive the smoke.
  const unit = (5-3.25)*.001/.0018, postBottom = (1000*centerV-740)/unit;
  disc(sign, P.scar, 0, 0, 0, 42, 12);
  disc(sign, P.linen, 0, 0, 16, 36, 8);
  rod(sign, P.iron, [-4, postBottom, -12], [12, -32, -12], 5, 3);
  const w = 14, h = 36, s = 5.5;
  const spacing = 21, centers = (text.length-1)*spacing/2;
  for (let i = 0; i<text.length; i++) {
    const ch = text[i]!, segments = DIGIT_SEGMENTS[ch]!, dx = i*spacing-centers;
    if (ch === '1') {
      box(sign, P.deep, dx+2, 0, 29, 7, h, 0);
      box(sign, P.deep, dx-2, h*.34, 29, 11, 6, 0, 0, -.35);
      continue;
    }
    for (const seg of segments) {
      const sx = [0, w*.5, w*.5, 0, -w*.5, -w*.5, 0][seg]!;
      const sy = [h*.5, h*.25, -h*.25, -h*.5, -h*.25, h*.25, 0][seg]!;
      const sw = [w, s, s, w, s, s, w][seg]!;
      const sh = [s, h*.5, h*.5, s, h*.5, h*.5, s][seg]!;
      box(sign, P.deep, dx+sx, sy, 29, sw, sh, 0);
    }
  }
  egg(sign, P.shadow, -20, 19, 34, 3, 3, 2);
}

function lowerRoad(pin: ReturnType<Kit['pin']>, side: -1 | 1): void {
  const edge: XY[] = side < 0
    ? [[-2700,0], [-2360,-14], [-1800,10], [-1180,-6], [-540,12], [0,0], [0,720], [-2700,720]]
    : [[0,0], [540,13], [1180,-8], [1800,10], [2380,-12], [2700,0], [2700,720], [0,720]];
  const top = plate(pin, P.shadow, edge, -40, 40, 0);
  top.rotation.x = -Math.PI/2;
  const under = plate(pin, P.deep, edge, -66, 24, 0);
  under.rotation.x = -Math.PI/2;
  for (const [at, len] of side < 0 ? [[-550,150], [-1280,170], [-2060,130]] as const : [[520,160], [1240,130], [2050,180]] as const) {
    const dash = plate(pin, P.ash, [[at-len/2,80], [at+len/2,80], [at+len/2,108], [at-len/2,108]], 2, 3, 0);
    dash.rotation.x = -Math.PI/2;
  }
  const skid = plate(pin, P.scrap, side < 0 ? [[-190,0], [-230,260], [-205,520], [-170,720]] : [[190,0], [230,260], [205,520], [170,720]], 4, 3, 0);
  skid.rotation.x = -Math.PI/2;
}

function upperRoad(pin: ReturnType<Kit['pin']>, width: number): void {
  const end = width>0 ? width-90 : width+90, inner = width>0 ? 40 : -40;
  const edge: XY[] = [[0,0], [width,0], [width,340], [end,350], [inner,340], [0,320]];
  const top = plate(pin, P.shadow, edge, -42, 42, 0);
  top.rotation.x = -Math.PI/2;
  const under = plate(pin, P.deep, edge, -68, 24, 0);
  under.rotation.x = -Math.PI/2;
  for (let at = width>0 ? 50 : -50; width>0 ? at<width : at>width; at += width>0 ? 130 : -130) box(pin, P.deep, at, -60, -170, 18, 34, 320);
  box(pin, P.deep, width*.5, 20, 42, Math.abs(width), 60, 24);
  rod(pin, P.rubbed, [0, 58, 56], [width, 58, 56], 4, 3);
  rod(pin, P.iron, [width>0 ? 28 : -28, 2, 62], [width>0 ? 8 : -8, -64, 62], 4, 2);
  rod(pin, P.iron, [width>0 ? 76 : -76, 5, 62], [width>0 ? 52 : -52, -46, 62], 4, 2);
}

function setSpans(deck: ReturnType<Kit['pin']>, x: (u: number) => number, y: (v: number) => number): void {
  const floorY = y(.74), heroY = y(.612);
  // The road's side to us: its skin, the concrete under it, the girder with its ribs. Its top goes back from here (lowerRoad).
  for (const [a,b] of [[-.06,.262],[.428,1.08]] as const) {
    const mid = (x(a)+x(b))/2, width = x(b)-x(a);
    box(deck, P.asphalt, mid, floorY-7, -10, width, 14, 14);
    box(deck, P.stone, mid, floorY-29, -6, width, 30, 20);
    box(deck, P.shadow, mid, floorY-46, -4, width, 6, 20);
    box(deck, P.deep, mid, floorY-424, -14, width, 750, 14);
    for (let at = x(a)+85; at<x(b); at += 170) box(deck, P.shadow, at, floorY-420, -4, 18, 740, 14);
    box(deck, P.rubbed, mid- width*.22, floorY-53, -3, width*.17, 7, 6, 0, -.01);
    box(deck, P.rubbed, mid+ width*.31, floorY-112, -3, width*.12, 7, 6, 0, .012);
  }
  // Asphalt patches keep the long edges from looking new.
  box(deck, P.rubbed, x(.08), floorY-7, 1, 210, 8, 7, 0, -.018);
  box(deck, P.scrap, x(.16), floorY-9, 2, 112, 7, 8, 0, .022);
  box(deck, P.rubbed, x(.61), floorY-8, 1, 180, 8, 7, 0, .014);
  box(deck, P.scrap, x(.91), floorY-10, 2, 125, 7, 8, 0, -.019);

  // The near crash barrier is a two-hump beam, bright only where wheels have polished it.
  const nearA: Pt[] = [[x(-.05), heroY-16, 20], [x(.08), heroY-16, 20], [x(.18), heroY-16, 20], [x(.235), heroY-16, 20]];
  const nearB: Pt[] = [[x(-.05), heroY-43, 12], [x(.08), heroY-43, 12], [x(.18), heroY-43, 12], [x(.235), heroY-43, 12]];
  cord(deck, P.iron, nearA, 14, false);
  cord(deck, P.iron, nearB, 14, false);
  cord(deck, P.deep, [[x(-.05), heroY-29, 17], [x(.08), heroY-29, 17], [x(.18), heroY-29, 17], [x(.235), heroY-29, 17]], 7, false);
  cord(deck, P.edge, [[x(-.05), heroY-3, 24], [x(.08), heroY-3, 24], [x(.18), heroY-3, 24], [x(.235), heroY-3, 24]], 3.2, false);
  // The last length kinks up where the shell tore it from its posts.
  cord(deck, P.iron, [[x(.225), heroY-16, 20], [x(.247), heroY+1, 20], [x(.272), heroY+50, 20]], 14, false);
  cord(deck, P.deep, [[x(.225), heroY-43, 12], [x(.247), heroY-26, 12], [x(.272), heroY+23, 12]], 14, false);
  cord(deck, P.edge, [[x(.225), heroY-3, 24], [x(.247), heroY+14, 24], [x(.272), heroY+63, 24]], 3.2, false);
  for (const [u, yy] of [[.235,heroY-28],[.253,heroY-11],[.266,heroY+19]] as const) egg(deck, P.nickel, x(u), yy, 31, 5, 5, 3);
  for (const u of [-.025, .055, .145, .215]) {
    rod(deck, P.iron, [x(u), heroY-42, 6], [x(u), floorY+8, 6], 7);
    box(deck, P.nickel, x(u), floorY-29, 7, 13, 12, 14);
  }
  // One missing post was replaced with a plank and wire.
  box(deck, P.bark, x(.135), (heroY+floorY)/2-4, 7, 26, floorY-heroY-35, 10, 2, -.025);
  cord(deck, P.rubbed, [[x(.105), floorY+4, 20], [x(.135), floorY+18, 20], [x(.17), floorY+5, 20]], 3, false);

  // Broken concrete and reinforcing bars hang at both lips.
  for (const side of [-1, 1]) {
    const u = side < 0 ? .262 : .428;
    for (let i = 0; i<2; i++) {
      const dx = side*(22+i*28), top = floorY-14-i*25, h = 52+i*34;
      box(deck, i===1 ? P.stone : P.steel, x(u)+dx, top-h/2, -2, 54+i*20, h, 38, 2, side*(i*.12-.04));
      rod(deck, P.iron, [x(u)+side*5, top-3, 16], [x(u)+side*(88+i*30), top-h-52, 16], 3, 2);
    }
  }
}

const set: SpotSet = {
  ground: 'smoke',
  skyline: { at: [-40, -120], without: ['future:tracked-battery'] },
  build(k) {
    const { deck, x, y, floor } = k;
    const floorY = y(floor), heroY = y(k.hero.y);
    setSpans(deck, x, y);
    lowerRoad(k.pin(.262, .744, 3.15), -1);
    lowerRoad(k.pin(.428, .744, 3.15), 1);
    upperRoad(k.pin(.49, .15, 3.0), 1250);
    const brokenUpper = k.pin(.33, .15, 3.0);
    upperRoad(brokenUpper, -620);
    // A patched maintenance block gives the far fighter a raised, solid perch.
    for (const perch of k.perches) {
      const perchY = y(perch.y);
      box(deck, P.deep, x(perch.x), (perchY+floorY)/2, -9, 420, perchY-floorY, 24);
      box(deck, P.rubbed, x(perch.x), perchY-4, -5, 432, 8, 18);
    }

    // At the far road's back edge: what is left of its parapet, and a van that burned where it stopped, on its rims.
    const far = k.pin(.72, .638, 1.72);
    for (const [at, width, h] of [[-600,330,50],[-250,120,30],[250,300,54],[560,250,36],[850,280,52]] as const) box(far, P.shadow, at, h/2-4, 0, width, h, 52);
    const van = k.pin(.645, .645, 1.9);
    plate(van, P.deep, [[-98,18],[-98,88],[-90,96],[34,96],[46,90],[66,54],[92,46],[98,18]], 28, 40, 0);
    plate(van, P.shadow, [[-84,82],[-30,82],[-30,34],[-84,34]], 70, 3, 0);
    plate(van, P.stone, [[14,84],[36,84],[52,54],[14,54]], 70, 3, 0);
    plate(van, P.stone, [[-18,84],[6,84],[6,24],[-18,24]], 70, 3, 0);
    for (const wx of [-62, 60]) { disc(van, P.tyre, wx, 16, 60, 20, 14); disc(van, P.stone, wx, 16, 76, 9, 4); }

    // A tall pier at each edge makes the flyover legible before the eye reaches the gap.
    const leftPier = k.pin(.01, .73, 2.45);
    box(leftPier, P.deep, 0, 315, 0, 150, 740, 170, 8, -.012);
    box(leftPier, P.shadow, 35, 680, 0, 280, 92, 220, 7, -.04);
    box(leftPier, P.deep, -38, 533, 20, 28, 330, 18, 2, -.018);
    const rightPier = k.pin(1.01, .73, 2.45);
    box(rightPier, P.deep, 0, 328, 0, 190, 770, 190, 9, .01);
    box(rightPier, P.deep, -24, 715, 0, 390, 112, 250, 8, .035);
    box(rightPier, P.deep, -78, 550, 18, 30, 330, 22, 2, .02);

    roadSign(k.pin(.256, .50, 3.24), SPEED_SIGNS[0], .50);
    roadSign(k.pin(.449, .60, 3.24), SPEED_SIGNS[1], .60);
    // Three cones were lined up on the far lip before the road went.
    const lipCones = k.part(k.pin(.485, .70, 3.24));
    trafficCone(lipCones, P.ochre, -52);
    trafficCone(lipCones, P.ochre, 0);
    trafficCone(lipCones, P.ochre, 52);

    // A steel safety rope sags through the shell hole from lip to lip.
    const rope: Pt[] = [[x(.255), floorY+11, 15], [x(.29), floorY-38, 15], [x(.345), floorY-64, 15], [x(.395), floorY-45, 15], [x(.428), floorY+11, 15]];
    cord(deck, P.steel, rope, 4.2, false);
    cord(deck, P.rubbed, rope.map(([a,b,c]): Pt => [a,b+8,c+7]), 2, false);

    // Cat's eyes share a dark row in the road and light one by one toward the far lip.
    const eyes = [-.02, .035, .09, .145, .2, .235, .255, .285, .315, .345, .375, .405, .428, .46, .49, .52];
    const eyeY = (u: number): number => {
      if (u <= .235) return heroY+7;
      if (u < .428) {
        const q = (u-.255)/(.428-.255);
        return floorY+11-75*Math.max(0, Math.min(1, q))*(1-Math.max(0, Math.min(1, q)));
      }
      return floorY+8;
    };
    const eyeParts: Part[] = [];
    for (let i = 0; i<eyes.length; i += 2) {
      const a = eyes[i]!, b = eyes[i+1]!, ya = eyeY(a), yb = eyeY(b);
      egg(deck, P.nickel, x(a), ya-4, 28, 7, 4, 3);
      egg(deck, P.nickel, x(b), yb-4, 28, 7, 4, 3);
      const pinScale = (5-3.27)*.001, g = k.part(k.pin(a, .5-(ya-4)/1000, 3.27));
      egg(g, P.ice, 0, 0, 0, 7, 4, 3);
      egg(g, P.ice, (x(b)-x(a))*deck.scale.x/pinScale, (yb-ya)*deck.scale.y/pinScale, 0, 7, 4, 3);
      g.visible = false;
      eyeParts.push(g);
    }

    // Tiny black houses and a few windows make the fires feel far below.
    const fires = k.pin(.35, .866, .45);
    house(fires, -118, -5, 25, 19, 0, true);
    house(fires, -88, 4, 18, 14, 8, false);
    house(fires, -55, -2, 32, 24, 12, false);
    house(fires, -25, 7, 20, 16, 16, true);
    house(fires, 6, -6, 28, 20, 20, false);
    house(fires, 38, 3, 17, 13, 5, false);
    house(fires, 66, -4, 34, 25, 10, true);
    house(fires, 96, 5, 21, 15, 15, false);
    house(fires, 125, -7, 25, 18, 18, false);
    house(fires, 153, 1, 19, 14, 24, true);
    // What burns is a street, not a lamp: low, wide, leaning with the wind.
    for (const [fx, fy, w] of [[-66,2,1.25],[52,0,.8],[118,6,1]] as const) {
      const tongues: readonly XY[] = [[-24,0],[-21,9],[-13,6],[-6,21],[1,9],[9,15],[13,5],[22,11],[25,0]];
      plate(fires, P.scar, tongues.map(([a, b]): XY => [fx+a*w*1.35+4, fy+b*w*1.45]), 40, 2, 0);
      plate(fires, P.wick, tongues.map(([a, b]): XY => [fx+a*w*.8, fy+b*w*.8]), 44, 2, 0);
    }

    // The road-menders' lorry is cut as a side silhouette, zeroed at its rear axle.
    const truckPin = k.pin(.385, .10, 3.15);
    const lorry = k.part(truckPin);
    plate(lorry, P.deep, [[-40,40],[-22,40],[-22,-430],[-40,-430]], -90, 24, 0);
    plate(lorry, P.shadow, [[-40,40],[-22,40],[-22,-430],[-40,-430]], -18, 24, 0);
    plate(lorry, P.iron, [[-21,46],[-2,42],[-2,-426],[-21,-430]], 12, 12, 0);
    plate(lorry, P.rubbed, [[-26,44],[-7,44],[-7,-428],[-26,-428]], -2, 5, 0);
    wheel(lorry, -62, 0);
    wheel(lorry, -62, -100);
    wheel(lorry, -62, -372);
    // Planked load bed and a tail board carry the cones.
    plate(lorry, P.bark, [[-20,50],[0,50],[0,-262],[-20,-262]], 24, 12, 0);
    for (let i = 0; i<4; i++) box(lorry, i===1 ? P.linen : P.scrap, -10, 36-i*88, 42, 34, 9, 8);
    plate(lorry, P.linen, [[-30,52],[-3,52],[-3,-20],[-30,-20]], 42, 5, 0);
    for (const dx of [-24, -13, -2]) plate(lorry, P.scar, [[dx,48],[dx+5,48],[dx+5,-15],[dx,-15]], 50, 2, 0);

    // Four hoops hold only the upper half of the torn canvas.
    for (const hx of [0, 45, 90, 135]) {
      rod(lorry, P.iron, [hx, -168, 78], [hx+8, 38, 78], 5, 3);
      rod(lorry, P.iron, [hx+8, 38, 78], [hx+30, 62, 78], 5, 3);
    }
    plate(lorry, P.fern, [[-4,48],[42,59],[42,-100],[-3,-62]], 58, 5, 0);
    plate(lorry, P.drab, [[46,59],[87,56],[87,-76],[46,-100]], 58, 5, 0);
    plate(lorry, P.fern, [[91,56],[137,45],[137,-58],[91,-76]], 58, 5, 0);
    plate(lorry, P.scrap, [[-2,-96],[38,-102],[70,-128],[35,-160],[-8,-143]], 62, 4, 0);
    cord(lorry, P.iron, [[40,-120,92],[92,-154,92],[155,-120,92],[216,-66,92]], 3, false);
    plate(lorry, P.deep, [[2,52],[138,48],[138,-262],[2,-262]], -62, 12, 0);
    plate(lorry, P.drab, [[120,52],[146,48],[146,-235],[138,-262],[120,-226]], 78, 7, 0);
    const rag = k.part(lorry);
    plate(rag, P.fern, [[43,-112],[79,-125],[112,-153],[151,-145],[184,-111],[171,-94],[136,-118],[98,-106],[62,-92]], 96, 5, 0);
    cord(rag, P.iron, [[80,-125,108],[112,-153,108],[151,-145,108],[184,-111,108]], 3, false);

    // The cab is works yellow, with a window, open door and one live lamp.
    const cab = k.part(lorry);
    plate(cab, P.ochre, [[-30,-285],[118,-285],[124,-300],[122,-385],[70,-428],[60,-500],[40,-512],[-30,-505]], 35, 22, 0);
    plate(cab, P.sulphur, [[-25,-286],[114,-286],[122,-300],[112,-310],[-25,-310]], 63, 5, 0);
    plate(cab, P.deep, [[36,-305],[108,-305],[106,-375],[62,-404],[36,-404]], 70, 7, 0);
    plate(cab, P.steel, [[106,-307],[117,-307],[116,-375],[108,-386]], 74, 5, 0);
    cord(cab, P.shadow, [[-31,-284,78],[36,-305,78],[36,-404,78]], 4, false);
    cord(cab, P.rubbed, [[-110,-372,82],[-95,-410,82],[-62,-424,82],[-28,-405,82],[-10,-372,82]], 6, false);
    plate(cab, P.ochre, [[-24,-318], [31,-320], [28,-413], [-30,-438], [-70,-420], [-78,-350], [-43,-334]], 88, 12, 0);
    box(cab, P.iron, -39, -332, 102, 7, 48, 7, 0, -.18);
    for (const gx of [45, 62, 79, 96]) box(cab, P.deep, gx, -493, 101, 5, 38, 5, 0, .08);
    box(cab, P.rubbed, 62, -505, 75, 100, 15, 18, 2, -.02);
    egg(cab, P.wick, 62, -480, 106, 9, 9, 7);
    egg(cab, P.shadow, 122, -397, 96, 10, 10, 6);
    lorry.scale.setScalar(1.1);

    const chain = k.part(k.pin(.333, .12, 3.15));
    cord(chain, P.iron, [[-25, 130, 0], [-62, -42, 0]], 5, false);
    ring(chain, P.rubbed, -62, -42, 0, 12, 3);

    const starts: readonly (readonly [number, number])[] = [[6,-116],[28,-112],[50,-108],[10,-174],[34,-170],[56,-166],[14,-228],[38,-224],[62,-220]];
    // Where each is when the lorry fetches up on its chain, thrown out of the box and still going; the last hangs on the hook.
    const thrown: readonly (readonly [number, number, number])[] = [[-95,-235,.9],[-80,-395,-2.2],[-30,-560,3],[190,-300,-1.3],[235,-420,2.4],[205,-545,-.7],[110,-610,1.7],[150,-190,.5]];
    const cones: Part[] = starts.map(([sx, sy]) => {
      const cone = k.part(lorry, sx, sy, 100);
      trafficCone(cone);
      return cone;
    });
    const baseRotation = -.045;
    let gapTurn = baseRotation;
    let gapDrop = 0;
    let windTurn = 0;
    lorry.rotation.z = baseRotation;
    chain.rotation.z = baseRotation;
    rag.rotation.z = 0;

    const reach: Move = (t) => {
      const amount = Math.max(0, Math.min(1, t));
      eyeParts.forEach((g, i) => {
        const threshold = i<7 ? (i+1)*.5625/7 : .5625+(i-6)*(.1875/6);
        const lit = amount >= threshold;
        g.visible = lit;
      });
    };
    const gap: Move = (t) => {
      const q = Math.max(0, Math.min(1, t));
      if (q===0) windTurn = 0;
      gapDrop = 190*Math.min(1, q/.5)**2;
      gapTurn = baseRotation-.14*q-.13*Math.sin(Math.min(1, q/.5)*Math.PI/2);
      lorry.position.y = -gapDrop;
      lorry.rotation.z = gapTurn+windTurn;
      rag.rotation.z = .03*q;
      chain.position.y = -gapDrop*.62;
      chain.rotation.z = gapTurn;
      const out = q/.5, down = 1500*Math.max(0, q-.5)**1.2;
      cones.forEach((cone, i) => {
        const [sx, sy] = starts[i]!, to = thrown[i];
        if (to === undefined) {
          const p = Math.min(1, out);
          cone.position.set(sx+(-62-sx)*p, sy+(-60-sy)*p, 100+30*p);
          cone.rotation.z = -.35*p;
          return;
        }
        cone.position.set(sx+(to[0]-sx)*Math.min(1.5, out), sy+(to[1]-sy)*Math.min(1.4, out)**2-down, 100+40*Math.min(1, out));
        cone.rotation.z = to[2]*out;
        cone.visible = q<1;
      });
    };
    return {
      play: { gap, reach },
      idle(time) {
        windTurn = time === 0 ? 0 : .012*Math.sin(time*.73);
        lorry.rotation.z = gapTurn+windTurn;
        rag.rotation.z = time === 0 ? 0 : .025*Math.sin(time*1.9);
        chain.rotation.z = gapTurn+.018*Math.sin(time*1.2);
      },
    };
  },
};

export default set;
