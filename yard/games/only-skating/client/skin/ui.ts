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
  ride: 'M-13-4L-8 0H8L13-4V1L8 4H-8L-13 1ZM-9 6h5v5h-5zm13 0h5v5H4zM-5-10H4L3-14L11-9L3-5L4-7H-5Z',
  closing:'M-14-10H-9L0 5L9-10H14L2 11H-2ZM-5-10H5L0-2Z',
  rattled:'M-5 0A5 5 0 1 1 5 0A5 5 0 1 1-5 0M-14-2H-8V2H-14ZM8-2H14V2H8ZM-11-9L-8-12L-4-7L-7-5ZM11-9L8-12L4-7L7-5ZM-11 9L-8 12L-4 7L-7 5ZM11 9L8 12L4 7L7 5Z',
  slowed:'M-5-3A7 7 0 1 1 5-3H9L14 12H-14L-9-3ZM-3-8A3 3 0 1 0 3-8A3 3 0 1 0-3-8',
  dues:'M-12 0A12 12 0 1 1 12 0A12 12 0 1 1-12 0M-7 0A7 7 0 1 1 7 0A7 7 0 1 1-7 0',
  heave:'M-13 8Q-8 1-2 7T10 6L14 9Q7 17-2 11Q-7 7-11 13ZM-2 3V-5L-6-2L-9-5L0-14L9-5L6-2L2-5V3Z',
  parts:'M-11-12H11V-7H-11ZM-13-3H-8V8H-13ZM8-3H13V8H8ZM-6-3H6V3H2V12H-2V3H-6Z',
  can:'M-8-13H8V-10H-8ZM-8-8H8V10H-8ZM-5-5V7H5V-5ZM-7 11H7V13H-7Z',
  polish:'M0-14L4-4L14 0L4 3L0 14L-4 3L-14 0L-4-4Z',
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
export function icon(name: string, x: number, y: number, r: number, c = paper, edge = 'none') {
  return tr(x, y, `<path fill-rule="evenodd" d="${icons[name]}" fill="${c}" stroke="${edge}" stroke-width="2"/>`, r/13);
}
/** A tagged group: what a mark is, for a reader of the markup (the tests), drawing nothing. */
export const mark = (what: string, content: string, attrs: Readonly<Record<string, string | number>> = {}) =>
  `<g data-mark="${what}"${Object.entries(attrs).map(([k, v]) => ` data-${k}="${v}"`).join('')}>${content}</g>`;

const pitch = '#090611';
function split(d: string) {
  return path(d,'none',violet,4)+path(d,'none',pitch,1.45);
}
function rent(symbol: string, r: number) {
  return tr(0,0,icon(symbol,0,0,13,pitch,violet)+
    split('M-4-14L1-6L-3 0L3 4L1 14'),r/13);
}
export function godMark(kind: TrickMark): string {
  return rent(kind,12);
}

export function bar(w: number, f: FightState) {
  const act = f.act, space = w-1024;
  const spot = 219+space*.32;
  const status = 455+space*.6;
  const gap = space*.4/7;
  let board = path('M-20-6L-13-3H13L20-6L20 0L14 4H-14L-20 0Z',pitch,pearl,1.6)+
    circle(-11,8,2.4,pearl)+circle(11,8,2.4,pearl);
  for(let i=0;i<f.debts;i++) board+=tr((i-(f.debts-1)/2)*10,0,split('M-3-8L1-3L-2 0L2 6'));
  const gifts=f.gifts.map((k,i)=>tr(325+5*gap+i*33,0,mark('gift',godMark(k),{kind:k}))).join('');
  return rect(0,0,w,40,ink)+rect(0,39,w,1,gold)+path('M0 0H76L62 40H0Z','#514276')+
    text(34,28,'ACT '+act,22,gold,titleFont,1)+
    text(86,28,['HOLY GROUND',"NO MAN’S LAND",'THE DEEP END'][act-1]!,22,paper,titleFont,1,'start')+
    mark('spot',text(spot,26,f.spot,17,pearl,mono,.4,'start')+
      f.spotKinds.map((k,i)=>mark('spot-kind',icon(k,spot+f.spot.length*10.6+23+31*i,20,11,kindInk[k]),{kind:k})).join(''))+
    tr(status,20,icon('heart',0,0,10,sea)+text(44,8,f.hero.hp+' / '+f.hero.max,22)+
      icon('coin',96+gap,0,10,gold)+text(119+gap,8,f.coin,22)+
      icon('can',151+2*gap,0,11,pearl)+text(171+2*gap,6,'–',20,pearl)+
      mark('parts',icon('parts',201+3*gap,0,10,gold)+text(222+3*gap,8,f.parts.length,22),{n:f.parts.length})+
      mark('debts',tr(265+4*gap,0,board)+text(296+4*gap,8,f.debts,22,violet),{n:f.debts})+
      gifts+icon('cards',429+6*gap,0,10,pearl)+text(453+6*gap,8,f.deck,22))+
    rect(w-93,6,80,28,'#334051','#84919d',4)+scars(w-88,10,70,20,37,'#9da7ad42')+
    circle(w-84,20,2.8,ink,pearl)+circle(w-22,20,2.8,ink,pearl)+text(w-53,27,'MAP',20,paper,titleFont,1.7);
}

/** A chip under a plate: the status it shows (for Scuff, a count of her own), and its count. */
export type Chip = readonly [status: string, n: number];
/** One part of an intent: the symbol it draws, and its number when it has one. */
export type Part = readonly [symbol: string, n: number | null];
/**
 * A figure of a composed fight, as the pack would hand it to the screen: its cast key, the pack's enemy id (null for
 * Scuff), its plate, its chips, and its intent with the pack's move it stands for (the action id; null for none).
 */
export type Fighter = {
  readonly key: string;
  readonly enemy: string | null;
  readonly name: string;
  readonly height: number;
  readonly hp: number;
  readonly max: number;
  readonly block: number;
  readonly chips: readonly Chip[];
  readonly move: string | null;
  readonly intent: readonly Part[];
};
/** A card of the composed hand: its name, picture key, cost, rule, tier (0 to 2), and whether it is held up. */
export type HandCard = { readonly title: string; readonly key: string; readonly cost: number; readonly rule: string; readonly tier: 0 | 1 | 2; readonly held?: boolean };
/**
 * What one composed fight shows, as the pack would hand it (every number a stand-in for the pack's): the act and the
 * spot (with the kinds of trick it helps), Scuff and the foes, the open line in play order with its worth and Grip, what
 * landing it deals each foe (in the foes' order), the energy left, the top bar's counts, the gifts she holds (each by
 * its god's kind, LN624) and the debts she owes, and the hand.
 */
export type FightState = {
  readonly act: 1 | 2 | 3;
  readonly spot: string;
  readonly spotKinds: readonly TrickMark[];
  readonly hero: Fighter;
  readonly foes: readonly Fighter[];
  readonly line: readonly TrickMark[];
  readonly worth: number;
  readonly grip: number;
  readonly lands: readonly number[];
  readonly energy: number;
  readonly coin: number;
  readonly deck: number;
  readonly draw: number;
  readonly discard: number;
  readonly gifts: readonly TrickMark[];
  readonly debts: number;
  readonly parts: readonly string[];
  readonly hand: readonly HandCard[];
};

const foe = (key: string, enemy: string, name: string, height: number, hp: number, max: number, block: number,
  chips: readonly Chip[], move: string | null, intent: readonly Part[]): Fighter => ({ key, enemy, name, height, hp, max, block, chips, move, intent });
const scuffAt = (hp: number, max: number, block: number): Fighter =>
  ({ key:'hero', enemy:null, name:'Scuff', height:1, hp, max, block, chips:[['ride',2]], move:null, intent:[] });
const kickflip: HandCard = {title:'Kickflip',key:'flip',cost:1,rule:'Line +7',tier:0};
const fifty: HandCard = {title:'50-50',key:'grind',cost:1,rule:'+4  /  Block 4',tier:0};
const melon: HandCard = {title:'Melon',key:'grab',cost:1,rule:'+3 / Grip 1 / Draw 1',tier:0};
const spin: HandCard = {title:'540',key:'spin',cost:2,rule:'+5  /  Spin',tier:2};
const ollie: HandCard = {title:'Ollie',key:'pop',cost:1,rule:'Line +6',tier:0};
/** The three composed fights, one an act. */
export const fights: readonly FightState[] = [
  { act:1, spot:'The Holy Stair', spotKinds:['flip'], hero:scuffAt(54,65,7),
    line:['spin','flip','grind','hands'], worth:19, grip:1, lands:[19,16,7],
    energy:1, coin:36, deck:14, draw:4, discard:3, gifts:['spin'], debts:1, parts:['slate_grip_tape'],
    hand:[kickflip,{title:'Pressure Flip',key:'flip',cost:1,rule:'+5 / Rattle a foe',tier:1,held:true},fifty,spin,melon],
    foes:[
      foe('trooper','trooper','Trooper',1.2,9,13,0,[['closing',4],['rattled',1]],'trooper_1',[['sword',11]]),
      foe('sergeant','sergeant','Sergeant',1.2,28,28,3,[['closing',4]],'sergeant_0',[['sword',11],['sack',null]]),
      foe('knight','knight','Unbending',1.5,40,40,12,[['closing',4],['slowed',1]],'knight_0',[['shield',12],['sword',8]])] },
  { act:2, spot:'Crater Rim', spotKinds:['spin'], hero:scuffAt(47,65,0),
    line:['spin','spin','flip','spin','grind'], worth:23, grip:0, lands:[23,18],
    energy:2, coin:61, deck:17, draw:6, discard:5, gifts:['spin','grind'], debts:2, parts:['slate_grip_tape','trench_wheels'],
    hand:[kickflip,fifty,spin,ollie,melon],
    foes:[
      foe('brute','brute','Greedygut',1.5,28,36,0,[['closing',4]],'brute_1',[['sword',14],['jaw',null]]),
      foe('bailiff','bailiff','Bailiff',1.35,25,32,5,[['closing',4],['dues',2]],'bailiff_0',[['sword',10]])] },
  { act:3, spot:'The Coping', spotKinds:['grind','flip'], hero:scuffAt(39,72,9),
    line:['grind','grind','flip','hands','grind'], worth:24, grip:1, lands:[24,18,24],
    energy:2, coin:88, deck:21, draw:5, discard:8, gifts:['spin','grind','flip'], debts:1,
    parts:['slate_grip_tape','trench_wheels','wire_pads'],
    hand:[kickflip,{...fifty,title:'50-50+',rule:'+6  /  Block 6',tier:1},melon,spin,ollie],
    foes:[
      foe('attendant','attendant','Attendant',1.5,17,21,0,[['closing',4]],'attendant_0',[['sword',8],['polish',1]]),
      foe('lord','lord','Lord Alabaster',1.5,116,125,6,[['closing',4],['rattled',1]],'lord_0',[['sword',13],['heave',2]]),
      foe('deep_attendant','deep_attendant','Gallery Attendant',1.5,21,40,0,[['closing',4]],'deep_attendant_1',[['sword',12],['rope',1]])] },
];
function plaque(f: Fighter, x: number, y: number, w: number, top: number, target: boolean) {
  const { key, name, hp, max, block: n, chips, intent } = f;
  const hero = key === 'hero', shade = hero ? sea : rose;
  let p=rect(-w/2,0,w,57,ink,'none',4);
  p+=rect(-w/2+6,0,31,2,shade)+text(-w/2+9,23,name,name.length>13&&w<180?18:21,'#e6dbc3',titleFont,.25,'start');
  p+=icon('shield',w/2-37,16,10,pearl)+text(w/2-16,23,n,20,pearl);
  p+=rect(-w/2+6,30,w-12,21,'#292d3c')+rect(-w/2+6,30,(w-12)*hp/max,21,hero?'#0f5949':'#581c3f');
  p+=text(0,48,hp+' / '+max,20,paper,sans,1);
  chips.forEach(([glyph, total], i) => {
    const dues=glyph==='dues';
    const sign=dues?tr(-11,70,rent(glyph,10)):icon(glyph,-11,70,10,hero?sea:gold);
    p+=mark('chip',tr((i-(chips.length-1)/2)*56,0,rect(-26,58,52,24,dues?pitch:'#252e3a','none',3)+
      sign+text(10,78,total,21,dues?violet:paper)),{status:glyph,n:total});
  });
  let row='';
  if(!hero && intent.length) {
    const width=12+intent.reduce((sum,[,v])=>sum+(v===null?30:53),0);
    let cursor=6-width/2;
    row=rect(-width/2,0,width,35,ink,gold,5)+path('M-6 35H6L0 41Z',gold);
    for(const [symbol,n] of intent) {
      row+=icon(symbol,cursor+15,17,12,symbol==='sword'?rose:symbol==='shield'?sea:gold);
      if(n!==null) row+=text(cursor+39,26,n,25);
      cursor+=n===null?30:53;
    }
    row=mark('intent',row,{parts:intent.map(([s])=>s).join(' ')});
    if(target) {
      const bracket='M-18-3V-13H-7M7-13H18V-3M18 3V13H7M-7 13H-18V3';
      row+=mark('target',tr((key==='knight'?1:-1)*(width/2+26),17,rect(-20,-16,40,32,ink,'none',5)+
        path(bracket,'none',sea,2)+circle(0,0,8,'none',sea,2)+circle(0,0,3,paper)));
    }
  }
  return mark('plate', tr(x,y,p), { key })+tr(x-(key==='sergeant'?13:0),top-49,row);
}

function energy(n: number) {
  let s = circle(0, 0, 42, ink, gold, 1.4)+circle(0, 0, 36, 'none', '#ad8b4f', 7)+circle(0, 0, 26, '#36446a', pearl, 1.25);
  for (let i = 0; i<27; i++) s += tr(0, 0, rect(-1, -40, 2, 5, ink), 1, i*360/27);
  return mark('energy', tr(73, 59, s+text(0, 13, n, 38, gold, titleFont))+text(73, 124, 'Energy', 19, paper, titleFont, .4), { n });
}
export function kicktail(w: number, riding = false) {
  const cut='M-93-25L-86-30H19Q55-29 86-53L98-39L84 2Q73 33 25 33H-86L-93 23Z';
  let iron=path(cut,'#090b10','#726459',2);
  iron+=tr(0,-6,path(cut,'#334051','#8797a6',2));
  iron+=path('M-87-28H21Q54-28 81-47L76-37Q48-21 26-23H-87ZM-88 13H24Q64 15 78-8L66 11Q51 22 27 22H-88Z','#1e2630');
  iron+=path('M27-35Q62-35 85-58L95-46L79-10Q56 19 28 20L48 6L53-28Z','#71808a64');
  iron+=scars(-83,-31,148,51,112,'#c0c5c130')+scars(-86,-29,147,50,79,'#06080f88');
  for(const x of [-78,57])for(const y of [-18,9]){
    iron+=circle(x,y,5,'#101824','#828276',1.2)+circle(x,y-1,3,'#686354')+path('M'+(x-2)+' '+(y+1)+'l4-4','none',ink,1.5);
  }
  if(riding) iron+=mark('ride',icon('ride',-54,-5,12,sea));
  iron+=text(riding?6:-10,6,'END TURN',riding?28:34,paper,titleFont,riding?.6:1.5);
  return mark('end-turn', tr(w-110,92,iron))+path('M'+(w-166)+' 146h111','none',line)+text(w-110,174,'UNDO',21,pearl,sans,1.6);
}

// The art pose stays 'grab'. Only the kind on the printed page is Hands.
export const trickNames = {flip:'Flip', spin:'Spin', grind:'Grind', hands:'Hands'} as const;
export type TrickMark = keyof typeof trickNames;
export const kindInk:Record<TrickMark,string> = {
  flip:'#9bc8ea', grind:'#e3b16e', hands:'#c3d28d', spin:'#f2da85'
};
export function lineReadout(w:number, f: Pick<FightState, 'line' | 'worth' | 'grip'>) {
  const counts=(Object.keys(trickNames) as TrickMark[]).map((kind,i)=>{
    const count=f.line.filter(k=>k===kind).length;
    const pips=Array.from({length:4},(_,j)=>rect(16+j*9,-6,6,12,j<count?kindInk[kind]:'#495363')).join('');
    return mark('kind',tr(-116+i*68,0,icon(kind,0,0,11,kindInk[kind])+pips),
      {kind,count,of:4});
  }).join('');
  return tr(w*.5,0,mark('line',rect(-231,-17,381,34,'#171c27')+text(-202,7,'LINE',17,gold,mono,.4)+
    icon('sword',-168,0,10,paper)+text(-148,8,f.worth,23)+counts+
    mark('grip',rect(153,-15,69,30,'#563e28','#987849',4)+icon('grip',173,0,11,'#efd983')+
      text(201,8,f.grip,23),{n:f.grip})));
}
function hand(w: number, pics: Record<string, string>, f: FightState) {
  let s = rect(0, 0, w, 201, ink)+rect(0, 0, w, 2, '#30333e');
  s += scars(10, 8, w-10, 192, 621, '#cdc6da27');
  s += energy(f.energy)+kicktail(w,f.line.length>0);
  for (let j = 0; j<2; j++) {
    const x = 41+j*65;
    s += icon('cards', x-10, 153, 12, pearl)+text(x+11, 159, j ? f.discard : f.draw, 21, paper, sans);
    s += text(x, 182, j ? 'Discard' : 'Draw', 17, pearl, sans);
  }
  f.hand.forEach(({ title, key, cost, rule, tier, held }, i) => {
    const wide=w>1300, radius=wide?74:60, picture=radius-5;
    const c = [pearl, sea, gold][tier]!, cx = (w-(wide?0:86))*.5+(i-2)*(wide?171:130);
    const rarity = [circle(0, 0, 5, c), path('M-7 5L0-6 7 5Z', c), path('M0-9L7 0L0 9L-7 0Z', c)][tier]!;
    // Each trick family keeps its own hand ink and its line symbol.
    const kind=key==='pop'?null:key==='grab'?'hands':key as TrickMark;
    const strip=kind ? kindInk[kind] : '#787d86';
    let face = rect(-radius, 0, radius*2, 170, '#262f3a', '#83878a', 9)+rect(4-radius, 5, radius*2-8, 160, 'none', line, 6);
    face+=scars(8-radius,109,radius*2-12,50,79,'#777f8b49');
    face += `<image href="${pics[key]}" x="${-picture}" y="8" width="${picture*2}" height="95" preserveAspectRatio="xMidYMid slice"/>`;
    face += rect(-picture,131,picture*2,28,'#12162579');
    face += rect(-picture,101,picture*2,3,strip);
    face += text(kind?9:0,126,title,wide?24:21,paper,titleFont,.3)+text(0,150,rule,wide?20:17,paper);
    if(kind) face+=icon(kind,-picture+13,117,10,strip);
    face+=tr(0,163,rarity,.93);
    const dear=cost>f.energy;
    if(dear) face+=rect(-radius,0,radius*2,170,'#08091460','none',9);
    const ring=circle(17-radius,17,16,ink,dear?rose:c,2);
    face+=(dear?'<g stroke-dasharray="5 4">'+ring+'</g>':ring)+text(17-radius,26,cost,25,dear?rose:paper);
    if(held) face+=rect(-radius-2,-2,radius*2+4,174,'none',sea,10);
    s+=tr(cx,held?-23:14,mark('card',face,{kind:kind??'none',tier,cost,state:held?'held':dear?'dear':'ready'}));
  });
  return s;
}

/** Where a figure of a composed fight stands on the overlay: its x, the top of its head and its feet, in the overlay's units. */
export type Placed = { readonly x: number; readonly top: number; readonly foot: number };
/** The overlay's page for a stage of this aspect: 768 high up to 16:10, 966 high wider than that, as `fight` draws it. */
export const overlayHeight = (aspect: number) => aspect>1.6?966:768;
/**
 * A composed fight's overlay, drawn over the stage: the top bar, the plates and intents, the line's read-out and the
 * hand. A pure function of what the fight shows and where its figures stand (Scuff first, then the foes in order).
 */
export function fightOverlay(f: FightState, W: number, H: number, at: readonly Placed[], pics: Record<string,string>) {
  const band=40, row=H-328;
  let overlay=bar(W,f);
  overlay+='<defs><linearGradient id="sill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#171b25" stop-opacity="0"/><stop offset=".46" stop-color="#171b25" stop-opacity=".91"/><stop offset="1" stop-color="#171b25"/></linearGradient></defs>';
  overlay+=rect(0,row-10,W,138,'url(#sill)');
  const held=f.hand.some(c=>c.held);
  [f.hero,...f.foes].forEach((g,i)=>{
    const {x,top,foot}=at[i]!;
    overlay+=plaque(g,x,row,Math.min(i?183:211,W*.156),Math.max(band+54,top),held);
    if(i && f.line.length) {
      // The near edge of each step, clear of a boot, trailing robe or hammer.
      const offset:Record<string,number>={trooper: -65, sergeant:-65, knight:-138, brute:-136,
        bailiff:-96, attendant:79, lord:-74, deep_attendant:79};
      const n=f.lands[i-1]!;
      const dx=(offset[g.key]??-74)*(H-240)/528;
      overlay+=tr(x+dx,Math.min(row-24,foot-8),mark('land',
        circle(0,0,19,ink)+circle(0,0,16,'#451c34',rose,2.4)+text(0,8,n,24,paper),{n}));
    }
  });
  return svg(W,H,overlay+tr(held ? (W>1300?153:132) : 0,H-219,lineReadout(W,f))+tr(0,H-200,hand(W,pics,f)));
}

// Exactly the same 5-unit stage as Cinema. The smaller print reserves
// 40px for the title strip and 200px for the hand. The camera crops only.
export function fight(s: Stage, act:number, mask:boolean, pics:Record<string,string>, bare=false) {
  const H=bare?768:overlayHeight(s.aspect), W=H*s.aspect, band=bare?0:40, sceneH=bare?H:H-240;
  const k=5/H, slots=levels[act-1]!, f=fights[act-1]!;
  if(!mask) ground(s,places[act-1]!);
  if(!bare) s.sea.setViewOffset(s.w,s.h*sceneH/H,0,-s.h*band/H,s.w,s.h);
  const at: Placed[] = [];
  [f.hero,...f.foes].forEach((g,i)=>{
    const [u,v]=slots[i]!, x=u*W, foot=band+v*sceneH;
    const height=sceneH*.329*heights[g.key]!;
    const X=(x-W/2)*k, Y=(H/2-foot)*k;
    const model=s.place(g.key,X,Y,height*k,i===0?(act===1?'grind':'roll'):'idle',i*1.27,0,false);
    if(!mask) shadow(s,X,Y,height*k,i?.76:.61);
    const crown=model.getObjectByName('crown')!;
    at.push({ x, foot, top: H/2-crown.getWorldPosition(new T.Vector3()).y/k-height*(g.key==='bailiff'?.218:.097) });
  });
  return mask||bare?'':fightOverlay(f,W,H,at,pics);
}

export function narration(s: Stage, intro: boolean) {
  const W = 768*s.aspect;
  let plate = rect(0, 651, W, 117, ink)+rect(0, 651, W, 2, gold)+rect(0, 657, W, 1, line);
  if (intro) {
    plate += text(W/2-64, 722, 'Everybody in this city is at war. Scuff would rather be skating.', 25, paper, 'Source Serif 4', .1, 'middle', 400);
  } else {
    plate += text(W/2-112, 700, 'SCUFF', 16, sea, mono, 2, 'end')+text(W/2-86, 701, 'Why is his wagon glowing?', 23, paper, 'Source Serif 4', 0, 'start', 400);
    plate += text(W/2-112, 737, 'WHEELS', 16, gold, mono, 2, 'end')+text(W/2-86, 738, "Velvet's sold him something.", 23, paper, 'Source Serif 4', 0, 'start', 400);
  }
  plate+=tr(W-92,712,mark('go-on',rect(-61,-21,122,42,'#334051','#8797a6',6)+
    scars(-56,-18,105,34,47,'#c0c5c130')+circle(-50,0,3,ink,pearl)+circle(50,0,3,ink,pearl)+
    text(0,8,'Continue',24,paper,titleFont,1)));
  return svg(W, 768, plate);
}
