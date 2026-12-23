import { placesOf, extentOf } from '~/wt/mend2-minecraft/frontend/src/table/games/minecraft/scene/places';
import { hero } from '~/wt/mend2-minecraft/frontend/src/table/games/minecraft/scene/folk2.js';
const hh=extentOf(hero(undefined)).high;
for (const [w,h] of [[390,810],[360,610]]) for (const lane of [0,2]) { const p = placesOf(w,h), L=p.L; console.log(L.lane);
  const mob=(x:number,v:number)=>p.round(L.spot(lane,x/L.lane,v),13*p.size.folk,24*p.size.folk), me=(x:number,v:number)=>p.round(L.spot(lane,x/L.lane,v),16*p.size.you,hh*p.size.you);
  for (const x of [4,5,6,7]) { const m=me(x,.84); console.log(w,lane,x,'hero x',m.left.toFixed(),(m.left+m.width).toFixed(),'top',m.top.toFixed(), [[28,.76],[29,.5],[22,.5],[22,.36],[22,.75],[24,.75],[25,.75]].map(([mx,mv])=>{const b=mob(mx,mv),c=b.left+b.width/2,W=mx<28||w<380?35:49;return `${mx}/${mv}: dy ${(b.top+b.height+10-m.top).toFixed()} dx ${(Math.min(c+W/2,m.left+m.width*.85)-Math.max(c-W/2,m.left+m.width*.15)).toFixed()}`}).join(' | ')); } }
