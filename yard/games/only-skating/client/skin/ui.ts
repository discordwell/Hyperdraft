import * as T from 'three';
import { ground, shadow, heights } from './pictures.ts';
import type { Stage } from './stage.ts';
import { places } from './world.ts';
import { levels } from './terraces.ts';
import { random } from './palette.ts';

export const ink = '#171b25', dark = '#293449', paper = '#f1ebd8', pearl = '#b9c5d3', gold = '#d6c58b',
  rose = '#ff8fbe', sea = '#7cdcbc', violet = '#ceacff', line = '#67646a';
export const titleFont = "League Gothic";
export const sans = "League Gothic";
export const mono = "Courier Prime";
export const text = (x: number, y: number, str: string | number, size: number, c = paper, font = sans, space = 0, anchor = 'middle', weight = 400) =>
  `<text x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${space}">${str}</text>`;
export const path = (d: string, c: string, stroke = 'none', w = 1) =>
  `<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" />`;
export const circle = (x: number, y: number, r: number, c: string, stroke = 'none', w = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}" />`;
export const tr = (x: number, y: number, content: string, scale = 1, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${content}</g>`;
export function rect(x: number, y: number, w: number, h: number, c: string, b = 'none', cut = 0) {
  return path(`M${x+cut} ${y}h${w-cut*2}l${cut} ${cut}v${h-cut*2}l${-cut} ${cut}h${-w+cut*2}l${-cut} ${-cut}v${-h+2*cut}Z`, c, b);
}
export function svg(w: number, h: number, content: string) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;width:100%;height:100%" stroke-linejoin="round">${content}</svg>`;
}

export function scars(x: number, y: number, w: number, h: number, count: number, c: string) {
  const r = random(1527); let d = '';
  for (let i = 0; i<count; i++) d += `M${(x+r()*w).toFixed(1)} ${(y+r()*h).toFixed(1)}l${(-(r()**2)*9).toFixed(1)} ${(r()*3).toFixed(1)}`;
  return path(d, 'none', c, .89);
}

export const icons: Record<string, string> = {
  ride: 'M-13-4L-8 0H8L13-4V1L8 4H-8L-13 1ZM-9 6h5v5h-5zm13 0h5v5H4z',
  shake:'M-13-9L-8 3L-4 1L0 10L-2-3L-7-1ZM0-12L4-4L8-7L13 4L11-12L6-9Z',
  debt:'M-9-10L-2-13L10-6V6L1 12L-10 6L-3 1L-3 5L1 8L6 4V-4L0-8L-6-6Z',
  polish:'M0-14L4-4L14 0L4 3L0 14L-4 3L-14 0L-4-4Z',
  keepOff:'M-10-13H10V5H2V13H-2V5H-10ZM-7-6V-2H7V-6Z',
  rope:'M0-13Q14-12 7 1L4 5L10 11L6 13L0 7L-6 13L-10 11L-4 5L-8 0Q-13-12 0-13ZM0 3Q10-8 0-9Q-9-8 0 3Z',
  // Identical silhouettes on the card, in the line and beside a map face.
  flip:'M-14-9H-6V-3C-6 8 6 8 6-3V-9H14V-5H10V-3C10 14-10 14-10-3V-5H-14Z',
  spin:'M11 1A11.5 11.5 0 1 1 6-10L10-14L12-3L1-4L3-7A7.4 7.4 0 1 0 7 1Z',
  grind:'M-14-6L14-10V-5L10-4V9H6V-4L-6-2V11H-10V-1H-14Z',
  hands:'M-5 12L-14 0Q-15-4-11-3L-6 1L-9-8Q-9-12-6-10L-3-3L-4-12Q-2-16 0-12L1-3L3-11Q6-14 7-10L5-2L9-7Q13-9 12-5L8 7L5 12Z',
  grip:'M-11-7Q-10-11-7-9V-3H-11ZM-6-10Q-4-14-2-10V-3H-6ZM-1-10Q1-13 3-10V-3H-1ZM4-8Q7-12 9-7V-3H4ZM-11-1H-6V4H1V2H-4V-1H11L10 5L6 9V13H-6V9L-11 5Z',
  sword: 'M-9 11l-2-2 5-5-4-4 2-2 3 2L6-12l6-1-1 6L0 4l2 4-2 2-4-4z',
  shield: 'M0-13L11-9 10 2Q9 8 0 13Q-9 8-10 2L-11-9ZM0-9V9Q7 5 7 1L8-7Z',
  sack: 'M-5-8l-3-5 6 2 4-2 6 1-4 5ZM-4-5Q-21 13 0 12Q21 13 4-5Z',
  jaw: 'M-13 1Q-16-14 0-14T13 1L9-6 7 1 4-7 1-3-1-7-4-3-6-7-9 1-11-6ZM-13 2Q-11 14 0 14T13 2L10 6 8 1 5 8 2 4 0 8-3 4-5 8-8 1-10 6Z',
  heart: 'M0 12L-11 0C-17-9-6-16 0-8C6-16 17-9 11 0Z',
  cards: 'M-10-7L-5-9L-6 8L7 10L-10 11ZM-3-12L10-9L7 8L-6 5Z',
  coin: 'M-10-7L0-13L11-7L11 6L0 13L-10 7ZM-6-4V4L0 8L7 4V-4L0-8Z',
};
export function icon(name: string, x: number, y: number, r: number, c = paper) {
  return tr(x, y, `<path fill-rule="evenodd" d="${icons[name]}" fill="${c}"/>`, r/13);
}
export function bar(w: number, act: number, spot: string) {
  return rect(0,0,w,40,ink)+rect(0,39,w,1,gold)+path('M0 0H91L74 40H0Z','#514276')+
    text(40,28,'ACT '+act,23,gold,titleFont,1)+
    text(105,28,['HOLY GROUND',"NO MAN’S LAND",'THE DEEP END'][act-1]!,24,paper,titleFont,1.42,'start')+
    text(w*.5,26,spot,17,pearl,mono,.6)+
    icon('coin',w-249,20,10,gold)+text(w-223,28,36,23)+icon('cards',w-170,20,10,pearl)+
    text(w-145,28,12,23)+rect(w-105,6,85,28,'#334051','#84919d',4)+scars(w-98,10,74,20,37,'#9da7ad42')+
    circle(w-95,20,2.8,ink,pearl)+circle(w-30,20,2.8,ink,pearl)+text(w-62,27,'MAP',20,paper,titleFont,1.7);
}

export type Fighter = [id: string, name: string, height: number, hp: number, max: number, block: number, status: string, intent: string, n: number, want?: string];
export const battles: Fighter[][] = [
  [['trooper', 'Trooper', 1.2, 9, 13, 0, 'shake 1', 'sword', 6, 'sack'],
    ['sergeant', 'Sergeant', 1.2, 28, 28, 3, 'sack 3', 'sword', 8, 'sack'],
    ['knight', 'Unbending', 1.5, 40, 40, 12, 'shield 12', 'shield', 12]],
  [['brute', 'Greedygut', 1.5, 28, 36, 0, 'jaw 2', 'sword', 12, 'jaw'],
    ['bailiff', 'Bailiff', 1.35, 25, 32, 5, 'debt 1', 'sword', 6]],
  [['attendant', 'Attendant', 1.5, 17, 21, 0, 'polish 1', 'sword', 7, 'keepOff'],
    ['lord', 'Lord Alabaster', 1.5, 116, 125, 6, 'shield 6', 'shield', 11],
    ['deep_attendant', 'Attendant', 1.5, 21, 21, 0, 'rope 1', 'sword', 7, 'keepOff']]
];
function plaque(f: Fighter, x: number, y: number, w: number, top: number) {
  const [key, name, , hp, max, n, status, intent, value, want] = f;
  const hero = key === 'hero', shade = hero ? sea : rose;
  const [glyph,total]=status.split(' ');
  let p=rect(-w/2,0,w,57,ink,'none',4);
  p+=rect(-w/2+6,0,31,2,shade)+text(-w/2+9,23,name,21,'#e6dbc3',titleFont,.42,'start');
  p+=icon('shield',w/2-37,16,10,pearl)+text(w/2-16,23,n,20,pearl);
  p+=rect(-w/2+6,30,w-12,21,'#313341')+rect(-w/2+6,30,(w-12)*hp/max,21,hero?'#137964':'#773052');
  p+=text(0,48,hp+' / '+max,20,paper,sans,1);
  p+=rect(-27,58,54,24,'#252e3a','none',3)+icon(glyph!,-11,70,9,hero?sea:gold)+text(10,77,total!,19);
  let row='';
  if(!hero) {
    const width=want?89:67;
    row=rect(-width/2,0,width,35,ink,gold,5)+path('M-6 35H6L0 41Z',gold)+
      icon(intent,-width/2+18,17,11,intent==='shield'?sea:rose)+text(want?0:13,27,value,26);
    if(want) row+=icon(want,27,17,10,gold);
  }
  return tr(x,y,p)+tr(x-(key==='sergeant'?13:0),top-49,row);
}

function energy() {
  let s = circle(0, 0, 42, ink, gold, 1.4)+circle(0, 0, 36, 'none', '#ad8b4f', 7)+circle(0, 0, 26, '#36446a', pearl, 1.25);
  for (let i = 0; i<27; i++) s += tr(0, 0, rect(-1, -40, 2, 5, ink), 1, i*360/27);
  return tr(73, 59, s+text(0, 13, 3, 38, gold, titleFont))+text(73, 124, 'Energy', 19, paper, titleFont, .4);
}
export function kicktail(w: number, label: 'END TURN'|'Continue'|'Land' = 'END TURN') {
  const cut='M-93-25L-86-30H19Q55-29 86-53L98-39L84 2Q73 33 25 33H-86L-93 23Z';
  let iron=path(cut,'#090b10','#726459',2);
  iron+=tr(0,-6,path(cut,'#334051','#8797a6',2));
  iron+=path('M-87-28H21Q54-28 81-47L76-37Q48-21 26-23H-87ZM-88 13H24Q64 15 78-8L66 11Q51 22 27 22H-88Z','#1e2630');
  iron+=path('M27-35Q62-35 85-58L95-46L79-10Q56 19 28 20L48 6L53-28Z','#71808a64');
  iron+=scars(-83,-31,148,51,112,'#c0c5c130')+scars(-86,-29,147,50,79,'#06080f88');
  for(const x of [-78,57])for(const y of [-18,9]){
    iron+=circle(x,y,5,'#101824','#828276',1.2)+circle(x,y-1,3,'#686354')+path('M'+(x-2)+' '+(y+1)+'l4-4','none',ink,1.5);
  }
  iron+=text(-10,7,label,34,paper,titleFont,1.5);
  return tr(w-110,92,iron)+path('M'+(w-166)+' 146h111','none',line)+text(w-110,174,'UNDO',21,pearl,sans,1.6);
}

// The art pose stays 'grab'. Only the kind on the printed page is Hands.
export const trickNames = {flip:'Flip', spin:'Spin', grind:'Grind', hands:'Hands'} as const;
export type TrickMark = keyof typeof trickNames;
const edgeInk:Record<TrickMark,string> = {
  flip:'#58b49a', grind:'#d4a461', hands:'#a4bde1', spin:'#b699de'
};
function lineReadout(w:number) {
  const mid=w*.5;
  const ridden:readonly [TrickMark,number][]=[['spin',5],['flip',7],['grind',4],['hands',3]];
  const worth=ridden.reduce((sum,[,points])=>sum+points,0);
  const grip=ridden.filter(([kind])=>kind==='hands').length;
  return tr(mid,0,rect(-223,-16,360,32,'#171c27')+text(-187,6,'LINE',16,gold,mono,1.1)+
    ridden.map(([kind],i)=>icon(kind,-143+31*i,0,11,sea)).join('')+
    icon('sword',-18,0,10,paper)+text(3,8,worth,22)+rect(26,-10,1,20,line)+
    icon('spin',46,0,10,gold)+text(94,7,'540 / 720',20,gold,sans,1)+
    rect(151,-14,69,28,'#563e28','#987849',4)+icon('grip',171,0,11,'#efd983')+text(199,8,grip,22,paper));
}
const deck = [
  ['Kickflip', 'flip', 1, 'Line +7', 0], ['50-50', 'grind', 1, '+4  /  Block 4', 0], ['Melon', 'grab', 1, '+3 / Grip 1 / Draw 1', 0],
  ['540', 'spin', 2, '+5  /  Spin', 2], ['Ollie', 'pop', 1, 'Line +6', 0],
] as const;
function hand(w: number, pics: Record<string, string>) {
  let s = rect(0, 0, w, 201, ink)+rect(0, 0, w, 2, '#30333e');
  s += scars(10, 8, w-10, 192, 621, '#cdc6da27');
  s += energy()+kicktail(w);
  for (let j = 0; j<2; j++) {
    const x = 41+j*65;
    s += icon('cards', x-10, 153, 12, pearl)+text(x+11, 159, j ? 3 : 4, 21, paper, sans);
    s += text(x, 182, j ? 'Discard' : 'Draw', 17, pearl, sans);
  }
  deck.forEach(([title, key, cost, rule, tier], i) => {
    const wide=w>1300, radius=wide?74:60, picture=radius-5;
    const c = [pearl, sea, gold][tier]!, cx = (w-(wide?0:86))*.5+(i-2)*(wide?171:130);
    const mark = [circle(0, 0, 5, c), path('M-7 5L0-6 7 5Z', c), path('M0-9L7 0L0 9L-7 0Z', c)][tier]!;
    // Each trick family keeps its own hand ink and its line symbol.
    const kind=key==='pop'?null:key==='grab'?'hands':key;
    const strip=kind ? edgeInk[kind] : '#787d86';
    let face = rect(-radius, 0, radius*2, 170, '#262f3a', '#83878a', 9)+rect(4-radius, 5, radius*2-8, 160, 'none', line, 6);
    face+=scars(8-radius,109,radius*2-12,50,79,'#777f8b49');
    face += `<image href="${pics[key]}" x="${-picture}" y="8" width="${picture*2}" height="95" preserveAspectRatio="xMidYMid slice"/>`;
    face += rect(-picture,131,picture*2,28,'#12162579');
    face += rect(-picture,101,picture*2,3,strip)+rect(1-radius,1,31,33,ink,c,6)+text(17-radius,26, cost, 25, paper, sans);
    face += text(0, 126, title, 22, paper, titleFont, .4)+text(0, 148, rule, key==='grab'?15:17, paper);
    if(kind) face+=icon(kind,-picture+13,117,10,paper);
    face += tr(0, 165, rect(-13, -7, 26, 13, ink, c, 4)+mark);
    s += tr(cx, 14, face);
  });
  return s;
}

// Exactly the same 5-unit stage as Cinema. The smaller print reserves
// 40px for the title strip and 200px for the hand. The camera crops only.
export function fight(s: Stage, act:number, mask:boolean, pics:Record<string,string>, bare=false) {
  const H=bare?768:s.aspect>1.6?966:768, W=H*s.aspect, band=bare?0:40, sceneH=bare?H:H-240;
  const k=5/H, slots=levels[act-1]!;
  if(!mask) ground(s,places[act-1]!);
  if(!bare) s.sea.setViewOffset(s.w,s.h*sceneH/H,0,-s.h*band/H,s.w,s.h);
  const hero:Fighter=['hero','Scuff',1,54,65,7,'ride 2','',0];
  let overlay=bar(W,act,['The Holy Stair','Crater Rim','The Coping'][act-1]!);
  const row=H-328;
  overlay+='<defs><linearGradient id="sill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#171b25" stop-opacity="0"/><stop offset=".46" stop-color="#171b25" stop-opacity=".91"/><stop offset="1" stop-color="#171b25"/></linearGradient></defs>';
  overlay+=rect(0,row-10,W,138,'url(#sill)');
  [hero,...battles[act-1]!].forEach((f,i)=>{
    const [u,v]=slots[i]!, x=u*W, foot=band+v*sceneH;
    const height=sceneH*.329*heights[f[0]]!;
    const X=(x-W/2)*k, Y=(H/2-foot)*k;
    const model=s.place(f[0],X,Y,height*k,i===0?(act===1?'grind':'roll'):'idle',i*1.27,0,false);
    if(!mask) shadow(s,X,Y,height*k,i?.76:.61);
    const crown=model.getObjectByName('crown')!;
    const top=H/2-crown.getWorldPosition(new T.Vector3()).y/k-height*(f[0]==='bailiff'?.218:.097);
    overlay+=plaque(f,x,row,Math.min(i?183:211,W*.156),Math.max(band+54,top));
  });
  return mask||bare?'':svg(W,H,overlay+tr(0,H-219,lineReadout(W))+tr(0,H-200,hand(W,pics)));
}

export function narration(s: Stage, intro: boolean) {
  const W = 768*s.aspect;
  let plate = rect(0, 651, W, 117, ink)+rect(0, 651, W, 2, gold)+rect(0, 657, W, 1, line);
  if (intro) {
    plate += text(W/2, 722, 'Everybody in this city is at war. Scuff would rather be skating.', 25, paper, 'Source Serif 4', .1, 'middle', 400);
  } else {
    plate += text(W/2-112, 700, 'SCUFF', 16, sea, mono, 2, 'end')+text(W/2-86, 701, 'Why is his wagon glowing?', 23, paper, 'Source Serif 4', 0, 'start', 400);
    plate += text(W/2-112, 737, 'WHEELS', 16, gold, mono, 2, 'end')+text(W/2-86, 738, "Velvet's sold him something.", 23, paper, 'Source Serif 4', 0, 'start', 400);
  }
  return svg(W, 768, plate);
}
