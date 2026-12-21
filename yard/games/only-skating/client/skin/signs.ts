import * as T from 'three';
import { canvas, group, mesh } from './materials.ts';
import type { TrickMark } from './ui.ts';

// The same path goes to SVG and to the cut in a solid surface.
export const symbols = {
  flip:'M-14-9H-6V-3C-6 8 6 8 6-3V-9H14V-5H10V-3C10 14-10 14-10-3V-5H-14Z',
  spin:'M11 1A11.5 11.5 0 1 1 6-10L10-14L12-3L1-4L3-7A7.4 7.4 0 1 0 7 1Z',
  grind:'M-14-6L14-10V-5L10-4V9H6V-4L-6-2V11H-10V-1H-14Z',
  hands:'M-5 12L-14 0Q-15-4-11-3L-6 1L-9-8Q-9-12-6-10L-3-3L-4-12Q-2-16 0-12L1-3L3-11Q6-14 7-10L5-2L9-7Q13-9 12-5L8 7L5 12Z',
} as const;

export function sign(parent:T.Group,kind:TrickMark,size:number,ink=false,curved=false) {
  const g=group(parent);
  g.name=ink?'blot':'sign:'+kind;
  const ctx=canvas(384,384);
  ctx.translate(192,192);
  ctx.scale(10,10);
  ctx.lineJoin='round';
  // The scene-graph reader has a blank canvas with no browser path API.
  if(typeof Path2D!=='undefined'){
    const path=new Path2D(symbols[kind]);
    ctx.strokeStyle='#b476ff';
    ctx.fillStyle='#080511';
    if(!ink) {
      ctx.lineWidth=2.6;
      ctx.shadowBlur=22;
      ctx.shadowColor='#b476ff';
      ctx.stroke(path);
      ctx.shadowBlur=0;
      ctx.lineWidth=1.5;
      ctx.strokeStyle='#d8baff';
      ctx.stroke(path);
    }
    ctx.fill(path);
  }
  mesh(g,new T.MeshBasicMaterial({map:new T.CanvasTexture(ctx.canvas),transparent:true,depthWrite:false}),
    new T.PlaneGeometry(size*1.28,size*1.28,curved?32:1,curved?20:1));
  return g;
}
