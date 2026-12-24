import {canvas,photo,place,photograph} from './studio.js'
import {foe} from './foes.js'
import {part} from './cards.js'
import {actor,scenery,weather} from './world.js'
import {sky,pen,tower,smoke,patina} from './air.js'
import {bar,div} from './ui.js'
import {rand} from './forge.js'

function intro(c){
 const {grad,rect,line,poly,glow,oval}=pen(c)
 c.save();c.scale(1,1.538);sky(c,1,true);c.restore()
 // The order of the city is vertical. The captains own the rampart.
 rect(grad(0,554,'#09162141','#323b3672','#928e6799'),0,0,1600,650)
 glow('#c8b757cd',1087,443,631,196)
 glow('#c3cdccc9',393,196,499,207)
 glow('#1c4466cf',1222,157,246,165)
 glow('#205564c4',372,180,231,133)
 glow('#94273cce',835,138,211,96)
 for(let [x,y] of [[188,289],[668,338],[1434,319]]){
  poly('#b8c8c939',x-7,y,x+329,0,x+411,0,x+7,y)
  glow('#d8d7a4ce',x,y,44)
 }
 for(let j=0;j<8;j++){
  const x=33+j*226
  tower(c,x,603,79,473+j%4*59,'#0d19248f',true)
 }
 smoke(c,0,0,1600,684,0x1a2631,.28)
 glow('#b3bcbc9c',1127,334,590,159)
 glow('#bca432ae',921,495,437,194)
 for(let i=0;i<7;i++){
  let x=633+i*76
  line('#e1cd9f99',2,x,76+i*9,x+134,121+i*9)
  glow('#fce69b9e',x+134,121+i*9,13)
 }
 // The heavy wall has deep embrasures below the sentries.
 rect(grad(542,376,'#141b21','#39414a','#151c22'),641,541,1052,440)
 for(let i=0;i<11;i++){
  let x=663+i*99
  poly('#0d141a',x,777,x,619,x+38,569,x+71,619,x+71,777)
  for(let a=0;a<3;a++)rect('#c1b65b',x+17+a*14,626,6,112)
  rect('#575443',x+87,557,5,188)
  glow('#877420c6',x+37,671,74,116)
 }
 rect('#746f53',638,539,1026,9)
 rect('#242629',641,548,1033,14)
 const sentinel=photo('knight','watch',510)
 for(let i=0;i<4;i++)actor(c,sentinel,767+i*224,540,298,false,540)
 // The column passes in front of the wall.
 rect(grad(566,199,'#86928200','#859186ee','#afb197'),543,564,1057,232)
 const first=photograph(g=>foe(g,'trooper','idle',.061),244)
 const second=photo('trooper','idle',244)
 for(let i=0;i<13;i++)place(c,i%2?first:second,650+i*79,771,129)
 rect('#171d20',471,766,1259,51);rect('#92885e',471,766,1259,7)
 for(let x=485;x<1600;x+=189){
  poly('#141c24',x,814,x+161,814,x+68,855,x+68,946,x+18,969,x+18,925)
  line('#796e49',3,x,823,x+63,861,x+63,914)
 }
 // Mile stair cuts back across the march.
 for(let i=0;i<37;i++){
  const x=516-i*13,y=468+i*9
  rect('#272c39',x,y,21,426)
  rect('#ad9e56',x,y,17,3)
 }
 line('#312f28',13,19,739,562,369)
 for(let s of [0,1613])tower(c,s,991,178,933,'#11181d',true)
 // Upper ledge, an open run of rail with the small moving silhouette on top.
 for(let i=0;i<10;i++){
  let x=i*61,y=336+12*i
  rect('#414a50',x,y,64,75)
  rect('#55545a',x,y,65,7)
  if(i%2===1)rect('#141c25',x-8,y-109,12,116)
 }
 for(let j=0;j<37;j++)line(j%2?'#6e6e60':'#242b33',5,411-j*11,522+j*7,642-j*11,522+j*7)
 glow('#776e44ae',321,659,252,139)
 for(let i=0;i<5;i++){
  rect('#212b31',43+i*108,416+i*19,23,412)
  rect('#857d5e',53+i*108,417+i*19,4,406)
 }
 line('#101720',20,-41,209,626,342)
 line('#efe3a4',6,-41,199,626,333)
 const skater=photo('player','roll',367,0,.03)
 c.save();c.translate(456,299);c.rotate(.218)
 place(c,skater,0,0,169);c.restore()
 weather(c,1)
 rect(grad(751,249,'#38454e00','#38454e'),0,751,1600,249)
 glow('#475a6599',221,829,425,176)

}
function still(c){
 const {grad,rect,line,poly,glow,oval}=pen(c)
 c.save();c.scale(1,1.286);sky(c,3);c.restore()
 rect(grad(439,142,'#b0c1ca00','#80898b'),0,439,1600,604)
 rect(grad(544,315,'#818686','#a6a17d','#424d56'),0,544,1600,512)
 for(let x=-400;x<1900;x+=199)line('#56626967',3,x,544,2*x-960,836)
 oval('#ece9cd',418,851,837,212)
 oval('#203246',418,879,838,201)
 for(let x=-41;x<=1040;x+=51){
  let y=877-197*Math.sqrt(1-((x-418)/837)**2)
  poly(x%3===0?'#367c75':'#437793',x,y,x+43,y+(x-418)*.021,x+44,y+53,x,y+47)
 }
 oval(grad(707,318,'#273551','#466d76','#5a8588'),454,952,813,203)
 const p=photo('villain','idle',1142)
 glow('#ffe77980',1106,534,518,187)
 glow('#252235e4',1133,724,285,23)
 actor(c,p,1137,701,628)
 const scuff=photo('player','land',552)
 actor(c,scuff,372,579,264,false,579)
 // The last painted bay above the coping.
 poly(grad(40,476,'#7595b152','#83a3b011'),453,40,643,40,337,520,9,520)
 weather(c,3)
 rect(grad(731,266,'#27363c00','#29353c'),0,731,1600,271)
}
export function scene(c,id){
 const {width:w,height:h}=c.canvas
 c.save();c.scale(w/1600,h/1000)
 if(id==='intro_city')intro(c)
 else still(c)
 c.restore();patina(c,77,12)
 div('caption',id==='intro_city'?'Everybody in this city is at war. Scuff would rather be skating.':'<span>Velvet</span> Nice line, kid.')
}
function parcel(c,x,y){
 const {grad,rect,line,poly,glow}=pen(c)
 c.save();c.translate(x,y);c.rotate(.087)
 glow('#9143ffa0',0,0,187,136)
 poly('#4d4955',-104,-51,71,-47,93,37,-77,60)
 poly(grad(-73,114,'#d8d1b5','#958f81'),-88,-73,91,-62,104,41,-82,38)
 for(let j=0;j<16;j++)rect('#4b474444',-75,-66+j*6,148,2)
 line('#262030',5,-42,-67,-36,41)
 line('#ab62ff',14,-82,13,-21,5,-4,14,16,-4,61,-8,98,-38)
 line('#0a061b',7,-82,13,-21,5,-4,14,16,-4,61,-8,98,-38)
 c.fillStyle='#281833';c.font='46px League';c.textAlign='center'
 c.rotate(-.123);c.fillText("DON’T",6,-11)
 c.restore()
}
export function home(ctx,mask){
 const {width:w,height:h}=ctx.canvas
 const {grad,rect,glow,line,poly,oval}=pen(ctx)
 if(!mask){
  bar(1)
  ctx.save();ctx.scale(w/1600,h/1000)
  scenery(ctx,1,true);weather(ctx,1)
  rect(grad(423,280,'#1d213100','#262939cc'),0,423,1600,681)
  glow('#c5af4268',781,687,907,304)
  glow('#dfd8b277',1129,203,361,176)
  // Candle reflections terminate against the two ends of the rail.
  for(const x of [82,1556])line('#fee5a2a1',3,x-73,395,x+68,395)
  rect(grad(594,201,'#35323a','#484047','#262a37'),104,593,1387,256)
  rect('#a39151',94,584,1409,11)
  for(let i=0;i<4;i++){
   const x=137+341*i
   rect('#1e2028',x,617,291,216)
   rect(['#204e4b','#593638','#244768','#4c283d'][i],x+11,630,269,192)
   rect('#857d5d',x+82,631,130,42)
  }
  // A trunk with the lid folded back. Display all three loose parts.
  poly('#252936',66,895,171,704,1410,704,1531,895)
  poly(grad(703,194,'#756e51','#44474a'),81,886,183,718,1401,718,1513,886)
  for(let i=0;i<3;i++){
   const p=part(['trench_wheels','bell_metal_bearings','patchwork_deck'][i])
   glow('#181821c4',282+328*i,837,171,45)
   place(ctx,p,284+i*328,833,Math.min(156,257*p.h/p.w),true)
  }
  parcel(ctx,1288,794)
  rect('#29353b',63,888,1467,114)
  // Chipped enamel straps at the corners of the open trunk.
  for(const x of [69,1451]){
   rect('#1a555a',x,891,69,117)
   rect('#19726a',x,897,7,103)
   for(const y of [911,972])oval('#887c5b',x+36,y,7)
  }
  rect('#b4a364',63,888,1467,7)
  for(let i=0;i<5;i++)rect('#5a513e',106+i*349,889,17,111)
  smoke(ctx,0,556,1600,444,0x131321,.25)
  ctx.restore()
 }
 const p=photo('villain','seated',Math.round(h*.796))
 // The seat in local space is 1.04 above the shoe.
 actor(ctx,p,w*.706,h*.596,h*.516,mask)
 if(!mask){
  patina(ctx,417,11)
  div('speech','<small>Velvet</small>Nice line down the steps, kid.')
  ;['Trench Wheels','Bell-Metal Bearings','Patchwork Deck',''].forEach((name,i)=>{
   if(name)div('relicName',name,'left:'+(17.8+i*20.5)+'%')
  })
  div('choice','Take one')
 }
}
