// Cut stone, block by block: what a white thing out in the weather has that a flat dye has not. A grain and a few veins,
// the joint between it and the next, a foot the wet has crept up, a top edge with its corners gone, and along that edge
// what boards and hands have left. One mesh for each group it is laid in, however many blocks.

import * as T from 'three';
import { rgb, soot } from './materials.ts';


/** A block's three faces that are seen, each in its own light: its top, its face to us, and its two ends. */
export type Tones = { readonly top: number; readonly face: number; readonly end: number };

const vertexShader = `
  attribute vec4 cell; attribute vec3 tint; attribute vec4 how;
  varying vec4 at; varying vec3 dye; varying vec4 has;
  void main(){ at=cell; dye=tint; has=how; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const fragmentShader = `
  uniform sampler2D smog; uniform vec3 air; varying vec4 at; varying vec3 dye; varying vec4 has;
  void main(){
    // Where on the block, in its own measure, and how far in from each edge.
    vec2 p=at.xy; float seed=has.x, worn=has.y, off=has.z, upright=has.w;
    float in_=min(p.x,at.z-p.x), under=p.y, over=at.w-p.y;
    vec2 u=p*.0042+vec2(seed*.37,seed*.71);
    vec3 big=texture2D(smog,u).rgb-.5, mid=texture2D(smog,u*3.3+.31).rgb-.5, fine=texture2D(smog,u*11.).rgb-.5;
    vec3 c=dye*(1.+.3*big.b+.12*mid.g+.1*fine.r);
    // Veins: where the grain turns, thin and grey.
    float vein=1.-smoothstep(.0,.022,abs(big.g+.16*mid.r+.05)); c=mix(c,dye*vec3(.62,.66,.74),vein*.45);
    // Pits, with the light in their lower lip.
    c*=1.-.24*smoothstep(.22,.3,fine.b+.3*mid.b);
    if(upright>.5){
      // The wet from the ground, and the streaks of the rain from the top.
      c*=mix(.58,1.,smoothstep(-.05,.62,under/at.w+.5*mid.r));
      float run=texture2D(smog,vec2(p.x*.011+seed,p.y*.0009)).g-.5; c*=1.-.42*smoothstep(.03,.2,run)*smoothstep(at.w,at.w*.2,over+at.w*.2);
      // The corner of it, knocked and rubbed pale, and the chips out of it.
      c=mix(c,dye*1.26,(1.-smoothstep(1.,5.,over+4.*fine.g))*.8);
      float chip=smoothstep(.1,.17,mid.b+.3*big.r-over*.012); c=mix(c,dye*.52,chip*.8);
    } else c*=mix(1.,.6,smoothstep(at.w*.55,at.w,p.y));
    // What has gone along the edge: black wax and red paint, in runs as long as a board can hold them.
    float slide=texture2D(smog,vec2(p.x*.0016+seed*.13,over*.02+seed)).r-.5+.3*fine.g; float edge=upright>.5?over:under;
    float mark=smoothstep(.02,.1,slide+.1*worn)*(1.-smoothstep(4.,upright>.5?26.:16.,edge+12.*fine.r))*worn;
    c=mix(c,mix(vec3(.07,.07,.09),vec3(.42,.1,.1),smoothstep(.12,.2,big.r+.1*fine.b)),mark*.86);
    // The joint: a dark seam, and the light that catches the arris beside it.
    c*=mix(.24,1.,smoothstep(1.2,3.6,in_+1.5*fine.g)); c+=dye*.16*(smoothstep(3.6,5.,p.x)-smoothstep(6.,9.,p.x));
    gl_FragColor=vec4(mix(c,air,off),1.);
  }`;

/** Stone laid in a group. `air`: what the far ones fade into. `lay` puts it there once every block is told. */
export function masonry(p: T.Object3D, air: number) {
  let near = 1, away = 0;
  const at3: number[] = [], cell: number[] = [], tint: number[] = [], how: number[] = [], idx: number[] = []; let n = 0;
  const face = (o: readonly number[], a: readonly number[], b: readonly number[], w: number, h: number, dye: number, seed: number, worn: number, off: number, upright: number): void => {
    const first = at3.length/3, c = rgb(dye);
    for (const [s, t] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      at3.push((o[0]!+a[0]!*s+b[0]!*t)*near, (o[1]!+a[1]!*s+b[1]!*t)*near, (o[2]!+a[2]!*s+b[2]!*t)*near+away); cell.push(w*s, h*t, w, h); tint.push(c.r, c.g, c.b); how.push(seed, worn, off, upright);
    }
    idx.push(first, first+1, first+2, first, first+2, first+3);
  };
  return {
    /** The blocks from here on stand in another layer, `size` times as large and `back` from this one: rows of many depths, in one piece. */
    row(size: number, back: number): void { near = size; away = back; },
    /** One block, its foot's middle at the point; `worn`, how much has gone along its edge, 0 to 1; `off`, how far into the haze. */
    block(x: number, y: number, z: number, w: number, h: number, d: number, t: Tones, worn = 0, off = 0): void {
      const l = x-w/2, f = z+d/2, s = n++*1.37%17;
      face([l, y, f], [w, 0, 0], [0, h, 0], w, h, t.face, s, worn, off, 1);
      face([l, y+h, f], [w, 0, 0], [0, 0, -d], w, d*.4, t.top, s+3, worn*.7, off, 0);
      for (const e of [0, 1]) face([l+w*e, y, e ? f : f-d], [0, 0, e ? -d : d], [0, h, 0], d*.5, h, t.end, s+5+e, worn*.4, off, 1);
    },
    lay(): T.Mesh {
      const g = new T.BufferGeometry(); g.setIndex(idx);
      for (const [name, a, size] of [['position', at3, 3], ['cell', cell, 4], ['tint', tint, 3], ['how', how, 4]] as const) g.setAttribute(name, new T.Float32BufferAttribute(a, size));
      g.computeVertexNormals();
      const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { smog: { value: soot() }, air: { value: rgb(air) } }, vertexShader, fragmentShader }));
      p.add(m); return m;
    },
  };
}
