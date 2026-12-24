import {pen,tower,smoke,patina} from './air.js'
import {rand} from './forge.js'
import {photo,place,canvas} from './studio.js'
import {bar} from './ui.js'
const coal='#202633',brass='#d0b760',rust='#b65e4c',ice='#78b7b5',chalk='#e1d7b5'
function stamp(c,kind,x,y,s=1,ink=chalk,key=false){
 const {rect,line,oval,poly}=pen(c)
 c.save();c.translate(x,y);c.scale(s,s)
 c.lineCap='round';c.lineJoin='round'
 const ring=(w,h=w,k=ink,th=4)=>{
  c.beginPath();c.ellipse(0,0,w,h,.13,0,6.285);c.lineWidth=th;c.strokeStyle=k;c.stroke()
 }
 oval(coal,0,0,38,36)
 if(kind==='Shop'){
  ring(29);ring(20,20,ice);ring(8,8,ice)
 }else if(kind==='Stash'){
  line(brass,13,-19,-19,16,21);line(brass,10,-19,20,24,-21)
  line(chalk,2,-24,26,28,-21)
 }else if(kind==='Rest'){
  c.rotate(-.51)
  rect(ice,-17,-24,34,49)
  oval(ice,0,-21,17,12);oval(coal,0,-18,12,9);oval(ice,0,23,17,6)
  for(let i=-1;i<3;i++)line(coal,2,-16,i*8,16,i*8+1)
 }else{
  const hard=kind.startsWith('Hard')
  if(hard)ring(40,41,rust)
  ring(32,32,hard?rust:ink)
  if(kind.includes('Orders')){
   poly(ink,-21,12,-15,3,-15,-14,0,-24,16,-14,16,3,22,12)
   line(coal,5,-12,-5,0,-2,12,-6);line(ink,4,-15,18,15,18)
  }else if(kind.includes('Marble')){
   oval(ink,0,-5,20,18);rect(ink,-12,0,24,22)
   for(let s of [-1,1]){
    oval(coal,s*9,-3,6,7)
    line(coal,3,s*4,15,s*4,23)
   }
  }else if(kind.includes('Bells')){
   poly(ink,-17,19,0,-29,17,19,4,4,-4,4);oval(ink,0,9,7,12)
  }else if(kind==='Boss'){
   poly(rust,-24,12,-20,-14,17,-12,24,12)
   for(let i of [-13,13])oval(brass,i,14,7)
  }else{
   oval(ink,0,1,15,20);oval(coal,0,4,13,6)
   oval(ink,0,-6,19,14);line(ink,4,-21,0,20,0)
   for(let s of [-1,1])line(coal,2,s*6,14,s*11,21)
  }
  if(!key){
   if(kind.includes('Marble'))line(ink,6,-39,40,38,40)
   else if(kind.includes('Rail')){line(ink,5,-41,37,41,48);line(ink,5,-31,38,-31,52);line(ink,5,31,48,31,58)}
   else if(kind.includes('Ledges'))line(ink,6,-42,34,0,34,0,51,39,51)
   else if(kind.includes('Ramp'))line(ink,5,-43,55,39,36,39,55,-43,55)
   else line(ink,5,-42,38,-14,38,-14,48,12,48,12,58,41,58)
  }
 }
 c.restore()
}
function wagon(c,x,y,mask){
 const {rect,line,poly,oval}=pen(c)
 c.save();c.translate(x,y)
 const dark=mask?'white':'#11161b',iron=mask?'white':'#465055',ink=mask?'white':'#20272c',rim=mask?'white':'#676556',metal=mask?'white':'#9a9366'
 if(!mask){
  // Cloud of exhaust and iron gate behind the wheels.
  poly('#a59d67',-113,123,-159,-23,-113,-111,13,-148,124,-104,147,56,91,133)
  for(let i=0;i<4;i++)line('#2d3739',7,37+i*21,-81,124,54-i*24)
 }
 for(let s of [-1,1]){
  rect(dark,19+s*37,-112,21,91);rect(ink,14+s*37,-109,29,14)
  rect(metal,19+s*37,-101,3,52)
 }
 poly(dark,-131,21,-104,-44,-62,-47,-43,-89,69,-89,97,-57,121,39,92,85,-111,76)
 poly(iron,-114,5,-93,-37,-51,-37,-36,-76,66,-76,82,-50,104,12)
 poly(ink,-39,-55,77,-55,95,12,-62,21)
 rect(dark,-29,-41,97,33)
 for(let j=0;j<4;j++)rect(metal,-23+j*23,-33,11,14)
 line(rim,5,-104,-21,-49,-21,-24,-65,69,-65)
 for(let j=0;j<3;j++)line(rim,3,-43,-3+j*9,104,-3+j*7)
 rect(dark,-151,-49,97,18);rect(dark,-165,-55,33,31);rect(iron,-165,-53,31,10)
 for(let j=0;j<4;j++){
  let a=-81+j*54
  oval(dark,a,62,35)
  oval(iron,a,62,19);oval(ink,a,62,11)
 }
 line(dark,12,-106,34,97,34,116,66,94,95,-99,95,-123,59,-106,34)
 for(let i=0;i<8;i++)line(iron,6,-108+i*26,89,-112+i*26,99)
 for(let i=0;i<7;i++)oval(rim,-70+i*20,26,3)
 poly(dark,-126,9,-102,17,-126,88,-165,95)
 line(metal,4,-131,26,-148,79)
 c.restore()
}
// Oblique ink survey. Roads are the tops of the viaducts and nave steps.
function survey(c,stops,roads){
 const {rect,oval,line,poly,grad,glow}=pen(c)
 const r=rand(384)
 c.save()
 c.beginPath();c.rect(78,128,1444,684);c.clip()
 const stone='#333b37',lead='#242f33',edge='#5b5a4b',chalk='#827953'
 // Flying buttresses, fluted towers and nave roofs, cut in dark ink.
 function church(x,y,w,h){
  c.save();c.translate(x,y);c.scale(w/175,h/235)
  poly(stone,-89,0,-84,-117,-14,-212,81,-129,89,0)
  line(edge,4,-89,-117,-14,-212,81,-129)
  poly('#19606b',-85,-112,-14,-207,-14,-112)
  poly('#652b3d',-14,-207,83,-126,-14,-112)
  for(let k=1;k<=3;k++){
   const y=-111-22*k
   line('#252d375c',2,-85+k*17,y,-14,y,74-k*23,y)
  }
  for(let i=-2;i<=2;i++){
   let a=i*28
   poly(lead,a-9,-7,a-9,-85,a,-107,a+9,-85,a+9,-7)
   line(edge,3,a-8,-31,a-8,-85,a,-106)
  }
  for(let s of [-1,1]){
   for(let j=0;j<3;j++)line(stone,8,62*s,-115+21*j,116*s,-65+21*j,144*s,0)
   tower(c,82*s,0,43,247+(s+1)*17,lead)
   line(edge,3,81*s,-257,81*s,-209)
   for(let j=0;j<3;j++)rect('#978252',82*s-8+j*7,-145,3,29)
  }
  c.restore()
 }
 for(let j=0;j<24;j++){
  let x=77+r()*1442,y=287+r()*498,h=41+r()*69,w=27+r()*49
  poly('#2733388a',x,y,x,y-h,x+w*.32,y-h-34,x+w,y-h-8,x+w,y+24)
  line('#585847',2,x,y-h,x+w*.32,y-h-34,x+w,y-h-8,x+w,y+24)
 }
 for(let a of [[307,492,119,232],[604,433,174,245],[398,790,131,231],[934,441,149,215],[1089,771,144,308],[1268,406,91,153],[1428,490,126,301]])church(...a)
 for(let x of [1302,1484]){
  tower(c,x,617,88,391,lead)
  line(edge,3,x-36,571,x-36,351,x,221)
 }
 for(let j=0;j<3;j++){
  c.beginPath();c.moveTo(1305+j*9,509);c.quadraticCurveTo(1327,368,1399,295+j*14);c.quadraticCurveTo(1476,366,1486-j*9,574)
  c.strokeStyle=edge;c.lineWidth=7;c.stroke()
 }
 // A river passes through both gutters. The player crosses above it.
 line('#184767',99,766,86,747,356,811,597,754,812)
 line('#2a658f',43,766,86,747,356,811,597,754,812)
 for(let j=0;j<3;j++)line('#82918a55',2,753+j*9,86,732+j*9,356,796+j*9,597,739+j*9,812)
 for(const [a,b] of roads){
  const [x,y]=stops[a],[X,Y]=stops[b]
  const dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
  // Arcade beneath each road.
  poly('#252b2b',x,y,X,Y,X,Y+69,x,y+69)
  let n=Math.max(2,Math.floor(Math.abs(dx)/48))
  for(let j=0;j<n;j++){
   let v=x+j*dx/n,z=y+j*dy/n
   line('#363c37',7,v,z+69,v,z+21,v+dx/n*.55,z+10+dy/n*.5,v+dx/n,z+30+dy/n)
  }
  c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
  // The early survey used different inks for the east and west arcades.
  const roadInk=a<6?'#23524c':'#584237'
  rect(roadInk,0,-21,L,42)
  line('#57564b',3,0,16,L,16);line('#5b594e',3,0,-16,L,-16)
  if(Math.abs(dy)>110)for(let j=10;j<L;j+=17)line('#272b2c88',2,j,-16,j,16)
  else for(let j=15;j<L;j+=43)rect(stone,j,-21,9,12)
  c.restore()
 }
 c.restore()
}
function label(c,t,x,y,k=chalk,sz=28,font='League'){
 c.fillStyle=k;c.font=sz+'px '+font;c.textAlign='center';c.fillText(t,x,y)
}
export function map(c,mask){
 const {width:w,height:h}=c.canvas
 const {poly,line,rect,grad,glow,oval}=pen(c),r=rand(2931)
 c.save();c.scale(w/1600,h/1000)
 if(!mask){
  bar(1)
  rect('#171b26',0,0,1600,1000)
  smoke(c,0,0,1600,1000,0xba9e69,.3)
  for(const s of [-1,1]){
   c.save();c.translate(800,0);c.scale(s,1)
   for(let i=6;i>=0;i--){
    const t=i*3
    poly(i%2?'#907d43':'#aa9f7e',0,133,724+t,94+t,729+t,917+t,0,953+t)
   }
   const fill=grad(103,864,'#746e4d','#5a5949','#474944','#414444','#56563f')
   poly(fill,1,128,729,92,741,802,729,925,2,956)
   c.save();c.clip()
   for(let x=26;x<785;x+=45+r()*29)tower(c,x,329,34+r()*72,74+142*r(),'#1f2c39',false)
   tower(c,351,322,97,287,'#222934',false)
   for(let j=0;j<8;j++){
    c.strokeStyle='#28313b';c.lineWidth=11
    c.beginPath();c.moveTo(0,201+j*9);c.quadraticCurveTo(514,489+j*4,804,201-j*6);c.stroke()
   }
   rect(grad(225,210,'#343a4200','#394045cd'),0,218,800,191)
   for(let j=0;j<257;j++){
    let x=r()*731,y=r()*711+123
    line('#d9d7ac12',1+r()*2,x,y,x+r()*156,y+r()*28)
   }
   for(let j=0;j<9;j++)line('#c3bca815',2,19,440+j*48,349,268+j*47,689,350+j*43)
   smoke(c,0,81,794,927,0x0f1c39,.39)
   for(let i=0;i<34;i++)rect('#15172208',0,83,69-i*2,894)
   c.restore();c.restore()
  }
  const stops=[
   [154,543,'Stairs'],[286,390,'Bells'],[296,683,'Ledges'],[453,528,'here'],
   [552,337,'Shop'],[581,674,'Stash'],[713,489,'Hard Orders'],[892,357,'Rail'],
   [905,683,'Rest'],[1011,497,'Marble'],[1119,291,'Stash'],[1117,655,'Ramp'],
   [1241,407,'Rest'],[1244,739,'Rest'],[1384,553,'boss']
  ]
  const roads=[[0,1,1],[1,3,1],[0,2,-1],[2,3,-1],[3,4],[3,5],[3,6],[4,6],[5,6],[6,7],[6,8],[7,9],[8,9],[9,10],[9,11],[10,12],[11,12],[11,13],[12,14],[13,14]]
  survey(c,stops,roads)
  c.save();c.translate(266,194);c.rotate(-.069)
  rect('#202d33',-164,-45,335,89);label(c,'HOLY GROUND',1,27,brass,73)
  c.restore()
  // A veil of old graphite keeps the foundations behind the player's ink.
  rect(grad(367,442,'#38383000','#35382f39','#33372f47'),84,367,1432,442)
  // Bind on top of the survey. Let the pencil cross the thread.
  for(let j=0;j<15;j++){
   let y=154+j*45
   oval('#161923',786,y,7);oval('#161923',814,y+3,7)
   line('#847450',3,786,y,814,y+3)
  }
  for(let [a,b,t] of roads){
   const [x,y]=stops[a],[X,Y]=stops[b]
   c.lineCap='round';c.setLineDash(t?[]:[3,22])
   c.beginPath();c.moveTo(x,y);c.lineTo((x+X)/2+2,(y+Y)/2-1);c.lineTo(X,Y)
   c.lineWidth=t?7:5;c.strokeStyle=t===1?'#efce6c':t?'#222633':'#b5c6af';c.stroke()
   c.setLineDash([])
   if(t===-1)for(let j=1;j<7;j++){
    const u=j/7,v=x+(X-x)*u,z=y+(Y-y)*u
    line('#985145',4,v-17,z+13,v+27,z-26)
   }
  }
  for(let [x,y,k] of stops){
   if(k==='here'||k==='boss')continue
   stamp(c,k,x,y,.932,k==='Marble'?ice:chalk)
   if(['Rest','Shop','Stash'].includes(k))continue
   if(k==='Ledges'){
    line('#b96965',7,x-36,y-42,x+37,y+34,x-51,y-16,x+22,y+51);continue
   }
   let name=({Marble:'Floor',Bells:'Stairs','Hard Orders':'Stairs'})[k]||k
   label(c,name,x,y+81,chalk,30)
  }
  rect('#252e2bce',1307,688,158,50);label(c,'Pay Wagon',1384,726,chalk,36)
  // Missing square and its hanging chain.
  poly('#090c12',643,223,726,215,734,293,648,297)
  line('#b49c6e',4,643,222,647,298,732,293,726,215,643,222)
  for(let i=0;i<6;i++){
   c.beginPath();c.ellipse(674+2*i,138+i*16,8,14,-.242,0,6.29);c.lineWidth=4;c.strokeStyle='#d1c69b';c.stroke()
  }
  oval('#bda858',450,512,75)
  line('#c8b966',2,113,819,734,839);line('#c8b966',2,857,839,1503,819)
  ;['Fight','Hard fight','Stash','Rest','Shop','Boss'].forEach((t,i)=>{
   const x=[155,351,608,913,1111,1333][i]
   stamp(c,t,x,878,.791,chalk,true)
   c.textAlign='left';c.font='36px League';c.fillStyle=chalk;c.fillText(t,x+47,892)
  })
 }
 wagon(c,1384,553,mask)
 const p=photo('player','roll',302)
 const q=canvas(p.w,p.h)
 q.drawImage(p.film,0,0);q.globalCompositeOperation='source-in';q.fillStyle=coal;q.fillRect(0,0,p.w,p.h)
 place(c,{...p,film:q.canvas},450,568,122,true)
 c.restore()
 if(!mask)patina(c,162,9)
}
