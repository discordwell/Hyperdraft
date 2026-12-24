import * as T from 'three';
import { P, random } from './palette.ts';
import { box, rod, egg, group, loft, cord, mesh, type Pt } from './materials.ts';
import { hanging } from './armour.ts';

// Each pier holds the base of a hooded mourner. Its empty cowl faces inward.
// Candles are sunk deep in the plinth, out of the wind.
function mourner(p: T.Group, d: number) {
  const r = random(d*411);
  box(p, P.iron, 0, 0, 0, 2.02, 1.33, 1.8, .094);
  for (const [h, w] of [[-.51, 2.26], [.44, 2.09], [.61, 2.32], [.76, 1.96]] as const)
    box(p, P.stone, 0, h, 0, w, .17, 2.04, .045);
  box(p, P.deep, 0, .03, .914, .81, .61, .13, .065);
  box(p, P.stone, 0, -.19, 1, .93, .06, .34);
  for (let j = -3; j <= 3; j++) {
    const x = .103*j, y = r()*.25-.071;
    rod(p, P.linen, [x, -.18, 1.04], [x, y, 1.04], .042);
    egg(p, P.wick, x, y+.042, 1.04, .016, .045, .019);
  }
  for (const s of [-1, 1]) {
    box(p, P.slate, s*.79, .08, 1, .16, .77, .17, .04);
    rod(p, P.iron, [s*.82, .85, 0], [s*.68, 3.06, 0], .14, .08, 7);
  }
  const stone = group(p, 0, .78, 0); stone.rotation.y = -.69*d;
  loft(stone, P.stone, [[0, .9, .83], [.27, .83, .74], [1.84, .47, .55], [2.31, .54, .54], [3.07, .83, .61], [3.52, .6, .53], [3.82, .33, .31]], .87, .094);
  loft(stone, P.iron, [[3.24, .56, .58], [3.7, .61, .62], [4.14, .42, .42], [4.5, .08, .08]], .94, .052);
  egg(stone, P.deep, 0, 3.72, .39, .37, .47, .29);
  for (const s of [-1, 1]) {
    cord(stone, P.stone, [[s*.49, 3.21, .52], [s*.36, 3.91, .53], [0, 4.31, .26]], .16);
    rod(stone, P.stone, [s*.62, 3.19, .12], [s*.85, 2.1, .44], .32, .41, 8);
    rod(stone, P.stone, [s*.85, 2.1, .44], [s*.071, 2.7, .77], .37, .19);
    for (let j = 0; j<3; j++) cord(stone, P.slate, [[s*(.11+j*.26), .03, .77-j*.16],
      [s*(.21+j*.17), 1.62, .57-j*.124], [.38*s, 2.54, .54]], .069);
  }
}

export function landing(root: T.Group,beyond:boolean) {
  // True perspective flight. The centre shifts as it climbs toward the
  // raised bridge. Steps carry their own worn nosing and deep undercut.
  const flight = group(root, 0, -1, -2.32);
  for (let i = 0; i<67; i++) {
    const y = .092*i, z = -i*.384, x = -1.66-.168*i;
    box(flight, P.stone, x, y-.1, z, 6.54, .242, .427, .012);
    box(flight, P.pewter, x, y+.028, z+.193, 6.58, .034, .07, .009);
    if (i%4 === 0) box(flight, P.iron, x, y-.06, z+.227, 6.56, .029, .03);
  }
  for (const side of [-1, 1]) {
    const at = (i: number, h: number): Pt => [-1.66+side*3.14-.168*i, h+i*.092, -i*.384];
    for (const h of [.21, .49]) {
      rod(flight, P.iron, at(0, h), at(66, h), h>.4 ? .071 : .026);
      if (h>.4) rod(flight, P.steel, at(0, h+.059), at(66, h+.059), .015);
    }
    for (let j = 0; j <= 66; j += 3) {
      rod(flight, P.iron, at(j, -.11), at(j, .5), .032);
      rod(flight, P.bronze, at(j, .31), at(j, .41), .048);
      box(flight, P.stone, ...at(j, .034), .22, .19, .22, .018);
    }
    for (let j = 0; j<3; j++) {
      const x = side*(5.53+4.25*j)-.32, y = -.61+j*1.48, z = -3.83-j*8.56;
      const pier = group(root, x, y, z);
      pier.scale.setScalar(1+j*.42);
      if (j>0) mourner(pier, side);
      if(!j) {pier.position.x*=1.49; pier.scale.y*=1.4;}
      box(pier, P.stone, 0, 2.67, -1.4, 1.49, 8.23, 1.09);
      cord(pier, P.iron, [[0, .3, -1], [side*.54, 2.11, -1], [side*1.61, 3.2, -1], [side*3, 3.6, -1]], .28);
      const flag = group(pier, -side*1.43, 3.89, -.92);
      flag.scale.setScalar(.034);
      rod(flag, P.iron, [-15, 0, 0], [15, 0, 0], 1.29);
      rod(flag, P.bronze, [-8, 0, 0], [side*47, 0, 0], 1.03);
      hanging(flag, j%2 ? P.linen : P.fern, 9.1, 0, -61, 0, beyond?24:9, 1.05, -side*3);
    }
  }
  for (let i = 0; i<7; i++) {
    const step = group(root, 0, -1-i*.079, 1.69+i*.16);
    box(step, P.stone, 0, -.068, 0, 12, .112, .21, .006);
    box(step, P.steel, 0, -.016, .106, 12, .017, .023, .004);
  }
}

/** What comes down over the war: ash with a hot fragment here and there; or rain; or embers going up. */
export function fallout(root: T.Group, clock: T.IUniform,beyond:boolean, falls:'ash'|'rain'|'embers'='ash') {
  const rng = random(157);
  const m = new T.ShaderMaterial({
    uniforms: { time: clock }, transparent: true, depthWrite: false,
    vertexShader: `
      uniform float time;
      attribute float origin;
      varying float hot;
      void main(){
        hot=step(.912,uv.x);
        vec3 a=position;
        ${falls==='rain' ? 'a.y+=mod(origin-time*(5.1+2.*uv.x),5.3)-1.-origin; a.x-=a.y*.09;' :
          falls==='embers' ? 'a.y+=mod(origin+time*(.21+.3*uv.x),5.3)-1.-origin; a.x+=sin(uv.y*44.+time*.9)*.31;' :
          'a.y+=mod(origin-time*(.079+.14*uv.x),5.3)-1.-origin; a.x+=sin(uv.y*44.+time*.23)*.47+.06*mod(time,43.);'}
        gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);
      }`,
    fragmentShader: `
      varying float hot;
      void main(){ gl_FragColor=${falls==='rain' ? 'vec4(.62,.74,.86,.3)' : falls==='embers' ? 'mix(vec4(1.,.55,.24,.7),vec4(1.,.81,.48,.94),hot)' : 'mix(vec4(.81,.87,.89,.35),vec4(1.,.81,.48,.94),hot)'}; }
    `, side: T.DoubleSide
  });
  const geo = new T.BufferGeometry(), verts: number[] = [], uv: number[] = [], origin:number[]=[];
  const rain=falls==='rain', tall=rain?34:1;
  for (let i = 0; i<(beyond?830:rain?420:173); i++) {
    const x = rng()*17-8.5, y = rng()*5, z = -rng()*6;
    const w = rain ? .0016+rng()*.0014 : .002+rng()**3*(beyond?.023:.011), a = rng(), b = rng();
    origin.push(y,y,y);
    verts.push(x-w, y, z, x+w, y+w*1.4*tall, z, x+w, y-w*tall, z);
    for (let j = 0; j<3; j++) uv.push(a, b);
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('origin',new T.Float32BufferAttribute(origin,1));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  mesh(root, m, geo).renderOrder = 20;
}
