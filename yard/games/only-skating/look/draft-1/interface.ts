import {C,rect,path,circle,rim,bolt,label,gothic,serif,black,ash,iron,ice,paperWhite,gold,mint,scarlet,lilac} from './ink'
import {paper} from './iron'
import {illustration} from './cards'
import {lineup} from './camera'

export function layout(c:C){
  const {width,height}=c.canvas
  const w=Math.min(width,1440),h=Math.min(height,900),s=Math.min(width/w,height/h)
  c.translate((width-w*s)*.5,(height-h*s)*.5);c.scale(s,s)
  return {w,h,u:h/768}
}
const symbols:Record<string,string>={
  heart:'M0 14 L-13 -1 Q-17 -13 -7 -13 L0 -9 L7 -13 Q17 -13 13 -1Z',
  cans:'M-9 -12 H9 V13 H-9Z M-8 -9 H8 M-9 7 H9 M-4 1 L0 -4 L4 1 L0 5 Z',
  deck:'M-12 9 V-13 H6 M-8 12 V-10 H9 M-4 14 V-7 H13 V14 Z M0 2 L5 -2 L9 2 L5 7 Z',
  map:'M-14 -10 L-4 -14 L5 -9 L14 -12 V10 L6 13 L-4 9 L-14 13Z M-4 -13 V9 M5 -8 V12',
  debt:'M1 -15 L-8 -2 L-3 2 L-8 15 L8 0 L3 -5 L9 -13Z',
  sack:'M-7 -14 L0 -12 L7 -14 L4 -7 Q16 4 11 11 Q0 17 -11 11 Q-16 4 -4 -7Z M-5 -6 H5 M-2 2 L4 8 M3 2 L-3 8',
  jaw:'M-14 -10 L-12 7 L-5 14 H5 L12 7 L14 -10 L9 -5 L9 3 L5 5 L6 0 L2 0 V7 H-2 V0 H-6 L-5 5 L-9 3 L-9 -5 Z M-8 -13 H8 L6 -7 L3 -9 L0 -5 L-3 -9 L-6 -7Z',
  glove:'M-7 12 L-13 1 L-13 -5 L-10 -5 L-7 0 L-7 -10 L-4 -10 L-3 -2 L-2 -14 H1 L2 -2 L4 -12 H7 L6 -1 L9 -9 H12 L10 3 L5 12Z M-8 8 H7',
  blade:'M-10 14 L-3 4 Q-2 -11 13 -15 Q6 -7 3 5 L-2 6 L-8 15 Z M-7 2 L4 8',
  guard:'M-12 -9 L0 -14 L12 -9 V0 Q12 9 0 15 Q-12 9 -12 0Z',
  spin:'M8 -5 Q-6 -13 -13 1 Q-10 14 8 6 L4 2 L15 3 L13 13 L10 9 Q-8 18 -15 5 Q-17 -13 8 -10 L7 -15 L15 -8 L7 -1Z',
  line:'M-15 -7 H2 L0 -13 L14 0 L0 13 L2 6 H-15 L-6 0Z',
  slow:'M-11 -13 H12 L5 -3 L-1 1 L8 0 L-6 14 L-2 5 H-13 L-4 -4Z',
}
function icon(c:C,id:string,x:number,y:number,k:number,m:string){
  c.save();c.translate(x,y);c.scale(k/32,k/32);c.lineJoin='round'
  if(id==='coin'){
    circle(c,0,0,13,m,black,2);circle(c,0,0,9,null,iron,2);path(c,'M-4 0 L0 -6 L4 0 L0 6Z',iron)
  }else path(c,symbols[id],m,black,1.6)
  c.restore()
}
function kicktail(t:C,title:string){
  path(t,'M1 8 H88 Q104 8 129 -5 L136 9 L124 36 Q117 53 84 53 H1 L-3 47 V13 Z','#293642','#99a8aa',2)
  path(t,'M1 47 H83 Q112 47 122 31 L133 8',null,'#758589',1.4)
  label(t,title,63,29,31,'#d9cf51',gothic,'center',90)
  for(const x of [12,111])bolt(t,x,28,3.8)
  rect(t,22,28,81,1.2,'#293642d4')
}
export function top(c:C,w:number,act:number,u:number){
  const y=26*u
  rect(c,-160,0,w+320,52*u,black)
  rect(c,-160,51*u,w+320,2,'#6c7476')
  c.save();c.scale(u,u)
  path(c,'M0 0 H79 L64 50 H0Z','#374651')
  label(c,'ACT '+act,33,27,25,paperWhite)
  label(c,['HOLY GROUND',"NO MAN’S LAND",'THE DEEP END'][act-1],90,27,29,ice,gothic,'left')
  c.restore()
  for(const [i,[id,value,color]] of ([
    ['heart','52 / 70','#ec6673'],['coin','14',gold],['cans','2',mint],['debt','1',lilac],['deck','16',paperWhite]
  ] as const).entries()){
    const x=w*[.316,.46,.565,.685,.784][i]
    icon(c,id,x,y,28*u,color)
    label(c,value,x+21*u,y+u,25*u,ice,gothic,'left')
  }
  c.save();c.translate(w-104*u,7*u);c.scale(u,u)
  path(c,'M8 0 H95 V37 H0V8Z','#1e6554','#89a99e',1)
  icon(c,'map',23,18,26,paperWhite);label(c,'Map',64,20,24)
  c.restore()
}
function plate(c:C,x:number,y:number,u:number,hp:string,block:number,status:string,n:number){
  c.save();c.translate(x,y);c.scale(u,u)
  const fraction=Number(hp.split('/')[0])/Number(hp.split('/')[1])
  path(c,'M-69 -14 H69 V9 L64 14 H-69Z',black,'#8495a1',1)
  rect(c,-7,-3,69,6,'#53343e');rect(c,-7,-3,69*fraction,6,scarlet)
  label(c,hp,-38,1,20,paperWhite)
  if(block){
    icon(c,'guard',-75,0,38,'#386b73')
    label(c,''+block,-75,1,19,ice)
  }
  if(n){
    path(c,'M-64 18 H-21 V41 H-61 L-67 35Z',iron,ash,1)
    icon(c,status,-54,29,19,status==='line'?mint:gold)
    label(c,String(n),-33,30,18)
  }
  c.restore()
}
function intent(c:C,act:number,i:number,x:number,y:number,u:number){
  c.save();c.translate(x,y);c.scale(u,u)
  const art=act===1?'sack':act===2?'jaw':i===1?'blade':'glove'
  path(c,'M-41 -11 L-33 -21 H33 L41 -11 V13 L32 20 H6 L0 26 L-6 20 H-34 L-41 13Z','#532536','#cf7a7d',1.6)
  icon(c,art,-17,-1,35,art==='blade'?ice:paperWhite)
  label(c,''+[[],[7,10],[14,12],[9,16]][act][i-1],17,1,30)
  c.restore()
}
const hand=[
  ['Kickflip','FLIP','Hit for 7',1,1,0],
  ['50-50','GRIND','Hit 4 · Block 4',1,1,1],
  ['Melon','GRAB','Hit 3 · Hold 1 · Draw 1',1,1,2],
  ['360','SPIN','Spin 360 · Hit 4',1,2,4],
  ['Seven-Twenty','SPIN','Spin 720 · Clear a debt',3,3,3],
] as const
export function card(c:C,i:number,x:number,y:number,s:number){
  const [name,kind,rule,cost,rarity,index]=hand[i]
  const dye=['#273142','#22656d','#286048','#68345b'][rarity]
  c.save();c.translate(x,y);c.scale(s,s)
  path(c,'M0 9 L8 0 H135 V179 L128 186 H0Z',iron,'#080f1d',4)
  path(c,'M3 9 L9 3 H132 V177 L127 183 H3Z',null,'#94938b',1.35)
  rect(c,5,6,125,27,black)
  label(c,name,81,20,21,paperWhite,gothic,'center',94)
  c.drawImage(illustration(index),5,34,125,94)
  rect(c,5,128,125,20,dye)
  label(c,kind,12,139,15,ice,gothic,'left')
  for(let j=0;j<rarity;j++){
    c.save();c.translate(119-j*11,138);path(c,'M0 -6 L4 0 L0 6 L-4 0 Z',rarity===3?'#f8ce72':paperWhite,black,.8);c.restore()
  }
  rect(c,5,148,125,32,'#c7bf90')
  label(c,rule,68,165,18,black,gothic,'center',117)
  circle(c,18,19,15,black,ash,1.5)
  circle(c,18,19,12.5,'#2e7370',mint,1)
  label(c,String(cost),18,20,21)
  c.restore()
}
function pile(c:C,x:number,y:number,s:number,draw:boolean){
  c.save();c.translate(x,y);c.scale(s,s)
  for(let j=2;j>=0;j--)path(c,'M'+(-17-j*3)+' '+(-23+j*3)+' h36 v43 h-36Z',draw?'#305856':'#57374b',paperWhite,1.3)
  label(c,draw?'9':'2',1,0,25)
  label(c,draw?'Draw':'Spent',0,42,19,paperWhite)
  c.restore()
}
export function fight(c:C,act:number){
  const t=paper(c.canvas.width,c.canvas.height)
  const {w,h,u}=layout(t)
  top(t,w,act,u)
  const vitals=[['52/70','21/26','26/26'],['52/70','43/52','51/52'],['52/70','24/32','83/96']]
  for(const [i,[,dx]] of lineup[act].entries()){
    const x=w*(.5+dx)
    plate(t,x,h*.642,u,vitals[act-1][i],[6,0,4][i],i?'slow':'line',i===2?0:i===1?1:2)
    if(i)intent(t,act,i,x,h*[0,.226,.172,.147][act],u)
  }
  const s=Math.min(w/1024,h/768)*(w>1100?.928:1)
  const width=137*s,gap=7*s
  const y=h-195*s
  for(let i=0;i<5;i++)card(t,i,w/2+(i-2)*(width+gap)-width*.5,y,s)
  const margin=(w-5*width-4*gap)/4
  rim(t,margin,y+43*s,45*s)
  label(t,'3/3',margin,y+45*s,26*s)
  label(t,'Energy',margin,y+97*s,18*s)
  pile(t,margin,y+136*s,s,true)
  t.save();t.translate(w-margin-68*s,y+17*s);t.scale(s,s)
  kicktail(t,'End turn')
  t.restore()
  pile(t,w-margin,y+136*s,s,false)
  c.drawImage(t.canvas,0,0)
}
export function caption(c:C){
  const t=paper(c.canvas.width,c.canvas.height)
  const {w,h,u}=layout(t)
  t.translate(w*.5,h*.847);t.scale(u,u)
  path(t,'M-417 -45 H397 L421 -19 V51 H-395 L-417 29 Z','#222739','#879799',1.6)
  path(t,'M141 -44 H397 L420 -20 V50 H112 Z','#533058')
  path(t,'M142 -44 H186 L155 50 H112 Z','#14686a')
  path(t,'M178 -44 H181 L150 50 H147 Z','#a2aea3')
  path(t,'M-416 25 V-44 H-389 V46 Z','#cb9f60')
  path(t,'M-418 -70 H-277 L-291 -33 H-418 Z','#216c58',mint,1.2)
  label(t,'WHEELS',-354,-50,25,paperWhite)
  label(t,'That’s Velvet. He sells for the dark gods.',-380,-7,23,ice,serif,'left')
  label(t,'Don’t buy anything off him.',-380,22,23,ice,serif,'left')
  t.save();t.translate(240,-26);kicktail(t,'Continue');t.restore()
  c.drawImage(t.canvas,0,0)
}
