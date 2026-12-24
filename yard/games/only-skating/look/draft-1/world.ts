import {T,Node,V,D,tau,group,rot,box,oval,cyl,rod,wire,ring,plate,iron,coal,brass,canvas,black,light,spark,random,decal,paper,bloom,haze} from './iron'
import {figure} from './cast'
import {stone,slate,dark,city,mist,chain,rail,landing,lancet,fractures} from './places'
const mud='#444642',rust='m5a5048',concrete='#747672'
export function rank(p:Node,count:number,step:number,z:number,y:number,s:number,levy=false){
  const base=figure(levy?'levy':'unbending')
  // Cull sub-pixel hardware from ranks at architectural scale.
  const tiny:Node[]=[]
  base.updateMatrixWorld()
  base.traverse(o=>{
    if(o instanceof T.Mesh){
      o.geometry.computeBoundingSphere()
      const radius=o.geometry.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()
      if(radius*s<.037)tiny.push(o)
    }
  })
  for(const node of tiny)node.removeFromParent()
  for(let i=0;i<count;i++){
    const a=base.clone()
    a.position.set(step*(i-(count-1)*.5),y,z)
    a.scale.multiplyScalar(s);p.add(a)
  }
}
function flare(p:Node,x:number,y:number,z:number){
  oval(p,light,x,y,z,.057)
  const c=paper(360,384),r=random(356)
  for(let i=0;i<34;i++)bloom(c,172+i*2+r()*17,257-7*i,10+i*.7,'#d1dfee',.21)
  bloom(c,180,260,141,'#d9f8ff',.45)
  bloom(c,180,260,170,'#effbff',.59,.071)
  bloom(c,180,260,31,'#ffffff')
  decal(p,c,x,y+.84,z+.036,4.5,4.8,true)
}
function razor(p:Node,x:number,y:number,z:number,w:number){
  const r=random(331+z)
  for(let j=0;j<8;j++){
    const a=rot(group(p,x+j*w/7,y,z),0,0,r()*44-22)
    box(a,mud,0,0,0,.084,1+r()*.7,.081)
  }
  const path:V[]=[]
  for(let j=0;j<260;j++){
    const a=tau*j/14
    path.push([x+j*w/260,y+.3+.33*Math.sin(a),z+.33*Math.cos(a)])
    if(j%4===0){
      const [u,v,b]=path[j]
      rod(p,rust,[u-.061,v-.076,b],[u+.074,v+.062,b],.011)
    }
  }
  wire(p,rust,path,.018,360)
  rod(p,rust,[x,y,z],[x+w,y+.39,z],.017)
}
function hulk(p:Node){
  const t=rot(group(p,-7.38,1.67,-7.1),4,28,13)
  box(t,mud,0,0,0,5.1,1.399,2.1,.12)
  box(t,iron,-.5,.792,0,2.87,.761,1.95,.104)
  box(t,mud,-.31,1.232,.293,1.73,.24,1.6)
  for(let k=0;k<7;k++){
    const x=-2.158+.724*k
    rod(t,dark,[x,-.363,1],[x,-.363,1.24],.39)
    ring(t,mud,x,-.363,1.258,.256,.06)
    box(t,'#393934',x,.338,1.058,.671,.459,.08)
  }
  for(let i=0;i<5;i++)box(t,black,-1.444+i*.25,.863,1,.141,.283,.101)
  rod(t,rust,[-.861,.953,0],[-1.36,3.87,0],.028)
  rod(t,rust,[.421,1,.291],[1.77,2.64,.205],.017)
  rod(t,iron,[.872,.872,.422],[3.059,.85,.4],.236,.14)
}
export function front(p:Node){
  haze('657682',.042)
  const r=random(384)
  for(let i=-9;i<10;i++){
    const x=i*2.37,y=1+r()*.9
    box(p,mud,x,y,-19,2.56,3.4,2.2)
    const h=r()*3.4
    cyl(p,mud,x+.2,y+1.51+h*.5,-19,.381,h,.238)
    cyl(p,rust,x+.2,y+1.37+h,-19,.308,.238)
    if(i%2===0){
      for(let k=0;k<3;k++)box(p,k%2?spark:'!ff9046',x+.162*k,y+1.472,-17.871,.124,.193+r()*.146,.113)
      mist(p,x+.18,y+1.468,-17.6,.97,.42,'#ff8a3a',.28)
    }
    const u=x+r()*2
    wire(p,iron,[[u,3,-18],[u+.2,4,-18],[u+r()*2,5,-18]],.038)
  }
  const bridge=rot(group(p,9,5.2,-10),0,0,-4)
  box(bridge,concrete,2.6,0,0,9,.52,1.99)
  box(bridge,mud,1.782,-1.531,0,1.21,3.338,1)
  box(bridge,stone,2.6,-.355,.777,9,.264,.193)
  rail(bridge,[-1.76,.791,.911],[6.771,.791,.911],18,.588)
  for(let i=0;i<18;i++){
    const z=r()*1.829-.94,y=r()*.398-.213
    rod(bridge,rust,[-1.89,y,z],[-2-r()*1.12,y-r()*.57,z],.028)
    box(bridge,concrete,-1.83,y,z,r()*.721,.191,.352)
  }
  hulk(p)
  const rim:number[][]=[[-19,-4]]
  for(let i=-130;i<=130;i++){
    const x=i*.14
    rim.push([x,1.462+.098*Math.abs(x)+r()*.172+.061*Math.sin(x*3)])
  }
  rim.push([19,-4])
  plate(p,'#56574e',rim,-8,1.101,0)
  for(let i=0;i<14;i++){
    const x=r()*20-10
    rot(box(p,mud,x,1.38+.098*Math.abs(x),-7.57,.3+r()*1.4,.153+r()*.32,.462),4,12,r()*28-14)
  }
  razor(p,-10,2.258,-6.91,7);razor(p,3.4,2.4,-6.9,8)
  for(const x of [-9,-3.24,2,6.16]){
    const y=4.2+r()*2
    flare(p,x,y,-9.28)
    mist(p,x,y,-9.03,5.88,4.136,'#72bde6',.235)
  }
  mist(p,0,1.47,-6.4,43,3.55,'#bbd0dd',.12)
  mist(p,-6,2.227,-5,18,3.12,'#a3b6c4',.13)
  mist(p,6,2.227,-5,18,3.12,'#c1ccca',.105)
  box(p,'w4e514e',0,-.149,2,22,.282,12)
  // A sunk, broken duckboard path. Water runs through gaps between the planks.
  for(let j=-7;j<22;j++){
    for(let k=-3;k<4;k++){
      const x=k*2.21+.27*Math.sin(j*.21)
      if(r()<.116||Math.abs(x)>5.1)continue
      const t=rot(group(p,x,-.041-r()*.011,j*.391),0,r()*3-1.5,r()*.7-.35)
      const b=r()
      box(t,j%2?'w606051':'w58594d',0,0,0,2.19-b**5*.72,.097,.353,.012)
      if(b>.88)for(let i=0;i<3;i++)box(t,'w4e5145',.843,.01,i*.099-.139,r()*.46,.062,.07)
      for(const s of [-1,1])cyl(t,rust,s*.74,.051,.063,.019,.003)
    }
  }
  for(let j=0;j<164;j++){
    const x=r()*13-6.5,z=r()*9-3
    oval(p,'w434644',x,-.034,z,.06+r()**2*.53,.041+r()*.026,.074+r()*.358)
  }
  for(const x of [-4.36,-1.8,1.14,3.28]){
    const c=paper(192,384)
    for(let i=0;i<170;i++)bloom(c,96+r()*58-29,r()*384,r()*38+9,'#d2ecf5',r()*.22,.056)
    rot(decal(p,c,x,.038,1.28,2.03,5.43,true),-90)
  }
  for(let i=0;i<70;i++){
    const x=(i%2?1:-1)*(4.84+r()*3.6),z=r()*10-3
    oval(p,mud,x,-.067,z,r()*.74,.15+r()*.17,r()*.7)
    if(i<20){
      const a=rot(group(p,x,.243,z),0,25+r()*71,7)
      rod(a,canvas,[-.25,0,0],[.25,0,0],.032)
      for(const s of [-1,1])for(const j of [-1,1])oval(a,canvas,.24*s,.024*j,0,.051,.035,.054)
    }
  }
}
export function exhibit(p:Node,x:number,y:number,z:number,i:number){
  const t=group(p,x,y,z)
  box(t,black,0,-.5,0,4.71,.93,2.106,.041)
  box(t,iron,0,-.064,0,4.969,.147,2.416)
  box(t,brass,0,-.298,1.071,.752,.273,.068)
  if(i%2)for(let j=0;j<8;j++)box(t,'#b7b8b4',-.92+.282*j,.11*(j+1),0,.291,.22*(j+1),1.3)
  else{
    const m=group(t,0,1.376,0)
    for(let j=0;j<25;j++){
      const a=(j-12)*.099
      rot(box(m,'#c0c3bd',1.46*Math.sin(a),-1.294*Math.cos(a),0,.241,.141,1.33),0,0,a/D)
    }
  }
  for(let k=-2;k<=2;k++){
    cyl(t,brass,k,.432,.951,.034,.864)
    oval(t,brass,k,.87,.951,.067)
    if(k<2)wire(t,coal,[[k,.839,.956],[k+.5,.516,.956],[k+1,.839,.956]],.026,10)
  }
}
export function dome(p:Node){
  haze('486780',.021)
  for(let i=-4;i<=4;i++){
    const x=i*4.93
    for(const s of [-1,1]){
      const a=x+s*1.16
      rod(p,black,[x,2,-13],[a,6,-13],.378,.307,8)
      rod(p,black,[a,6,-13],[x+s*4.34,10,-14],.306,.22,8)
      rod(p,iron,[x+s*.372,2,-13],[a+s*.42,6,-13],.044)
    }
  }
  for(const y of [4.413,6.665,7.372]){
    box(p,black,0,y,-12.38,48,.108,.21)
    box(p,iron,0,y+.139,-12.38,48,.039,.19)
  }
  for(let j=0;j<3;j++)box(p,dark,0,5.6+j*.24,-13,48,j===1?.254:.073,.489)
  for(let i=-3;i<=3;i++){
    const x=i*5.77
    exhibit(p,x,2.819,-10,i)
    for(const s of [-1,1]){
      const post=x+s*2.38
      box(p,black,post,1.894,-9.72,.325,1.693,1.091)
      rod(p,iron,[post,1.78,-9.077],[x+s*1.416,2.686,-9.077],.089)
    }
    for(let j=0;j<3;j++)box(p,iron,x,2.69-j*.095,-8.87,4.91-j*.082,.026,.109)
  }
  box(p,black,0,.798,-10,36,2.381,1.48)
  for(const x of [-8.1,-4.54,-.79,3.65,7.44]){
    const sentry=figure('attendant')
    // Recessed cold light behind each watchman stops the coat merging with the case.
    mist(p,x,2.07,-8.69,2.66,2.31,'#88b3c8',.68)
    sentry.scale.multiplyScalar(.82)
    sentry.position.set(x,.603,-8.106)
    p.add(sentry)
  }
  mist(p,0,1.15,-7.4,32,2.4,'#91acba',.13)
  box(p,'#b5bfbb',0,.432,-5.41,26,1.812,.32)
  box(p,'m707878',0,1.364,-5.231,26,.092,.412,.042)
  for(let i=-55;i<56;i++){
    for(let j=0;j<2;j++)box(p,(i+j)%3?'#406272':'#909b93',i*.225,1.22-j*.117,-5.228,.225,.117,.042)
  }
  const patina=random(17)
  for(let i=0;i<178;i++){
    const x=patina()*17-8.5,h=patina()**4*.37+.021
    rod(p,'#525b5c',[x,1.378,-5.016],[x+.029,1.361-h,-5.013],.016+patina()*.041,.002,4)
    if(i%5===0)rot(box(p,stone,x,1.227,-5.191,.17,.089,.043),0,0,patina()*31)
  }
  const paint=paper(512,264)
  paint.font='251px "League Gothic"';paint.fillStyle='#243640f1';paint.textAlign='center';paint.fillText('720',256,221)
  const r=random(57);paint.globalCompositeOperation='destination-out'
  for(let i=0;i<1600;i++)paint.fillRect(r()*512,r()*264,r()*11,r()*3)
  rot(decal(p,paint,-2.19,.547,-5.188,2.54,1.226),0,0,7)
  for(const s of [-1,1])for(let j=0;j<21;j++){
    const a=j*.075
    rot(box(p,'#a8b2b5',s*(4.15+1.591*Math.sin(a)),1.448-1.66*Math.cos(a),1,.313,.461,13),0,0,a*s/D)
  }
  for(let i=-5;i<6;i++)for(let j=-4;j<=8;j++)box(p,'w777f7e',i*1.31,-.138,j*1.13,1.304,.275,1.128,.01)
  fractures(p)
}
export function home(p:Node){
  city(p)
  landing(p)
  const t=group(p,0,0,-2.05)
  for(const s of [-1,1]){
    box(t,stone,s*5.36,2,0,4.36,8,.7)
    for(let j=0;j<6;j++){
      box(t,'#505057',s*(3.57+j*.331),2,.356,.214,7,.122,.037)
      for(let i=0;i<5;i++)box(t,stone,s*(3.57+j*.331),.68+i*.913,.456,.294,.141,.151)
    }
    box(t,slate,s*3.14,.953,0,.42,2.13,.986)
    for(let j=0;j<4;j++)box(t,dark,s*3.14,1.633+.121*j,0,.603,.072,1.16)
    for(let j=0;j<18;j++){
      const a=(j+.5)*Math.PI/36
      rot(box(t,j%2?stone:slate,3.447*s*Math.cos(a),1.934+3.04*Math.sin(a),0,.857,.327,.892),0,0,a*s/D)
    }
  }
  chain(t,[-3,3.596,.42],[.06,5.64,.42],29,.058,1.09)
  for(let j=0;j<4;j++)box(t,j%2?slate:stone,-3.36,.558+j*.54,.443,2.14,.53,.271)
  const c=paper(480,256),r=random(495)
  c.fillStyle='#0b0e1a'
  for(let i=0;i<186;i++){c.beginPath();c.arc(240+(r()-.5)*383,125+(r()-.5)*152,r()**4*53,0,tau);c.fill()}
  for(let j=0;j<38;j++)c.fillRect(128+r()*222,120,1+r()*6,r()*139)
  c.save();c.translate(222,176);c.rotate(-.1);c.font='144px "League Gothic"';c.fillStyle='#cac5ae';c.textAlign='center';c.fillText("DON'T",0,0);c.restore()
  decal(t,c,-3.156,1.862,.59,1.66,1)
  const niche=lancet(t,-3.246,.417,.626,.872,1.023)
  for(let j=0;j<10;j++){
    const x=r()*.688-.344,h=.102+r()*.258
    cyl(niche,canvas,x,h/2,.14+r()*.09,.039,h)
    oval(niche,spark,x,h+.056,.246,.022,.063,.024)
    mist(niche,x,h+.054,.261,.21,.52,'#ff983f',.55)
  }
  const bed=rot(group(p,-2.73,.099,-.758),0,-19,0)
  box(bed,'#4f584f',0,0,0,1.741,.192,.74,.091)
  for(let j=0;j<8;j++)box(bed,'#78795e',-.57+j*.18,.056,0,.195,.181,.759,.073)
  rod(bed,canvas,[-.712,.14,-.298],[-.712,.14,.291],.158)
  const deep=paper(512,512)
  const veil=deep.createLinearGradient(0,0,0,512)
  veil.addColorStop(0,'#18273800');veil.addColorStop(.54,'#182738ea');veil.addColorStop(1,'#18273800')
  deep.fillStyle=veil;deep.fillRect(0,0,512,512)
  deep.globalCompositeOperation='destination-in'
  const fall=deep.createLinearGradient(0,0,512,0)
  fall.addColorStop(0,'#0000');fall.addColorStop(.38,'#000');fall.addColorStop(.62,'#000');fall.addColorStop(1,'#0000')
  deep.fillStyle=fall;deep.fillRect(0,0,512,512)
  decal(p,deep,0,1.035,-.45,5.062,4.382)
  mist(p,0,1.25,-4.4,14,5.5,'#a3bdce',.08)
  mist(p,2.55,.864,-1.05,5.38,3.26,'#a7c4d3',.044)
  mist(p,-1.73,.69,-.609,4.56,2.39,'#b2ccde',.12)
}

// Kept in focus with the sitter, in front of the smoke under the viaduct.
export function oldestRail(p:Node,occupied:boolean){
  const t=group(p,0,.655,.133)
  t.scale.x=.821
  rod(t,'m625849',[-1.284,0,0],[1.284,0,0],.062,.062,12)
  rod(t,'m939085',[-1.28,.043,.031],[1.28,.043,.031],.014)
  for(const k of [-1,1]){
    const x=k*1.16
    cyl(t,'m655d51',x,-.321,0,.049,.663)
    rod(t,iron,[x,-.36,0],[x-.23*k,-.021,0],.029)
    for(const y of [-.594,-.081])cyl(t,'m817864',x,y,0,.071,.089)
    for(const y of [-.569,-.104])cyl(t,brass,x,y,0,.076,.018)
    box(t,iron,x,-.636,0,.254,.044,.211,.009)
    rod(t,brass,[k*1.132,0,0],[k*1.19,0,0],.072)
    if(occupied)rod(t,'!171923',[.014,0,0],[k*.211,0,0],.064,.064)
  }
}
