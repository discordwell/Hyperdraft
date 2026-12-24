import {handRow} from "../../../../../packages/shell/src/ui/hand.ts"
import {boxFor} from "../../../../../packages/shell/src/layout/screens.ts"
import {text,mark,slab,bottle,ink,foam,plum,bud,pink,mint,lilac,type Mark} from "./marks.ts"
import {oval,glint,path,halo,type C,type Place} from "./tide.ts"
import type {Id} from "./names.ts"

type Lot=[Id,number,number,number,number,number?,boolean?,number?]
type Art=(id:Id)=>HTMLCanvasElement
const wine="#642447",pale="#ffb1ce"
const hue=[mint,lilac,bud]
const sources=["glow","drift","heat"] as const

function banner(c:C,w:number,h:number,p:Place,extra:number){
  const left=22
  slab(c,-extra,0,w+extra*2,h,0,ink)
  slab(c,-extra,h-2,w+extra*2,2,0,pale)
  const y=h*.5-1
  mark(c,"heart",left+9,y,24,pink)
  text(c,"26/32",left+27,y,13,foam,"left",2.5)
  mark(c,"catch",left+110,y,23,bud)
  text(c,"48",left+128,y,13,foam,"left",2.5)
  slab(c,198,y-13,1,26,0,"#ffffff55")
  bottle(c,222,y,35)
  mark(c,"shell",257,y,27,pale)
  const name=p==="sparks"?"THE SPARKS":p==="bottom"?"THE BOTTOM":"THE BLUE"
  text(c,name,w*.5,y,16,foam,"center",4.5,1.74)
  for(const side of [-1,1]){
    const x=w*.5+side*(name.length*9+10)
    glint(c,x,y,5,mint)
    oval(c,x+side*11,y,1.5,1.5,pale)
    oval(c,x+side*20,y,1,1,pale)
  }
  const button=(m:Mark,x:number,label:string)=>{
    mark(c,m,x,y,21,pale)
    text(c,label,x+17,y,11,foam,"left",3.4,1.7)
  }
  button("cards",w-266,"GANG");button("map",w-178,"SLOPE")
  mark(c,"book",w-78,y,20,foam);mark(c,"menu",w-32,y,21,foam)
}
const faces:Partial<Record<Id,[string,number,number,number,number,number]>>={
  whisk:["WHISK",0,1,1,2,1],maren:["INK VEIL",0,2,2,0,0],bosun:["BOSUN",0,3,3,3,5],
  agnes:["AGNES",1,2,2,1,4],isopod:["ISOPOD",1,3,1,3,4],
}
const hand:Id[]=["whisk","maren","agnes","bosun","isopod"]
export function frame(c:C,id:Id,x:number,y:number,w:number,art:Art,qty=0){
  const [name,mana,cost,rank,power,hp]=faces[id]!
  const color=hue[mana]!,s=w/108
  c.save();c.translate(x,y);c.scale(s,s)
  c.lineJoin="round";c.lineCap="round"
  const edge="M1 136V33Q1 1 54 1Q107 1 107 33V136Q107 147 96 147H12Q1 147 1 136Z"
  path(c,edge,foam);path(c,edge,ink,2.3)
  c.save()
  c.clip(new Path2D("M6 86V33Q6 6 54 6Q102 6 102 33V86Q54 100 6 86"))
  c.drawImage(art(id),-2,5,112,91)
  c.restore()
  path(c,"M6 86Q54 100 102 86",wine,1.5)
  slab(c,77,8,26,18,9,plum)
  for(let k=0;k<rank;k++)oval(c,90+6*(k-(rank-1)/2),17,2.42,4,rank===3?bud:foam)
  slab(c,-1,1,28,44,9,color,ink,2)
  mark(c,sources[mana]!,13,14,17)
  text(c,String(cost),13,32,12,ink,"center",2.7,2)
  text(c,name,54,106,11,ink,"center",2.7,1.85,88)
  if(power){
    mark(c,"attack",27,128,15,plum);text(c,String(power),42,128,11)
    mark(c,"heart",65,128,15,"#bf205b");text(c,String(hp),80,128,11)
  }else{
    mark(c,"block",42,128,16);text(c,"4",62,128,11)
  }
  if(qty){
    slab(c,76,71,26,19,6,ink);text(c,"X"+qty,89,81,9,foam,"center",2.6,1.7)
  }
  c.restore()
}
function consoleBand(c:C,w:number,y:number,h:number,ex:number,art:Art){
  const z=h/190
  slab(c,-ex,y,w+ex*2,h,0,wine)
  path(c,"M"+(-ex)+" "+y+"H"+(w+ex),pale,3)
  c.save();c.translate(w*.5,y)
  path(c,"M-27 0L-10 -5L0 -10L10 -5L27 0L0 8",pale);glint(c,0,0,5,plum)
  c.restore()
  const cardWidth=Math.min(133,108*z),room=w*.56
  handRow(hand.length,room,{w:cardWidth,h:cardWidth*1.37},10*z).forEach((s,i)=>{
    frame(c,hand[i]!,w*.5-room*.5+s.x,y+(h-s.h)*.5,s.w,art)
  })
  const cx=w*.111,cy=y+h*.49
  text(c,"MANA",cx,y+h*.176,12*z,foam,"center",4)
  sources.forEach((m,i)=>{
    const x=cx+(i-1)*55*z,col=hue[i]!
    c.save();c.translate(x,cy);c.scale(z,z)
    slab(c,-23,-30,46,65,19,col,ink,2.6)
    mark(c,m,0,-11,26);text(c,["2","1","0"][i]!,0,17,16,ink,"center",3,1.85)
    text(c,m.toUpperCase(),0,52,9.2,foam,"center",2.6,1.72)
    c.restore()
  })
  const rx=w*.89,ry=y+h*.455
  c.save();c.translate(rx,ry);c.scale(z,z)
  text(c,"YOUR TURN",0,-44,10.3,pale,"center",4.2)
  const button="M-82 -24H51Q71 -24 87 0Q71 24 51 24H-82Q-62 0 -82 -24Z"
  path(c,button,bud);path(c,button,ink,2.5)
  text(c,"END TURN",-6,0,13,ink,"center",3,2.05)
  mark(c,"turn",56,0,18)
  mark(c,"cards",-57,51,19,foam);text(c,"12",-34,51,11,foam)
  mark(c,"rest",21,51,21,foam);text(c,"3",45,51,11,foam)
  c.restore()
}
function plate(c:C,x:number,y:number,z:number,hp:number,max:number,power=0,foe=false){
  c.save();c.translate(x,y);c.scale(z,z)
  slab(c,-78,0,156,32,11,ink)
  text(c,hp+"/"+max,-45,16,12,foam,"center",2.5,1.6)
  slab(c,-11,12,77,8,4,"#83667d")
  slab(c,-11,12,77*hp/max,8,4,foe?pink:mint)
  slab(c,-26,35,52,24,11,ink)
  mark(c,power?"attack":"block",-10,47,16,power?bud:mint)
  text(c,String(power||4),10,47,10.5,foam)
  c.restore()
}
function intent(c:C,x:number,y:number,z:number,n:number){
  c.save();c.translate(x,y);c.scale(z,z)
  path(c,"M-26 -20H26Q45 -20 45 0Q45 20 26 20H8L0 28L-8 20H-26Q-45 20 -45 0Q-45 -20 -26 -20",ink)
  mark(c,"bite",-16,0,30,pink)
  text(c,String(n),15,0,18,foam,"center",2.7,1.92)
  c.restore()
}
export function layout(W:number,H:number){
  const result=boxFor({w:W,h:H},"desk")
  if(!result.ok)throw Error("Desk design box needed")
  const {size:{w,h},scale,offset}=result.box
  const z=h/768,top=54*z,foot=h-196*z,ex=offset.x/scale
  return {w,h,z,scale,top,foot,ex}
}
export function fighters(p:Place,w:number,h:number):Lot[]{
  const y=h*.548,b=p==="bottom",s=p==="sparks"
  return [["maren",w*.178,y,w*.281,h*.595,0,b],
    [s?"agnes":"bosun",w*.427,h*.61,w*.176,h*.31,.07,p!=="blue"],
    [b?"isopod":s?"gulper":"squid",w*.766,y,w*.383,h*.508,s?.07:b?.03:.11]]
}
export function table(c:C,p:Place,art:Art,layer:Draw,mask:boolean){
  const {width:W,height:H}=c.canvas,{w,h,z,scale,top,foot,ex}=layout(W,H)
  c.save();c.scale(scale,scale);c.translate(ex,0)
  const draw:Draw=(units,edge)=>layer(units.map(([id,x,y,bw,bh,a=0,b=false,m=1])=>[id,(x+ex)*scale,y*scale,bw*scale,bh*scale,a,b,m]),edge)
  if(p==="home"||p==="run"){
    if(p==="home")gang(c,w,h,top,art,draw,mask)
    else slope(c,w,h,draw,mask)
  }else{
    const units=fighters(p,w,foot-top).map(([id,x,y,bw,bh,a=0,b=false]):Lot=>[id,x,y+top,bw,bh,a,b])
    const py=foot-79*z
    if(!mask)for(const [,x,y,bw] of units){
      const tone=p==="bottom"?"#fffde2":p==="sparks"?"#85fccc":"#cbffd0"
      halo(c,x,y,bw*.76,tone,p==="bottom"?.44:p==="sparks"?.16:.24,.73)
      halo(c,x,py-11*z,bw*.43,"#221f41",.58,.057)
      c.beginPath();c.ellipse(x,py-11*z,bw*.37,6*z,0,.23,Math.PI*1.2)
      c.strokeStyle="#ffffe584";c.lineWidth=1.6*z;c.stroke()
    }
    draw(units,p==="sparks"?"#ffdecb":"#321d36")
    if(!mask){
      plate(c,w*.178,py,z,26,32)
      plate(c,w*.427,py,z,p==="sparks"?4:5,p==="sparks"?4:5,p==="sparks"?1:3)
      const damage=p==="blue"?6:p==="sparks"?9:8
      plate(c,w*.766,py,z,p==="blue"?11:p==="sparks"?19:23,p==="blue"?14:p==="sparks"?22:30,damage,true)
      intent(c,w*.766,top+(foot-top)*.167,z,damage)
      consoleBand(c,w,foot,h-foot,ex,art)
    }
  }
  if(!mask)banner(c,w,top,p,ex)
  c.restore()
}

type Draw=(units:Lot[],edge:string)=>void
// A shelf den is scenery. The permanent destination is the deck.
function gang(c:C,w:number,h:number,top:number,art:Art,draw:Draw,mask:boolean){
  const big=w*.611,x=w*.369,y=top+(h-top)*.078,r=h-y-(h-top)*.078,mid=x+big/2
  const u=big/660,small=h/768
  if(!mask){
    halo(c,w*.201,h*.55,w*.3,"#f982a0",.3)
    slab(c,x,y,big,r,30,foam,plum,3)
    text(c,"THE GANG",x+32*u,y+r*.09,26*u,ink,"left",4,1.84)
    mark(c,"cards",x+big-136*u,y+r*.09,23*u)
    text(c,"20 CARDS",x+big-112*u,y+r*.09,12*u,ink,"left")
    const cw=Math.min((big-82*u)/5,r*.236),space=(big-56*u-cw)/4
    hand.forEach((id,i)=>frame(c,id,x+28*u+i*space,y+r*.177,cw,art,[3,2,3,2,2][i]!))
    slab(c,x+30*u,y+r*.49,big-60*u,1,0,"#9c6381")
    text(c,"SOURCES",x+33*u,y+r*.551,13*u,plum,"left",4)
    text(c,"8 IN DECK",x+big-30*u,y+r*.551,12*u,plum,"right")
    for(let i=0;i<3;i++){
      const xx=mid+(i-1)*202*u,yy=y+r*.692
      slab(c,xx-92*u,yy-42*small,184*u,84*small,17,hue[i]!,plum,1.8)
      mark(c,sources[i]!,xx-33*u,yy-20*small,22*u)
      text(c,sources[i]!.toUpperCase(),xx+13*u,yy-19*small,11.5*u)
      text(c,["5","3","0"][i]!,xx,yy+15*small,17*small)
      for(const side of [-1,1]){
        oval(c,xx+side*59*u,yy+15*small,14*u,14*u,plum)
        text(c,side<0?"-":"+",xx+side*59*u,yy+15*small,12*u,foam)
      }
    }
    slab(c,x+31*u,y+r*.819,big-62*u,r*.12,16,wine)
    text(c,"BALANCE MANA",x+54*u,y+r*.88,14*u,foam,"left",3,1.85)
    text(c,"8 SOURCES FOR A CURVE OF 2",x+big-54*u,y+r*.88,11*u,bud,"right",2.9)
    slab(c,w*.055,h*.832,w*.245,55*small,23,plum,foam,1.5)
    text(c,"BACK TO SLOPE",w*.165,h*.832+28*small,13*small,foam)
    mark(c,"turn",w*.272,h*.832+28*small,18*small,bud)
  }
  draw([["maren",w*.181,h*.451,w*.326,h*.383,.08],["whisk",w*.278,h*.232,w*.138,h*.116,-.18],["bosun",w*.145,h*.715,w*.216,h*.134,.1]],ink)
  if(!mask){
    bottle(c,w*.312,h*.524,w*.063)
    mark(c,"shell",w*.269,h*.546,24*small,foam)
  }
}

type Stop="flashes"|"threads"|"teeth"|"hard"|"unknown"|"treasure"|"shop"|"rest"|"boss"|"now"
const legend=["FIGHT","HARD FIGHT","UNKNOWN","TREASURE","SHOP","REST","BOSS"]
// In local units the lip of a shelf is at y=13. The eyes belong to the fissure
// above it. All signs, including those in the key, share these drawings.
function stop(c:C,x:number,y:number,k:number,kind:Stop,closed=false,chosen=false,ledge=true) {
  c.save();c.translate(x,y);c.scale(k,k)
  c.lineJoin="round";c.lineCap="round"
  const dark="#241d38",light=closed?"#729192":foam,ice=closed?"#68919b":mint
  const top=closed?"#416776":chosen?bud:"#6fbdbc"
  const rock=closed?"#284654":"#305568"
  if(chosen){
    halo(c,0,2,72,"#e9ffa0",.73,.58)
    for(const side of [-1,1])glint(c,side*35,2,4.4,bud)
  }
  if(ledge&&kind!=="unknown"){
    c.save()
    if(k>=1)c.scale((Math.cos(y*31)>0?1:-1)*(1.02+.23*Math.sin(x*.034)),1)
    if(y>210&&k>=1)path(c,"M-98 10L-41 10L15 13L49 14L27 25L-15 34L-83 26", "#20374e82")
    path(c,"M-52 13L-25 8L11 11L43 8L57 15L42 22L24 21L20 27L-4 21L-25 23Z","#18273c")
    path(c,"M-52 13L-20 10L14 13L52 12L31 19L-10 19Z",rock)
    path(c,"M-52 13L-19 9L19 11L41 8L57 15L-5 15Z",top)
    path(c,"M-41 13L-10 11L25 13L-6 15",light)
    c.restore()
    if(kind==="now"){halo(c,0,-7,67,"#fff997",.88);c.restore();return}
  }
  if(kind==="flashes"||kind==="threads"||kind==="teeth"||kind==="hard"){
    const hard=kind==="hard"
    if(hard)c.scale(1.13,1.13)
    path(c,"M-34 10L-24 -7L-15 -14L4 -16L23 -10L34 11L11 9L-5 12Z",rock)
    path(c,"M-26 10L-17 -7L-8 -12L14 -9L23 10L1 13Z",dark)
    path(c,"M-30 4L-19 -14L3 -17L-12 -13L-19 -9M6 -15L20 -15L29 -1L19 -10Z",top)
    if(hard)for(const r of [18,21]){
      c.beginPath();c.ellipse(0,-1,r,r*.81,0,0,Math.PI*2)
      c.lineWidth=1.55;c.strokeStyle=bud;c.stroke()
    }
    for(const s of [1,-1]){
      oval(c,s*8,-3,hard?7:6,hard?4:3.5,light,-s*.43)
      oval(c,s*7,-3,1.05,2.3,dark)
    }
    if(kind==="threads")path(c,"M-7 3Q-3 6 -6 13M0 3Q3 8 0 16M7 3Q10 9 7 12",ice,2)
    else if(kind==="teeth"||hard)path(c,"M-10 2L-6 11L-3 3L2 3L6 11L10 2",light)
    else {
      path(c,"M-9 8L-5 2H0L-4 8Z",closed?light:"#ff4465")
      path(c,"M0 8L4 2H9L5 8Z",light)
    }
  }else if(kind==="unknown"){
    halo(c,0,0,32,closed?"#2f5066":bud,.75)
    glint(c,0,-1,10,closed?light:bud);glint(c,-13,7,3,light);glint(c,12,-7,3,light)
  }else if(kind==="treasure"||kind==="rest"){
    const rest=kind==="rest"
    path(c,"M-35 11L-20 -12L5 -20L28 -6L37 12L15 10L-11 12Z",rock)
    path(c,"M-29 11L-19 -10L5 -17L22 -9L31 11Z",dark)
    path(c,"M-34 0L-24 -14L5 -20L30 -9L11 -13L-9 -13L-18 -7Z",top)
    if(rest){
      halo(c,0,4,20,ice,.96)
      path(c,"M-12 10Q-7 -3 3 -5L12 10Z",ice)
      oval(c,0,8,6,2,light)
    }else for(const [a,b,r] of [[-13,6,16],[13,6,16],[0,0,21]] as const){
      oval(c,a,b,r*.48,r*.33,closed?rock:"#a7486e");mark(c,"shell",a,b,r,light)
    }
  }else if(kind==="shop"){
    path(c,"M-19 -2Q-9 -15 5 -9Q20 -4 14 8L21 11L11 12L6 7Q10 1 4 -1L-16 5Z",light)
    path(c,"M-15 -1Q-27 -19 -34 -6M-15 -3Q-21 -16 -15 -19M-6 4L-11 10M-1 2L-5 10M4 2L3 9",light,1.6)
    path(c,"M1 -10L-3 -1M10 -7L4 0M15 1L9 2",closed?rock:pink,2)
    oval(c,-11,-3,1.9,1.9,ink)
  }else path(c,"M-28 0L-10 -3L1 -5L-4 -12L5 -9L10 -3L18 -1L25 -9L22 0L25 9L17 2L8 4L-2 12L1 4L-10 2Z",light)
  c.restore()
}
type Shelf=[number,number,Stop,number[]]
// X as a fraction of the design box, height down a 768 unit page, landmark,
// and successive shelves reached by the current. Index zero is the trail so far.
const route:Shelf[][]=[
  [[.142,98,"flashes",[0]],[.303,95,"threads",[1]],[.462,102,"teeth",[1]]],
  [[.202,144,"shop",[0]],[.416,155,"treasure",[1]]],
  [[.302,197,"now",[0,1,2]],[.51,203,"flashes",[]]],
  [[.121,258,"teeth",[0]],[.334,265,"unknown",[0,1]],[.515,255,"threads",[1]]],
  [[.194,307,"rest",[0,1]],[.468,312,"shop",[1]]],
  [[.255,366,"hard",[0]],[.55,352,"treasure",[0,1]]],
  [[.358,408,"unknown",[0,1]],[.611,417,"flashes",[2]]],
  [[.177,472,"teeth",[0]],[.416,460,"threads",[0,1]],[.557,472,"unknown",[1]]],
  [[.311,508,"shop",[0,1]],[.58,517,"hard",[2]]],
  [[.213,558,"flashes",[0]],[.439,553,"unknown",[0,1]],[.606,560,"teeth",[1]]],
  [[.321,602,"rest",[0]],[.654,604,"rest",[0]]],
  [[.486,669,"boss",[]]]
]
function slope(c:C,w:number,h:number,draw:Draw,mask:boolean){
  const k=h/768
  if(!mask){
    c.save();c.scale(k,k)
    const width=w/k
    const x=width*.864
    slab(c,x-112,115,224,417,20,plum,pale,1.8)
    text(c,"THE SLOPE",x,156,18,foam,"center",3.8,1.85)
    slab(c,x-84,183,168,1,0,"#ffffff55")
    for(const [i,kind] of (["flashes","hard","unknown","treasure","shop","rest","boss"] as const).entries()){
      const yy=211+46*i
      stop(c,x-64,yy,.78,kind,false,false,kind==="shop")
      text(c,legend[i]!,x-16,yy,11.8,foam,"left",2.8)
    }
    // Curved stream lines are bright only from Maren to the very next choices.
    route.forEach((row,i)=>row.forEach(([u,y,_,branches],j)=>{
      for(const branch of branches){
        const [v,end]=route[i+1]![branch]!
        const a=u*width,b=v*width,dy=end-y,dx=b-a
        const trail=i<2&&!j,closed=i<2&&!!j,next=i===2
        c.save()
        c.beginPath();c.moveTo(a,y)
        c.bezierCurveTo(a+dx*.11-30,y+dy*.82,b-dx*.18+27,end-dy*.97,b,end)
        c.lineCap="round"
        c.strokeStyle=closed?"#182a40":next?"#e1f982":trail?"#f2fc89":"#a9eedd"
        c.globalAlpha=next||trail?1:closed?.74:.82
        if(trail)c.setLineDash([.12,10])
        if(next){c.shadowColor=bud;c.shadowBlur=8*k}
        c.lineWidth=trail?5.7:next?3.6:2
        c.stroke()
        c.restore()
      }
    }))
    route.forEach((row,i)=>row.forEach(([u,y,kind],j)=>{
      if(kind==="boss")return
      stop(c,u*width,y,i===3?1.16:1,kind,i<3&&j>0,i===3)
    }))
    const xx=.302*width-95
    slab(c,xx-33,178,66,26,13,ink,pale,1.4)
    text(c,"YOU",xx,191,11,foam)
    path(c,"M"+(xx+33)+" 191h26",foam,1.7)
    halo(c,.486*width,667,202,"#f5ffbc",.89,.32)
    c.restore()
  }
  draw([["maren",w*.302,191*k,73*k,55*k],["broadbill",w*.486,665*k,272*k,78*k,.022,false,-1]],ink)
  draw([["whale",w*.532,735*k,269*k,49*k,0]],"#2b243b")
}
