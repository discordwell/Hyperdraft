import * as T from 'three';
import type { Stage } from './stage.ts';
import { P, random } from './palette.ts';
import { godShape } from './gods.ts';
import { group, egg } from './materials.ts';
import { stash, warning } from './home.ts';
import { ground, shadow, poolOfLight, underSheet } from './pictures.ts';
import { runs, offers, bar, svg, debtBoard, godNames, godMark, mark, rect, text, tr, path, circle,
  paper, pearl, ink, titleFont, violet, gold, scars, type Blessing } from './ui.ts';

function plate({kind,name,gives}:Blessing,width:number) {
  const god=godNames[kind];
  return mark('blessing',
    rect(-width/2,0,width,169,'#191923','#635574',6)+
    rect(-width/2+8,0,46,2,violet)+tr(-45,27,godMark(kind))+text(19,34,god,22,violet,titleFont,.9)+
    text(0,78,name,40,paper,titleFont,.9)+text(0,106,gives,21,pearl,titleFont,.45)+
    tr(0,137,debtBoard([kind],false),1.44),{kind,god});
}

function choices(w:number) {
  const left=w*.052, width=w*.263;
  return (['rest','fix','walk-on'] as const).map((kind,i)=>{
    const edge=i===2?gold:'#84919d';
    const label=['Rest','Fix the board','Walk on'][i]!;
    return mark('choice',tr(left,552+i*56+(i===2?16:0),
      rect(0,0,width,44,['#304d71','#344667','#255745'][i]!,edge,5)+scars(4,5,width-10,34,52,'#c0c5c130')+
      circle(13,22,3,ink,edge)+text(width/2,31,label,26,i===2?gold:paper,titleFont,.9)+
      (i===2?path('M'+(width-36)+' 22h21m-8-8l8 8-8 8','none',gold,2.5):circle(width-13,22,3,ink,edge))
    ),{kind});
  }).join('');
}

// "the Catch" was already on the wall. A second hand writes over it.
function inscription(w:number) {
  const the='M5-13Q1-3 3 0L7-2M0-8L9-9M10-1L14-17L12-5Q20-15 18-7L17-1L20-3M22-4Q31-6 28-10Q25-11 22-6Q19 3 29-2';
  const catchName='M49-13Q50-20 43-15Q35-9 37-3Q39 3 48-4M59-9Q52-11 51-2Q53 2 59-7L58-1L61-3M67-14L65-2Q65 1 70-2M62-8L72-10M80-8Q78-11 74-7Q68 3 80-2M82 0L86-16L84-4Q92-14 90-7L89-1L92-3';
  return tr(w*.123,264,path(the+catchName,'none','#d6bd96',1.8),.95,-7)+
    warning(.121*w+43,230,.97);
}

export function offer(s:Stage,mask:boolean) {
  const w=768*s.aspect, k=5/768;
  const x=-.27*w*k, y=-121*k;
  const hero=s.place('hero',x,y,222*k,'idle',.28,0,true,runs.rest.gifts);
  hero.rotation.y=-.31;
  if(mask) return '';
  underSheet(hero);
  ground(s,'pump-room');
  shadow(s,x,y,222*k);
  const deal=offers.last;
  const hands=godShape(deal.god,.225);
  hands.position.set(.171*w*k,.39,-2.95);
  hands.scale.setScalar(.0148);
  s.actors.add(hands);
  poolOfLight(s.actors,P.violet,.17*w*k,.37,-3.7,6.64,5.98,.098);
  let ui=bar(w,runs.rest)+choices(w);
  ui+=inscription(w);
  ui+=mark('gods-line',text(w*.671,112,deal.line,27,violet,'Source Serif 4',.32));
  deal.blessings.forEach((blessing,i)=>{
    const cx=w*(.515+.31*i), cy=337;
    const px=(cx-w/2)*k;
    const item=group(s.actors,px,(384-cy)*k,1.16);
    stash(item,3);
    // Both wrists reach from the same dark gap.
    if(i===1) item.getObjectByName('hand')!.scale.x=1;
    const size=Math.min(w*.132,158);
    item.scale.setScalar(size*k);
    poolOfLight(s.actors,P.violet,px,.08,.29,2.92,2.66,.266);
    const r=random(i+184);
    for(let j=0;j<31;j++){
      const a=r()*Math.PI*2,d=.57+r()*.27;
      egg(item,j%3?P.violet:P.fissure,Math.sin(a)*d,Math.cos(a)*d,-.11,r()*.008);
    }
    ui+=warning(cx+(i===1?.085:-.024)*size,cy-(i===1?.115:.068)*size,size*k);
    ui+=tr(cx,543,plate(blessing,w*.291));
  });
  return svg(w,768,ui);
}
