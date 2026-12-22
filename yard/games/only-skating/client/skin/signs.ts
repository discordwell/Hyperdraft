import * as T from 'three';
import { canvas, group, mesh } from './materials.ts';
import { symbols, type TrickMark } from './flat.ts';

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
