import { random } from './palette.ts';

import type { Stage } from './stage.ts';
import { bar, runs, icon, mark, kindInk, trickNames, type TrickMark, circle, ink, text, rect, path, svg, tr, mono, titleFont, paper, gold, scars, sea } from './ui.ts';

// The zine is a field drawing. The print, water and pencil are different
// layers, so a lifted square can actually be punched through to the slate.
const chalk = '#e8dfc8', charcoal = '#171b21', amber = '#efcf8b', stamp = '#257766';
type Mark = 'fight' | 'hard' | 'stash' | 'rest' | 'shop' | 'boss' | 'here' | 'hole';
type Stop = [x: number, y: number, mark: Mark, spot?: string, face?: number];
const stops: Stop[] = [
  [.079, 358, 'fight', 'Stair'], [.162, 223, 'shop'], [.165, 509, 'stash'], [.267, 386, 'here'],
  [.351, 199, 'fight', 'Rail', 1], [.373, 383, 'stash'], [.346, 542, 'rest'],
  [.445, 292, 'hard', 'Stair rail', 2], [.444, 484, 'fight', 'Ramp'],
  [.561, 355, 'fight', 'Floor', 1],
  [.644, 232, 'hole'], [.644, 526, 'shop'],
  [.732, 316, 'hard', 'Rail', 2], [.731, 506, 'fight', 'Gap'],
  [.815, 212, 'rest'], [.815, 504, 'rest'], [.892, 363, 'boss']
];
const roads = [
  [0, 1], [1, 3], [0, 2], [2, 3], [3, 4], [3, 5], [3, 6], [4, 7], [5, 7], [5, 8], [6, 8], [7, 9], [8, 9],
  [9, 10], [10, 12], [9, 11], [9, 12], [11, 12], [11, 13], [12, 14], [12, 15], [13, 15], [14, 16], [15, 16]
] as const;

function rawEdge(x: number, y: number, w: number, h: number) {
  const r = random(3261);
  let d = '';
  for (const [x0, y0, dx, dy] of [[x, y, w, 0], [x+w, y, 0, h], [x+w, y+h, -w, 0], [x, y+h, 0, -h]] as const) {
    for (let i = 0; i<130; i++) {
      const a = i/130, n = r()*3.6+r()**15*8+Math.sin(a*41)*1.73;
      d += (d ? 'L' : 'M')+(x0+dx*a-Math.sign(dy)*n).toFixed(1)+' '+(y0+dy*a+Math.sign(dx)*n).toFixed(1);
    }
  }
  return d+'Z';
}
function scuff(mask: boolean) {
  const edge = mask ? 'white' : '#10191b', coat = mask ? 'white' : '#73e2c1', glint = mask ? 'white' : chalk;
  return path('M-31 7q8 6 15 6h34q9-1 14-6l-1 6-10 4h-43l-9-4Z', glint, edge, 2)+
    circle(-18, 20, 4, edge)+circle(18, 20, 4, edge)+
    path('M-10-22L-14-8L-19 7h10l5-18 14 4 8 17 9-1-10-25Z', edge, edge, 2)+
    path('M-19-20L-16-41l10-3 3 16Z', edge, edge, 4)+
    path('M-10-38L-14-15L8-13L11-31L25-19L28-24L13-40L0-46Z', coat, edge, 3)+
    path('M-5-35l-16 18M-8-38L9-17', 'none', edge, 4)+
    path('M2-51L15-51L17-46L15-45L14-41L10-40L4-44Z', glint, edge, 3)+
    path('M0-49Q0-61 10-59Q16-59 17-51Z', coat, edge, 3)+path('M10-47l4-1','none',edge,1.8);
}
function soldier(face: number, c: string) {
  const shape = face === 1 ? 'M-13-6Q-16-22 0-22Q16-22 13-6L8-3 6 6H-6L-9-3Z' :
    face === 2 ? 'M-12-10Q-10-24 0-24Q12-24 12-10L17 5Q0 9-17 5Z' :
    'M-17-7L-13-10Q-12-22 0-22Q12-22 13-10L17-7 11-6 7 4 0 8-8 4-11-6Z';
  return path(shape, c)+
    (face === 2 ? path('M-12-9L12-9V-5H-12Z', ink) :
      path('M-10-9L-2-6L-3-2L-9-4ZM10-9L2-6L3-2L9-4Z', ink))+
    (face === 1 ? path('M-4 1V6M0 1V6M4 1V6', 'none', ink, 2) :
      face === 0 ? path('M-15-10H14M-4 3H4', 'none', ink, 2) : '');
}
const assists:Record<string,readonly TrickMark[]> = {
  Stair:['flip'], Gap:['flip'], Rail:['grind'], Ramp:['spin'], Floor:['hands'],
  'Stair rail':['flip','grind']
};
const faces=['levy','dead','unbending'] as const;
function lifted(links:number) {
  let hole=rect(-27,-27,54,54,'#090c0e','#af9c74')+path('M-26 27V-27H27L19-19H-18V20Z','#07080a');
  for(let j=0;j<links;j++) hole+=tr(-3+Math.sin(j*.5)*5,-10-j*9,
    '<ellipse rx="'+(j%2?2.6:5.1)+'" ry="6.4" fill="none" stroke="'+(j%2?gold:chalk)+'" stroke-width="2.6"/>',1,j%2?22:-12);
  return hole;
}
function symbol(stop: Mark, c: string, spot?: string, face = 0) {
  if (stop === 'stash') return path('M-25-19H25V-14H21V15H17V-14H-17V15H-21V-14H-25Z',c)+
    rect(-14,-6,28,25,c,'none',3)+path('M-14 1H14M-8 2V18M8 2V18','none',charcoal,2.5)+rect(-3,-2,6,7,charcoal);
  if (stop === 'shop') {
    // Three-quarter view of a loose skate wheel, with its tread and bearing.
    let wheel=path('M-8-20L5-21C26-21 30 15 10 20L-6 21Z',c);
    for(let i=-2;i<=2;i++) wheel+=path('M9 '+(i*8)+'l11 -2','none',charcoal,2);
    return wheel+'<ellipse cx="-5" rx="16" ry="20" fill="'+charcoal+'" stroke="'+c+'" stroke-width="4"/>'+
      '<ellipse cx="-6" rx="6" ry="8" fill="none" stroke="'+c+'" stroke-width="4"/>';
  }
  if (stop === 'rest') return path('M-21-14L16-20L22-8L-16-4Z',c)+
    path('M-23 13Q-17 1-7 0L19 0Q31 6 17 16L-20 18Z', c)+path('M-8 1L-12 17M2 1L-2 16M13 1Q8 9 13 16', 'none', charcoal, 2.6);
  if (stop === 'boss') {
    let t = path('M-19 6V-14H-8V-24H10V-14H21V6ZM-18 9H19Q27 13 19 21H-19Q-27 14-18 9Z', c)+
      path('M-6-16L-35-25L-33-31L1-23Z', c)+path('M-15-8H16M-14 0H15M-12-12V6M13-13V5', 'none', ink, 2);
    for (let i = -2; i <= 2; i++) t += circle(i*8, 15, 2.76, ink);
    return t;
  }
  if(!spot) return tr(0,7,soldier(face,c));
  const kinds=assists[spot]!;
  return tr(-13.5,6,soldier(face,c),.78)+kinds.map((kind,i)=>
    mark('kind',icon(kind,14,kinds.length>1?i*23-11:0,kinds.length>1?10.7:12,kindInk[kind]),{kind})).join('');
}
// The river splits the city. The shoulders of the viaducts carry the
// route through a field of offices, church roofs and collapsed arcades.
function city(w:number) {
  const r=random(415);
  let print='';
  const soot='#222828',shadow='#191e23',lead='#393c38',light='#666258';
  function tower(x:number,y:number,tall:number,wide:number) {
    let b=path('M-24 0V-133L-16-147L0-234L16-147L24-133V0Z',soot,light,1.3);
    b+=path('M0 0V-233L16-147L24-133V0Z',shadow);
    for(const d of [-1,1]){
      b+=path('M'+d*19+' 0v-133l'+d*3+' -49 5 47V0Z',shadow,'#545145',1.4);
      for(let j=0;j<3;j++) b+=path('M'+d*21+' '+(-73+j*15)+'l'+d*27+' 41v28','none',lead,6);
    }
    b+=path('M-26-130H26M-25-122H25M-26-70H26M-26-61H26M0-233V-256','none',light,2);
    for(let j=-1;j<=1;j++) {
      const a=j*10;
      b+=path('M'+(a-3)+' -82v-24l3-9 3 9v24Z',j===0?'#918057':'#696657');
      b+=rect(a-3,-52,5,50,shadow);
    }
    for(let i=0;i<17;i++)b+=path('M0 '+(-207+4*i)+'l'+(5+i*.63)+' 4','none','#8f805d5d',1.3);
    return tr(x,y,'<g transform="scale('+wide/50+' '+tall/234+')">'+b+'</g>');
  }
  for(let i=0;i<90;i++) {
    const x=22+r()*w,y=135+r()*484,h=23+r()*57;
    print+=tr(x,y,path('M-31 0V-40L-7-'+h+'L25-'+h+'L39-31V0Z',lead,'#504f47',1)+
      path('M-31 0V-40L7-45L39-31V0Z',soot)+path('M-24-7V-34M-14-7V-34M-4-7V-34M6-7V-34','none','#3d403b',3));
  }
  for(const [u,y,h,z] of [[.129,466,281,52],[.234,323,276,56],[.392,362,239,54],[.254,622,198,43],[.557,359,263,44],
    [.602,603,186,52],[.707,245,184,41],[.765,609,239,59],[.892,394,259,49]] as const) {
    const x=w*u;
    print+=path('M'+(x-z)+' '+y+'v-'+h*.41+'l'+z+' -76 '+z+' 76V'+y+'Z',soot,light,1);
    print+=path('M'+x+' '+(y-h*.41-76)+'v76h'+z+'Z','#555443');
    for(let j=-2;j<=2;j++)print+=tr(x+j*z*.28,y,path('M-5 0v-59l5-19 5 19V0Z',shadow,'#535248',1.4));
    print+=tower(x-z,y,h,z*.74)+tower(x+z,y,h*1.24,z*.85);
  }
  const river='M'+(.499*w)+' 0q-46 131 4 270t-7 206t14 213';
  print+=path(river,'none','#131e24',69)+path(river,'none','#538abb',60)+path(river,'none','#154991',56);
  for(let i=0;i<8;i++) print+=tr(r()*51-25,r()*22-11,
    '<path d="'+river+'" fill="none" stroke="#95aaa825" stroke-width="1.3" stroke-dasharray="31 8 51 22"/>');
  const seam=w/2;
  print+=rect(seam-24,20,48,715,'url(#fold)');
  for(let y=83;y<621;y+=33) {
    print+=circle(seam-9,y,4,shadow)+circle(seam+9,y+2,4,shadow);
    print+=path('M'+(seam-10)+' '+y+'q10 -4 20 2','none','#afa586',2.2);
  }
  return '<g opacity=".545">'+print+'</g>';
}

function paperLeaf(w:number) {
  const edge=rawEdge(23,30,w-46,707);
  let p=`<defs>
  <linearGradient id="leaf" x1="0%" y1="0%" x2="14%" y2="100%">
    <stop stop-color="#554744"/><stop offset=".36" stop-color="#4c4b43"/>
    <stop offset=".84" stop-color="#393e3a"/><stop offset="1" stop-color="#272c2b"/>
  </linearGradient>
  <radialGradient id="guns" cx="30%" cy="0%" r="69%">
    <stop stop-color="#f53a91" stop-opacity=".49"/><stop offset=".65" stop-color="#cd4985" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="fold">
    <stop stop-color="#0f1219" stop-opacity="0"/><stop offset=".53" stop-color="#0e1013"/>
    <stop offset=".66" stop-color="#f3e6cd" stop-opacity=".18"/><stop offset="1" stop-color="#0f1219" stop-opacity="0"/>
  </linearGradient>
  <filter id="paperNoise"><feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="4" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
  <filter id="pencil"><feTurbulence type="fractalNoise" baseFrequency=".073" numOctaves="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter>
  <clipPath id="cut"><path d="${edge}"/></clipPath>
  <clipPath id="survey"><rect x="22" y="39" width="${w-44}" height="577"/></clipPath>
  </defs>`;
  p+=rect(0,0,w,768,'#101419')+tr(-6,9,path(edge,'#2b2723'))+tr(5,-5,path(edge,'#584b3e'));
  p+='<g clip-path="url(#cut)">'+rect(0,0,w,768,'url(#leaf)')+'<g clip-path="url(#survey)">'+city(w)+'</g>';
  const r=random(157);
  for(const [u,y,a] of [[.095,468,17],[.577,140,32],[.912,567,24]] as const){
    const x=w*u;
    p+=circle(x,y,a,'#20141039','#1b120f75',5)+circle(x-2,y-3,a+6,'none','#a694613e',2);
    for(let j=0;j<24;j++)p+=circle(x+r()*a,y+r()*a,.6+r()**4*7,'#130f1046');
  }
  p+=scars(30,47,w-60,680,1369,'#c2b38b22')+rect(0,0,w,765,'url(#guns)');
  p+=path(edge,'none','#321b1688',38)+path(edge,'none','#150f11',18)+path(edge,'none','#080a0d',7);
  p+='<rect width="100%" height="100%" filter="url(#paperNoise)" opacity=".093"/></g>';
  return p;
}

function strongbox(mask:boolean) {
  const metal=mask?'white':'#677887', soot=mask?'white':'#151b20', wear=mask?'white':chalk;
  let a=path('M-54 25V-28H-26V-47H22V-28H54V25Z',metal,soot,5)+
    path('M-8-35L-73-57L-77-45L-8-29Z',soot,wear,2)+rect(-62,14,124,36,soot,wear,12);
  a+=rect(-52,-24,104,37,soot,'none',3);
  for(let i=-2;i<=2;i++)a+=circle(i*23,32,9,metal,wear,1.6)+circle(i*23,32,3,soot)+rect(i*21-2,-23,4,36,metal);
  a+=path('M-52-17H52M-52 5H52M-62-53L-66-41M-57-51L-61-39M-52-49L-56-37','none',wear,2);
  return a+rect(-11,-18,22,24,wear,soot,4)+circle(0,-9,4,soot)+rect(-2,-7,4,8,soot);
}

export function mapPage(s:Stage,mask:boolean) {
  const w=768*s.aspect,r=random(529);
  const x=(i:number)=>w*stops[i]![0],y=(i:number)=>stops[i]![1];
  const underBar=(body:string)=>tr(w*20/768,40,body,728/768);
  if (mask) {
    // A subpixel stroke on the tracks can antialias even with crispEdges.
    // Threshold coverage after both stamps have been scaled to the page.
    const cut = '<defs><filter id="cut"><feComponentTransfer><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer></filter></defs>';
    return svg(w,768,cut+'<g filter="url(#cut)">'+underBar(tr(x(3),y(3),scuff(true),1.21)+tr(x(16),y(16),strongbox(true),.95))+'</g>');
  }
  let html=paperLeaf(w);
  html+=tr(55,61,path('M-2-5H209L198 64L-5 69Z','#131a20de')+text(9,34,'HOLY GROUND',39,paper,titleFont,2,'start')+
    text(10,57,'ACT 1 / THE CITY',15,gold,mono,1.5,'start'),1,-3);
  html+=tr(w-66,85,rect(-174,-22,185,34,charcoal)+text(0,1,'CHOOSE A STOP',17,paper,mono,1,'end'));
  let marks='';
  html+='<g filter="url(#pencil)">';
  for(const [k,[a,b]] of roads.entries()){
    const u=x(a),v=y(a),dx=x(b)-u,dy=y(b)-v,L=Math.hypot(dx,dy);
    const shut=k<2||a===10||b===10,back=k===2||k===3;
    const line='M'+u+' '+v+'l'+dx+' '+dy;
    // The station houses sit on the arcades. Hatching across the steep
    // sections is the stair drawn tread by tread.
    html+=path(line+'v37l'+(-dx)+' '+(-dy)+'Z','#303334');
    const n=Math.ceil(dx/33);
    for(let j=0;j<n;j++){
      const xx=u+dx*j/n,yy=v+dy*j/n;
      html+=path('M'+xx+' '+(yy+33)+'v-19l'+dx/n*.43+' '+(dy/n*.43-9)+'l'+dx/n*.57+' '+(dy/n*.57+9)+'v18','none','#3e413c',4);
    }
    html+=path(line,'none','#373736',26)+path(line,'none','#584628',23)+path(line,'none',back?'#15594e':'#50422c',18);
    let joins='';
    for(let j=12;j<L;j+=Math.abs(dy)>110?10:26)joins+='M'+j+' -10v20';
    html+=tr(u,v,path(joins,'none','#29272353',2),1,Math.atan2(dy,dx)*180/Math.PI);
    marks+=back?path(line,'none','#57edbf',5.7):
      `<path d="${line}" fill="none" stroke="${shut?'#858078':a===3?amber:'#998f77'}" stroke-width="3.1" stroke-dasharray=".3 14"/>`;
    if(shut) {
      for(let j=0;j<7;j++){
        const t=.21+j*.09,x0=u+dx*t,y0=v+dy*t;
        marks+=path('M'+(x0-15)+' '+(y0+6)+'l'+(28+r()*12)+' '+(-16+r()*12),'none','#100f11',3.5);
      }
    }
  }
  html+='<g stroke-linecap="round">'+marks+'</g></g>';
  for(const [i,[,yy,kind,spot,face]] of stops.entries()){
    const next=i>=4&&i<=6, c=next?amber:i===0||i===2?sea:chalk;
    let drawing='';
    if(kind==='hole'){
      drawing=mark('symbol',lifted(14));
    }else if(kind==='here'){
      drawing=circle(0,-9,50,stamp,sea,3)+mark('symbol',tr(0,0,scuff(false),1.21))+
        rect(-41,32,82,21,sea)+text(0,49,'SCUFF',16,ink,mono,1.5);
    }else if(kind==='boss'){
      drawing=path('M-61-18L-45-61H40L66-21V39L39 68H-45L-68 36Z','#877347',gold,2)+
        mark('symbol',tr(0,0,strongbox(false),.95))+rect(-57,57,114,32,charcoal)+text(0,81,'PAY WAGON',24,gold,titleFont,1.5);
    }else{
      drawing=circle(0,0,27,charcoal,next?gold:'#565446',kind==='hard'?1.35:.75);
      if(kind==='hard')drawing+=circle(0,0,31,'none',gold,2.6);
      if(next)drawing+=path('M-8-43H8L0-32Z',amber);
      drawing+=mark('symbol',tr(0,0,symbol(kind,c,spot,face),.81));
      const label=spot||kind[0]!.toUpperCase()+kind.slice(1);
      const half=spot==='Stair rail'?35:27;
      drawing+=rect(-half,27,2*half,22,'#22282aef')+text(0,45,label,19,c,titleFont,.64);
      if(i===1) drawing+=path('M-33 25L29-21M-33-17L25 24','none','#0e1012',4);
    }
    const attrs=kind==='fight'||kind==='hard'?{kind,face:faces[face??0]!}:{kind};
    html+=tr(x(i),yy,mark('stop',drawing,attrs));
  }
  const key:Mark[]=['fight','hard','stash','rest','shop','boss','hole','here'];
  html+=path('M54 609H'+(w-54),'none','#5b594b',1.2);
  function entry(kind:string, at:number, y:number, picture:string, label:string){
    return tr(at*w,y,mark('key',picture+text(26,8,label,21,paper,titleFont,.6,'start'),{kind}));
  }
  key.forEach((kind,i)=>{
    const stampKey=kind==='hole'?tr(0,4,lifted(4),.55):
      kind==='here'?circle(0,0,20,stamp,sea)+tr(0,9,scuff(false),.46):
      tr(0,0,circle(0,0,29,ink,chalk,2)+(kind==='hard'?circle(0,0,35,'none',gold,3):'')+
        symbol(kind,chalk,undefined,kind==='hard'?2:0),.63);
    html+=entry(kind,.076+i*.117,643,stampKey,['Fight','Hard fight','Stash','Rest','Shop','Boss','Lifted','Scuff'][i]!);
  });
  faces.forEach((face,i)=>{
    html+=entry('face:'+face,.076+i*.16,695,circle(0,0,18,ink)+tr(0,6,soldier(i,chalk),.79),
      ['The Levy','The Attendants','The Unbending'][i]!);
  });
  (Object.keys(trickNames) as TrickMark[]).forEach((kind,i)=>{
    html+=entry(kind,.553+i*.102,695,mark('kind',icon(kind,0,0,12,kindInk[kind]),{kind}),trickNames[kind]);
  });
  return svg(w,768,rect(0,40,w,728,'#101419')+bar(w,runs.page)+underBar(html));
}
