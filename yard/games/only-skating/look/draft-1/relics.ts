import {tau} from './iron'
import {C,rect,circle,path,bolt,scratch,black,ash,iron,ice,gold,paperWhite,lilac} from './ink'
export const items=['organ_pipe_trucks','trench_wheels','marble_bearings','gift_nerve']
function truck(c:C){
  const silver='#a5baca'
  path(c,'M-115 35 L-67 -86 H65 L119 35 L87 99 H-83 Z',iron,black,9)
  path(c,'M-89 27 L-61 -74 H55 L96 27 L-4 79 Z',ash,black,5)
  for(const s of [-1,1]){
    bolt(c,s*74,78,12)
    bolt(c,s*47,-56,10)
    rect(c,s*125-72,-29,144,39,black);rect(c,s*125-69,-22,138,23,silver)
    for(let i=0;i<6;i++)rect(c,s*(157+i*6),-22,2,24,iron)
    rect(c,s*145-11,-39,22,62,black);rect(c,s*145-7,-33,14,48,gold)
  }
  path(c,'M-134 -39 H134 V17 L65 31 L27 73 H-27 L-65 31 L-134 17Z',iron,black,8)
  rect(c,-131,-31,262,8,ice)
  for(let j=-2;j<=2;j++){
    const x=j*32,y=-131+28*Math.abs(j)
    rect(c,x-15,y,30,11-y,black)
    rect(c,x-11,y+4,22,3-y,silver)
    rect(c,x-6,y+14,11,21,iron)
    rect(c,x+5,y+5,6,2-y,ash)
    rect(c,x-11,y+37,22,4,gold)
  }
  circle(c,0,45,41,black,silver,5)
  circle(c,0,45,31,'#783f3d',gold,3)
  bolt(c,0,45,21)
}
function wheel(c:C,marble:boolean){
  for(let j=33;j>=0;j-=3){
    circle(c,j*.56,j,121,j%9?iron:black,black,4)
  }
  circle(c,0,0,119,marble?'#bbc8c6':'#77704a',black,6)
  circle(c,0,0,109,null,marble?ice:'#a4a173',5)
  for(let j=0;j<28;j++){
    c.rotate(tau/28)
    if(marble)path(c,'M-4 -119 L-7 -98 L3 -88 L-3 -66',null,j%4?'#6b838366':'#577277',j%5?2:5)
    else path(c,'M-12 -122 L-7 -104 L3 -101 L0 -87 L12 -93 L3 -117Z','#383526',black,3)
  }
  circle(c,0,0,84,black,marble?iron:gold,7)
  if(marble){
    for(let i=0;i<12;i++){
      c.rotate(tau/12)
      circle(c,0,61,15,ash,iron,3);circle(c,-4,57,7,ice)
    }
  }else{
    circle(c,0,0,72,'#6e4734',iron,5)
    for(let i=0;i<8;i++){c.rotate(tau/8);bolt(c,0,59,9)}
  }
  circle(c,0,0,39,black,marble?paperWhite:ash,7)
  path(c,'M-33 13 Q-7 -35 33 9 Q29 -34 0 -34 Q-35 -33 -33 13','#4b5566')
}
function gift(c:C){
  path(c,'M68 187 L249 102 L439 180 L426 385 L235 464 L69 387Z','#443449',black,10)
  path(c,'M68 187 L249 102 L439 180 L246 277Z','#69526a',black,6)
  path(c,'M246 277 L439 180 L426 385 L235 464Z','#251e33',black,7)
  for(let i=0;i<6;i++){
    path(c,'M72 '+(191+32*i)+' l168 74 l190 -83',null,i%2?'#756078':'#191727',3)
  }
  path(c,'M149 424 L156 230 L341 140 M333 424 L337 234 L161 143',null,black,31)
  path(c,'M149 424 L156 230 L341 140 M333 424 L337 234 L161 143',null,'#a69c81',17)
  path(c,'M247 174 C100 147 53 29 156 55 Q231 68 247 174 M247 174 Q301 29 384 64 Q434 128 247 174Z',null,black,35)
  path(c,'M247 174 C100 147 53 29 156 55 Q231 68 247 174 M247 174 Q301 29 384 64 Q434 128 247 174Z',null,'#aa9e8e',17)
  const scar='M64 234 L154 304 L186 287 L253 352 L273 319 L328 332 L388 255 L429 259'
  c.shadowColor='#883bff';c.shadowBlur=30
  path(c,scar,null,'#8739ff',23)
  path(c,scar,null,lilac,16)
  c.shadowBlur=0;path(c,scar,null,'#07050b',9)
  path(c,'M252 351 L221 382 L232 414 M384 257 L360 225 L384 178',null,lilac,4)
}
export function relic(c:C,i:number){
  c.lineJoin='round'
  if(i===3)gift(c)
  else for(let j=0;j<2;j++){
    c.save()
    if(i===0){
      c.translate(j?280:221,j?358:153);c.rotate(j?-.29:.218)
      truck(c)
    }else{
      c.translate(j?322:169,j?311:177);c.rotate(j?.74:-.44)
      c.scale(1.14,i===1?.919:1.026)
      wheel(c,i===2)
    }
    c.restore()
  }
  c.globalCompositeOperation='source-atop'
  scratch(c,2316,512,512,127+i)
  c.globalCompositeOperation='source-over'
}
