import { placesOf } from '~/wt/mend2-minecraft/frontend/src/table/games/minecraft/scene/places';
for (const [w,h] of [[390,844],[360,640]]) for (const lane of [0,1,2]) { const p = placesOf(w,h), L=p.L;
  const mob=(x:number,v:number)=>p.round(L.spot(lane,x/L.lane,v),13*p.size.folk,24*p.size.folk), me=(x:number,v:number)=>p.round(L.spot(lane,x/L.lane,v),16*p.size.you,28*p.size.you);
  const g=p.round(p.node('you',lane),16*p.size.node,12*p.size.node);
  console.log(w,lane,'plate bottom of mob', [28,29,30,32].map((x)=>`${x}:${(()=>{const b=mob(x,.76);return (b.top+b.height+10).toFixed()})()}`).join(' '), 'my top', [4,5,6,7,8].map((x)=>`${x}:${me(x,.84).top.toFixed()}..${(me(x,.84).top+me(x,.84).height).toFixed()}`).join(' '), 'x', me(6,.84).left.toFixed(), (me(6,.84).left+me(6,.84).width).toFixed(), 'pile', g.left.toFixed(), (g.left+g.width).toFixed(), g.top.toFixed(), 'home', (()=>{const b=p.round(p.home('you'),16*p.size.you,28*p.size.you);return `${b.top.toFixed()}..${(b.top+b.height).toFixed()}`})()); }
import { extentOf } from '~/wt/mend2-minecraft/frontend/src/table/games/minecraft/scene/places';
import { hero } from '~/wt/mend2-minecraft/frontend/src/table/games/minecraft/scene/folk2.js';
for (const d of ['builder','raider','redstone',undefined]) console.log(d, extentOf(hero(d as never, { weapon: null, armor: null, tool: null } as never, false)));
