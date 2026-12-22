import { symbols } from './signs.ts';
import * as T from 'three';
import { underSheet, ground, shadow, heights } from './pictures.ts';
import type { Stage } from './stage.ts';
import { places } from './world.ts';
import { levels } from './terraces.ts';
import { random, type Step } from './palette.ts';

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
  ...symbols,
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

// The plane of the deck is seen from just above the trucks. When it
// fills, stack the cuts along its length, keeping the total outside it.
export function debtBoard(kinds:readonly TrickMark[], tag=true) {
  const step=Math.min(19,34/Math.max(1,kinds.length-1));
  const deck=path('M-26-10L-17-7H17L26-10L26 3L17 8H-17L-26 3Z','#302d42',pearl,1.5)+
    circle(-14,11,2.6,pearl)+circle(14,11,2.6,pearl);
  return deck+kinds.map((kind,i)=>{
    const crowded=kinds.length>4;
    const cut=tr((i-(kinds.length-1)/2)*step,crowded?(i%2?3:-5):-1,
      path(icons[kind]!,pitch,violet,crowded?2.9:2.25),crowded?.345:kinds.length>2?.46:.62);
    return tag?mark('debt',cut,{kind}):cut;
  }).join('');
}

export function bar(w:number, f:FightState|RunState) {
  const act=f.act, space=w-1024, gods=[...new Set(f.gifts)];
  const full=act===4||gods.length===4||gods.length<f.gifts.length;
  const spot=(act===4?209:act===1&&'where' in f?203:219)+space*.32;
  const status=(full?416:455)+space*.6;
  const gap=space*.4/7;
  const place='where' in f?f.where:f.spot;
  const hero='hero' in f?f.hero:f;
  const narrow=act===4 && w<1300;
  const gifts=gods.map((kind,i)=>{
    const n=f.gifts.filter(g=>g===kind).length;
    const symbol=godMark(kind)+(n>1?text(19,8,n,19,violet):'');
    return tr((full?305+45*i:332+33*i)+5*gap,0,mark('gift',symbol,{kind,n}),narrow?.89:1);
  }).join('');
  const x=(i:number,wide:number,tight:number)=>i*gap+(full?tight:wide);
  return rect(0,0,w,40,ink)+rect(0,39,w,1,gold)+path('M0 0H76L62 40H0Z','#514276')+
    text(34,28,'ACT '+act,22,gold,titleFont,1)+
    text(86,28,['HOLY GROUND',"NO MAN’S LAND",'THE DEEP END','PRIVATE COLLECTION'][act-1]!,
      narrow?19:22,paper,titleFont,narrow?.16:1,'start')+
    mark('spot',text(spot,26,place,narrow?18:17,pearl,narrow?titleFont:mono,narrow?.08:.4,'start')+
      ('spotKinds' in f?f.spotKinds.map((k,i)=>mark('spot-kind',
        icon(k,spot+(narrow?86+30*i:place.length*10.6+23+31*i),20,narrow?9:11,kindInk[k]),{kind:k})).join(''):''))+
    tr(status,20,icon('heart',0,0,10,sea)+text(44,8,hero.hp+' / '+hero.max,22)+
      icon('coin',x(1,96,87),0,10,gold)+text(x(1,119,109),8,f.coin,22)+
      icon('can',x(2,151,140),0,11,pearl)+text(x(2,171,155),6,'–',20,pearl)+
      mark('parts',icon('parts',x(3,201,179),0,10,gold)+text(x(3,222,197),8,f.parts.length,22),{n:f.parts.length})+
      mark('debts',tr(x(4,264,239),0,debtBoard(f.debts),narrow?.94:1)+text(x(4,304,279),8,f.debts.length,22,violet),{n:f.debts.length})+
      gifts+icon('cards',x(6,429,479),0,10,pearl)+text(x(6,453,495),8,f.deck,22))+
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
  /** A Bailiff's alone: the god whose debt he comes for, by its kind, whose sign he wears on his blade (story 6.5). */
  readonly owed?: TrickMark;
};
/** A card of the composed hand: its name, picture key, cost, rule, tier (0 to 2), and whether it is held up. */
export type HandCard = { readonly title: string; readonly key: string; readonly cost: number; readonly rule: string; readonly tier: 0 | 1 | 2; readonly held?: boolean };
/**
 * What one composed fight shows, as the pack would hand it (every number a stand-in for the pack's): the act and the
 * spot (with the kinds of trick it helps), Scuff and the foes, the open line in play order with its worth and Grip, what
 * landing it deals each foe (in the foes' order), the energy left, the top bar's counts, the gifts she holds (the
 * story's blessings, each by its god's kind, in the order taken: a god may give more than one, and a run holds eight
 * at most, LN612, LN624), the debts she owes (each by the kind of the god owed: a crack in her board in the shape of
 * that god's sign, story 3.3), the feat that lets the next debt go in this act by the screen's name for it, with how
 * many more tricks the line needs to land it (LN611, LN615), and the hand. `also` is a second control beside the
 * landing, where the fight offers one (the Last Park's, the bible's `fight/redeem`).
 */
export type FightState = {
  readonly act: 1 | 2 | 3 | 4;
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
  readonly debts: readonly TrickMark[];
  readonly feat: { readonly name: string; readonly more: number };
  readonly also?: string;
  readonly parts: readonly string[];
  readonly hand: readonly HandCard[];
};

const foe = (key: string, enemy: string, name: string, height: number, hp: number, max: number, block: number,
  chips: readonly Chip[], move: string | null, intent: readonly Part[], owed?: TrickMark): Fighter =>
  ({ key, enemy, name, height, hp, max, block, chips, move, intent, ...(owed === undefined ? {} : { owed }) });
const scuffAt = (hp: number, max: number, block: number): Fighter =>
  ({ key:'hero', enemy:null, name:'Scuff', height:1, hp, max, block, chips:[['ride',2]], move:null, intent:[] });
const kickflip: HandCard = {title:'Kickflip',key:'flip',cost:1,rule:'Line +7',tier:0};
const fifty: HandCard = {title:'50-50',key:'grind',cost:1,rule:'+4  /  Block 4',tier:0};
const melon: HandCard = {title:'Melon',key:'grab',cost:1,rule:'+3 / Grip 1 / Draw 1',tier:0};
const spin: HandCard = {title:'540',key:'spin',cost:2,rule:'+5  /  Spin',tier:2};
const ollie: HandCard = {title:'Ollie',key:'pop',cost:1,rule:'Line +6',tier:0};
/**
 * The composed fights of Acts 1 to 3, one an act: every foe and move the pack's. Act 4's is `lastPark`. T4 r4 (unit
 * client, 2026-12-20): the closing-in hit is the line's own count since T4 r4, no foe's status, and Rattled and Slowed
 * are gone with round 2's rules, so no foe wears them; the Bailiffs are the pack's one a god and the rails' ones.
 */
export const fights: readonly FightState[] = [
  { act:1, spot:'The Holy Stair', spotKinds:['flip'], hero:scuffAt(54,65,7),
    line:['spin','flip','grind','hands'], worth:19, grip:1, lands:[19,16,7],
    energy:1, coin:36, deck:14, draw:4, discard:3, gifts:['spin'], debts:['spin'], feat:{name:'Hat Trick',more:0}, parts:['slate_grip_tape'],
    hand:[kickflip,{title:'Pressure Flip',key:'flip',cost:1,rule:'+5 / Rattle a foe',tier:1,held:true},fifty,spin,melon],
    foes:[
      foe('trooper','trooper','Trooper',1.2,9,13,0,[],'trooper_1',[['sword',11]]),
      foe('sergeant','sergeant','Sergeant',1.2,28,28,3,[],'sergeant_0',[['sword',11],['sack',null]]),
      foe('knight','knight','Unbending',1.5,40,40,12,[],'knight_0',[['shield',12],['sword',8]])] },
  { act:2, spot:'Crater Rim', spotKinds:['spin'], hero:scuffAt(47,65,0),
    line:['spin','spin','flip','spin','grind'], worth:23, grip:0, lands:[23,18],
    energy:2, coin:61, deck:17, draw:6, discard:5, gifts:['spin','grind'], debts:['spin','grind'], feat:{name:'4x4',more:2}, parts:['slate_grip_tape','trench_wheels'],
    hand:[kickflip,fifty,spin,ollie,melon],
    foes:[
      foe('brute','brute','Greedygut',1.5,28,36,0,[],'brute_1',[['sword',14],['jaw',null]]),
      foe('bailiff','bailiff_spin','Bailiff',1.35,25,32,5,[['dues',2]],'bailiff_spin_0',[['sword',10]],'spin')] },
  { act:3, spot:'The Coping', spotKinds:['grind','flip'], hero:scuffAt(39,72,9),
    line:['grind','grind','flip','hands','grind'], worth:24, grip:1, lands:[24,18,24],
    energy:2, coin:88, deck:21, draw:5, discard:8, gifts:['spin','grind','flip'], debts:['grind'], feat:{name:"Emperor's Own Groove",more:11},
    parts:['slate_grip_tape','trench_wheels','wire_pads'],
    hand:[kickflip,{...fifty,title:'50-50+',rule:'+6  /  Block 6',tier:1},melon,spin,ollie],
    foes:[
      foe('attendant','attendant','Attendant',1.5,17,21,0,[],'attendant_0',[['sword',8],['polish',1]]),
      foe('lord','lord','Lord Alabaster',1.5,116,125,6,[],'lord_0',[['shield',9],['sword',13]]),
      foe('deep_attendant','deep_attendant','Gallery Attendant',1.5,21,40,0,[],'deep_attendant_1',[['sword',12],['rope',1]])] },
];
/**
 * The four dark gods by their kinds of trick, as the story names them (synthesis 3.2; the bible's `gods`): the name a
 * blessing shows beside its god's mark wherever it is offered. A stand-in for the bible's string, as every number here
 * is a stand-in for the pack's; client/test/vigil.test.tsx holds the two together.
 */
export const godNames = { spin:'the Carver', grind:'the Scab', flip:'the Kick', hands:'the Catch' } as const;
/** Each act's god, who makes its offers (story 3.2): the Carver in the city, the Kick on the front, the Scab in the dome, the Catch at Velvet's door. */
export const actGods = ['spin','flip','grind','hands'] as const;
const each = (kinds: readonly ('flip'|'spin'|'grind'|'hands')[], n: number) => kinds.flatMap(k => Array.from({ length: n }, () => k));
/**
 * Act 4's composed fight, the Last Park, at the moment the secret opens (story 7.4; LN614, LN620 to LN622): Velvet
 * hangs at 1 health, the Bailiffs sit along the rails on her account, Scuff holds all eight blessings and owes for
 * none, the line holds eight of every kind (the 8x4), and Skate with her stands beside the landing. The rules of this
 * fight are not built: Velvet is no foe of the pack yet and shows no intent, and every number is a stand-in. The
 * Bailiffs here come on Velvet's account, so they wear the sign of her god, the Catch.
 */
export const lastPark: FightState = {
  act:4, spot:'The Last Park', spotKinds:['flip','spin','grind','hands'], hero:{...scuffAt(58,80,6),chips:[['ride',3]]},
  line:each(['spin','grind','flip','hands'],8), worth:212, grip:8, lands:[212,212,212],
  energy:1, coin:143, deck:34, draw:2, discard:27,
  gifts:['spin','flip','flip','grind','spin','hands','grind','hands'], debts:[], feat:{name:'8x4',more:0}, also:'Skate with her',
  parts:['slate_grip_tape','trench_wheels','wire_pads','brass_kicktail','marble_bearings','hook_bearings'],
  hand:[kickflip,fifty,melon,spin,ollie],
  foes:[
    { key:'velvet', enemy:null, name:'Velvet', height:1.3, hp:1, max:12, block:0, chips:[], move:null, intent:[] },
    foe('bailiff','rails_bailiff','Bailiff',1.35,14,14,0,[['dues',3]],'rails_bailiff_0',[['sword',9]],'hands'),
    foe('bailiff','rails_bailiff','Bailiff',1.35,14,14,0,[['dues',3]],'rails_bailiff_0',[['sword',9]],'hands')] };
/**
 * What the top bar shows on a screen that is no fight (screens.json, Top bar: every screen): the act, where she is, her
 * health, coin, the deck, the board parts, the gifts she holds and what she owes, as `FightState` has them.
 */
export type RunState = Pick<FightState, 'act' | 'coin' | 'deck' | 'gifts' | 'debts' | 'parts'> & { readonly where: string; readonly hp: number; readonly max: number };
/** The run as the three composed pages that are no fight show it: the home after the first fight, the run page of Act 1, and the pump room before the last fight. */
export const runs: { readonly home: RunState; readonly page: RunState; readonly rest: RunState } = {
  home: { act:1, where:'Under the Oldest Rail', hp:58, max:65, coin:21, deck:10, gifts:[], debts:[], parts:[] },
  page: { act:1, where:'The Zine', hp:54, max:65, coin:36, deck:14, gifts:['spin'], debts:['spin'], parts:['slate_grip_tape'] },
  rest: { act:4, where:'The Pump Room', hp:80, max:80, coin:143, deck:34, gifts:lastPark.gifts.slice(0,6), debts:['flip','hands'],
    parts:lastPark.parts },
};
/** One blessing held out at an offer: its god's kind, and the pack's name for the gift and what it gives (stand-ins: which gift is which god's is the rules'). */
export type Blessing = { readonly kind: TrickMark; readonly name: string; readonly gives: string };
/**
 * An offer of the dark gods as a composed screen shows it (story 3.3, 6.5): the act, its place, the act's god, who
 * makes the offer from the dark, that god's line (the bible's `gods/offer/act-<n>`, in the gods' lower case, naming no
 * price), and the blessings held out, each its own god's.
 */
export type Offer = { readonly act: 1 | 2 | 3 | 4; readonly place: string; readonly god: TrickMark; readonly line: string; readonly blessings: readonly Blessing[] };
/** The two offers the look composes: the wrapped thing in the stash at Act 1's home, and the last two at Act 4's Rest, the pump room (LN614). */
export const offers: { readonly home: Offer; readonly last: Offer } = {
  home: { act:1, place:'Under the Oldest Rail', god:'spin', line:"they hurt you. wouldn't you like to hurt them back?",
    blessings:[{ kind:'spin', name:'Speed', gives:'1 more energy every turn.' }] },
  last: { act:4, place:'The Pump Room', god:'hands', line:'everybody who got this far said yes.',
    blessings:[{ kind:'grind', name:'Nerve', gives:'5 Block at the start of each turn.' }, { kind:'hands', name:'Grip', gives:'Every new line starts with 1 Hold.' }] },
};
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
export function lineReadout(w:number, f: Pick<FightState,'line'|'worth'|'grip'> & Partial<Pick<FightState,'act'|'feat'>>, step:Step='asked') {
  const of=f.act===4?8:4;
  // When a short line lands its feat, let the unused slots recede.
  // Beyond keeps the stronger ticks against its darker print.
  const quiet=step==='asked' && w<=1300 && of===4 && f.feat?.more===0;
  const empty=quiet?'#28303e':'#343d4c';
  const counts=(Object.keys(trickNames) as TrickMark[]).map((kind,i)=>{
    const count=f.line.filter(k=>k===kind).length;
    const pips=Array.from({length:of},(_,j)=>rect(16+(j%4)*9,of===4?-6:j<4?-10:1,6,of===4?12:9,
      j<count?kindInk[kind]:empty)).join('');
    return mark('kind',tr(-116+i*68,0,icon(kind,0,0,11,kindInk[kind])+pips),{kind,count,of});
  }).join('');
  let feat='', width=0;
  if(f.feat) {
    const {name,more}=f.feat, lit=more===0;
    const title=name.length>10?167:name.length>4?80:47;
    width=title+(lit?14:93);
    // At the smaller scale of the wide layout give the light more
    // room to fall off. Only the fill diffuses, never the title.
    const blur=w>1300?5.8:3.6;
    const plate=rect(228,-16,width-5,32,lit?violet:'#32374a','none',4);
    const badge=lit?'<defs><filter id="watch" x="-25%" y="-50%" width="150%" height="200%"><feGaussianBlur stdDeviation="'+blur+'"/></filter></defs>'+
      '<g filter="url(#watch)">'+plate+'</g>':plate;
    const label=text(228+(lit?width-5:title)/2,8,name,23,lit?pitch:paper,titleFont,.55);
    const needed=lit?'':text(228+title+16,8,more,23,paper)+
      text(228+title+36,5,'more',16,pearl,mono,0,'start');
    feat=mark('feat',badge+label+needed,{name,more});
  }
  return tr(w*.5-width/2,0,mark('line',rect(-238,-17,388,34,'#171c27')+text(-211,7,'LINE',17,gold,mono,.4)+
    icon('sword',-177,0,10,paper)+text(-151,8,f.worth,23)+counts+
    mark('grip',rect(153,-15,69,30,'#563e28',quiet?'#644a32':'#987849',4)+icon('grip',173,0,11,'#efd983')+
      text(201,8,f.grip,23),{n:f.grip})+feat));
}

function hand(w: number, pics: Record<string, string>, f: FightState) {
  let s = rect(0, 0, w, 201, ink)+rect(0, 0, w, 2, '#30333e');
  s += scars(10, 8, w-10, 192, 621, '#cdc6da27');
  s += energy(f.energy)+kicktail(w,f.line.length>0);
  if(f.also) s+=mark('also',tr(w-110,7,
    rect(-92,-20,184,39,'#302940',violet,6)+circle(-78,0,3,ink,pearl)+circle(78,0,3,ink,pearl)+
    text(0,8,f.also,24,paper,titleFont,.8)));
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
export function fightOverlay(f: FightState, W: number, H: number, at: readonly Placed[], pics: Record<string,string>, step:Step='asked') {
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
        velvet:-91, bailiff:-96, attendant:79, lord:-74, deep_attendant:79};
      const n=f.lands[i-1]!;
      const dx=(f.act===4 && g.key==='bailiff' ? -72 : offset[g.key]??-74)*(H-240)/528;
      overlay+=tr(x+dx,Math.min(row-24,foot-8+(f.act===4&&g.key==='bailiff'?31:0)),mark('land',
        circle(0,0,n>99?23:19,ink)+circle(0,0,n>99?20:16,'#451c34',rose,2.4)+text(0,8,n,24,paper),{n}));
    }
  });
  return svg(W,H,overlay+tr(held ? (W>1300?221:198) : 0,H-219,lineReadout(W,f,step))+tr(0,H-200,hand(W,pics,f)));
}

// Exactly the same 5-unit stage as Cinema. The smaller print reserves
// 40px for the title strip and 200px for the hand. The camera crops only.
export function fight(s: Stage, act:number, mask:boolean, pics:Record<string,string>, bare=false) {
  const H=bare?768:overlayHeight(s.aspect), W=H*s.aspect, band=bare?0:40, sceneH=bare?H:H-240;
  const k=5/H, slots=levels[act-1]!, f=act===4?lastPark:fights[act-1]!;
  // The drop ships cross the front in the opening, before the fight.
  const place=act===4?'last-park':act===2?'fight/no-mans-land':places[act-1]!;
  const world=mask ? undefined : ground(s,place,W/sceneH);
  if(!bare) s.sea.setViewOffset(s.w,s.h*sceneH/H,0,-s.h*band/H,s.w,s.h);
  const at: Placed[] = [];
  [f.hero,...f.foes].forEach((g,i)=>{
    const [u,v]=slots[i]!, x=u*W, foot=band+v*sceneH;
    // The two rear rails sit behind the flat where Velvet hangs.
    const height=sceneH*.329*heights[g.key]!*(act===4&&i>1?.86:1);
    const X=(x-W/2)*k, Y=(H/2-foot)*k;
    const move=i===0?(act===1?'grind':'roll'):act===4?(g.key==='velvet'?'hang':'sit'):'idle';
    const gods=i===0?[...new Set(f.gifts)]:g.owed?[g.owed]:[];
    const model=s.place(g.key,X,Y,height*k,move,i*1.27,0,false,gods);
    if(!mask) {
      if(act===4) underSheet(model);
      if(act!==4||i<2) shadow(s,X,Y,height*k,i?.76:.61);
    }
    const crown=model.getObjectByName('crown')!;
    at.push({ x, foot, top: H/2-crown.getWorldPosition(new T.Vector3()).y/k-height*(g.key==='bailiff'?.218:.097) });
  });
  if(world && 'reflect' in world) world.reflect?.(s.actors,k*sceneH,k*(H/2-band-sceneH/2));
  return mask||bare?'':fightOverlay(f,W,H,at,pics,s.step);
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
