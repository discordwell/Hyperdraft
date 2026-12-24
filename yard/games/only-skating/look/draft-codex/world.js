import * as T from 'three'
import {group,box,ball,rod,wire,hoop,metal,lit,loft,rand,signs,fog} from './forge.js'
import {bell} from './arms.js'
import {render,canvas,place,photo} from './studio.js'
import {sky,pen,smoke,patina} from './air.js'

const trim=metal('brass'),iron=metal('iron'), dark=0x2a3240
function rail(g,a,b,height){
 const top=p=>[p[0],p[1]+height,p[2]]
 for(const s of [a,b])rod(g,iron,s,top(s),5)
 rod(g,trim,top(a),top(b),8)
 rod(g,lit(0xfff7b2),top(a),top(b),2)
}
function stairs(g,x,y,z,n,run,rise,d){
 for(let j=0;j<n;j++){
  const t=group(g,x+j*run,y+rise*j,z)
  box(t,dark,0,-102,0,Math.abs(run)+2,204,d)
  box(t,'iron',0,-6,0,Math.abs(run)+4,12,d+4)
  box(t,trim,0,-4,0,Math.abs(run)+5,4,d+5)
 }
 rail(g,[x,y,z+d/2],[x+run*(n-1),y+rise*(n-1),z+d/2],97)
}
function nave(g,home){
 for(const s of signs){
  const q=group(g,884*s,-95,-105);q.scale.x=s
  for(let i=0;i<8;i++){
   const x=i*29-173
   rod(q,iron,[x,9,0],[x,403+i*37,0],14)
   rod(q,trim,[x,366+i*37,0],[x,377+i*37,0],15)
  }
  for(let i=0;i<4;i++){
   const t=group(q,i*48-137,0,61)
   box(t,dark,0,334,0,52,758,140)
   box(t,'iron',0,342,74,23,703,17)
   for(let j=0;j<3;j++)box(t,trim,0,j*143+56,76,33,9,25)
  }
  const b=group(q,-299,493,-8)
  rod(b,'seam',[0,0,0],[0,299,0],5)
  bell(b,111)
  for(let j=0;j<3;j++)box(q,dark,-216,651+j*58,0,378,51,159,-.56)
 }
 stairs(g,-322,-79,-80,14,-45,21,94)
 stairs(g,330,-71,-131,11,49,17,151)
 if(home)rail(g,[-809,-113,13],[803,-113,13],168)
}
function front(g){
 const q=group(g,-549,131,-199)
 q.rotation.z=.14;q.rotation.y=.34
 box(q,'coal',0,0,0,427,129,214)
 for(let i=0;i<7;i++){
  const x=i*58-176
  rod(q,iron,[x,-22,100],[x,-22,133],36)
  rod(q,0x392934,[x,-22,135],[x,-22,138],22)
 }
 box(q,0x404b4a,0,79,0,362,62,233)
 box(q,0x5c594d,-63,153,0,169,105,148,.15)
 rod(q,iron,[-18,167,34],[259,213,34],22,13)
 rod(q,iron,[238,210,34],[285,217,34],25)
 for(let i=0;i<3;i++)box(q,0x715546,-181+i*36,101,123,28,59,21,.156)
 for(const s of signs)for(let i=0;i<8;i++){
  const x=(399+i*72)*s
  box(g,0x544643,x,-10+i*11,-62,65,223,118,i*.094*s)
  rod(g,iron,[x,-4,-31],[x+i*5,146+i*9,-31],7)
  for(let j=0;j<3;j++)hoop(g,metal('rust'),x+j*s*23,94+i*11,-23,39,1.92).rotation.y=.61
 }
 for(let i=0;i<2;i++){
  rod(g,'coal',[242+i*229,-19,-168],[242+i*229,222,-168],11)
 }
 rod(g,iron,[222,199,-166],[487,158,-166],9)
 const pot=group(g,349,87,-92)
 loft(pot,'coal',[[-88,64],[-56,102],[41,112],[54,91],[69,122]],1)
 for(const s of signs)rod(g,iron,[358+s*62,179,-105],[379+s*63,152,-105],6)
 for(let j=0;j<9;j++)rod(g,lit(j%2?0xffac46:0xff6837),[288+j*18,-12,-43],[290+j*18,27+j%3*23,-47],19,1)
}
function museum(g){
 for(let i=-3;i<=3;i++){
  const x=i*317
  box(g,'coal',x,17,-247,301,141,236)
  box(g,'bone',x,103,-247,303,33,243)
  box(g,trim,x,49,-117,99,38,7)
  for(let j=0;j<4;j++)box(g,'iron',x,56-j*6,-111,68-j*3,2,3)
  if(i%2===0)stairs(g,x-111,117,-312,6,37,23,121)
  for(const k of signs){
   rod(g,trim,[x+130*k,116,-162],[x+130*k,236,-162],6)
   ball(g,trim,x+130*k,241,-162,14)
  }
  wire(g,0x381931,[[x-128,232,-162],[x,167,-162],[x+128,232,-162]],6)
 }
}
export function makeWorld(act,home=false){
 const root=new T.Group()
 if(act===1)nave(root,home)
 if(act===2)front(root)
 if(act===3)museum(root)
 return {root,animate:()=>{}}
}
export function scenery(ctx,act,home=false){
 sky(ctx,act)
 const {rect,grad,glow,line,poly,oval}=pen(ctx)
 const scene=new T.Scene(),{root}=makeWorld(act,home)
 scene.add(root)
 const cam=new T.PerspectiveCamera(53.13,1.6,1,3000)
 cam.position.z=1000
 ctx.drawImage(render(scene,cam,1920,1200),0,0,1600,1000)
 const tone='#'+fog[act-1].toString(16)
 rect(grad(140,315,tone+'00',tone+'2c',tone+'84'),0,140,1600,401)
 rect(grad(0,511,'#0d1219a6','#10212b30','#121d2800'),0,0,1600,511)
 // Pools of light come from windows and breaches in the wall, far behind the cast.
 const k=act===3?'#c9b24ba9':act===1?'#cbbb52a4':'#cbb647ae'
 for(let [x,y,s] of [[257,395,376],[893,329,457],[1374,340,302]]){
  glow(act===3?'#bbd9daaa':'#a2acb99a',x,y,s,287)
  glow(k,x-62,y+68,s*.98,153)
 }
 glow(act===1?'#aa9b3f72':'#a6922b97',810,337,573,136)
 // Furnace doors, a battery flare caught in the low cloud and a cold service lamp.
 for(let [x,y,w,h] of [[258,309,256,150],[922,197,306,126],[1404,253,226,132]]){
  glow('#c7d1bdc7',x,y,w,h)
 }
 if(act===1){
  // The two bays are set deep in the same arcade. Window colour dies in
  // the haze at the foot of each pier. Lead cames run across the glass.
  for(const x of [484,1218]){
   const west=x<800
   const pier=grad(32,392,'#161f2adf','#253039b5','#34383800')
   poly(pier,x-124,431,x-124,109,x-55,94,x,14,x+55,94,x+124,109,x+124,431)
   for(const side of [-1,1]){
    const a=x+side*105
    rect(pier,a-15,0,30,449)
    rect(pier,a-22,112,44,18)
    line('#b1a88f42',3,a-9*side,304,a-9*side,148,x+side*67,99,x,47)
    line('#5e635b7a',2,a+side*5,35,a+side*5,266)
   }
   for(let i=-2;i<=2;i++){
    const a=x+i*31,y=129+Math.abs(i)*23
    poly(west?'#20517ddd':'#006e4bff',a-13,274,a-13,y+22,a,y-5,a+13,y+22,a+13,274)
    line('#9eb1919a',2,a-13,y+22,a,y-5,a+13,y+22)
    poly(west?'#457dad95':'#1d92679c',a-8,242,a,177+Math.abs(i)*21,a+8,242)
    line('#13242d97',3,a,y+5,a,274)
   }
   for(const y of [213,243,274])line('#1e2d35ac',5,x-78,y,x+78,y)
   rect('#2b333c',x-93,276,186,10)
   for(const i of [-1,0,1]){
    const a=x+i*34,y=94+Math.abs(i)*22
    poly('#842d4699',a-14,y,a,y-19,a+14,y,a,y+24)
   }
   glow(west?'#166396ba':'#007255c9',x,203,183,111)
   rect(grad(169,219,'#83847800','#aaa99942'),x-91,169,182,131)
  }
 }
 if(act!==3){
  const x=act===2?919:717
  glow('#912543c9',x,111,301,114)
  line('#ffa999',2,x-176,96,x+118,133)
  line('#fff1c7',4,x+102,131,x+120,133)
  glow('#ff654573',x+122,133,37)
 }
 if(act===3){
  glow('#144e8fdb',494,165,197,143)
  glow('#007865da',1373,319,207,129)
  for(let j=0;j<4;j++){
   const x=1307+j*34
   line('#a9bfaf45',3,x,214,x,396)
  }
 }

 if(act===3){
  for(let x of [99,1020,1430])glow('#96d8ed9b',x,287,227,190)
 }else{
  for(let [x,y,t] of [[198,381,614],[860,304,1189],[1511,321,981]]){
   poly(grad(28,y,'#b5cacc0f','#b2ced15b'),x-11,y,t-39,0,t+21,0,x+6,y)
   glow('#eaecd9b9',x,y,56)
  }
 }
 if(act===2){
  glow('#f58b30dc',1102,421,131,98)
  glow('#d3cbaa88',175,307,264,129)
 }
 // A shaft down onto the upper landing. Spill travels along the wall in the mist.
 if(!home){
  glow('#e9ebe09c',267,350,347,173)
  glow(act===3?'#97a8b93f':'#e7dfb77e',999,222,351,219)
  glow(act===3?'#d2e4e5e8':'#e4dfbbfa',1389,306,274,256)
  glow('#dcd1a860',1491,398,314,122)
  if(act===3){
   // Two high bays of painted noon. The ribs and deep centre stay unlit.
   for(const x of [262,1378]){
    const d=x<800?1:-1
    poly(grad(99,356,'#84969d29','#eee7c3a2','#f1dd93a0'),x-167,451,x+d*47-101,80,x+d*47+88,80,x+164,451)
    glow('#f7efd8b5',x,289,191,226)
    if(x>800){
     poly(grad(139,308,'#f0ecd900','#fff4c27a','#efe5c068'),1214,447,1239,139,1442,139,1531,447)
     glow('#fdfae0b4',1388,195,198,155)
     glow('#ffeebe87',1389,370,179,134)
    }
    line('#41454392',9,x-167,451,x+d*47-101,80)
    line('#252d3292',8,x+164,451,x+d*47+88,80)
   }
  }
  if(act!==2){
   poly(grad(0,430,'#ecead100','#d6e1d62a','#e9efe12e'),1439,18,1494,10,1335,433,1186,433)
   line('#dad8a597',2,1407,453,1503,453)
  }
 }
 if(act===1){
  // The three upper panes shine through the crossing shaft.
  for(let j=-1;j<=1;j++){
   const a=1218+j*31,y=129+Math.abs(j)*23
   poly('#00634983',a-13,262,a-13,y+22,a,y-5,a+13,y+22,a+13,262)
   line('#7da5807a',2,a-13,y+22,a,y-5,a+13,y+22)
  }
 }
 smoke(ctx,0,0,1600,535,0x122027,.201,982)
 if(act===1)for(const x of [42,1544]){
  for(let i=0;i<5;i++){
   const y=329+Math.sin(i*4)*12
   rect('#b4a47c',x+i*12,y,6,72)
   oval('#fff8cb',x+3+i*12,y-7,3,8)
   glow('#ffb24b99',x+i*12,y-8,35)
  }
 }
 if(act===3){
  for(const x of [46,720,1496])glow('#a7c4ffe0',x,451,211,77)
 }
 runway(ctx,act,home)
 if(home){
  // The foreground rail runs behind his knees.
  for(let x=52;x<1620;x+=445){
   rect('#252636',x,397,22,195);rect('#af9862',x+4,397,5,187)
   rect('#35333a',x-16,571,54,17)
  }
  rect(grad(394,28,'#fff2a1','#726c49','#181f2c'),0,394,1600,28)
 }
}
// Horizontal skating plane. Camera at 153, horizon at row 405. The
// standing line is the projection of (x,0,0). Project wear in screen space
// to keep the narrowest lines continuous at either sampling density.
function runway(ctx,act,home){
 const paint=canvas(1920,1200)
 paint.scale(1.2,1.2)
 ground(paint,act,home)
 const scene=new T.Scene()
 const cam=new T.PerspectiveCamera(53.13,1.6,1,4000)
 cam.setViewOffset(1600,1000,0,95,1600,1000);cam.position.set(0,153,1000)
 const map=new T.CanvasTexture(paint.canvas)
 const surface=new T.ShaderMaterial({
  uniforms:{wear:{value:map}},transparent:true,
  vertexShader:`varying vec3 local;
  void main(){
    local=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`uniform sampler2D wear;varying vec3 local;
  void main(){
   vec4 color=texture2D(wear,gl_FragCoord.xy/vec2(1920.,1200.));
   float gleam=pow(max(0.,1.-abs(local.x*.002+local.y*.00037+.45)),6.);
   color.rgb+=vec3(.068,.057,.026)*gleam;
   gl_FragColor=color;
  }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(6050,5720),surface)
 mesh.rotation.x=-Math.PI/2
 scene.add(mesh)
 ctx.drawImage(render(scene,cam,1920,1200),0,0,1600,1000)
 map.dispose();mesh.geometry.dispose();surface.dispose()
}
function ground(c,act,home){
 const {rect,grad,glow,line,poly,oval}=pen(c)
 const top=act===3?471:502, r=rand(782)
 const base=act===1?['#585d62','#313b46','#232632']:act===2?['#80766a','#404047','#292c36']:['#e4e6da','#9eacae','#303745']
 rect(grad(top,274,...base),0,top,1600,704)
 const sheen=act===3?'#fffcec':'#fff0ad'
 for(let j=0;j<9;j++){
  let x=j*183+r()*109
  glow(sheen+'38',x,top+5,140,81+r()*161)
 }
 if(act===2){
  // Fractured concrete ramp on the duckboards, the smooth line between
  // the broken margins wide enough for both of the girl's trucks.
  for(let s of [-1,1])for(let j=0;j<88;j++){
   let x=(s<0?0:1600)-s*r()*420,y=500+r()*32
   poly(j%2?'#4a413c':'#665849',x-19,y+9,x,y-r()*18,x+26,y+5)
  }
  for(let j=0;j<4;j++)line('#a38e59',3,0,544+j*14,462,541+j*14)
  line('#302932',5,601,502,673,523,611,529,695,579,671,616)
 }
 const van=[700,405]
 for(let i=-8;i<10;i++){
  const x=800+i*153
  line('#20263892',2,x,top,van[0]+(x-van[0])*5,900)
 }
 for(let y=top;y<910;y+=15+(y-top)*.657){
  rect(act===3?'#37445940':'#191e266e',0,y,1600,3);rect(sheen+'44',0,y+3,1600,1)
 }
 for(let j=0;j<1080;j++){
  const x=r()*1600,y=top+r()**2*326
  line(j%4?'#17223830':'#fffde225',.5+r()*2,x,y,x+20*r()**2+1,y+.2)
 }
 for(let i=0;i<6;i++){
  c.beginPath();c.ellipse(290+i*48,671+i*8,687,83,-.112,3.12,5.826)
  c.strokeStyle='#f9e57a33';c.lineWidth=2;c.stroke()
 }
 if(act===3){
  rect('#53636a',0,599,1600,54)
  for(let i=0;i<65;i++)rect(i%2?'#758893':'#8899a0',i*29,601,27,21)
  rect(grad(581,20,'#9ca4a5','#7b8584'),0,581,1600,20)
 }else{
  for(let x of [0,313,965,1448]){
   rect(grad(497,10,'#ede49c','#625d4c'),x,497,151,10)
   glow('#ffef8a63',x+71,498,216,26)
  }
 }
 if(!home&&act!==3){
  for(let j=0;j<18;j++){
   let x=25+r()*100,y=507+r()*47
   poly(act===2?'#635b59':'#414753',x-41,y,x,y-28,x+13,y-11,x+27,y-4,x+51,y+9)
   if(act===2&&j%3===0){
    line('#cdc2a0',7,x,y,x+34,y-9);oval('#cdc2a0',x,y,6)
   }
  }
 }
 smoke(c,0,top,1600,400,0x11182e,.385)
}
export function weather(c,act){
 const {rect,grad,glow,line,oval}=pen(c),r=rand(42)
 if(act===1)for(let j=0;j<383;j++){
  const x=r()*1600,y=r()*620
  line('#e9f9ff30',.7+r()*.61,x,y,x-6,y+16)
 }
 for(let i=0;i<54;i++){
  const x=r()*1600,y=r()*570,k=act===2?'#ffbf64':'#fff2a4'
  oval(k+'b8',x,y,1+r()*1.1,r()*2+.37)
  if(i%3===0)glow(k+'66',x,y,9)
 }
 const v=c.createRadialGradient(810,367,308,819,396,937)
 v.addColorStop(0,'#15172400');v.addColorStop(1,'#050615b8')
 rect(v,0,0,1600,1000)
 rect(grad(0,166,'#0e102271','#0f162200'),0,0,1600,167)
}
// Project the silhouette away from the key onto the ground. No outline pass.
export function actor(ctx,p,x,y,h,mask=false,shadow=0){
 const {glow}=pen(ctx)
 if(!mask&&shadow){
  const f=canvas(p.w,p.h)
  f.drawImage(p.film,0,0)
  f.globalCompositeOperation='source-in';f.fillStyle='#080e16';f.fillRect(0,0,p.w,p.h)
  ctx.save()
  ctx.translate(x,shadow)
  ctx.transform(1,0,.51,-.23,0,0)
  ctx.globalAlpha=.68;ctx.filter='blur(2px)'
  place(ctx,{...p,film:f.canvas},0,y-shadow,h)
  ctx.restore()
  glow('#070a10ea',x,shadow,h*.397,h*.061)
  glow('#0a1016ee',x,shadow,h*.355,h*.027)
 }
 ctx.save()
 // Partial shade cast by the vault onto the stage.
 if(!mask&&shadow)ctx.filter='brightness(90%) contrast(106%)'
 place(ctx,p,x,y,h)
 ctx.restore()
}
// Ledges in the projection of the ground. Leave the foreground to the hand.
function landing(c,act){
 const {rect,line,poly,oval,grad,glow}=pen(c),r=rand(4763)
 function slab(x,y,w,d,tone='#666858'){
  rect(grad(y,d,'#3a4243','#171e23'),x,y,w,d)
  poly(tone,x,y,x+33,y-19,x+w-24,y-19,x+w,y)
  line('#c6b568',4,x,y,x+w,y)
  for(let i=0;i<8;i++)line('#12192177',1+r()*2,x+r()*w,y,x+r()*w,y+r()*d)
 }
 if(act===1){
  // The high landing and the lower cracked nave.
  for(let j=0;j<6;j++)slab(1052+j*38,565-j*21,620,32,'#989474')
  for(let j=0;j<25;j++){
   const x=953+r()*178-97
   line('#0c1119',1+r()*3,x,540,x-33+r()*54,557,x-77+r()*142,560+r()*62)
  }
  for(let j=0;j<10;j++)slab(-41,476+j*18,159+j*58,26,'#454e4c')
  for(let j=0;j<4;j++)line('#1b252a',12,32+j*163,419,32+j*163,587)
  line('#141b20',17,-20,425,643,417)
  line('#ad9b58',6,-20,419,643,411)
  line('#ffedaa',2,-20,417,643,409)
 }else if(act===2){
  // The launch lip is a shell-broken section of the highway.
  poly('#242528',0,482,389,441,466,478,409,489,521,557,0,614)
  poly('#7c7362',0,461,348,421,393,445,0,488)
  line('#e2d191',6,0,485,393,442)
  for(let j=0;j<9;j++)line('#533e31',4,352,464+j*9,463+r()*55,466+j*7,535+r()*34,490+r()*9)
  slab(648,550,453,55,'#826d57')
  slab(1154,481,494,121,'#8c8477')
  for(let j=0;j<36;j++){
   let x=1100+r()*508,y=501+r()*94
   poly(j%2?'#393339':'#554b42',x-31,y,x+7,y-r()*25,x+41,y+5,x-27,y+14)
  }
 }else{
  slab(1154,466,427,131,'#c3c6b0')
  rect('#552638',1156,473,46,106)
  rect('#542338',1524,475,41,109)
  rect('#776c41',1258,484,248,44)
  for(let y of [499,510,517])rect('#322c21',1284,y,191,4)
  slab(612,550,554,80,'#9aa498')
  oval('#bcc3b6',108,610,531,162)
  oval('#253237',110,632,527,161)
  for(let j=0;j<25;j++){
   let x=30*j,y=625-151*Math.sqrt(Math.max(0,1-((x-110)/527)**2))
   if(x>610)break
   poly(j%3?'#256668':'#346e64',x,y,x+27,y+5,x+28,y+36,x,y+27)
  }
  oval('#161f28',119,658,504,136)
 }
}
export const fights=[
 [['player','roll',.172,415,189],['knight','idle',.578,545,418],['trooper','idle',.872,461,228]],
 [['player','grab',.163,423,198],['brute','idle',.554,548,374],['bailiff','idle',.858,480,342]],
 [['player','spin',.174,454,218],['attendant','idle',.584,549,381],['lord','idle',.863,465,332]]
]
export function fight(c,act,mask){
 const {width:w,height:h}=c.canvas
 c.save();c.scale(w/1600,h/1000)
 if(!mask){
  scenery(c,act)
  weather(c,act)
  const {rect,grad}=pen(c)
  landing(c,act)
  rect(grad(553,251,'#161c2300','#323b42eb','#30363c'),0,553,1600,511)

 }
 c.restore()
 for(const [id,pose,x,y,t] of fights[act-1]){
  const p=photo(id,pose,Math.ceil(t*h*.0015),act===1?0:1)
  actor(c,p,x*w,y*h/1000,t*h/1000,mask,(id==='player'?[487,461,463][act-1]:y)*h/1000)
 }
 if(!mask){
  const {line,glow}=pen(c)
  if(act===3){
   const x=w*.174,y=h*.395
   c.save();c.translate(x,y);c.rotate(.174)
   for(let i=0;i<2;i++){
    c.beginPath();c.ellipse(0,-i*h*.054,.131*h,.03*h,0,-.1,2.88)
    c.lineWidth=h*.003;c.strokeStyle='#fff5acb8';c.stroke()
   }
   c.restore()
  }
  const r=rand(42)
  for(let j=0;j<15;j++){
   let x=w*.173-r()*h*.105,y=h*(act===1?.414:act===2?.423:.424)+r()*9
   line('#ffe481a8',h*.0016,x,y,x-r()*84,y-(act===1?.09:.46)*r()*52)
  }
  patina(c,681,8)
 }
}
