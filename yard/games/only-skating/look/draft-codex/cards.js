import {group,rod,hoop,box,disc,ball,lit,metal,signs,rand,palm} from './forge.js'
import {wheel,board,crack} from './riders.js'
import {photo,photograph,place,canvas} from './studio.js'
import {pen,tower,smoke,patina} from './air.js'

export const cards={
 ollie:['Ollie',1,'plain',0,'pop','#a7a87a'],
 kickflip:['Kickflip',1,'flip',1,'flip','#70aeae'],
 boardslide:['Boardslide',1,'grind',1,'grind','#ad945a'],
 tail_grab:['Tail Grab',1,'grab',1,'grab','#b27a73'],
 five_forty:['540',2,'spin',3,'spin','#909dc3'],
 borrowed_air:['Borrowed Air',1,'spin',2,'grab','#9986b7'],
 seven_twenty:['720',0,'spin',3,'land','#d2ad3e'],
 air:['Air',0,'gift',0,'hit','#9c77d9']
}
function bearing(g){
 for(let i=0;i<10;i++){
  let a=i*Math.PI/5
  ball(g,metal('silver'),.693*Math.sin(a),.693*Math.cos(a),0,.164)
 }
 for(let s of signs){
  for(const r of [.41,.968]){
   hoop(g,metal('brass'),0,0,.116*s,r,.115)
   hoop(g,metal('iron'),0,0,.179*s,r,.057)
  }
 }
}
export function part(id,size=448){
 return photograph(parent=>{
  const g=group(parent)
  if(id==='trench_wheels'){
   wheel(g,-.697,-.221,.205,1.104)
   wheel(g,.704,.478,-.829,.978).rotation.y=-.824
  }else if(id==='bell_metal_bearings')bearing(g)
  else{
   const b=board(g)
   b.rotation.z=.538;b.rotation.x=-1.056
   box(b,'enamel',-.384,-.081,.031,.528,.03,.228)
   box(b,'brass',.268,-.079,.031,.326,.042,.228)
  }
  return g
 },size,.468,.25)
}
export function relic(c,id){
 const p=part(id,c.canvas.height)
 const {width:w,height:h}=c.canvas
 const height=Math.min(.903*h,w*.889*p.h/p.w)
 place(c,p,w/2,(h+height*.976)/2,height,true)
}
// The gift is passed out of darkness. The chain has already caught a wheel.
function bargain(c,n){
 const {line,poly,glow,oval,rect,grad}=pen(c)
 rect(grad(0,500,'#090d13','#372d45','#110f20'),0,0,500,500)
 glow('#673899b2',242,227,234,175)
 // An elongated palm under the parcel, fingers hooked around it.
 c.save();c.translate(0,6)
 const p=photograph(parent=>{
  const g=group(parent)
  const q=palm(g,0xb3a39b,0,0,0,1,.058,1.44)
  q.rotation.z=-1.412;q.rotation.x=-1.077;q.rotation.y=.023
  rod(g,0x322d3f,[.064,.012,.018],[.315,.151,.032],.062,.135)
  for(let i=0;i<4;i++)rod(g,metal('iron'),[.095+i*.016,.031+i*.008,.02],[.105+i*.016,.037+i*.008,.02],.084+i*.005)
  return g
 },n,0,-.041)
 place(c,p,330,329,617*p.h/p.w,true)
 c.restore()
 glow('#c776ffbb',223,212,183,122)
 const k=grad(75,194,'#ac9568','#796851','#574334')
 poly(k,108,108,271,121,256,260,103,236)
 poly('#393040',271,121,329,86,303,209,256,260)
 poly('#e2d0a8',108,108,176,71,329,86,271,121)
 for(let j=0;j<18;j++)line('#3421196a',2,134,123+j*6,233,130+j*6)
 line('#372315',9,188,249,194,118,243,78)
 line('#3c2420',8,105,163,264,178,319,137)
 for(const s of signs){
  c.beginPath();c.ellipse(205+s*28,86,38,13,s*-.56,0,Math.PI*2)
  c.strokeStyle='#b79d66';c.lineWidth=9;c.stroke()
  line('#816643',8,205,88,205+s*46,111,203+s*57,145)
 }
 for(let i=0;i<10;i++){
  const x=146+Math.sin(i*.42)*28,y=198+i*22
  c.beginPath();c.ellipse(x,y,i%2?7:13,19,.31*Math.cos(i*.43),0,6.29)
  c.strokeStyle='#151423';c.lineWidth=9;c.stroke()
  c.strokeStyle='#a38daa';c.lineWidth=3;c.stroke()
 }
 const deck=photograph(g=>{let b=board(g,true,1);b.rotation.z=.184;return b},n,0,-.203)
 place(c,deck,263,485,414*deck.h/deck.w,true)
 {
  let a=[89,203,141,185,158,207,219,174,233,187,278,145]
  line('#ce8cff',14,...a)
  line('#110e18',8,...a)
 }
 glow('#9743ec8c',245,401,145,33)
}
function spot(c,id,r){
 const {rect,grad,line,oval,poly,glow}=pen(c)
 const city=id==='ollie'||id==='boardslide'
 const pool=id==='five_forty'||id==='seven_twenty'
 const tones={ollie:'#93834a',boardslide:'#679096',kickflip:'#88714e',tail_grab:'#8b4a43',five_forty:'#44577f',seven_twenty:'#ac984a',borrowed_air:'#674169'}
 rect(grad(0,540,'#161c27',tones[id],'#272f34'),0,0,500,500)
 if(city){
  for(let i=0;i<10;i++)tower(c,7+62*i,444,55+r()*36,247+r()*292,'#16202cbf',i%3===0)
  for(let i=0;i<5;i++)line('#d1dcd066',8,42+i*57,319,211+i*61,-41)
  if(id==='ollie'){
   for(let i=0;i<8;i++){
    rect('#171e24',i*69,312+i*29,72,213)
    rect('#aba78c',i*69,312+i*29,72,9)
    line('#556673',4,i*69,327+i*29,69*i+68,327+i*29)
   }
  }else{
   for(let i=0;i<3;i++){
    line('#131c21',16,30+i*184,346,30+i*184,542)
    line('#aaa582',5,23+i*184,346,23+i*184,542)
   }
   line('#161a20',35,-13,318,551,452)
   line('#bdb599',5,-13,304,551,438)
  }
 }else if(pool){
  for(let i=-4;i<=4;i++)line('#131c28',21,250+i*32,-12,250+i*115,418)
  for(let j=0;j<2;j++){
   c.beginPath();c.ellipse(226,614,469,283+j*27,-.15,0,6.284)
   c.fillStyle=j?'#172530':'#aeb7aa';c.fill()
  }
  for(let j=0;j<15;j++)rect('#467477',j*38,363+(j-7)**2*1.65-j*2,32,35)
 }else{
  for(let i=0;i<18;i++){
   const x=i*34
   rect('#19212a',x,315+r()*99,36,182)
   line('#201d1f',6,x,319,x-16,452)
   c.beginPath();c.ellipse(x,363,45,26,.69,0,6.29);c.lineWidth=3;c.strokeStyle='#181a1e';c.stroke()
  }
  poly('#212328',0,46,162,92,200,118,152,167,142,351,75,351,92,131,0,118)
  for(let i=0;i<9;i++)line('#363333',4,159,122,172+62*r(),123+i*10)
  glow('#f7c469bc',373,366,127,76)
 }
 smoke(c,0,0,500,391,0x111725,.52)
 glow(pool?'#abc5dbaa':'#d6d3bdad',265,218,306,226)
}
export function art(id,n=512){
 const [,,,,pose]=cards[id],c=canvas(n,n),r=rand(510)
 const {rect,grad,line,glow,poly}=pen(c)
 c.scale(n/500,n/500)
 if(id==='air')bargain(c,n)
 else{
  spot(c,id,r)
  // Separate lenses. The flip comes under the deck. The grab crowds the tail.
  const [x,y,size,turn,tilt,roll]={
   ollie:[229,332,301,.18,.004,-.161],
   boardslide:[232,415,361,-.126,.237,.147],
   kickflip:[241,403,589,.257,-.341,-.145],
   tail_grab:[263,423,399,-.208,-.236,-.239],
   five_forty:[257,326,284,-.405,.378,.178],
   seven_twenty:[257,395,285,.083,.115,0],
   borrowed_air:[227,356,324,1.119,-.044,-.211]
  }[id]
  const p=photo('player',pose,Math.ceil(n*1.42),id==='borrowed_air'?1:0,turn,tilt)
  function orbit(x,y,w,h,angle,a,b,thick,color){
   c.beginPath();c.ellipse(x,y,w,h,angle,a,b);c.strokeStyle=color;c.lineWidth=thick;c.stroke()
  }
  if(id==='five_forty'||id==='seven_twenty'){
   for(let i=0;i<2;i++)orbit(253,166+i*86,221,94,-.267,2.64,6.68,i?6:10,'#f2e0a1')
  }
  if(id==='borrowed_air')for(let i=0;i<10;i++){
   let u=43+i*45,v=208+r()*163
   poly('#170f22',u,535,u+2,v,u+21,v-53,u+36,v+18,u+23,501)
   line('#8146bc',5,u,v+85,u+2,v,u+21,v-53)
  }
  c.save();c.translate(x,y);c.rotate(roll)
  place(c,p,0,0,size,true)
  c.restore()
  if(id==='five_forty'||id==='seven_twenty'){
   for(let i=0;i<2;i++)orbit(253,166+i*86,221,94,-.267,.36,2.58,i?8:3,'#f3e4aa')
   if(id==='seven_twenty')for(let i=0;i<4;i++)orbit(117+i*91,404,56,17,0,0,6.29,7,'#fde093')
   else{
    orbit(238,308,202,84,-.267,-2.37,1.86,5,'#ddd8c1')
    poly('#f3e2a0',201,403,251,370,246,414)
   }
  }
  if(id==='kickflip'){
   orbit(252,313,69,124,.254,-.8,2.364,9,'#e6d4a2')
   poly('#f2dc9e',177,376,213,368,172,329)
  }
  if(id==='boardslide')for(let j=0;j<33;j++)line('#f3bf53',r()*3,219,356,13+r()*132,277+r()*116)
  if(id==='tail_grab')for(let i=0;i<3;i++)line('#ecb56b',3,5,348+i*18,115+i*11,370+i*12)
  rect(grad(424,76,'#12161c00','#13181edb'),0,424,500,76)
 }
 patina(c,652,12)
 return c.canvas
}
