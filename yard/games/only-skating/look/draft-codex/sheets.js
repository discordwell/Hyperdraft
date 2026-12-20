import {photo,place} from './studio.js'
import {pen} from './air.js'
import {cards,art,part} from './cards.js'

function label(c,t,x,y,size=26,k='#d5c38a'){
 c.fillStyle=k;c.font=size+'px League';c.textAlign='left';c.fillText(t,x,y)
}
function field(c){
 const {rect,grad}=pen(c)
 rect(grad(0,c.canvas.height,'#202838','#40424a','#222632'),0,0,c.canvas.width,c.canvas.height)
}
function cast(c){
 let i=0
 const names={player:'Scuff',villain:'Velvet',tagalong:'Nibs',trooper:'Levy',knight:'Unbending',attendant:'Attendant',lord:'Lord Alabaster',brute:'Greedyguts',bailiff:'Bailiff'}
 for(const [id,name] of Object.entries(names)){
  const poses=({player:'idle roll pop spin grab grind land hit attack',villain:'idle seated',tagalong:'idle',knight:'idle watch attack hit'})[id]||'idle attack hit'
  // The four knight poses fill the same half row as each trio.
  const width=id==='knight'?240:320
  for(const pose of poses.split(' ')){
   const x=i%1920,y=Math.floor(i/1920)*376
   const p=photo(id,pose,420)
   const h=Math.min(300,(width-22)*p.h/p.w)
   pen(c).rect('#bac5ae27',x+6,y+6,width-12,364)
   place(c,p,x+width*.5,y+316,h,true)
   label(c,name+'   /   '+pose,x+18,y+350)
   i+=width
  }
 }
}
function deck(c){
 const ids=Object.keys(cards)
 for(let i=0;i<ids.length;i++){
  const x=9+(i%6)*300,y=16+Math.floor(i/6)*450
  c.drawImage(art(ids[i],350),x,y,282,282)
  label(c,cards[ids[i]][0],x+7,y+331,36)
 }
 for(let i=0;i<3;i++){
  const x=773+i*370,p=part(['trench_wheels','bell_metal_bearings','patchwork_deck'][i])
  const h=Math.min(287,321*p.h/p.w)
  place(c,p,x,750,h,true)
  label(c,['Trench Wheels','Bell-Metal Bearings','Patchwork Deck'][i],x-123,793,35)
 }
}
function motion(c){
 const {oval,line,glow}=pen(c)
 label(c,'720',32,62,54)
 line('#aea369',3,30,392,1890,392)
 for(let j=0;j<=8;j++){
  const t=j/8,angle=4*Math.PI*t
  const p=photo('player',j===0?'pop':j===8?'land':'spin',370,j===8?0:1,angle-(j>0&&j<8?2.319:0))
  const h=183*p.height/2.52,x=114+211*j,y=392-147*Math.sin(t*Math.PI)
  if(j===8)for(let k=0;k<4;k++){
   glow('#eec65896',x-51+k*32,y,40,14)
   c.beginPath();c.ellipse(x-51+k*32,y,23,6,0,0,Math.PI*2)
   c.strokeStyle='#fffbd2';c.lineWidth=2;c.stroke()
  }
  place(c,p,x,y,h)
  label(c,String(90*j)+'°',x-18,441,30)
 }
 for(let i=0;i<3;i++){
  const start=i*634+16
  const name=['Flip','Grab','Grind'][i],pose=['flip','grab','grind'][i]
  label(c,name,start+18,535,40)
  for(let j=0;j<4;j++){
   const x=start+84+149*j,y=769-23*Math.sin(j*.94)
   let p=photo('player',pose,229,j<3?1:0,-.24+j*.117,.063)
   if(i===2)line('#ffe466',7,x-69,y,x+69,y)
   if(i===1)for(let k=0;k<=j;k++)oval('#9ff8cc',x-53+k*34,y+12,9)
   if(i===0)for(let k=0;k<=j;k++){
    c.beginPath();c.ellipse(x-51+k*34,y,12,23,.27,0,Math.PI*1.68)
    c.strokeStyle='#84eadf';c.lineWidth=3;c.stroke()
   }
   if(j===3)glow('#ffd639bd',x,y,111,131)
   place(c,p,x,y,Math.min(166,139*p.h/p.w),true)
   label(c,''+(j+1),x-7,848,34)
  }
 }
}
// Recompose in frames of the exact viewport. Never source a sheet from PNGs.
async function screens(c){
 const cases=['act=1','act=2','act=3','home=1','map=1','scene=intro_city','scene=a3_still']
 const frames=[]
 label(c,'BELL BRASS',724,1672,87)
 label(c,'ONLY SKATING',726,1735,43,'#f1f1db')
 label(c,'Holy Ground   /   No Man’s Land   /   The Deep End',726,1810,31,'#c2ced6')
 for(let i=0;i<cases.length;i++){
  const iframe=document.createElement('iframe')
  iframe.src='index.html?'+cases[i]
  iframe.style.cssText='border:none;position:absolute;transform-origin:0 0;transform:scale(.625);width:1024px;height:768px;left:'+(12+i%2*652)+'px;top:'+(12+Math.floor(i/2)*492)+'px'
  frames.push(iframe);document.body.append(iframe)
 }
 await Promise.all(frames.map(f=>new Promise(resolve=>{
  const check=()=>{if(f.contentWindow.__ready)resolve();else requestAnimationFrame(check)}
  check()
 })))
}
export async function sheet(c,id){
 field(c)
 if(id==='cast')cast(c)
 if(id==='deck')deck(c)
 if(id==='motion')motion(c)
 if(id==='screens')await screens(c)
}
