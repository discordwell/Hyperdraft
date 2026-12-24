import * as T from 'three';
import { canvas, group, mesh, rgb, soot } from './materials.ts';
import { random } from './palette.ts';
import { HAND } from './hand.ts';

// Both opens use a 1500 by 850 spread. The spine is at 750 and the
// facing sheets are sewn together. All marks bend with the paper.
type Paper = CanvasRenderingContext2D;
/** The zine's three spreads the pictures show: the Deep End's pool, the road to it, and the last page she draws herself. */
type ZinePage = 'pool'|'road'|'last';
const graphite='#11151d', chalk='#f8f1cc', lead='#adaeaa', pen='#7ae1c7';

function stroke(c:Paper,d:string,ink:string,width=2) {
  c.strokeStyle=ink;
  c.lineWidth=width;
  c.stroke(new Path2D(d));
}
function wash(c:Paper,d:string,ink:string) {
  c.fillStyle=ink;
  c.fill(new Path2D(d));
}
function ring(c:Paper,x:number,y:number,w:number,h:number,ink:string,width:number) {
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,Math.PI*2);
  c.strokeStyle=ink;
  c.lineWidth=width;
  c.stroke();
}
function spot(c:Paper,x:number,y:number,w:number,h:number,ink:string) {
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,Math.PI*2);
  c.fillStyle=ink;
  c.fill();
}

// Pulpy fibre, thumb marks, dried rings and the narrow clean strip at
// each fore edge. The black edge has eaten through several pages at once.
function stock(c:Paper) {
  const r=random(3509);
  c.fillStyle='#575d65';
  c.fillRect(0,0,1500,850);
  for(let i=0;i<190;i++){
    const x=r()*1500,y=r()*850,a=10+r()**2*180;
    const bloom=c.createRadialGradient(x,y,0,x,y,a);
    bloom.addColorStop(0,i%2?'#b5ab872a':'#10151d4a');
    bloom.addColorStop(1,'#14182100');
    c.fillStyle=bloom;
    c.fillRect(x-a,y-a,a*2,a*2);
  }
  for(const [x,y,w] of [[124,671,130],[1373,430,104],[468,47,71],[991,844,221]] as const) {
    for(let k=0;k<7;k++) ring(c,x+r()*9,y+r()*9,w,w*.92,'#1d171514',1+r()*11);
    ring(c,x,y,w,w*.92,'#ddd3a444',2);
  }
  for(const [x,y,a,w] of [[0,0,0,1500],[1500,0,1.571,850],[1500,850,3.142,1500],[0,850,-1.571,850]] as const) {
    c.save(); c.translate(x,y); c.rotate(a);
    for(let j=0;j<4;j++){
      let d='M-5 -5';
      for(let i=-5;i<w+10;i+=2.7){
        const b=4+9*j+r()**8*21+Math.sin(i*.037)*5+9*Math.sin(i*.152)**2;
        d+='L'+i+' '+b;
      }
      wash(c,d+'V-5Z','#090b1165');
    }
    for(let j=0;j<1700;j++) spot(c,r()*w,8+109*r()**4,r()**5*3+.2,r()*2+.3,j%4?'#08080d6d':'#c9bc9c87');
    for(let j=0;j<22;j++) {
      const u=r()*w;
      stroke(c,'M'+u+' 15l'+(100*r()-50)+' '+(22+r()**3*109),'#15131780',1+r()*3);
    }
    c.restore();
  }
  for(let i=0;i<8900;i++){
    const x=r()*1500,y=r()*850;
    c.fillStyle=i%3?'#100f1859':'#efe5cc52';
    c.fillRect(x,y,1+r()**4*5,1+r()*1.7);
  }
}

// The shop's shorthand. Runs of quick joined strokes, then a line ruled
// under a figure, just far enough out of register to see the two hands.
function notes(c:Paper,x:number,y:number,w:number,n:number,dy:number,ink:string) {
  const r=random(1701+x+y);
  for(let i=0;i<n;i++) {
    const h=y+dy*i,u=x+r()*11, end=x+w*(.54+r()*.46);
    let dx=u, d='M'+u+' '+h;
    while(dx<end) {
      const up=dy*(.18+r()**2*.67);
      const a=dy*(.12+r()*.29);
      d+='q'+a+' '+(-up)+' '+(a*.63)+' '+(2-r()*3.97)+'l'+(a*.63)+' -1';
      dx+=a*1.26;
      if(r()<.15) {dx+=dy*.46;d+='M'+dx+' '+(h+r()*4);}
    }
    stroke(c,d,ink,dy*.094);
  }
}

// The dome in the shop's hand: blue inside, iron ribs run together at the top, two hoops round them and a kerb with its
// door. `x`, `y` the middle of its foot, `w` half as wide as it stands, `h` its height.
function ribs(c:Paper,x:number,y:number,w:number,h:number) {
  c.save(); c.translate(x,y);
  const over='M'+(-w)+' 0C'+(-w)+' '+(-h*.72)+' '+(-w*.52)+' '+(-h)+' 0 '+(-h)+'S'+w+' '+(-h*.72)+' '+w+' 0Z';
  wash(c,over,'#45679559');
  for(let i=-4;i<=4;i++) {
    const u=i/5*w;
    stroke(c,'M0 '+(-h)+'C'+(u*.62)+' '+(-h*.97)+' '+u+' '+(-h*.66)+' '+u+' 0',graphite,7);
    stroke(c,'M0 '+(-h)+'C'+(u*.62)+' '+(-h*.97)+' '+u+' '+(-h*.66)+' '+u+' 0','#a9b8c4',3);
  }
  for(const [k,v] of [[.36,.93],[.7,.68]] as const) {
    stroke(c,'M'+(-w*v)+' '+(-h*k)+'Q0 '+(-h*k+15)+' '+(w*v)+' '+(-h*k),graphite,7);
    stroke(c,'M'+(-w*v)+' '+(-h*k)+'Q0 '+(-h*k+15)+' '+(w*v)+' '+(-h*k),'#a9b8c4',3);
  }
  stroke(c,over,graphite,13); stroke(c,over,chalk,5.5);
  stroke(c,'M'+(-w-13)+' 4Q0 17 '+(w+13)+' 2',graphite,15); stroke(c,'M'+(-w-13)+' 4Q0 17 '+(w+13)+' 2',chalk,6);
  stroke(c,'M0 '+(-h)+'v-24M-17 '+(-h-12)+'h34',graphite,5);
  c.restore();
}

function poolDrawing(c:Paper) {
  const r=random(721);
  notes(c,86,136,536,6,32,'#e7e1bbba');
  notes(c,132,602,527,5,32,'#11151ce6');
  notes(c,865,693,521,3,24,'#ece2bf9d');
  // A plan, a ladder, two trial arcs and a broken pencilled section.
  ring(c,343,436,193,94,graphite,9);
  ring(c,344,437,178,80,lead,4);
  ring(c,342,435,161,67,graphite,4);
  for(let j=-3;j<=3;j++) stroke(c,'M'+(351+j*12)+' 320v61',graphite,3);
  stroke(c,'M94 434H591M341 300V570M221 498Q319 304 499 444L477 414M499 444l-41 2',pen,5);
  stroke(c,'M94 433Q228 564 457 480T640 382M456 480l-19 24',chalk,2.2);
  const deep='M815 235Q861 211 918 204Q1162 149 1429 229C1436 462 1321 592 1134 600C916 609 825 487 815 235Z';
  wash(c,deep,'#141b28');
  c.save();
  c.clip(new Path2D(deep));
  for(let i=0;i<330;i++){
    const x=800+r()*680,y=236+r()*416;
    stroke(c,'M'+x+' '+y+'l'+(-11-r()*28)+' '+(28+r()*57),'#b3c4b92d',1+r()*3);
  }
  wash(c,'M835 547Q961 418 1126 439Q1353 453 1416 571V661H831Z','#909aab87');
  for(let i=0;i<4;i++) {
    stroke(c,'M808 '+(198+i*18)+'Q1114 '+(84+i*18)+' 1431 '+(198+i*18),i%2?graphite:lead,6);
  }
  stroke(c,'M814 246C876 487 992 465 1118 475S1371 510 1433 238','#e1dabc72',4);
  c.restore();
  stroke(c,deep,chalk,7);
  stroke(c,'M789 208Q1104 98 1460 210M791 232H1461M797 213Q800 632 1141 620Q1440 614 1447 245',graphite,9);
  for(let j=0;j<4;j++) stroke(c,'M808 '+(196-j*12)+'Q1111 '+(93-j*8)+' 1454 '+(204-j*12),j%2?lead:graphite,4);
  // The dome its keeper has built over it: the same ribs the road's page ends at.
  ribs(c,1126,206,338,178);
  for(let j=0;j<6;j++) {
    const x=884+j*13;
    stroke(c,'M'+x+' 216l-8 12 8 82',lead,3);
  }
  stroke(c,'M799 257Q875 724 1283 551Q1386 498 1420 346l-40 54M1420 346l8 63',pen,8);
  stroke(c,'M821 239Q882 738 1311 540',pen,3.2);
  spot(c,1062,548,28,10,graphite);
  for(let i=0;i<15;i++) stroke(c,'M'+(816+i*12)+' 571l-36 39','#16171ab2',3);
}

// Rapid nib lettering. Capitals for the warning, joined lower case for
// her own name. Each stroke uses the same slanted hand with a fresh baseline.
function scrawl(c:Paper,word:string,x:number,y:number,h:number,a:number) {
  const r=random(x), cap=word==="DON'T", w=cap?5.3:3.65;
  c.save(); c.translate(x,y); c.rotate(a); c.scale(h/45,h/45);
  c.transform(1,0,cap?-.22:-.15,1,0,0);
  for(const ch of word) {
    const [advance,d]=HAND[ch]!;
    if(d) {
      c.save(); c.translate(0,r()*4); c.rotate((r()-.5)*.12);
      stroke(c,d,'#060814e6',w+4);
      stroke(c,d,cap?'#ffefca':'#ebe2bc',w);
      c.translate(-.93,.87); stroke(c,d,'#fff8d4b3',1.42);
      c.restore();
    }
    c.translate(advance+(cap?3:0),0);
  }
  c.restore();
}

/** A finger, or an arm: a line of joints, each as thick as it says, filled in one ink and `more` thicker all round. */
function limb(c:Paper,joints:readonly (readonly [number,number,number])[],ink:string,more:number) {
  c.fillStyle=ink;
  joints.forEach(([x,y,w],i)=>{
    c.beginPath(); c.arc(x,y,w+more,0,Math.PI*2); c.fill();
    if(!i) return;
    const [u,v,k]=joints[i-1]!, a=Math.atan2(y-v,x-u), dx=-Math.sin(a), dy=Math.cos(a);
    c.beginPath();
    c.moveTo(u+dx*(k+more),v+dy*(k+more)); c.lineTo(x+dx*(w+more),y+dy*(w+more));
    c.lineTo(x-dx*(w+more),y-dy*(w+more)); c.lineTo(u-dx*(k+more),v-dy*(k+more));
    c.fill();
  });
}

/**
 * Wheels's warning, in her hand: a long hand held out of the dark under the road, as the gods hold out theirs, and DON'T
 * over it. It is one hand and no sign of a trick: the signs a card wears for its kind mean the trick, and nothing else.
 */
function warning(c:Paper) {
  const r=random(1108);
  const arm=[[1420,900,92],[1322,812,64],[1236,738,43],[1160,686,60],[1090,662,64]] as const;
  const fingers=[
    [[1096,630,27],[1000,584,18],[1004,584,21],[916,560,14],[919,560,17],[866,520,10],[861,476,2]],
    [[1080,650,28],[966,622,19],[970,622,22],[870,611,15],[873,611,18],[812,574,10],[803,527,2]],
    [[1082,684,28],[968,680,19],[972,680,22],[872,686,15],[875,686,18],[808,655,10],[795,609,2]],
    [[1102,712,25],[1000,732,17],[1004,732,20],[914,752,13],[917,752,16],[858,730,9],[842,691,2]],
    [[1168,652,34],[1134,590,24],[1136,594,27],[1090,548,17],[1093,551,19],[1048,533,10],[1012,546,2]],
  ] as const;
  // The dark it comes out of.
  for(let j=0;j<1500;j++){
    const k=r(), x=1450-k*640+(r()-.5)*210, y=905-k*250+(r()-.5)*230;
    const size=.5+r()**5*(17-10*k);
    spot(c,x,y,size,size*(.6+r()*.7),'#080617a8');
  }
  for(const [ink,more,blur] of [['#af76ff',9,34],['#dab5ff',4.5,0],['#06040d',0,0]] as const) {
    c.save(); c.shadowColor='#9355e7'; c.shadowBlur=blur;
    for(const part of [arm,...fingers]) limb(c,part,ink,more);
    c.restore();
  }
  scrawl(c,"DON'T",868,690,122,-.13);
  stroke(c,'M852 738L1240 668L966 732','#eee1bfba',5);
}

function spires(c:Paper) {
  const r=random(212);
  for(let i=0;i<16;i++){
    const x=96+r()*217,h=319+r()*191;
    stroke(c,'M'+x+' 585V'+h,'#20263373',2+r()*8);
  }
  for(const [x,y,h,w] of [[100,574,135,14],[157,563,181,18],[248,582,207,21],[294,559,115,17],[129,610,112,15],[203,600,287,25],[253,617,111,13]] as const) {
    c.save(); c.translate(x,y); c.scale(w/23,h/227);
    const d='M-24 0V-111L-17-128L-2-224L14-134L22-116V0Z';
    wash(c,d,graphite);stroke(c,d,'#0f121b',6);
    wash(c,'M0-224L18-109V-4H1Z','#495662');
    stroke(c,'M-24-113H23M-22-106H23M-25-53H22M-23-29H21M-3-233V-130M-29-144L-27-11M23-143V-22',graphite,5);
    for(let j=-1;j<=1;j++) {
      stroke(c,'M'+j*11+' -59l1-39',lead,3);
      for(const side of [-1,1]) stroke(c,'M'+(side*20)+' '+(-64+j*12)+'l'+side*29+' 34v26',graphite,4);
    }
    c.restore();
  }
  wash(c,'M62 562L157 573L259 549L336 592L259 643L138 614Z','#151922d4');
  for(let i=0;i<60;i++){
    const x=54+r()*235,y=568+r()*47;
    stroke(c,'M'+x+' '+y+'l'+(12+r()*59)+' 21',i%7?'#11151bc7':'#989e9b84',2+r()*4);
  }
}

function roadDrawing(c:Paper) {
  const r=random(186);
  // Ghost roads, demolished blocks, switchbacks and a field of craters
  // under the one line Scuff is going to take.
  for(let i=0;i<286;i++){
    const x=10+r()*1480,y=r()*800;
    stroke(c,'M'+x+' '+y+'l'+(18+r()*126)+' '+(i%2?-38:43),i%3?'#1219264d':'#c5c7b434',1+r()*2);
  }
  for(let i=0;i<105;i++){
    const x=325+r()*821,y=244+r()*282;
    if(i%4===0) ring(c,x,y,r()*23+12,r()*7+4,'#23263196',3);
    else stroke(c,'M'+x+' '+y+'l19 -8 23 12 29 -11','#1e202ba1',1+r()*3);
  }
  notes(c,558,72,144,5,18,'#121824bf');
  notes(c,797,694,195,4,20,'#191c24b6');
  spires(c);
  // Zig-zag firestep and the wire strung above it.
  const trench='M498 256L551 281L575 254L647 293L673 259L786 315L818 286';
  stroke(c,trench,graphite,27); stroke(c,trench,'#999789',9);
  for(let j=0;j<35;j++){
    const x=510+8*j,y=222+Math.sin(j*.53)*13+j*1.39;
    stroke(c,'M'+x+' '+y+'l-21 -26m17 34l-5 21',graphite,2.5);
    ring(c,x,y,12,8,graphite,1.9);
  }
  for(let i=0;i<12;i++) {
    const x=557+r()*237, y=175+r()*44;
    stroke(c,'M'+x+' '+y+'l-42 -44m37 48l-57 -42','#1d2029b6',2.5);
  }
  // The end of the road: the pool, seen from above through the ribs of the dome that stands over it.
  spot(c,1303,284,116,29,graphite);
  spot(c,1303,281,106,25,'#8fb6cf');
  spot(c,1303,286,88,17,'#1b2c42');
  ribs(c,1303,316,146,146);
  const start='M216 598C295 539 363 566 337 495S283 402 403 390Q483 388 497 356';
  const road=start+'C569 291 728 469 831 467S1097 466 1133 386S1112 338 1176 328';
  stroke(c,road,graphite,32);
  stroke(c,road,'#b9b7a5',19);
  stroke(c,road,'#404650',11);
  stroke(c,start,'#185047',20);
  stroke(c,start,pen,9);
  stroke(c,'M206 588C308 535 347 568 324 489S277 391 401 383Q462 387 491 348',pen,2.7);
  for(const [x,y,a] of [[325,455,-2],[484,372,-.7],[732,443,.4],[1037,449,-.26],[1141,357,-1.47]] as const) {
    c.save();c.translate(x,y);c.rotate(a);
    stroke(c,'M-19 -19L6 0L-19 20',graphite,10);
    stroke(c,'M-19 -19L6 0L-19 20',x<500?pen:chalk,4);
    c.restore();
  }
  warning(c);
}

/**
 * The last page (story a4-page), blank until now: the Last Park seen from its lip in her own teal pen, her line round it,
 * her name, and the room left under it for whoever goes next. Nothing on it is in the shop's grey lead: nobody was here first.
 */
function lastDrawing(c:Paper) {
  const r=random(808);
  // Three bowls that open into one, each lip drawn twice, the way a quick hand goes round a curve.
  const lip='M214 262C330 168 548 176 664 214C742 238 806 236 878 206C1016 150 1258 168 1322 270C1378 366 1262 446 1120 452C1010 456 960 492 846 502C700 514 640 470 520 474C364 480 150 392 214 262Z';
  wash(c,lip,'#0e1722c4');
  c.save(); c.clip(new Path2D(lip));
  for(let i=0;i<260;i++) {
    const x=190+r()*1160,y=190+r()*330;
    stroke(c,'M'+x+' '+y+'q'+(8+r()*24)+' '+(20+r()*30)+' '+(34+r()*44)+' '+(18+r()*20),'#7ae1c72b',1+r()*2);
  }
  for(const [x,y,w,h] of [[438,352,168,74],[766,382,128,58],[1118,330,172,80]] as const)
    for(let k=0;k<4;k++) ring(c,x+r()*5,y+k*9,w-k*31,h-k*14,k===0?'#7ae1c7c9':'#7ae1c765',k===0?4:2.4);
  c.restore();
  stroke(c,lip,graphite,15); stroke(c,lip,pen,6.5);
  stroke(c,'M206 268C322 160 552 166 668 206C746 230 804 226 874 198C1020 140 1268 160 1332 266','#7ae1c794',2.8);
  // A flight of stairs with its rail, a ledge, a kicker: what she found under the sheet.
  for(let i=0;i<6;i++) stroke(c,'M'+(1262+i*15)+' '+(446+i*15)+'l-92 26',pen,3.6);
  stroke(c,'M1262 412L1366 512M1262 412v36M1366 512v38',pen,5);
  stroke(c,'M150 440l126 44v30l-126 -44ZM276 484l44 -26l-124 -42l-46 24',pen,4.4);
  stroke(c,'M560 566l92 -46v46Z',pen,4.4);
  // Her line: in off the ledge, down through all three, up the rail and out past the edge of the paper.
  const line='M96 402C188 372 256 246 372 306S470 446 596 392S706 296 808 372S962 446 1028 322S1212 216 1232 330S1218 452 1300 440S1398 350 1478 322';
  stroke(c,line,graphite,17); stroke(c,line,chalk,8.5); stroke(c,line,'#fffdec',3.6);
  for(const [x,y,a] of [[258,272,-.5],[676,336,-.55],[1010,360,-1],[1428,342,-.48]] as const) {
    c.save();c.translate(x,y);c.rotate(a);
    stroke(c,'M-17 -17L6 0L-17 18',graphite,11); stroke(c,'M-17 -17L6 0L-17 18',chalk,5);
    c.restore();
  }
  scrawl(c,'Scuff',196,604,104,-.055);
  stroke(c,'M188 716Q302 690 470 700',pen,5);
  // The room under it: a short rule for the next name, with nothing on it.
  stroke(c,'M866 716Q1040 700 1246 706','#7ae1c79c',4);
}

function print(page:ZinePage) {
  const c=canvas(3000,1700),r=random(497);
  c.scale(2,2); c.lineCap='round'; c.lineJoin='round';
  stock(c);
  ({road:roadDrawing,pool:poolDrawing,last:lastDrawing})[page](c);
  c.save();
  c.globalCompositeOperation='overlay';
  const grain=soot().image;
  for(const k of [712,324,199]){
    c.globalAlpha=.62;
    for(let y=0;y<850;y+=k)for(let x=0;x<1500;x+=k)c.drawImage(grain,x,y,k,k);
  }
  c.restore();
  for(let j=0;j<4200;j++){
    const x=r()*1500,y=r()*850;
    stroke(c,'M'+x+' '+y+'l'+(1+r()**9*41)+' '+(r()**3*8-4),j%3?'#08091652':'#f1f3d85e',r()*1.55+.25);
  }
  // Cool spill from the shop window. The small cone under the hanging lamp
  // just touches the far corner of the page.
  const lamp=page==='road'?c.createRadialGradient(217,154,51,662,315,1063):c.createRadialGradient(946,258,81,885,346,837);
  lamp.addColorStop(0,page==='road'?'#ffefc11f':'#ffefc131');
  lamp.addColorStop(.54,'#3b5a8308');
  lamp.addColorStop(.87,'#0a152451');
  lamp.addColorStop(1,'#090e1aa2');
  c.fillStyle=lamp;c.fillRect(0,0,1500,850);
  const fold=c.createLinearGradient(0,0,1500,0);
  for(const [u,ink] of [[0,'#000008cb'],[.032,'#15151c55'],[.09,'#35334300'],[.395,'#97abb411'],
    [.47,'#1f17272e'],[.498,'#00000af2'],[.503,'#030414d9'],[.52,'#25233568'],[.55,'#dad6b914'],
    [.93,'#1a1c2500'],[.98,'#0909175c'],[1,'#070710db']] as const) fold.addColorStop(u,ink);
  c.fillStyle=fold;c.fillRect(0,0,1500,850);
  for(const y of [89,381,721]) {
    for(const d of [-1,1]) spot(c,750+12*d,y,7,5,'#080917');
    stroke(c,'M738 '+y+'q14 12 24 0','#100d13',8);
    stroke(c,'M738 '+y+'q14 8 24 0','#b5ab8f',3.1);
  }
  return new T.CanvasTexture(c.canvas);
}

export function booklet(p:T.Object3D,page:ZinePage,width:number) {
  const book=group(p);
  book.scale.setScalar(width/1500);
  const randomEdge=random(424);
  for(let layer=11;layer>=0;layer--) {
    const sheet=new T.PlaneGeometry(1,1,126,32);
    const pos=sheet.getAttribute('position'),uv=sheet.getAttribute('uv');
    for(let i=0;i<pos.count;i++) {
      const u=uv.getX(i)*2-1, b=uv.getY(i)*2-1;
      const rise=Math.sin(Math.abs(u)**.54*2.92);
      const lift=rise*(page==='pool'?76:24);
      const fray=(randomEdge()**3-.23)*(layer?6:2);
      const x=u*(750+1.34*layer)+fray+Math.sin(b*4.7+layer)*4;
      const y=b*425+lift*.43-layer*3.22+fray+6*Math.sin(u*8+layer*.8);
      pos.setXYZ(i,x,y,lift-layer*4+Math.cos(4*b)*3);
    }
    const mat=layer?new T.MeshBasicMaterial({color:rgb([0x1d1c23,0x746f65,0x34333a,0x4d514b][layer%4]!)}):
      new T.MeshBasicMaterial({map:print(page)});
    mesh(book,mat,sheet);
  }
  return book;
}
