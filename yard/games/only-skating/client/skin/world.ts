import { smallAt } from '../life.ts';
import { cityLives, type Where } from './living.ts';
import { park, pump } from './collection.ts';
import { batches } from './batches.ts';
import { fightTerraces, levels, terraces } from './terraces.ts';
import { PLATE, SET, countryOf, type FightPlace } from '../shape.tsx';
import type { SpotId } from '../spots.ts';
import { spotOf, spotOfPlate } from '../spots.ts';
import { HOURS, PLAIN, type Hour } from './hours.ts';
import { setHere } from './sets.ts';
import { smokeSea, standSet, type SpotSet } from './spot.ts';
import { sentinels, batteries } from './monuments.ts';
import * as T from 'three';
import { P, random, step as defaultStep, type Step } from './palette.ts';
import { buildAt, atmosphere, finish, group, mesh, box, egg, rod, ring, cord, loft, plate, weather, soot, type Pt } from './materials.ts';
import { landing, fallout } from './landing.ts';
import { horizon } from './sky.ts';
import { undercity } from './undercity.ts';

export const places = ['holy-ground', 'no-mans-land', 'deep-end', 'home', 'last-park', 'pump-room', 'undercity'] as const;
const screenVertex = `
varying vec2 st;
void main(){
  st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
// A layer's coordinates are per thousand of picture height, up from the horizon.
function layer(root: T.Object3D, z: number) {
  const g = group(root, 0, 0, z); g.scale.setScalar((5-z)*.001); return g;
}
function floor(root: T.Group, map: T.Texture, front: boolean, inside: boolean, stair: boolean, beyond:boolean, home:boolean) {
  // Sample a broken reflection along the view ray. Keep the broad glints low
  // frequency around the feet and bring the seams back in the foreground.
  const mat = new T.ShaderMaterial({
    defines: inside ? { NOON: 1 } : {},
    uniforms: { refuge:{value:+home},push:{value:+beyond}, sky: { value: map }, smog: { value: soot() }, mud: { value: +front }, dome: { value: +inside } },
    vertexShader: `varying vec3 pos;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        pos=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
    uniform sampler2D sky,smog;
    uniform float mud,dome,push,refuge;
    ${atmosphere}
    varying vec3 pos;
    void main(){
      vec2 p=pos.xz;
      vec2 uv=vec2(pos.x,-pos.y)/(5.-pos.z);
      vec3 n=texture2D(smog,p*.085).rgb-.5;
      vec3 b=texture2D(smog,p*.39).rgb-.5;
      float rough=n.x+b.b*.23;
      float f=smoothstep(.025,.5,uv.y);
      float puddle=smoothstep(-.121,.112,rough);
      float seams=0.;
      vec2 cell=fract(p*vec2(.44,.83)*(1.+dome*1.65)+n.x*.018);
      seams=smoothstep(.474,.5,max(abs(cell.x-.5),abs(cell.y-.5)));
      vec3 reflection=texture2D(sky,vec2(.5+uv.x*.39+rough*.06,.19+uv.y*.98+.15*b.g)).rgb;
      vec3 stone=mix(vec3(.122,.147,.173),vec3(.24,.236,.227),mud);
      stone=mix(stone,vec3(.174,.216,.247),dome);
      stone+=(n.r*.135+b.r*.073)*(1.+mud*.73);
      stone+=mix(.031,.046,dome)*(1.-f);
      stone-=seams*(.04+.063*f)*(1.-mud);
      float lamp=exp(-abs(uv.x+.135)*6.);
      stone=mix(stone,reflection,(.055+.089*dome)*(1.-dome*.57)*(1.-f*.6)*(1.+puddle));
      stone+=vec3(.51,.13,.29)*lamp*(.022+.16*puddle)*(1.-dome);
      stone+=vec3(.08,.09,.1)*puddle*pow(abs(sin(uv.x*14.+rough)),5.)*(1.-f);
      if(mud>.5){
        // Caked earth, broken clods and a few hollows filled by the rain.
        vec3 lumps=texture2D(smog,p*.153+vec2(.13,.6)).rgb-.5;
        float track=sin((p.x+p.y*.36)*16.+n.b*3.);
        float field=n.g*1.09+lumps.y+.22*b.g;
        float water=smoothstep(.117,.189,field);
        float closeUp=smoothstep(.065,.32,uv.y);
        float loam=rough*1.21+lumps.x*.82+.033*track;
        vec3 clay=vec3(.161,.161,.156)+(.142+.38*closeUp)*loam
          +.043*smoothstep(.039,.078,field)-.039*smoothstep(.075,.112,field);
        vec3 pool=vec3(.191,.225,.267)+.09*n.x+.087*reflection;
        float breakInCloud=.5+.5*sin(p.x*2.3+loam*.9);
        pool+=vec3(.134,.161,.219)*pow(breakInCloud,2.4);
        pool+=.044*track;
        stone=mix(clay,pool,water);
      }
      float leak=smoothstep(.01,.14,n.g*.88+b.b*.41);
      stone*=1.-.33*dome*leak-.18*push;
      stone*=1.-dome*.33*smoothstep(.09,.23,uv.y);
      vec3 lit=throughSmoke(stone,pos,smog,push);
      // Scattered searchlights caught in the water, cut by the near coping.
      float streak=smoothstep(-.24,.29,n.b+b.g*.38);
      lit+=vec3(.045,.056,.072)*streak*(1.-smoothstep(.16,.29,uv.y));
      // Narrow upright reflections smeared by water running across the slate.
      if(mud+dome<.5) {
        float walk=uv.x+.023*b.x+.04*n.b;
        float skyLine=exp(-abs(walk+.244)*14.)+.58*exp(-abs(walk-.35)*11.)+.18*lamp;
        float wet=smoothstep(-.08,.16,n.y+b.b*.63);
        float shine=skyLine*(.067+(.84-.258*refuge)*wet)*(.63+rough+.36*b.g)*(1.-.59*push);
        lit+=vec3(.86,.199,.432)*shine;
        lit+=vec3(.235,.32,.41)*wet*exp(-abs(walk+.115)*37.);
      }
      lit*=1.-.21*refuge*smoothstep(.02,.19,uv.y);
      gl_FragColor=vec4(lit,1.);
    }`
  });
  const length = stair ? 15.74 : 19;
  mesh(root, mat, new T.PlaneGeometry(160, length).rotateX(-Math.PI/2), 0, -1, length*.5-14.05);
}

function lancet(p: T.Group, x: number, y: number, z: number, w: number, h: number, lit: boolean) {
  plate(p, P.shadow, [[x-w, y], [x-w, y+h*.79], [x, y+h], [x+w, y+h*.79], [x+w, y]], z, 1, 0);
  for (const s of [-1, 1]) {
    box(p, lit ? P.wick : P.slate, x+w*.41*s, y+h*.44, z+1.44, w*.34, h*.76, .5);
    if (lit) {
      rod(p, P.stone, [x+w*s, y+h*.79, z+1], [x, y+h, z+1], .85);
      for (const t of [.22, .64]) box(p, P.iron, x+w*.42*s, y+h*t, z+2, w*.47, 1.55, .7);
    }
    rod(p, P.nickel, [x+w*s, y, z], [x+w*s, y+h*.79, z], .8);
  }
}
function steeple(p: T.Group, x: number, y: number, z: number, r: number, h: number) {
  rod(p, P.iron, [x, y, z], [x, y+h, z], r, .31, 8);
  for (let i = 1; i <= 3; i++) rod(p, P.stone, [x, y+h*i*.157, z], [x, y+h*i*.157+2, z], r*(1.14-.16*i), r*(1.14-.16*i), 8);
}
function belfry(p: T.Group, x: number, y: number, z: number, k: number, lit = true) {
  const g = group(p, x, y, z); g.scale.setScalar(k);
  box(g, P.stone, 0, 85, 0, 88, 170, 72);
  for (const s of [-1, 1]) {
    box(g, P.iron, s*40, 128, 0, 13, 256, 89);
    box(g, P.stone, s*40, 132, 46, 7, 264, 11);
    steeple(g, s*40, 255, 4, 11, 99);
    for (let i = 0; i<4; i++) box(g, P.nickel, s*40, 57+i*64, 0, 19, 6, 104);
    rod(g, P.stone, [s*39, 137, 5], [s*78, 52, 5], 7, 9, 6);
    box(g, P.stone, s*78, 18, 5, 14, 85, 21);
    steeple(g, s*78, 61, 5, 9, 74);
  }
  for (const y of [50, 145, 156, 222, 230]) box(g, P.slate, 0, y, 0, 104, 6, 87);
  loft(group(g, 0, 173, 3), P.bronze, [[0, 22, 22], [4, 21, 21], [12, 15, 15], [28, 13, 13], [32, 9, 9], [34, 3, 3]]);
  egg(g, P.brass, 0, 172, 3, 5);
  rod(g, P.iron, [0, 201, 3], [0, 225, 3], 3);
  for (let i = -2; i <= 2; i++) lancet(g, 13*i, 68, 36, 5, 58, lit && i%2 === 0);
  steeple(g, 0, 232, 0, 48, 233);
  // Clustered stone shafts reach right up into each needle.
  for (const d of [-1, 1]) {
    for (const a of [16, 32]) {
      rod(g, P.shadow, [a*d, 231, 42], [.36*a*d, 387, 13], 2.15, .55, 6);
    }
    rod(g, P.iron, [34*d, 192, 42], [12*d, 220, 42], 4.52, 2.6, 6);
    rod(g, P.iron, [12*d, 220, 42], [0, 224, 42], 2.6, 2.3, 6);
    rod(g, P.stone, [44*d, 137, 51], [68*d, 73, 53], 4.66, 5.32, 7);
    rod(g, P.iron, [68*d, 73, 53], [68*d, 7, 53], 6);
    steeple(g, 68*d, 74, 53, 6.78, 51);
  }
  // The oculus is stone tracery, no insignia.
  ring(g, P.bronze, 0, 28, 37, 14, 2);
  for (let i = 0; i<7; i++) rod(g, P.nickel, [0, 28, 38], [12*Math.cos(i*.898), 28+12*Math.sin(i*.898), 38], .92);
}

export function rail(p: T.Object3D, a: Pt, b: Pt, h: number, r: number, n: number) {
  rod(p, P.iron, a, b, r);
  rod(p, P.steel, [a[0], a[1]+r*.71, a[2]], [b[0], b[1]+r*.71, b[2]], r*.35);
  for (let i = 0; i <= n; i++) {
    const t = i/n, x = a[0]+(b[0]-a[0])*t, y = a[1]+(b[1]-a[1])*t, z = a[2]+(b[2]-a[2])*t;
    rod(p, P.iron, [x, y-h, z], [x, y, z], r*.78);
    rod(p, P.bronze, [x, y-r*3, z], [x, y-r*1.5, z], r*1.14);
    box(p, P.iron, x, y-h, z, r*3, r*1.8, r*3);
  }
}
// Local zero is the actual seat, along the worn crown of the rail.
// Seats and sockets are in the same units as the home composition.
export function oldestRail(root: T.Object3D, width: number) {
  const g = group(root);
  const end = width*.55;
  const beam = (c: number, y: number, z: number, r: number) =>
    rod(g, c, [-end, y, z], [end, y, z], r, r, 20);
  beam(P.shadow, -13, 0, 13);
  beam(P.iron, -10, 1, 10.8);
  beam(P.edge, -4, 7, 3);
  beam(P.silver, -1.56, 7.67, 1.54);
  beam(P.edge, -5.35, 10.47, 1.18);
  // The exposed strip faces the cold sky. Wheel wear cuts it back to bare metal.
  const bare = new T.MeshBasicMaterial({ color: 0x97a7a9 });
  box(g, bare, 0, -1.7, 10.51, end*2, 1.34, .55);
  box(g, P.silver, 0, -3.74, 12.26, end*2, 2.2, 1.6, .51);
  const reflection = new T.MeshBasicMaterial({ color: 0x5e7683 });
  box(g, reflection, 0, -8.3, 11.86, end*2, 3.84, .87);
  beam(P.bronze, -21, 9, 1.6);
  for (const t of [-.469, -.29, -.096, .151, .445]) {
    const x = t*width;
    rod(g, P.iron, [x, -112, 0], [x, -16, 0], 10, 8, 10);
    rod(g, P.nickel, [x-4, -99, 8], [x-4, -24, 8], 1.37);
    for (const [y, r] of [[-28, 14], [-37, 11], [-98, 13], [-109, 16]] as const)
      rod(g, y === -37 ? P.bronze : P.iron, [x, y-3, 0], [x, y+4, 0], r, r, 12);
    box(g, P.slate, x, -116, 0, 42, 10, 38, 2);
    for (const d of [-1, 1]) {
      rod(g, P.iron, [x, -56, 0], [x+36*d, -23, 0], 4.9, 6, 8);
      egg(g, P.pewter, x+d*13, -114, 18, 2.1);
    }
    rod(g, P.iron, [x-10, -13, 0], [x+10, -13, 0], 15);
    for (const d of [-1, 1]) rod(g, P.bronze, [x+8*d, -13, 0], [x+11*d, -13, 0], 15.3);
    egg(g, P.steel, x, -13, 15, 3.23);
  }
  // The polished top is interrupted by old wheel cuts.
  const r = random(413);
  for (let j = 0; j<96; j++) {
    const x = (r()-.5)*width;
    rod(g, j%2 ? P.ash : P.steel, [x, -2, 9], [x+2+r()*6, -6-r()*5, 13], .72, .27, 5);
  }
  weather(g, 145);
  return g;
}

function stair(p: T.Group) {
  for (let i = 0; i<53; i++) {
    const x = -422-8.73*i, y = -63+7*i;
    box(p, P.stone, x, y-194, 0, 11, 388, 172);
    box(p, P.nickel, x, y, 0, 11, 3, 177);
  }
  for (const s of [-1, 1]) rail(p, [-423, -22, s*80], [-880, 343, s*80], 40, 3.1, 14);
}
// `near`: with the square and the stair before her; a spot of its own has another foreground, before the same skyline.
function city(root: T.Group, home: boolean, beyond:boolean, stairView:boolean, before=true) {
  // Seen from below through the gap between piers. A recessed gun deck,
  // ranks of tiny ports and deep transverse frames give the keel its scale.
  if(!home) {
    const keel = stairView ? group(layer(root,-35),-331,332,0) : group(layer(root,-48),-158,409,0);
    keel.name='future:void-ship';
    keel.rotation.z=stairView ? -.054 : -.103;
    if(stairView) {
      // A high prow and a deep, stepped underside seen between the two piers.
      plate(keel,P.deep,[[-422,53],[-183,53],[-159,80],[54,80],[93,54],[231,54],[268,77],
        [326,77],[273,3],[219,-17],[174,-17],[109,-42],[-201,-42],[-328,-20]],-58,112,0);
      plate(keel,P.iron,[[209,32],[258,32],[326,77],[271,9],[209,-12]],54,6,0);
      plate(keel,P.steel,[[214,-11],[268,8],[317,68],[273,2],[211,-20]],-43,94,0);
      for(let j=0;j<5;j++) box(keel,P.ion,236+j*7,14+j*2,61,3.2,3,2);
      plate(keel,P.shadow,[[-187,-48],[151,-48],[104,-73],[-147,-73]],-52,52,0);
      box(keel,P.iron,-10,-73,-19,241,6,37);
      for(let i=-3;i<=3;i++){
        box(keel,P.deep,i*33,-62,3,29,14,10);
        for(let j=0;j<3;j++) box(keel,P.wick,i*33-8+j*7,-60,9,3,2,2);
      }
      for(const x of [-65,21,39]) {
        box(keel,P.shadow,x,84,0,23,26,61);
        rod(keel,P.deep,[x,90,1],[x,112,1],2,1);
      }
    } else {
      plate(keel,P.deep,[[-422,90],[421,90],[355,16],[192,-19],[109,-42],[-201,-42],[-328,-20]],-58,112,0);
    }
    plate(keel,P.iron,[[-208,-42],[148,-42],[121,-57],[-145,-60]],-41,69,0);
    for(let j=-7;j<=(stairView?5:7);j++){
      const x=j*44;
      box(keel,P.shadow,x,13,58,39,52,16);
      box(keel,P.iron,x-19,6,66,5,65,9);
      for(let i=0;i<5;i++) {
        box(keel,P.ion,x-13+i*6,9,67,2.1,3.5,2);
        if(j%3) box(keel,P.wick,x-13+i*6,-4,67,2.7,2,2);
      }
      if(Math.abs(j)<5) {
        box(keel,P.shadow,x,-44,1,16,14,83);
        box(keel,P.iron,x,-52,0,6,8,73);
        if(j%2) rod(keel,P.iron,[x,-51,0],[x,-83,0],2,.8);
      }
    }
  }
  const far = layer(root, -23);
  if(beyond) far.scale.multiplyScalar(1.11);
  for (const [x, k] of [[-985, 1.31], [-686, 1.44], [-515, .95], [382, .7], [693, 1.52], [887, .9]] as const) belfry(far, x, -114, 0, k);
  // Walking nave. Knees and piston braces carry an entire row of windows.
  const g = stairView ? group(far,164,183,78) : group(far,106,83,78);
  g.name='future:walking-nave';
  box(g, P.iron, 0, 35, 0, 221, 84, 93);
  for (let i = -3; i <= 3; i++) lancet(g, i*25, 17, 48, 9, 51, i%2 === 0);
  for (const s of [-1, 1]) {
    belfry(g, s*81, 54, 2, .51);
    for (let j = 0; j<2; j++) {
      const x = s*(51+j*32), x2 = s*(82+j*61);
      rod(g, P.iron, [x, 0, 0], [x2, -38, j*32], 13, 11, 8);
      rod(g, P.iron, [x2, -38, j*32], [x2-s*23, -140, 0], 11, 15, 8);
      rod(g, P.steel, [x2-s*17, -36, 0], [x2-s*35, -105, 0], 3);
      egg(g, P.bronze, x2, -38, j*32, 15);
    }
  }
  belfry(g, 0, 48, -31, .77);
  // The nave rides on hydraulic legs. Cables sag between the outriggers,
  // while its lower storey stays rigid and level above the smoke.
  for (const side of [-1, 1]) {
    const trans = group(g); trans.scale.x = side;
    for (const x of [39, 69, 96, 113]) {
      const high = x === 113 ? 114 : 168;
      rod(trans, P.shadow, [x, -6, 57], [x, high, 57], 3.2, 2, 7);
      steeple(trans, x, high, 57, 5.1, 41);
      box(trans, P.stone, x, 53, 59, 11, 6, 12);
    }
    for (let i = 0; i<3; i++) {
      cord(trans, P.shadow, [[32, 211-i*23, 32], [54, 159-i*19, 34], [84, 159-i*19, 32], [115, 176-i*19, 32]], 1.15);
      cord(trans, P.iron, [[6, -4, 23], [40, -38-i*9, 52], [79, -50-i*6, 53], [110, -12, 37]], 2);
    }
    for (let i = 0; i<2; i++) {
      const x = 82+i*61, z = 32*i;
      rod(trans, P.stone, [x, -38, z], [x, -38, z+17], 16, 17, 12);
      ring(trans, P.steel, x, -38, z+18, 12, 1.6);
      rod(trans, P.bronze, [x, -38, z+17], [x, -38, z+20], 7, 7, 6);
      // Sleeved hydraulic rams and the hot exhaust under the sills.
      rod(trans,P.steel,[x,-40,z+19],[x-18,-110,z+18],5,4);
      rod(trans,P.iron,[x,-40,z+19],[x-9,-76,z+19],8);
      rod(trans,P.ion,[x-8,-73,z+19],[x-9,-76,z+19],8.4);
      rod(trans, P.nickel, [x-4, -51, z+12], [x-17, -108, z+8], 3.26);
      rod(trans, P.shadow, [x-5, -55, z+14], [x-9, -73, z+11], 4.61);
      rod(trans, P.stone, [x-23, -140, 1], [x-23, -128, 1], 25, 16, 8);
      if(stairView) {
        // The outer cylinder swings clear of the shin, with the steel piston
        // visible between the collar and the pivot on the foot.
        rod(trans,P.deep,[x,-38,z+20],[x+25,-54,z+20],9,8);
        rod(trans,P.edge,[x+25,-54,z+20],[x-11,-125,z+20],5);
        rod(trans,P.ion,[x+6,-92,z+25],[x-9,-121,z+25],1.35,.45);
        rod(trans,P.steel,[x+25,-54,z+20],[x+7,-90,z+20],10);
        rod(trans,P.ion,[x+8,-88,z+20],[x+6,-92,z+20],11);
        rod(trans,P.iron,[x-11,-125,z+20],[x-23,-132,3],10);
        rod(trans,P.deep,[x,-38,z+17],[x,-38,z+29],15);
        ring(trans,P.ion,x,-38,z+30,12,1.5);
        rod(trans,P.bronze,[x,-38,z+29],[x,-38,z+33],7);
      }
    }
    for (let i = 0; i<10; i++) {
      const x = 5+i*11;
      box(trans, P.shadow, x, -3, 49, 8, 23, 24);
      box(trans, P.bronze, x, 5, 62, 7, 3, 3);
      box(trans, i%5===0 ? P.iron : P.wick, x, -5, 62, 3, 9, 3);
    }
  }
  for (const y of [0, 10, 75]) box(g, P.slate, 0, y, 0, 239, 5, 124);
  for (let i = 0; i<10; i++) {
    const x = -1037+i*232;
    box(far, P.stone, x, -68, -57, 211, 147, 63);
    for (let j = -2; j <= 2; j++) lancet(far, x+j*37, -33, -24, 14, 38, false);
    if (i%3 === 0) steeple(far, x, -14, -19, 27, 141);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i<4; i++) {
      const x = side*(786+i*34);
      cord(far, P.deep, [[x, 423, 70], [x*.88, 193+i*18, 67], [x*.62, 147+i*15, 65], [side*405, 201+i*4, 0]], 1.8);
    }
  }
  for (const side of [-1, 1]) {
    rod(far, P.iron, [side*405, -70, 0], [side*405, 244, 0], 6);
    steeple(far, side*405, 228, 0, 10, 86);
  }
  // Small-scale detail against the sky establishes the size of the stairs.
  const viaduct = layer(root, -31);
  for (let j = 0; j<9; j++) {
    const x = -864+j*104;
    box(viaduct, P.iron, x, 39, 0, 107, 13, 36);
    box(viaduct, P.stone, x-52, -11, 0, 13, 96, 27);
    for (const side of [-1, 1]) {
      cord(viaduct, P.stone, [[x+side*51, -11, 4], [x+side*39, 12, 4], [x, 35, 4]], 5.7);
    }
  }
  if (!before) return;
  const near = layer(root, -9);
  stair(near); belfry(near, beyond ? 311 : 379, -81, 0, beyond?1.99:1.76);
  for (const x of [-968, -629, 520, 766, 1040]) {
    box(near, P.iron, x, -28, 0, 166, 182, 80);
    for (let i = 0; i<5; i++) lancet(near, x-60+i*30, 0, 41, 12, 53, i === 0);
  }
  box(near, P.stone, 0, -86, 0, 2500, 76, 182);
  rail(near, [-1080, -12, 93], [1260, -12, 93], 44, 3.35, 23);
  if (home) {
    for (const s of [-1, 1]) {
      const x = s*627;
      box(near, P.stone, x, 284, 80, 157, 780, 175);
      for (let j = 0; j<3; j++) rod(near, P.iron, [x-49+j*49, -79, 171], [x-49+j*49, 701, 171], 14);
      for (let j = 0; j<5; j++) box(near, P.iron, x, 8+j*152, 80, 182, 19, 235);
      cord(near, P.stone, [[x, -20, 110], [x, 220, 110], [x*.75, 371, 110], [0, 527, 110]], 72);
      cord(near, P.nickel, [[x, 0, 181], [x, 220, 181], [x*.75, 371, 181], [0, 527, 181]], 8);
    }
    const seat = oldestRail(layer(root, -1), 1790);
    seat.name = 'oldest-rail';
    seat.position.y = -27;
    seat.scale.setScalar(1.28);
  }
}

/** `shut`: with its strongbox on its front, shut; the wagon in a fight has one that opens (cast.ts). */
export function tank(p: T.Object3D, wagon = false, shut = true) {
  const g = group(p);
  const h = wagon ? 92 : 39;
  for (const s of [-1, 1]) {
    const z = s*52;
    box(g, P.shadow, 0, 24, z, 186, 47, 32, 12);
    for (let i = 0; i<7; i++) {
      const x = -75+i*25;
      rod(g, P.iron, [x, 23, z], [x, 23, z+s*21], 12);
      ring(g, P.nickel, x, 23, z+s*22, 9, 2);
      egg(g, P.bronze, x, 23, z+s*22, 4);
    }
    for (let i = 0; i<17; i++) for (const y of [3, 43]) box(g, P.asphalt, -80+i*10, y, z, 8, 7, 39);
  }
  box(g, P.iron, 0, 50, 0, 187, 23, 139, 6);
  box(g, wagon ? P.slate : P.fern, 0, 60+h*.5, 0, 169, h, 97, 7);
  if (wagon) {
    for (let i = -2; i <= 2; i++) {
      box(g, P.iron, i*38, 107, 0, 7, 100, 108, 1.54);
      for (let j = 0; j<7; j++) egg(g, P.brass, i*38, 71+j*12, 54, 1.88);
    }
    for (const y of [69, 134, 151]) box(g, P.iron, 0, y, 0, 179, 9, 108, 2);
    for (const side of [-1, 1]) {
      for (const j of [-1, 0, 1]) {
        box(g, P.iron, side*85, 105, j*31, 5, 71, 29, 1.6);
        for (const y of [78, 132]) egg(g, P.nickel, side*88, y, j*31, 2.13);
      }
      for (let j = 0; j<2; j++) {
        const x = side*(19+j*38);
        for (let k = 0; k<3; k++) {
          box(g, P.iron, x, 82+k*20, 49, 29, 19, 5, 1.2);
          for (const d of [-1, 1]) egg(g, P.steel, x+d*11, 82+k*20, 52, 1.39);
        }
      }
      for (let j = 0; j<15; j++) {
        const x = j*11-77;
        box(g, P.scrap, x, 43, side*71, 7, 6, 4, .74);
        box(g, P.scrap, x, 5, side*71, 7, 6, 4, .74);
      }
      rod(g, P.iron, [-82, 51, side*66], [87, 51, side*66], 5);
      for (let j = -7; j <= 7; j++) egg(g, P.nickel, j*11, 51, side*71, 1.22);
    }
    if (shut) {
      box(g, P.bronze, 0, 104, 55, 34, 39, 7, 3);
      egg(g, P.fissure, 0, 109, 59, 6);
      box(g, P.fissure, 0, 101, 59, 5, 13, 2);
    }
    for (const s of [-1, 1]) {
      box(g, P.bronze, s*88, 105, 0, 9, 31, 53, 3);
      ring(g, P.iron, s*91, 98, 0, 15, 3).rotation.y = Math.PI/2;
      box(g, P.flare, s*82, 51, 69, 13, 5, 3);
    }
  }
  const turret = group(g, 0, 73+h, 0); turret.rotation.z = -.125;
  turret.name = 'cannon';
  box(turret, P.nickel, 0, 0, 0, 91, 33, 78, 9);
  box(turret, P.iron, 0, 19, 0, 45, 6, 47, 2);
  rod(turret, P.iron, [-33, 0, 0], [-177, 0, 0], 12, 6);
  rod(turret, P.nickel, [-160, 0, 0], [-179, 0, 0], 10, 10);
  for (let i = 0; i<5; i++) rod(turret, P.iron, [-52-i*5, 0, 0], [-54-i*5, 0, 0], 14);
  if (wagon) {
    turret.rotation.y = .29;
    box(turret, P.iron, 0, 0, 0, 91, 37, 91, 6);
    for (const j of [-1, 1]) {
      box(turret, P.slate, 0, 0, j*44, 82, 22, 9, 2);
      for (let k = -4; k <= 4; k++) egg(turret, P.nickel, k*9, 5, j*49, 1.82);
    }
    rod(turret, P.iron, [-39, 0, 0], [-153, 0, 0], 16, 10);
    for (let i = 0; i<9; i++) {
      rod(turret, P.steel, [-49-i*6, 0, 0], [-52-i*6, 0, 0], 17-i*.27);
    }
    for (const t of [-119, -136, -153, -178]) rod(turret, P.bronze, [t, 0, 0], [t-1, 0, 0], 13);
    rod(turret, P.iron, [-148, 0, 0], [-178, 0, 0], 16, 15, 10);
    for (let j = 0; j<4; j++) box(turret, P.shadow, -155-6*j, 0, 15, 3, 9, 2);
    rod(turret, P.nickel, [-176, 0, 0], [-179, 0, 0], 15);
    rod(turret, P.fissure, [-179, 0, 0], [-179.8, 0, 0], 12);
  }
  rod(turret, P.fissure, [-179, 0, 0], [-180, 0, 0], 7);
  return g;
}

// Torn edges follow the strongbox up over its raised lock. Each point sets
// the local opening, from splintered metal at the lock to the hairline tips.
function fracture(wagon: T.Group, points: [x:number, y:number, radius:number][]) {
  // Join the strips at shared edges so the luminous lip cannot cut across
  // the black centre as the opening bends over the sides of the lock.
  for (const [dye, inner, outer] of [[P.violet,.7,1],[P.arc,.53,.7],[P.fissure,0,.53]] as const) {
    const vertices:number[]=[], triangles:number[]=[];
    points.forEach(([x,y,w],i)=>{
      const [ax,ay]=points[Math.max(0,i-1)]!, [bx,by]=points[Math.min(points.length-1,i+1)]!;
      const angle=Math.atan2(by-ay,bx-ax);
      for(const d of [-outer,-inner,inner,outer]) {
        const dx=d*w*Math.sin(angle), dy=d*w*Math.cos(angle);
        const z=56.4+9.3*T.MathUtils.clamp((29-Math.abs(x-dx))/11,0,1);
        // Recess the lip a fraction so the black splits meet at the forks.
        vertices.push(x-dx,y+dy,z-.32*Math.abs(d));
      }
      if(i) for(const j of [i*4,i*4+2]) triangles.push(j-4,j,j-3,j-3,j,j+1);
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setIndex(triangles);
    geo.computeVertexNormals();
    mesh(wagon,dye,geo);
  }
}

export function payWagon(parent: T.Object3D, shut = true) {
  const wagon = tank(parent, true, shut);
  const across: Parameters<typeof fracture>[1] = [[-83,88,0],[-74,93,.68],[-69,92,.52],[-57,99,1.3],[-54,98,1],
    [-42,103,1.8],[-37,100,1.1],[-27,101,2.6],[-22,108,1.8],[-16,109,2.4],
    [-9,116,3.3],[-4,113,2.1],[4,114,3.9],[9,109,3.3],[15,108,2.7],[21,101,1.7],
    [26,99,2.2],[34,102,1.3],[38,111,1.86],[44,111,.95],[55,120,1.4],[62,119,.67],
    [72,125,.91],[83,126,0]];
  // None runs over a box that stands open.
  for (const crack of shut ? [across] : [across.filter(([x]) => x < -36), across.filter(([x]) => x > 37)]) fracture(wagon,crack);
  if (shut) {
    fracture(wagon,[[-27,101,1.9],[-25,96,1.25],[-28,93,.98],[-24,82,.86],[-18,79,.64],[-15,70,0]]);
    fracture(wagon,[[4,114,2.4],[11,121,1.31],[10,128,.82],[18,132,.59],[20,143,0]]);
    fracture(wagon,[[26,99,1.6],[30,91,1.07],[37,87,.77],[43,78,.45],[54,75,0]]);
  }
  fracture(wagon,[[-28,93,.93],[-35,90,.67],[-36,86,.43],[-48,81,0]]);
  fracture(wagon,[[-42,103,1.17],[-48,108,.78],[-49,116,.61],[-63,124,0]]);
  fracture(wagon,[[-49,116,.63],[-45,121,.33],[-46,129,0]]);
  fracture(wagon,[[44,111,1.1],[51,108,.7],[61,109,.55],[70,104,0]]);
  weather(wagon, 198);
  return wagon;
}

function frontLine(root: T.Group, near=true) {
  const r = random(701), far = layer(root, -26);
  for (let i = 0; i<9; i++) {
    const x = -1138+i*112, y = 281-i*17;
    const segment = group(far, x, y, 0); segment.rotation.z = -.148;
    box(segment, P.mud, 0, 0, 0, 114, 31, 141);
    box(segment, P.steel, 0, 17, 0, 113, 5, 158);
    if (i%2 === 0) box(far, P.stone, x, y-167, 0, 39, 312, 61);
    if (i === 8) for (let j = 0; j<14; j++) rod(segment, P.scrap, [53, 11-j*1.3, 42], [74+r()*53, -r()*51, 32], 1.5);
  }
  rail(far, [-1220, 335, 73], [-196, 178, 73], 34, 2.4, 31);
  for (let i = 0; i<8; i++) {
    const pole = group(far, 285+i*104, -12, 1); pole.rotation.z = r()*.42-.23;
    box(pole, P.iron, 0, 128, 0, 6, 265, 6);
    for (let j = 0; j<3; j++) box(pole, P.iron, 0, 238+j*9, 0, 48, 4, 7);
    if (i%2 === 0) cord(pole, P.iron, [[0, 255, 1], [13, 211, 3], [12, 135, 2], [36, 59, 3]], 1.36);
  }
  const tower=group(far,-331,136,88);
  tower.name='future:searchlight';
  for(const side of [-1,1]){
    rod(tower,P.shadow,[side*20,0,0],[side*8,113,0],5);
    rod(tower,P.steel,[side*16,34,0],[-side*12,87,0],2);
  }
  box(tower,P.iron,0,106,0,48,10,31);
  rod(tower,P.iron,[-16,112,0],[10,132,10],16);
  rod(tower,P.ice,[10,132,10],[14,135,12],14);
  // Stretches of telephone wire snapped by the bombardment.
  for (let i = 0; i<2; i++) {
    cord(far, P.shadow, [[266, 245-i*9, 3], [325, 175-i*9, 5], [382, 231-i*14, 3], [455, 147-i*19, 4], [471, 68-i*22, 5]], 1.45);
  }
  if (!near) return;
  const g = layer(root, -9);
  for (let i = 0; i<129; i++) {
    const x = r()*2310-1155, y = -35+r()*31+Math.abs(x)*.057;
    const chunk = box(g, r()<.4 ? P.stone : P.mud, x, y, 0, 39+r()*90, 20+r()*66, 61, 2.2, r()-.5);
    chunk.rotation.y = r();
  }
  box(g, P.mud, 0, -68, 0, 2420, 127, 95);
  const lander=group(g,-213,25,49);
  lander.name='future:broken-lander';
  lander.rotation.z=-.24;
  plate(lander,P.steel,[[-129,0],[-89,57],[-22,78],[37,73],[96,24],[136,-2],[7,-30]],-33,63,1);
  plate(lander,P.iron,[[14,59],[31,152],[55,149],[73,37]],-16,28,0);
  plate(lander,P.deep,[[-114,12],[-81,51],[-27,65],[-52,27]],32,6,0);
  for(let i=0;i<4;i++) box(lander,P.ion,-29+i*16,22,35,8,3,5);
  for(const [x,y] of [[57,27],[94,8]] as const) {
    rod(lander,P.deep,[x,y,-12],[x,y,43],24);
    ring(lander,P.nickel,x,y,44,20,4);
    ring(lander,P.iron,x,y,44,12,3);
  }
  const wreck = tank(g); wreck.position.set(294, -7, 43); wreck.scale.setScalar(1.12); wreck.rotation.set(.08, -.4, -.19);
  // A torn track droops clear of the idlers and the far hatch is blown back.
  box(wreck, P.iron, 23, 147, -12, 9, 53, 45, 1, -.4);
  box(wreck, P.shadow, 0, 133, 0, 30, 3, 36);
  cord(wreck, P.shadow, [[-86, 10, 76], [-48, 5, 76], [-21, 11, 78], [28, 31, 82], [85, 49, 80]], 3);
  for (let j = 0; j<9; j++) box(wreck, P.scrap, 89-j*9, 50-j*3, 80, 8, 4, 11, 1, .33);
  // Broken banks of furnace light below the white gun flashes.
  for (const x of [-539,-342,361]) {
    const stove=group(g,x,24,129);
    box(stove,P.shadow,0,9,0,64,58,44,9);
    box(stove,P.iron,0,37,0,71,6,49);
    rod(stove,P.deep,[14,37,0],[14,79,0],8);
    box(stove,P.wick,0,11,24,43,19,4);
    for(const i of [-1,0,1]) box(stove,P.shadow,12*i,10,27,3,22,2);
    for(let i=0;i<11;i++) {
      const h=r()*35;
      const u=-24+i*3;
      loft(stove,P.wick,[[40,4,3,u],[43+h*.22,2,1.4,u+2],[46+h*.52,.1,.1,u+5+4*Math.cos(i)]],1,0,0,5);
      egg(stove,P.wick,-21+i*4+r()*12,49+h,1,1.3,2,1);
    }
  }
  for (let j = 0; j<3; j++) {
    const x = -832+j*753;
    for (let i = 0; i<8; i++) box(g, P.bark, x+36*i, 11, 64, 7, 106, 6, .8, r()-.5);
    for (let i = 0; i<37; i++) {
      const reel = ring(g, P.hide, x+7*i, 51+11*Math.cos(i*.23), 68, 16, 1.32);
      reel.rotation.y = .73; reel.rotation.z = i;
      const top = reel.position;
      rod(g, P.nickel, [top.x-4, top.y+12, 69], [top.x+4, top.y+22, 68], 1.09);
    }
  }
  for (let i = 0; i<146; i++) egg(g, P.mud, r()*2100-1050, -44, 81, 45, 34+r()*35, 23);
  for (const x of [-926, -824, -654, -337, -266, 489, 585, 717]) {
    const jack = group(g, x, 23+18*r(), 46);
    jack.rotation.set(.16, r()*.65, .49+r()*.57);
    for (const a of [0, Math.PI/2]) {
      const beam = group(jack);
      beam.rotation.z = a;
      box(beam, P.shadow, 0, 0, 0, 10, 111, 19);
      box(beam, P.nickel, 0, 0, 10, 13, 111, 3);
    }
    box(jack, P.iron, 0, 0, 16, 22, 25, 8);
  }
  const earth = layer(root, -2.17);
  for (const x of [-540, 505]) {
    for (let j = 0; j<5; j++) box(earth, P.scrap, x, -75+j*11, 0, 303, 10, 51, 1.3);
    for (let i = 0; i<6; i++) box(earth, P.hide, x-143+i*56, -52, 29, 11, 88, 16, .41, r()*.13);
    for (let i = 0; i<9; i++) {
      const a = x-128+r()*263;
      rod(earth, P.linen, [a, -29, 50], [a+23, -9, 51], 1.79);
      egg(earth, P.bone, a+23, -9, 51, 3.6);
    }
  }
  // Saturated canvas slumps over the timber lining. Broken ends expose
  // alternate courses, bag ties and protruding rods of concrete reinforcement.
  for (const side of [-1, 1]) {
    for (let course = 0; course<5; course++) {
      for (let j = 0; j<14; j++) {
        const x = side*(273+j*63+course*13+r()*8);
        const sack = group(earth, x, -122+course*27+r()*7, 98-course*10);
        sack.rotation.set(.06+r()*.21, r()*.27-.11, .14*r()-.08);
        box(sack, r()<.42 ? P.fern : P.khaki, 0, 0, 0, 67, 32, 38, 12);
        cord(sack, P.hide, [[-28, 4, 14], [-17, 2, 17], [22, -2, 17], [30, 0, 12]], 1.21);
        rod(sack, P.hide, [28, 2, 2], [37, 4, 3], 2.1, 5);
      }
    }
    for (let i = 0; i<5; i++) {
      const slab = group(earth, side*(307+r()*477), -17, 2);
      slab.rotation.set(-.03, .25, r()*1.56-.74);
      box(slab, P.stone, 0, 0, 0, 51, 79, 47, 3);
      for (let j = -1; j <= 1; j++) rod(slab, P.scrap, [j*15, 31, 0], [j*17, 54+r()*21, 5], 1.6);
    }
    const grave = group(earth, side*325, -98, 129);
    for (let j = 0; j<6; j++) {
      const x = j*9, y = 23-j*j*.51;
      cord(grave, P.linen, [[x, -20, 12], [x, y-7, 13], [x, y, 0], [x, -8, -8]], 2.47);
    }
    for (let j = 0; j<4; j++) {
      const x = 52+43*j, y = -13+r()*20;
      rod(grave, P.linen, [x, -4, 0], [x+41, y, 1], 2.49);
      for (const d of [-1, 1]) egg(grave, P.bone, x+41, y+d*2, 1, 4);
    }
  }
  for (let i = -7; i <= 7; i++) {
    const x = 125*i;
    box(earth, P.shadow, x, 4, 20, 8, 127, 8, .61, Math.cos(i*3)*.21);
    const z = 28;
    for (let j = 0; j<2; j++) {
      cord(earth, P.shadow, [[x-9, 43+j*14, z], [x+42, 24+15*j, z], [x+128, 48+j*9, z]], 1.63);
      for (let k = 0; k<4; k++) {
        const a = x+11+k*28;
        rod(earth, P.shadow, [a, 27+j*13, z], [a+7, 39+j*13, z], 1.39, .72);
      }
    }
  }
  egg(earth, P.shadow, 0, -85, 0, 236, 21, 93);
  for (let i = 0; i<46; i++) {
    const a = Math.PI*2*i/46;
    egg(earth, P.mud, 229*Math.sin(a), -85+24*Math.cos(a), 100*Math.cos(a), 27+r()*17, 4+r()*13, 24);
  }
}

// Seen from a spot of its own, the halls of plinths are the skyline, further off, and the pool's edge is not there.
function pool(root: T.Group, beyond:boolean, near=true) {
  const g = layer(root, -18);
  const tubes=group(g);
  tubes.name='future:rib-conduits';
  for (let i = -5; i <= 5; i++) {
    const x = i*(beyond?192:227);
    const ribs: Pt[] = [[x*1.2, -63, 33], [x*1.16, 146, 0], [x*.97, 372, 0], [x*.67, 555, 0]];
    const conduit:Pt[]=ribs.map(([u,y,z])=>[u-6,y,z+31]);
    cord(tubes,P.iron,conduit,5);
    cord(tubes,P.ion,conduit.map(([u,y,z])=>[u,y,z+5]),1.15);
    for(const [u,y,z] of conduit) box(tubes,P.steel,u,y,z,17,17,15);
    cord(g, P.deep, ribs, beyond?27:18);
    for(const side of [-1,1]) {
      cord(g,P.iron,ribs.map(([u,y,z])=>[u+side*22,y,z+17]),4);
      const spring=group(g,x*1.12,121,36);
      cord(spring,P.shadow,[[0,0,0],[-x*.08,88,0],[-x*.18+side*39,152,0],[-x*.22+side*102,186,0]],7);
    }
    cord(g, P.steel, ribs.map(([u, y, z]) => [u+6, y, z+12]), 2);
    box(g, P.iron, x*1.2, 43, 0, 40, 10, 36);
    for (const [u, y, z] of ribs) {
      box(g, P.iron, u, y, z, 43, 12, 42, 2.6);
      box(g, P.bronze, u, y+5, z, 45, 3, 43);
    }
  }
  for (const y of [91, 286, 303, 447, 469]) {
    cord(g, P.iron, [[-1290, y+43, 36], [-471, y-19, 36], [0, y-36, 36], [471, y-19, 36], [1290, y+43, 36]], y === 286 ? 6 : 13);
  }
  const halls = layer(root, near ? -9 : -13);
  const field=group(halls);
  field.name='future:plinth-fields';
  for (let i = -4; i <= 4; i++) {
    const x = i*247, y = 8+Math.cos(i*2.57)*63;
    box(halls, P.shadow, x, y+19, 0, 171, 189, 129);
    box(halls, P.dome, x, y+83, 0, 213, 133, 102);
    for (const sign of [-1,1]){
      box(halls,P.iron,x+sign*87,y+78,56,11,122,20);
      for(let j=0;j<5;j++)box(halls,P.iron,x+sign*76,y+26+j*21,60,9,18,9);
    }
    for(let j=-2;j<=2;j++){
      const u=x+37*j;
      plate(halls,P.deep,[[u-12,y+50],[u-12,y+111],[u,y+135],[u+12,y+111],[u+12,y+50]],53,3);
      box(halls,P.tile,u,y+89,58,3,67,3);
    }
    box(halls, P.chalk, x, y+146, 0, 226, 14, 119);
    const halo=mesh(field,P.ion,new T.TorusGeometry(107,1.1,4,36),x,y+162,0);
    halo.rotation.x=Math.PI/2-.08;
    halo.scale.y=.61;
    for(const side of [-1,1]) box(field,P.flare,x+side*98,y+146,61,14,3,3);
    for (const j of [-1, 0, 1]) {
      box(halls, P.iron, x+47*j, y+18, 65, 37, 93, 7);
      plate(halls, P.steel, [[x+47*j-6, y-1], [x+47*j-1, y+28], [x+47*j+6, y+46], [x+47*j+2, y+11]], 71, 1);
    }
    box(halls, P.brass, x, y+89, 58, 49, 20, 3);
    for (let j = 0; j<8; j++) box(halls, P.tile, x+76-j*18, y+155+j*4, 0, 19, 8*j+7, 79);
  }
  if (!near) return;
  const edge = layer(root, -5);
  box(edge, P.dome, 0, -45, 0, 2430, 75, 61);
  for (let j = -3; j <= 3; j++) {
    const x = 310*j;
    for (let i = 0; i<2; i++) cord(edge, i ? P.chalk : P.tile, [[x-156, -20, 42], [x-120, -24, 42], [x, -69+13*i, 42], [x+120, -24, 42], [x+156, -20, 42]], i ? 4 : 10);
  }
  box(edge, P.chalk, 0, -9, 0, 2430, 15, 71);
  for (let x = -1120; x <= 1120; x += 32) {
    box(edge, P.steel, x, -9, 36, 1, 15, 1);
    box(edge, P.tile, x, -29, 34, 29.5, 19, 1.3);
  }
  for (let i = -10; i<10; i++) {
    const x = i*127;
    rod(edge, P.brass, [x, 0, 0], [x, 79, 0], 3.8, 3.1);
    egg(edge, P.brass, x, 80, 0, 8.21);
    rod(edge, P.bronze, [x, 0, 0], [x, 9, 0], 15, 6);
    cord(edge, P.deep, [[x, 71, 0], [x+63, 33, 0], [x+127, 71, 0]], 3.61);
  }
  for (let i = 0; i<3; i++) {
    const arc: Pt[] = [];
    for (let j = -24; j <= 24; j++) arc.push([j*46, -82+Math.cos(j*.144)*12-i*13, 50]);
    cord(edge, i === 0 ? P.alabaster : i === 1 ? P.tile : P.chalk, arc, 7.81);
  }
}

// Pools of scattered blue light in the smoke just behind the landing.
// One patch per station, with a common texture and no silhouette sampling.
// The shafts sit behind the foreground, so steps and rail cut into them.
function footlights(root: T.Group, act: number, beyond: boolean, own?: { readonly at: readonly (readonly [number,number])[]; readonly hour: Hour }) {
  const stations = own ? own.at : act ? levels[act-1]! : [[.237,.52],[.513,.525],[.795,.545]] as const;
  const sizes = [
    [[.25,.214],[.151,.203],[.17,.263]],
    [[.171,.205],[.132,.239],[.13,.243],[.229,.421]],
    [[.155,.204],[.277,.349],[.19,.313]],
    [[.155,.204],[.158,.325],[.13,.326],[.16,.323]]
  ][own ? 1 : act]!;
  const pos:number[]=[], uv:number[]=[], centers:number[]=[], drops:number[]=[], index:number[]=[];
  stations.forEach(([x,y],i)=>{
    const [w,h]=sizes[i]!;
    // Cooler sky near the lip, reflected from the water in the bowl.
    // Home, skater, procession, far rim or the cool reflected pool.
    const shaft = own ? (i ? 5 : 4) : !act ? -1 : !i ? 0 : act===3 ? 3 : i===stations.length-1 ? 2 : 1;
    for(const a of [-1,1]) for(const b of [-1,1]) {
      pos.push(a*w!*(shaft===2?1.53:1.42),b*h!*1.23,0);
      centers.push(2*x-1,.5-y+h!*.64,+shaft);
      drops.push(i || !act && !own ? 0 : h!*.6);
      uv.push(a,b);
    }
    const j=i*4;
    index.push(j,j+2,j+3,j,j+3,j+1);
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('station',new T.Float32BufferAttribute(centers,3));
  geo.setAttribute('drop',new T.Float32BufferAttribute(drops,1));
  geo.setIndex(index);
  const mat=new T.ShaderMaterial({
    uniforms:{low:{value:0},field:{value:soot()},push:{value:+beyond},her:{value:new T.Vector3(...(own?.hour ?? PLAIN).haze.her)},them:{value:new T.Vector3(...(own?.hour ?? PLAIN).haze.them)},
      // How its colour shifts across: rose and green, which only violet smoke hides; at an hour with a dye, that dye.
      sway:{value:own?.hour.dye===undefined ? new T.Vector3(.048,-.024,.018) : new T.Vector3(...own.hour.dye).normalize().multiplyScalar(.04)}},
    transparent:true,depthWrite:false,side:T.FrontSide,
    vertexShader:`
      attribute vec3 station;
      attribute float drop;
      uniform float low;
      varying float shaft,near;
      varying vec2 at, sampleAt;
      void main(){
        at=uv;
        shaft=station.z;
        // The light behind her goes down to her board as her health does.
        near=drop>0. ? low : 0.;
        vec3 q=vec3(station.x/projectionMatrix[0][0],station.y-drop*near,0.)+position*mix(vec3(1.),vec3(.62,.27,1.),near);
        sampleAt=q.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,
    fragmentShader:`
      uniform sampler2D field;
      uniform float push;
      uniform vec3 her,them,sway;
      varying vec2 at,sampleAt;
      varying float shaft,near;
      void main(){
        vec3 n=texture2D(field,sampleAt*vec2(1.13,1.91)).rgb-.5;
        vec2 v=at+vec2(.122*at.y,.0)+n.rb*.27;
        float d=length(v);
        float mist=(1.-smoothstep(.351,1.,d))*(.825+.373*n.g);
        // Slate close to the ground, shifting with the direction of
        // the cold shafts. Break up their falloff with drifting soot.
        vec3 light=vec3(.27,.423,.624);
        if(shaft<0.) light=vec3(.303,.425,.606);
        else if(shaft>.5 && shaft<1.5) light=vec3(.322,.397,.635);
        else if(shaft>=1.5 && shaft<2.5) light=vec3(.362,.376,.663);
        else if(shaft>=2.5) light=vec3(.366,.446,.635);
        if(shaft>3.5) light=shaft<4.5?her:them;
        light+=n.b*.15+sway*sin(sampleAt.x*14.+sampleAt.y*5.+n.g*2.);
        gl_FragColor=vec4(light*(1.+.3*near)-vec3(.044,.042,.034)*push,mist);
      }`
  });
  const shafts=mesh(root,mat,geo,0,0,2.38);
  shafts.scale.setScalar(2.62);
  shafts.frustumCulled=false;
  shafts.renderOrder=4;
  return mat.uniforms['low']!;
}

/** How long her light takes down to her board, and back up from it, s. */
const EBBS=.6;
/** Takes her light where the fight's mood has it (`low`, 0 to 1: table.tsx); at once where the picture stands still. */
function ebbing(light:T.IUniform<number>|undefined) {
  let last=0;
  return (time:number,mood?:Readonly<Record<string,number>>)=>{
    if(!light) return;
    const want=mood?.['low'] ?? 0, step=time>last ? (time-last)/EBBS : 1;
    last=time;
    light.value+=Math.max(-step,Math.min(step,want-light.value));
  };
}

// Stub planes on a low, blunt landing hull. Far enough off that the
// cabin ports are pinpricks even against a flare.
/** What goes on far off behind the skyline now and then (life.ts); with nothing moving on the page, nothing. */
function farOff(root:T.Group, where:Where) {
  const lives=cityLives(where);
  // Before the sky, behind the furthest roofs.
  layer(root,-70).add(lives.root);
  return (time:number) => { const small=time===0 ? null : smallAt(); lives.draw(small?.what==='light' ? small : null,time); };
}

function dropShips(root:T.Group,intro:boolean,playing=false) {
  const ships=group(layer(root,-32));
  ships.name='future:drop-ship';
  const column=playing ? [[0,410,1.34],[105,432,1.01],[188,452,.77]] :
    intro?[[558,350,.83],[588,410,.63]]:
    [[-18,258,1],[91,312,.68],[182,346,.53]];
  for(const [x,y,scale] of column as Pt[]) {
    const hull=group(ships,x,y,0);
    hull.scale.setScalar(scale);
    // The hatch end faces the viewer. A square loading bay and flat
    // underside show between two short, deep wing roots.
    hull.rotation.set(-.264,.654,.159,'ZXY');
    box(hull,P.dusk,0,0,0,65,22,36);
    box(hull,P.deep,0,-10,0,65,4,39);
    box(hull,P.iron,-33,0,0,3,18,28);
    box(hull,P.tomb,-35,-1,0,2,14,20);
    for(const side of [-1,1]) {
      box(hull,P.deep,-6,-1,side*25,26,8,19);
      box(hull,P.dusk,-6,-2,side*35,31,11,7);
      box(hull,P.iron,-23,-2,side*35,4,7,7);
      box(hull,P.ion,-25,-2,side*35,1,2.1,4);
      box(hull,P.steel,0,-12.5,side*10,36,1.8,3);
    }
    for(let i=0;i<4;i++) box(hull,P.ion,-36.5,4,-10.5+7*i,1.45,3.4,3.5);
    const light=new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:screenVertex,
      fragmentShader:`
        varying vec2 st;
        void main(){
          float fall=max(0.,1.-length(2.*st-1.));
          gl_FragColor=vec4(.33,.44,.66,.74*fall*fall);
        }`
    });
    mesh(ships,light,new T.PlaneGeometry(73*scale,44*scale),x,y-18*scale,3);
  }
  return ships;
}

// Cinema makes the world before it knows the size, then keeps it through
// resizes. The first draw of a batch sees the new camera before Three
// calculates its model-view matrix. Don't cull on the previous frame's fit.
function fitView(root:T.Group, fit:(aspect:number)=>void) {
  let last=0;
  const resize:T.Mesh['onBeforeRender']=(_renderer,_scene,camera)=>{
    if (!(camera instanceof T.PerspectiveCamera) || camera.aspect===last) return;
    last=camera.aspect;
    fit(last);
    root.updateMatrixWorld(true);
  };
  root.traverse(o=>{
    if(o instanceof T.Mesh) {
      o.frustumCulled=false;
      o.onBeforeRender=resize;
    }
  });
}

export function makeWorld(backdrop: string, title = false, step: Step = defaultStep, aspect=16/9) {
  return buildAt('set', () => buildWorld(backdrop, title, step,aspect));
}
function buildWorld(backdrop: string, title: boolean, step: Step, aspect:number) {
  const beyond = step==='beyond';
  const spot=spotOfPlate(backdrop), own=spot===null ? null : setHere(spot);
  const fight=(Object.keys(SET) as FightPlace[]).find(place=>PLATE[place]===backdrop);
  if(fight) backdrop=PLATE[countryOf(fight)];
  const playing=!!fight || backdrop===PLATE.home || backdrop===PLATE['pump-room'];
  if(playing) backdrop=backdrop.replaceAll('/','.');
  const room=backdrop==='pump-room'||backdrop==='bg.park.pump';
  if(room||backdrop==='last-park'||backdrop==='bg.park.last'){
    const root=new T.Group();
    const width=playing?2200:1000*aspect;
    if(room) pump(root,width);
    else park(root,width,beyond,playing);
    batches(root);
    if(playing) {
      const spans=new Set<T.IUniform>();
      root.traverse(o=>{
        if(o instanceof T.Mesh && o.material instanceof T.ShaderMaterial && o.material.uniforms['span'])
          spans.add(o.material.uniforms['span']);
      });
      fitView(root,a=>{
        root.scale.x=1000*a/width;
        for(const span of spans) span.value=1000*a;
      });
    }
    return {root,animate(_time:number){}};
  }
  if(backdrop==='undercity'||backdrop==='bg.city.drain'){
    const scene=new T.Group(), {drain,clock,wide}=undercity(scene), apron=own ? null : fightTerraces(scene,fight ?? 'undercity');
    finish(scene,1,step,true);
    if(own) onePiece(drain); batches(scene,apron ? [drain,apron] : [drain]);
    const set=own && standSet(scene,own,spot!,SET[spot!],hourOf(spot!),step,true);
    // The drain is as wide as the stage is, and the deck across its mouth spans it (see the fights' aprons below).
    fitView(scene,a=>{
      drain.scale.x=wide.value=Math.max(1,a/1.9);
      if(apron) apron.scale.x=apron.scale.y*a/2;
      set?.fit(a);
    });
    return {root:scene,animate(time:number){clock.value=time;set?.animate(time);}};
  }
  if(own) return spotWorld(spot!,own,backdrop,step);
  const intro = backdrop === 'procession';
  const front = backdrop.includes('no-mans-land') || backdrop.includes('front');
  const inside = backdrop.includes('deep-end') || backdrop.includes('pool') || backdrop.includes('dome');
  const home = backdrop.endsWith('home') || backdrop.includes('rail') || title || backdrop === 'title';
  const scene = new T.Group(), root = playing ? group(scene) : scene;
  const clock = { value: 0 }, map = horizon(front, inside, home, intro, beyond);
  // The dome and the war sky use the same display-space dyes as the rest
  // of the set, also when Cinema paints straight to its canvas.
  const sky = new T.ShaderMaterial({
    uniforms: { clouds: { value: map } }, vertexShader: screenVertex,
    fragmentShader: 'varying vec2 st;uniform sampler2D clouds;void main(){gl_FragColor=texture2D(clouds,st);}'
  });
  // The camera looks up past the steeples in the procession.
  mesh(layer(root, -76), sky, new T.PlaneGeometry(2600, intro ? 726 : 640), 0, intro ? 223 : 180);
  const ships=intro || backdrop==='no-mans-land' || backdrop==='bg.front.trench'
    ? dropShips(scene,intro,playing) : undefined;
  if (front) {
    frontLine(root);
    batteries(layer(root,-18),beyond);
  } else if (inside) pool(root,beyond);
  else {
    city(root,home,beyond,!home && !intro && !backdrop.startsWith('art/'));
    if(!home && !intro) sentinels(layer(root,-6.7),beyond);
  }
  if (intro) {
    box(root, P.stone, 0, -7.6, -13.3, 63, 13.5, 1.4);
    for (let i = -17; i <= 17; i++) box(root, P.iron, i*1.52, -7.6, -12.4, .56, 12, .67);
  }
  const stair = !front && !inside && !home;
  if (stair && !intro) landing(root,beyond);
  if (!inside) fallout(scene, clock,beyond);
  if (!intro) floor(scene, map, front, inside, stair,beyond,home);
  const apron=fight ? fightTerraces(scene,fight) : undefined;
  if (!playing && !intro && !home && !backdrop.startsWith('art/')) terraces(root,front?2:inside?3:1);
  const ebb = ebbing(intro || title || backdrop.startsWith('art/') || (backdrop.startsWith('bg.') && !playing) ? undefined :
    footlights(scene, home?0:front?2:inside?3:1, beyond));
  finish(scene,1,step,inside || front);
  const rail=root.getObjectByName('oldest-rail');
  const joints:T.Object3D[]=rail?[rail]:[];
  if(playing) joints.push(root);
  if(apron) joints.push(apron);
  batches(scene,joints);
  if(playing) fitView(scene,a=>{
    // Keep the city at its natural height. Open the sides of the panorama
    // only once the camera sees past the outer bays.
    root.scale.x=Math.max(1,a/2.18);
    // On a desk the Cook's cleaver reaches the skyline. Fly over the
    // left battery. On phones the line covers that part of the sky, so
    // lead at 55.8% across, just past the longest line. The desk stage
    // ends at 1440/528 and the shortest phone aspect is 712/242.
    if(ships) ships.position.x=a>2.8 ? 58*a : -500;
    // At the apron, scale.y already includes the camera distance (5 - z).
    // Its model spans two view heights, so only the aspect ratio remains.
    if(apron) apron.scale.x=apron.scale.y*a/2;
  });
  const lives=playing ? farOff(root,front ? 'front' : inside ? 'dome' : 'street') : undefined;
  return { root:scene, animate(time: number, mood?: Readonly<Record<string,number>>) { clock.value = time; ebb(time,mood); lives?.(time); } };
}

/** A skyline nobody looks into part by part, as one piece in one draw: a spot's own things take the rest of what the stage can carry. */
function onePiece(far:T.Group) {
  far.traverse(o=>{ if(o!==far) o.name=''; });
  batches(far,[],true);
}
const hourOf=(spot:SpotId):Hour => HOURS[spotOf(spot).hour] ?? PLAIN;

/** A fight's own spot: the act's sky and far skyline at the spot's hour, and before them the spot's set in place of the act's. */
function spotWorld(spot:SpotId, set:SpotSet, backdrop:string, step:Step) {
  const beyond=step==='beyond', front=backdrop.includes('front'), inside=backdrop.includes('dome');
  const hour=hourOf(spot), stand=SET[spot], clock={value:0};
  const scene=new T.Group(), root=group(scene), map=horizon(front,inside,false,false,beyond,hour.flares===false);
  const sky=new T.ShaderMaterial({
    uniforms:{clouds:{value:map},hour:{value:new T.Vector3(...hour.sky)},dye:{value:new T.Vector4(...(hour.dye ?? [0,0,0]),hour.dye===undefined ? 0 : .82)}}, vertexShader:screenVertex,
    // A dye keeps the light and dark the sky is painted in, and a breath of its own colour.
    fragmentShader:'varying vec2 st;uniform sampler2D clouds;uniform vec3 hour;uniform vec4 dye;void main(){vec3 c=texture2D(clouds,st).rgb;gl_FragColor=vec4(mix(c*hour,dot(c,vec3(.3,.55,.15))*dye.rgb,dye.a),1.);}'
  });
  mesh(layer(root,-76),sky,new T.PlaneGeometry(2600,640),0,180);
  const far=group(root);
  if(set.skyline?.far) set.skyline.far(far,spot);
  else if(front) { frontLine(far,false); batteries(layer(far,-18),beyond); }
  else if(inside) pool(far,beyond,false);
  else city(far,false,beyond,true,false);
  for(const name of set.skyline?.without ?? []) for(let o=far.getObjectByName(name);o;o=far.getObjectByName(name)) o.removeFromParent();
  // Moved as the eye would move it: what is further off goes further, so it all goes as far across the picture.
  const [across,up]=set.skyline?.at ?? [0,0];
  for(const l of far.children) { l.position.x+=across*l.scale.y; l.position.y+=up*l.scale.y; }
  const ships=front && !set.skyline?.without?.includes('future:drop-ship') ? dropShips(scene,false,true) : undefined;
  if(set.ground==='street') floor(scene,map,front,inside,!front&&!inside,beyond,false);
  else if(set.ground==='smoke') scene.add(smokeSea(soot(),clock,hour.sky));
  if(hour.falls!=='nothing') fallout(scene,clock,beyond,hour.falls);
  const {hero,floor:walk}=stand;
  const ebb=ebbing(footlights(scene,1,beyond,{hour,at:[[hero.x,hero.y],...(spotOf(spot).lit ?? [.56,.74,.92]).map(x=>[x,walk] as const)]}));
  finish(scene,1,step,inside||front,{light:hour.far});
  onePiece(far);
  batches(scene,[root,far]);
  const lives=farOff(root,front ? 'front' : inside ? 'dome' : 'street');
  const stands=standSet(scene,set,spot,stand,hour,step,inside||front);
  fitView(scene,a=>{
    root.scale.x=Math.max(1,a/2.18);
    if(ships) ships.position.x=a>2.8 ? 58*a : -500;
    stands.fit(a);
  });
  return {root:scene,animate(time:number,mood?:Readonly<Record<string,number>>){clock.value=time;ebb(time,mood);lives(time);stands.animate(time);}};
}

export function patina(root: T.Group, strength = 1) {
  finish(root,strength,defaultStep);
}
