import * as T from "three"
import { Drawing, joint, sin, cos, PI, ink, milk, petal, lagoon, citron, type Point, type Ring } from "./forms.ts"

import { ids, type Id, type Pose } from "./names.ts"
type Family="flashes"|"threads"|"teeth"|"lure"|"jaws"|"slime"|"legs"|"eye"

function maren(d:Drawing,late:boolean) {
  const g=d.body, rose="ed468b", blush="ff9ab6", wine="93336b"
  // Eight different paths. Leave open water inside each crook.
  const arms:Point[][]=[
    [[-7,1],[-30,4],[-45,15],[-57,11],[-60,1],[-54,-4],[-50,0],[-53,3]],
    [[-9,-3],[-26,-11],[-44,-14],[-58,-25],[-69,-23],[-68,-16],[-64,-16]],
    [[-8,-5],[-22,-18],[-28,-34],[-42,-40],[-49,-35],[-47,-30],[-43,-32]],
    [[-6,-5],[-10,-24],[-10,-43],[-19,-52],[-27,-48],[-24,-44]],
    [[3,-6],[7,-22],[15,-38],[11,-51],[4,-52],[1,-46],[5,-44]],
    [[7,-3],[22,-12],[28,-27],[43,-34],[51,-26],[47,-20],[42,-22]],
    [[9,0],[30,-3],[44,7],[57,7],[66,0],[75,6],[72,12]],
    [[9,2],[24,7],[37,22],[35,33],[27,34],[24,28],[27,26]],
  ]
  arms.forEach((line,i)=>{
    if(late&&i===3)return
    const a=joint(g,0,0,[-3,-9,1,6,9,5,-6,-12][i]!)
    const path=d.cord(a,i===1||i===7?wine:rose,line,8.7,.32,.86)
    for(let k=0;k<9;k++){
      const t=.19+k*.077,p=path.getPointAt(t),v=path.getTangentAt(t)
      const r=8.7*(1-t)**.86,sg=i<4?1:-1
      const x=p.x-v.y*r*.7*sg,y=p.y+v.x*r*.7*sg
      d.oval(a,"!ffccbe",x,y,r*.72,r*.33,r*.31,r*.23)
      if(k<6)d.oval(a,"!ad3866",x,y,r*.936,r*.147,r*.126,r*.03)
    }
    d.bones.push((t,b,h,fall)=>{
      const swing=sin(t*2.4+i)*.062
      a.rotation.z=swing+b*[.3,.2,-.28,.13,.39,.66,-.1,-.59][i]!+(h*.31+fall*.33)*(i<4?1:-1)
      a.rotation.y=.082*cos(t*2+i)+h*(i-4)*.066
      a.scale.x=1+(i>3?.23:-.08)*b-.13*h
    })
  })
  const head=joint(g)
  const mantle=d.oval(head,rose,-9,23,0,25,29,23,.51)
  d.oval(head,rose,1,6,0,22,18,18)
  d.oval(head,rose,16,11,-4,10,11,9)
  d.eye(head,19,12,4,7.6,1,citron,true,.14)
  d.oval(head,rose,3,10,14,13,13,7)
  d.eye(head,5,10,19,11,1,citron,true,.26)
  // The crown of pale rings runs down one cheek.
  for (const [u,v,r] of [[-15,11,3.7],[-8,17,2],[-17,2,2.2],[-8,6,1.7],[1,15,2.5],[10,13,1.4],[-14,-5,1]] as const){
    const z=23*Math.sqrt(1-u*u/625-v*v/841)
    d.oval(head,"!ffd5be",-9+u*cos(.51)-v*sin(.51),23+u*sin(.51)+v*cos(.51),z, r,r,1.5)
    if(r>3)d.oval(head,"!cf3d81",-9+u*cos(.51)-v*sin(.51),23+u*sin(.51)+v*cos(.51),z+1.45,r*.57,r*.57,.23)
  }
  d.cord(head,blush,[[-26,29,14],[-21,42,13],[-7,49,9],[4,45,6]],1.7)
  d.cord(head,wine,[[14,1,13],[11,-1,15],[7,-1,17]],.81,.12)
  d.bones.push((t,a,h,down)=>{
    mantle.scale.y=29+sin(t*2)*1.25-4*a
    head.rotation.z=-.21*a+.12*h+.17*down
    head.position.x=6*a-6*h
  })
}

function squid(d:Drawing,chief:boolean) {
  const g=d.body, dye=chief?"9d245d":"b7c8cf", flash="f72d52", trim=chief?"ea6290":"ad7296"
  const body=joint(g,-5,1)
  body.rotation.z=chief?.37:.24
  const wing=chief?38:26
  for (const s of [1,-1]){
    const j=joint(body,37,0)
    d.fin(j,dye,[[-15,7*s],[-5,19*s],[10,wing*s],[19,(wing+3)*s],[25,25*s],[35,10*s],[36,0],[-3,0]],0,3)
    d.fin(j,flash,[[2,18*s],[16,(wing-2)*s],[28,16*s],[16,(wing-9)*s]],2.2,.6,.2)
    d.flutter(j,s,.06,s*.31)
  }
  d.hull(body,dye,[[-9,0,.1],[-5,0,15],[6,0,19],[30,0,18],[56,1,11],[78,0,.2]],3,trim)
  d.cord(body,"!fff8e1",[[1,7,13],[17,8,12],[34,9,11],[61,6,7]],2.8)
  const spots=Array.from({length:5},(_,i)=>
    d.oval(body,"!"+flash,14+i*8,-2,14-i*.92,2.3-i*.21,2.25-i*.2,1))
  d.oval(g,dye,-14,-3,0,17,16,14,.25)
  d.oval(g,flash,-12,-1,10,13,12,6)
  d.eye(g,-14,0,15,10,-1,chief?citron:lagoon,false,chief?.45:.18)
  if(chief)d.cord(g,"!"+milk,[[-26,6,16],[-14,12,17],[-2,15,15],[6,17,6]],2.4)
  for(let i=0;i<10;i++){
    const arm=joint(g,-22,-5,(i%3)*5-5)
    const s=i%2===0?1:-1,long=i<2,k=Math.floor(i/2)
    const reach=long?72:25+4*k
    const y=long?s*(chief?28:21)-8:s*(4*k)-6
    const path:Point[]=[[0,0],[-13,s*(2+k)-4],[-reach*.71,y*.84+s*3],[-reach,y],[-reach-5,y+s*(long?5:2)]]
    d.cord(arm,i===1||i===2?flash:dye,path,long?3.6:4.5,long?1.2:.12)
    if(long){
      d.oval(arm,flash,-reach-5,y+s*5,0,8,2.55,2.7,-s*.78)
      d.oval(arm,milk,-reach-7,y+s*7,2,4,1,1,-s*.78)
    }
    d.bones.push((t,a,h,f)=>{
      arm.rotation.z=sin(t*2.4+i)*.067+s*(a*.24-h*.3)+f*.46
      arm.scale.x=1+.28*a-.18*h
    })
  }
  // A single white pulse runs down the row of red photophores.
  const red=d.paint("!"+flash),white=d.paint("!"+milk)
  return (time:number)=>{
    const cursor=time*6%10
    spots.forEach((spot,i)=>{spot.material=cursor>=i+1&&cursor<i+2?white:red})
  }
}

function agnes(d:Drawing){
  const g=d.body,dye="94335d"
  d.oval(g,dye,-4,16,0,21,28,17,-.27)
  for(const s of [-1,1]){
    const fin=joint(g,s*12,26,-1)
    d.oval(fin,"ba5472",8*s,5,0,7,14,4,-s*.85)
    d.flutter(fin,s,.27,s*.32)
  }
  const skirt=joint(g,0,7)
  d.fin(skirt,"883358",[[-16,1],[-31,-22],[-47,-32],[-32,-32],[-24,-38],[-15,-35],[-2,-45],[9,-38],[21,-42],[28,-34],[41,-36],[32,-24],[16,0]],0,7)
  for(let i=-3;i<=3;i++){
    const j=joint(skirt,i*4,0,6)
    d.cord(j,"b86686",[[0,0],[i*2,-14],[i*5,-26],[i*10,-46+Math.abs(i)*4]],3)
    d.oval(j,"!ffeaab",i*10,-46+Math.abs(i)*4,0,1.5)
  }
  d.eye(g,6,10,16,10,1,"89e6ca")
  d.bones.push((t,a,h,f)=>{
    skirt.rotation.x=.16*sin(2*t)+a*.31+h*.38-f*.25
    skirt.rotation.z=.16*h+.37*f
    skirt.scale.set(1+.18*h-.12*f,1-.17*h+.08*f,1)
  })
}

// The whale falls belly up. The two flukes fold over at the tail stock,
// and the weight of the limp flipper hangs well below the shoulder.
function fallenWhale(d:Drawing){
  const g=d.body, grey="565268"
  const side=joint(g)
  const outline:Ring[]=[[-68,-5,.1],[-59,-5,4],[-43,-3,6],[-24,2,11],[3,5,19],[28,5,24],[55,1,22],[79,-4,17],[94,-8,10],[100,-10,3],[101,-10,.2]]
  d.hull(side,grey,outline,6)
  side.rotation.x=PI
  const flukes=joint(g,-57,4,1)
  d.fin(flukes,"61566f",[[8,1],[-5,3],[-15,2],[-28,-2],[-37,-8],[-42,-13],[-34,-11],[-24,-8],[-9,-6],[5,-1]],-1,2)
  d.fin(flukes,grey,[[5,1],[-4,4],[-13,1],[-20,-6],[-23,-15],[-22,-23],[-18,-30],[-15,-33],[-15,-25],[-12,-17],[-5,-9],[4,-3]],1,2)
  d.fin(g,grey,[[-37,-4],[-39,-12],[-37,-13],[-30,-10],[-21,-10]],0,1.5)
  for(let i=0;i<6;i++){
    d.cord(g,"!bdaab4",[[5+i*4,7+i*1.53,16],[38+i*3,8+i*1.5,18],[75+i,13+i*1.18,13],[96,12+i*.48,6]],.54,.19)
  }
  d.cord(g,ink,[[100,9,4],[94,9.6,9],[71,7,15],[55,1,17],[49,1,18]],1.09,.3)
  d.cord(g,ink,[[52,-5,16],[49,-6.6,17],[45,-6.4,17],[43,-5.6,17]],1.04,.28)
  const limb=joint(g,28,-6,16)
  d.fin(limb,"757085",[[-6,1],[-4,-5],[-5,-15],[-7,-22],[-8,-36],[-6,-44],[-4,-50],[-2,-53],[0,-53],[1,-50],[2,-39],[6,-27],[9,-19],[9,-10],[6,-3],[3,1],[-1,2]],0,3,1.6)
  d.cord(limb,"!cac3cb",[[-6,-3,2],[-5,-14,2],[-8,-31,2],[-6,-43,2]],.67)
  return (u:number)=>{
    limb.rotation.z=-1.26*u
    flukes.rotation.z=-.24*u
  }
}

function sleeper(d:Drawing){
  const g=d.body, grey="757885"
  // Two low dorsals, a thick caudal peduncle, short paired fins and a broad nose.
  d.hull(g,grey,[[-91,1,0],[-84,1,7],[-71,1,10],[-53,2,15],[-27,1,21],[5,0,25],[37,1,26],[63,1,23],[79,1,18],[89,2,13],[94,3,7],[95,4,.1]],4,"9fa0ae")
  d.fin(g,grey,[[-42,13],[-48,23],[-46,26],[-42,27],[-34,26],[-24,21],[-18,17]],0,3,1.6)
  d.fin(g,grey,[[-77,7],[-81,15],[-80,17],[-73,17],[-63,11],[-60,8]],0,3,1.4)
  const tail=joint(g,-81,1)
  d.fin(tail,grey,[[6,5],[-5,7],[-17,13],[-36,20],[-52,21],[-54,20],[-49,14],[-39,9],[-29,5],[-19,-2],[-23,-7],[-32,-11],[-31,-14],[-20,-15],[-10,-11],[2,-5]],0,5,2)
  d.bones.push((t,a,h,f)=>{tail.rotation.z=.04*sin(t)+a*.13-h*.08-f*.09})
  d.fin(g,grey,[[-54,-8],[-66,-17],[-63,-18],[-52,-17],[-43,-13],[-37,-9]],4,2,1)
  const pectoral=joint(g,16,-10,16)
  d.fin(pectoral,grey,[[7,0],[3,-7],[-5,-14],[-16,-19],[-24,-19],[-28,-17],[-22,-11],[-18,-6],[-8,-1],[0,1]],0,4,1.5)
  d.flutter(pectoral,3,.051,.21)
  for(let i=0;i<5;i++)d.cord(g,"494557",[[22+i*3.6,4+i*.4,18.9],[20+i*3.6,-2,19.3],[21+i*3.6,-8,18.6]],.78,.34)
  for(let i=0;i<25;i++){
    const x=sin(i*6.82)*50-8,y=9+sin(i*34)*8,r=1+.48*cos(i*3.64)
    if(x < -34 && y>12)continue
    d.oval(g,i%3===0?"!aaabb2":"!696778",x,y,18-.06*Math.abs(x)-.022*y*y,r,r*.72,.5)
  }
  d.cord(g,ink,[[88,-7,7],[80,-8,12],[68,-8,16],[59,-10,16],[55,-13,15]],1.15,.64)
  d.oval(g,ink,87,2,9,1.2,.82,1)
  d.oval(g,ink,51,6,18,1.7,1)
  d.eye(g,67,4,16,5.1,1,"d5e5da",false,0,true)
  d.cord(g,grey,[[73,6,19],[69,8,21],[65,8,21],[60,7,19]],1.7,.73)
}

function fish(d:Drawing,id:"bosun"|"whisk"|"broadbill",late:boolean) {
  const g=d.body,big=id==="bosun",small=id==="whisk",blade=id==="broadbill"
  const col=big?"278e85":small?"ecdf7b":"325f88"
  const trim=big?"304467":small?"ef4283":"71efc7"
  const tail=joint(g,-52,0)
  const line:Point[]=big?(late?[[3,4],[-24,21],[-19,9],[-24,3],[-9,-3],[-21,-10],[-18,-17],[3,-5]]:[[3,5],[-21,20],[-26,16],[-28,4],[-25,-15],[-21,-18],[3,-4]]):
    [[4,4],[-11,11],[-29,blade?38:21],[-25,12],[-17,0],[-26,-13],[-29,blade?-35:-22],[-10,-9],[3,-3]]
  d.fin(tail,col,line,0,3)
  d.flutter(tail,1,.1,.29)
  const sections:Ring[]=big?[[-58,0,.1],[-50,0,9],[-37,0,14],[-18,4,24],[6,6,29],[32,2,25],[48,2,17],[54,0,7],[55,-2,.1]]:
    [[-59,0,.1],[-53,0,4],[-41,0,6],[-18,1,12],[7,1,small?19:16],[32,0,small?17:15],[49,1,11],[59,0,4],[60,0,.2]]
  d.hull(g,col,sections,big?1:small?2:blade?5:4,trim)
  if(big){
    const spines:Point[]=[[-43,10],[-41,23],[-26,27]]
    for(let i=-25;i<=14;i+=6)spines.push([i,39+sin(i*.1)*4],[i+3,32])
    d.fin(g,col,[...spines,[27,21],[6,8]],0,1)
    d.oval(g,"98ca96",40,-11,6,19,8,8,.2)
    d.cord(g,ink,[[56,0,9],[45,-5,14],[27,-8,16]],1.6)
    for(let i=0;i<10;i++) d.oval(g,"!fbf293",sin(i*5)*26,6+cos(i*7)*14,20,1.6)
  }
  if(!big){
    d.fin(g,col,blade?[[-29,7],[-3,22],[-9,32],[-23,50],[1,42],[19,15],[24,6]]:
      [[-24,7],[-16,14],[-17,small?27:32],[-6,28],[10,10]],0,2)
    d.fin(g,col,[[-36,-4],[-42,-16],[-17,-8]])
    if(small)for(let i=0;i<2;i++) d.cord(g,milk,[[48,-7,6],[48-i*5,-15,5],[39+i*8,-29,3],[12+i*19,-33-i*7,2]],1.65)
    if(blade)d.hull(g,"cee9cf",[[41,3,0],[53,3,4],[98,5,2],[137,6,0]])
    if(blade)for(let i=0;i<5;i++) d.cord(g,ink,[[19+i*2.7,6,11],[16+i*2.7,0,12],[17+i*2.7,-5,11]],.69,.38)
    d.cord(g,ink,[[59,0,5],[51,-3,9],[38,-4,10]],.91)
  }
  const wing=joint(g,big?12:9,big?-3:-2,big?22:13)
  d.fin(wing,big?"54c49f":col,[[0,3],[-12,1],[-23,-7],[-31,-(blade?30:13)],[-21,-(blade?23:14)],[-11,-12],[2,-4]],0,2)
  d.flutter(wing,4,.16,.5)
  d.eye(g,big?33:small?39:41,big?10:4,big?17:10,big?7:small?7:4.8,1,citron,false,big||blade?.29:0)
}

// Glim has a globular body and a deep, rising scoop under a steep forehead.
function angler(d:Drawing){
  const g=d.body,body="514266",cheek="80628d",lip="b486a1"
  const tail=joint(g,42,-7,-3)
  d.fin(tail,cheek,[[-11,4],[4,7],[18,17],[24,15],[22,8],[27,7],[28,-5],[23,-5],[23,-12],[16,-15],[1,-8],[-10,-6]],0,3)
  d.flutter(tail,3,.13,.32)
  d.oval(g,body,10,-4,0,41,40,32)
  d.oval(g,body,-5,4,5,26,29,24)
  d.fin(g,body,[[6,27],[13,41],[16,34],[23,42],[25,33],[37,37],[35,27],[48,26],[41,19],[51,10],[33,5],[24,15]],0,4)
  const rod=joint(g,-8,29,6)
  d.cord(rod,"86b592",[[0,-4],[-3,13],[-12,25],[-27,33],[-43,32],[-57,24],[-61,10]],3.4,1.3)
  d.oval(rod,"cde561",-61,8,0,9.7,11.7,9)
  d.oval(rod,"!fffea2",-62,8,6,7,8,4)
  d.oval(rod,"!fffef0",-64,11,10,3)
  d.bones.push((t,a,h,f)=>{rod.rotation.z=.04*sin(2*t)+.09*a-.11*h+.18*f})
  // Upper teeth hang diagonally down the face. Their tips point into the open water.
  d.fin(g,"352239",[[-30,16],[-22,3],[-3,-17],[11,-24],[-10,-32],[-28,-15]],27,2)
  d.cord(g,lip,[[-30,17,15],[-25,8,24],[-18,-2,30],[-9,-11,33],[0,-19,33]],3.2,1.6)
  for(let i=0;i<6;i++){
    const x=-29+i*4.15,y=15-i*4.7
    d.fin(g,milk,[[x,y],[x+4.2,y-3],[x-7+i%3,y-6-i%2*3]],34,.68,.24)
  }
  const scoop=joint(g,6,-24,24)
  d.fin(scoop,cheek,[[-65,29],[-58,21],[-42,12],[-16,5],[11,9],[21,0],[10,-11],[-8,-20],[-26,-21],[-42,-17],[-54,-9],[-62,5]],0,5,2)
  d.fin(scoop,"2c1837",[[-63,27],[-42,10],[-11,8],[-2,7],[-11,3],[-36,1],[-48,2],[-58,15]],5,1)
  d.cord(scoop,lip,[[-63,28,9],[-55,13,10],[-44,4,11],[-25,0,11],[-9,3,10],[3,9,11]],4,2)
  for(let i=0;i<6;i++){
    const x=-55+i*6.6,y=.01*(x+22)**2+1
    d.fin(scoop,milk,[[x,y],[x+4,y-1],[x+5,y+8+(i%3)*2.6]],12,1,.28)
  }
  d.bones.push((t,a,h,f)=>{scoop.rotation.z=.025*sin(t*2)+.23*a-.24*h-.13*f})
  d.oval(g,cheek,-7,15,21,15,15,9)
  d.eye(g,-9,16,29,10.5,-1,citron,false,.08)
  const wing=joint(g,18,-7,32)
  d.fin(wing,cheek,[[-7,4],[5,6],[20,-1],[26,-12],[18,-12],[21,-22],[13,-19],[11,-25],[3,-18],[-4,-6]],0,2)
  d.flutter(wing,3,.13,-.29)
  for(const [x,y,r] of [[13,18,2.3],[24,10,1.6],[30,1,1.5],[20,21,1],[33,12,1.8],[7,12,1.5]] as const)
    d.oval(g,"!e6e89c",x,y,27,r,r,1)
}
function gulper(d:Drawing) {
  const g=d.body,dye="443c60",fin="926497"
  const tail=joint(g,17,2)
  d.cord(tail,dye,[[0,0],[28,7],[54,3],[81,-17],[103,-12],[106,10],[93,16],[88,10]],15,.5,2.14)
  d.fin(tail,fin,[[0,8],[19,23],[37,15],[67,-5],[40,6],[0,6]])
  d.oval(tail,"!"+petal,88,10,0,2.25)
  d.flutter(tail,2,.11,-.34)
  const lip=joint(g,5,-1,18)
  d.fin(lip,dye,[[8,7],[-34,-9],[-66,-20],[-55,-34],[-29,-38],[-6,-28],[11,-7]],0,9,3)
  d.fin(lip,"33172f",[[7,3],[-63,-19],[-52,-27],[-24,-29],[-8,-17]],9,1)
  d.cord(lip,petal,[[3,0,10],[-11,-23,10],[-33,-34,10],[-58,-26,10],[-68,-19,10]],4,1.42)
  for(let i=0;i<10;i++){
    const x=-60+5*i,y=-24-5*sin(i*.54)
    d.fin(lip,milk,[[x,y],[x+2,y+7+i%3*4],[x+3,y]],12,.6,.16)
    d.fin(g,milk,[[x,14],[x+4,14],[x+3,5-(i%3)*4]],26,.7,.18)
  }
  d.hull(g,dye,[[-65,14,.1],[-58,15,5],[-35,19,10],[-1,13,16],[20,7,13],[34,5,.1]]).position.z=21
  d.cord(g,fin,[[-64,13,22],[-49,11,30],[-33,10,35],[-16,4,35]],1.8)
  d.eye(g,-36,20,32,5.1,-1,lagoon,false,.27)
  d.fin(g,fin,[[10,8],[35,-12],[22,-14],[29,-22],[9,-17],[-1,-4]],32,1.5)
  for(let i=0;i<6;i++)d.oval(g,"!"+lagoon,-14+i*5,22-1.5*i,34,1+i%2*.56)
  d.bones.push((t,a,h,f)=>{lip.rotation.z=.03*sin(2*t)+a*.19-h*.47-f*.44})
}

function isopod(d:Drawing){
  const g=d.body, col="dfc2cf"
  d.hull(g,"634561",[[-52,2,.1],[-40,3,13],[0,5,20],[35,-1,14],[61,-6,.1]])
  for(let i=0;i<7;i++){
    const x=-32+i*11,y=8*sin(i*.58)-3,j=joint(g,x,y,10)
    d.cord(j,"b67a92",[[0,0,0],[-5,-9,12],[2,-23-y,15],[-11,-30-y,15]],4,.38,.7)
    d.oval(j,milk,2,-23-y,15,2.4)
    d.flutter(j,i,.1,i<3?-.64:.37)
    const plate=joint(g,x,y,6)
    d.oval(plate,i%2===0?"b499b5":col,0,8,0,11,18,17,.46)
    d.fin(plate,col,[[-8,11],[1,10],[14,-14],[3,-12],[-4,-5]],16,2)
    d.cord(plate,"!fff3d7",[[-7,17,13],[-7,9,20],[-4,1,20],[11,-12,19]],1.21)
  }
  d.fin(g,"d4959e",[[32,9],[55,7],[70,-1],[59,-4],[68,-11],[53,-12],[48,-17],[30,-10]],7,4)
  d.oval(g,"988392",-43,1,9,16,13,16,.37)
  d.eye(g,-49,3,24,5,-1,lagoon)
  d.cord(g,milk,[[-51,-7,17],[-61,-17,20],[-54,-21,20]],3)
  for(let s=0;s<2;s++){
    const whisker=joint(g,-55,4,11+s*5)
    d.cord(whisker,"eee7cb",[[0,0],[-13,10+s*8],[-35,9+s*14],[-53,0+s*17]],2.3,.37)
    d.flutter(whisker,s,.1,-.5)
  }
}

export function exitMotion(family:Family,t:number) {
  const u=t*t, wave=sin(t*PI)
  switch(family) {
    case "flashes":return [u*2,-4*u,.77*wave,1-.75*u] as const
    case "threads":return [.45*wave,4*t,sin(7*t)*.2,1-t*.3] as const
    case "teeth":return [4*u,1.6*wave,-PI*t,1] as const
    case "lure":return [.56*wave,-u,t*.4,1-t] as const
    case "jaws":return [4*u,-wave*.58,.47*wave,1-u*.6] as const
    case "slime":return [wave,-.3*t-3*u,sin(t*14)*.42,1-u] as const
    case "legs":return [3*t,.045*sin(t*38),.05*sin(t*38),1-u] as const
    case "eye":return [2*u,2*u,-wave*.8,1-Math.sqrt(t)] as const
  }
}
export function animal(id:Id,late=false){
  const d=new Drawing(),root=new T.Group(),swim=joint(root)
  let signal:((time:number)=>void)|undefined
  let settleWhale:((u:number)=>void)|undefined
  switch(id){
    case "whale":settleWhale=fallenWhale(d);break
    case "hollis":sleeper(d);break
    case "maren":maren(d,late);break
    case "carmine":case "squid":signal=squid(d,id==="carmine");break
    case "gulper":gulper(d);break
    case "glim":angler(d);break
    case "agnes":agnes(d);break
    case "isopod":isopod(d);break
    default:fish(d,id,late)
  }
  const box=new T.Box3().setFromObject(d.body,true),size=box.getSize(new T.Vector3())
  d.body.position.copy(box.getCenter(new T.Vector3())).negate()
  const aspect=size.x/size.y
  swim.add(d.body)
  const fast=id==="hollis"?.19:id==="whisk"?1.4:1
  const dir=["squid","carmine","glim","gulper","isopod"].includes(id)?-1:1
  function animate(time:number,attack:number,hit:number,down=0,recover=0){
    if(settleWhale){
      swim.scale.setScalar(1/size.y)
      swim.position.y=-.35*(1-Math.exp(-time*.12))
      settleWhale(0)
      return
    }
    const t=time*fast
    const ceph=id==="maren"||id==="agnes"
    const roll=ceph?.36:id==="hollis"?.31:.63
    d.shock.value=hit*(ceph?.15:.24)
    swim.scale.set((1+attack*.06-hit*.1)/size.y,(1-attack*.09+recover*.07)/size.y,1/size.y)
    swim.rotation.set(.042*sin(t),.088*cos(t*1.5)+dir*(.14*attack-.2*hit),dir*(.037*sin(2*t)-.14*attack+.33*hit-roll*down+.11*recover))
    swim.position.set(dir*(.12*attack-.13*hit),.018*sin(t*2)-.12*down+.071*recover,0)
    for(const bone of d.bones)bone(t,attack,hit,down)
    signal?.(time)
  }
  function pose(key:Pose,t=1,from:"hit"|"attack"="hit"){
    const u=Math.min(1,Math.max(t,0)),pulse=sin(u*PI/2)
    if(settleWhale){
      animate(u,0,0)
      if(key==="rest")settleWhale(u)
      return
    }
    const settle=key==="recover"?(1-u)**3:0
    animate(key==="recover"?1.43+u:.43+u,key==="attack"?pulse:from==="attack"?settle:0,
      key==="hit"?pulse:from==="hit"?settle:0,key==="defeat"?pulse:0,key==="recover"?sin(PI*u):0)
    signal?.(0) // Print the red phase of the signal in the pose studies.
  }
  function leave(family:Family,u:number){
    const [x,y,a,s]=exitMotion(family,u)
    animate(u,family==="flashes"?sin(u*PI):0,family==="eye"?Math.min(1,u*5):0)
    if(family==="lure"||family==="eye")d.shock.value=0
    if(family==="legs")swim.rotation.y+=sin(32*u)*.12
    root.position.set(x,y,0);root.rotation.z=a;root.scale.setScalar(s)
  }
  return {root,aspect,pose,animate:(time:number,attack:number,hit:number)=>animate(time,attack,hit),leave}
}
// The stills can stroke the alpha after the draw. In the shell, put an expanded back
// face behind each solid instead. The same normal follows the pose without a readback.
function flatRim(geo:T.ExtrudeGeometry) {
  // At a fin's folded edge the bevel normals jump. Expand the original polygon instead.
  const source=geo.parameters.shapes as T.Shape
  const hull=new T.ShapeGeometry(source)
  const pos=hull.getAttribute("position"),normal=hull.getAttribute("normal")
  const pts=Array.from({length:pos.count},(_,i)=>new T.Vector2(pos.getX(i),pos.getY(i)))
  const sign=T.ShapeUtils.isClockWise(pts)?-1:1
  const edge=(i:number)=>pts[(i+1)%pts.length]!.clone().sub(pts[i]!).normalize()
  for(let i=0;i<pts.length;i++){
    const dir=edge(i).add(edge((i+pts.length-1)%pts.length)).normalize()
    const n=new T.Vector2(dir.y*sign,-dir.x*sign)
    normal.setXYZ(i,n.x,n.y,0)
    const v=pts[i]!.clone().addScaledVector(n,geo.parameters.options.bevelSize??0)
    pos.setXY(i,v.x,v.y)
  }
  return hull
}
function hem(root:T.Group,light:boolean){
  const rim=new T.ShaderMaterial({
    side:T.BackSide,
    uniforms:{thread:{value:light?new T.Vector3(1,.87,.80):new T.Vector3(.19,.112,.215)}},
    vertexShader:`
      void main(){
        vec3 v=(modelViewMatrix*vec4(position,1.)).xyz;
        vec3 n=normalize(normalMatrix*normal);
        v.xy+=n.xy*.023;
        gl_Position=projectionMatrix*vec4(v,1.);
        gl_Position.z+=.14*gl_Position.w;
      }`,
    fragmentShader:`
      uniform vec3 thread;
      void main(){gl_FragColor=vec4(thread,1.);}
    `
  })
  const flat=rim.clone();flat.side=T.DoubleSide
  const shapes:T.Mesh[]=[]
  root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    if(o.geometry instanceof T.SphereGeometry&&o.scale.x<7)return
    if(o.material.uniforms.printKind.value!==-1)shapes.push(o)
  })
  for(const o of shapes){
    if(o.geometry instanceof T.ExtrudeGeometry)o.add(new T.Mesh(flatRim(o.geometry),flat))
    else o.add(new T.Mesh(o.geometry,rim))
  }
}
export function makeCast(key:string,light=false) {
  const bare=key.split("/").at(-1)!.replace(/-late$/,"")
  const id=bare==="hero"?"maren":bare==="villain"?"carmine":ids.find(x=>x===bare)
  if(!id)throw new Error("Missing Pelagic animal "+key)
  const model=animal(id,key.endsWith("-late"))
  hem(model.root,light)
  return model
}
