import {C,rect,circle,path,bolt,scratch,label,gothic,black} from './ink'
import {random,bloom,noise,tau} from './iron'
import {top,layout} from './interface'

const sheet='#9aa4aa',ink='#101723',pencil='#133975',red='#9b1037',blue='#183960',green='#006d45',ochre='#b99948'
function skyline(c:C){
  const r=random(53)
  for(let j=0;j<2;j++){
    const shade=j===0?'#20518b':'#102337'
    for(let x=21;x<980;){
      const w=8+r()*31,h=r()*62+21
      const y=148-h*(j?.75:1)
      rect(c,x,y,w,149-y,shade)
      const tip=Math.max(15,y-r()*78)
      path(c,'M'+x+' '+y+' L'+(x+w*.48)+' '+tip+' L'+(x+w)+' '+y+' Z',shade)
      for(const b of [0,.94]){
        const q=x+w*b
        rect(c,q,y-16,2,165-y,shade)
        path(c,'M'+(q-2)+' '+(y-11)+' l3 -24 l3 24Z',shade)
      }
      rect(c,x-3,y-2,w+5,4,shade)
      rect(c,x+3,y+5,w-4,1.3,'#849298')
      for(let k=0;k<Math.floor(w/6)-1;k++){
        const d=x+4+6*k
        path(c,'M'+d+' '+(y+24)+' v-11 l2 -5 l1 5 v11 Z',r()>.3?sheet:ochre)
      }
      if(w>25)circle(c,x+w*.5,y+35,5,null,sheet,1.4)
      for(let k=0;k<5;k++)rect(c,x+r()*w,y+28,.63,r()*26,'#717d88')
      if(x>100)path(c,'M'+x+' '+y+' q-30 34 -73 2',null,ink,1.4)
      x+=w+r()*8
    }
  }
  for(let i=0;i<260;i++){
    const x=r()*952+24
    path(c,'M'+x+' 151 l'+r()*8+' '+(-r()*17),null,ink,1.3)
  }
  c.save();c.translate(35,37);c.rotate(-.038)
  path(c,'M-12 -6 L294 2 L288 69 L-3 64Z','#bbc2be',ink,2)
  rect(c,-4,0,51,57,red)
  label(c,'ACT',22,14,18,'#ebddb7');label(c,'1',22,39,37,'#e1dbbc')
  label(c,'HOLY GROUND',165,31,55,ink,gothic,'center',216)
  c.restore()
}
function blot(c:C,x:number,y:number,d:number){
  c.save();c.translate(x,y);c.rotate(d)
  const r=random(475)
  for(let i=0;i<98;i++)circle(c,(r()-.5)*77,(r()-.5)*32,r()**2*14,'#831655')
  for(let j=0;j<16;j++)rect(c,r()*57-27,6,1+r()*2,r()*23,'#831655')
  label(c,"DON’T",0,1,26,'#d8c8de')
  c.restore()
}
function portrait(c:C,i:number){
  path(c,'M-16 -7 L-10 11 L-4 17 H5 L12 11 L16 -8Z',sheet,ink,2.6)
  path(c,'M-13 -5 L-8 7 L-2 10 L-5 15 H4 L9 10 L6 5 L13 -5 L6 -8 L-2 -4Z',ink)
  path(c,'M-10 -2 L-3 0 M4 -1 L9 -3 M-4 9 H5',null,sheet,1.6)
  if(i%4===0){
    path(c,'M-21 -2 Q-18 -23 0 -20 Q18 -22 20 -2 L15 0 H-16Z',ink)
    path(c,'M-16 -8 Q-12 -17 1 -17 M-16 -5 L15 -6',null,sheet,1.5)
    path(c,'M-11 4 L0 7 L11 4 L7 16 L-5 17Z',ink)
  }else if(i%4===1){
    path(c,'M-14 1 L-14 -9 L-19 -24 L-4 -18 L0 -25 L5 -17 L20 -23 L13 -9 L14 1 L7 -5 L-6 -5Z',ink)
    path(c,'M-9 -12 H8 M0 -7 V-19',null,sheet,1.8)
  }else if(i%4===2){
    path(c,'M-14 -4 L-23 -13 L-22 -19 L0 -15 L19 -22 L23 -14 L14 -6 Q-4 2 -14 -4Z',ink)
    path(c,'M-15 -11 L13 -13 M-11 -8 H10',null,sheet,1.3)
  }else{
    path(c,'M-15 -5 Q-12 -23 0 -22 Q12 -23 15 -5 L18 7 H-18Z',pencil,ink,3)
    path(c,'M-7 -13 Q-10 -11 -11 -2 M-11 3 H12',null,sheet,1.7)
  }
}
function stop(c:C,kind:string,i:number){
  c.lineJoin='round';c.lineCap='round'
  if(kind==='Shop'){
    circle(c,0,0,23,ink);circle(c,0,0,18,green,sheet,3);circle(c,0,0,8,ink,sheet,3)
    for(let j=0;j<6;j++){c.rotate(tau/6);circle(c,0,14,1.5,sheet)}
  }else if(kind==='Rest'){
    path(c,'M-25 -24 H11 L21 -11 V8 H-25Z',pencil)
    label(c,"DON’T",-4,-11,17,sheet)
    path(c,'M-27 17 L-17 -1 H17 Q25 0 26 18 Z',green,ink,2.7)
    for(let j=0;j<5;j++)path(c,'M'+(-16+j*7)+' 2 l-4 12',null,sheet,1.5)
    circle(c,19,7,7,sheet,ink,3)
  }else if(kind==='Stash'){
    path(c,'M-21 -14 L-15 -18 L20 16 L11 19Z M-21 20 L-15 8 L13 -19 L19 -15 Z',red,red,3)
    path(c,'M-24 -9 L15 22 M-11 18 L21 -21',null,ink,1.5)
  }else if(kind==='Boss'){
    circle(c,0,0,43,red,ink,3)
    circle(c,1,0,39,sheet,ink,2)
    c.save();c.scale(1.66,1.66);portrait(c,2);c.restore()
    path(c,'M-23 26 L-35 15 L-48 26 L-38 41 L-18 38 L0 45 L18 37 L41 40 L46 23 L33 14 L23 27 L0 35Z',ink)
  }else{
    const hard=kind==='Hard fight'
    if(hard)circle(c,0,0,31,sheet,red,3.4)
    circle(c,0,0,25,sheet,ink,3.2)
    circle(c,1,-1,24.6,null,pencil,1)
    portrait(c,i)
    const terrain=['M-26 21 H-9 V26 H7 V32 H25','M-26 19 L24 25 M-20 20 V31 M16 25 V34','M-26 16 Q0 48 26 16','M-26 31 Q8 34 23 13 V32 H-26','M-28 24 H-7 V34 M9 34 V26 H28']
    path(c,terrain[i%5],null,sheet,7)
    path(c,terrain[i%5],null,ink,3.3)
  }
}
function skater(c:C){
  c.save();c.rotate(-.078)
  circle(c,0,0,42,ochre,red,3)
  circle(c,1,1,38,null,sheet,1.5)
  path(c,'M-36 20 L-30 25 L28 23 L38 18 M-22 21 L-8 11 L-12 2 M16 19 L23 7 L2 -3',null,ink,6)
  for(const x of [-21,21])circle(c,x,31,4,ink)
  path(c,'M-25 -10 L-7 -28 L13 -21 L24 -8 L34 -4 L30 2 L11 -5 L-4 6 L-22 2 L-16 -8 L-32 3 L-36 -2Z','#d8c941',ink,3.2)
  path(c,'M-21 -3 L2 -19 M-26 -14 L-14 -26 L-19 -9Z',ink,ink,4)
  path(c,'M-8 -27 L-15 -42 L-5 -38 L4 -48 L24 -40 L22 -25 L12 -17Z',ink)
  path(c,'M5 -29 L14 -34 L26 -27 L15 -20 L7 -23Z',sheet)
  circle(c,15,-29,1.6,ink)
  c.restore()
  path(c,'M-37 41 L39 38 L35 62 L-39 61Z',red)
  label(c,'SCUFF',0,52,20,'#efe4bc')
}
function route(c:C){
  const r=random(900),X=[75,170,278,409,559,671,787,912],Y=[222,341,458]
  const routes=[
    [[1,0],[1,1],[1,2]],[[1,1],[2,1]],[[1,0],[1,1],[1,2]],
    [[0,0],[0,1],[1,1],[2,1],[2,2]],[[0,0],[1,0],[1,1],[1,2],[2,2]],
    [[0,0],[1,1],[2,2]],[[0,1],[1,1],[2,1]]
  ]
  for(const [i,rs] of routes.entries())for(const [a,b] of rs){
    const x=X[i],y=Y[a],dx=X[i+1]-x,dy=Y[b]-y
    const d='M'+x+' '+y+' c'+dx*.4+' '+(r()*22-11)+' '+dx*.73+' '+(dy+r()*14-7)+' '+dx+' '+dy
    c.save();c.lineCap='round'
    if(i<2&&a===1&&b===1){
      path(c,d,null,blue,6);path(c,d,null,'#52809a',1.4)
    }else{
      c.setLineDash([2,7]);path(c,d,null,pencil,3.4);c.setLineDash([])
      if(i===2){
        c.translate(x+dx*.57,y+dy*.6);c.rotate(Math.atan2(dy,dx))
        path(c,'M-8 -7 L6 0 L-8 7',null,red,4)
      }
    }
    c.restore()
  }
  for(let j=0;j<16;j++)path(c,'M'+(108+r()*32)+' '+(376+r()*40)+' l'+(r()*40-8)+' '+(r()*40-23),null,red,2.2)
  const groups=[['','Fight',''],['Hole','Shop','Stash'],['','Scuff',''],['Fight','Stash','Hard fight'],['Rest','Fight','Shop'],['Hard fight','Shop','Fight'],['Rest','Rest','Rest'],['','Boss','']]
  const spots=['Stairs','Rail','Bowl','Ramp','Gap']
  for(const [i,list] of groups.entries())for(const [lane,kind] of list.entries()){
    if(!kind)continue
    c.save();c.translate(X[i],Y[lane]);c.rotate((r()-.5)*.115)
    const k=i===3&&lane===2?11:i===4&&lane===1?9:(i*3+lane*5+3)%12
    if(kind==='Scuff')skater(c)
    else if(kind==='Hole'){
      path(c,'M-24 -28 H23 L25 27 L-26 24Z','#101420','#636b78',3)
      path(c,'M-22 18 L-21 -23 H19',null,'#010817',5)
      for(let n=0;n<7;n++){
        c.beginPath();c.ellipse(0,-18-9*n,4,8,n%2?.42:-.31,0,tau)
        c.lineWidth=3;c.strokeStyle=n===0?sheet:ink;c.stroke()
      }
    }else{
      if(kind!=="Boss")c.scale(.93,.93)
      stop(c,kind,k)
      if(kind==='Boss')label(c,'GRIMSHAW',0,64,22,'#590f28')
      else if(kind.endsWith('ight'))label(c,spots[k%5],0,49,18,ink)
    }
    c.restore()
  }
  blot(c,62,203,-.16);blot(c,924,476,.18)
  path(c,'M21 524 L494 528 M506 528 L980 522',null,ink,3)
  path(c,'M21 530 L493 534 M507 534 L980 528',null,'#036749',4)
  path(c,'M22 156 L491 160 M507 159 L979 153',null,'#a16d13',5)
  for(const [i,kind] of ['Fight','Hard fight','Stash','Rest','Shop','Boss'].entries()){
    const x=[68,210,383,567,716,845][i]
    c.save();c.translate(x,566);c.scale(.69,.69);stop(c,kind,i);c.restore()
    label(c,kind,x+36,567,24,ink,gothic,'left')
  }
}
export function zine(c:C){
  const {width:w,height:h}=c.canvas
  const r=random(337);rect(c,0,0,w,h,'#213248')
  bloom(c,w*.5,h*.26,w*.68,'#375b82',.594)
  // Tarnished edges under the fold and around the iron fasteners.
  for(const a of [.03,.965])bloom(c,w*a,h*.51,h*.448,'#126160',.37,1.16)
  scratch(c,5900,w,h)
  for(const j of [.04,.96])for(const y of [.13,.926])bolt(c,w*j,h*y,h*.016)
  c.save();const {w:dw,h:dh,u}=layout(c);top(c,dw,1,u)
  c.translate(dw/2,dh*.534)
  c.rotate(-.009)
  c.scale((dw-65)/1000,(dh-135*u)/620);c.translate(-500,-310)
  c.shadowBlur=14*u;c.shadowColor='#00030a';c.shadowOffsetY=16*u
  rect(c,0,0,1000,630,black);c.shadowColor='transparent'
  for(let j=8;j>=0;j--){
    const y=2*j
    for(let a=0;a<2;a++){
      c.save();c.translate(500+a*(r()*3-1),y);c.scale(a?1:-1,1)
      path(c,'M0 14 Q140 -4 253 5 L493 0 L496 141 L492 147 L498 161 L496 613 Q265 604 0 620Z',j?j%2?'#106f57':'#858782':sheet,'#222732',1.1)
      c.restore()
    }
  }
  c.save();c.beginPath();c.rect(15,8,970,165);c.clip();skyline(c);c.restore();route(c)
  const shade=c.createLinearGradient(0,0,1000,0)
  for(const [x,a] of [[0,.57],[.034,.16],[.25,.02],[.45,.01],[.489,.17],[.499,.68],[.503,.56],[.54,.015],[.68,0],[.96,.14],[1,.58]])shade.addColorStop(x,'rgba(10,15,28,'+a+')')
  c.fillStyle=shade;c.fillRect(0,4,1000,616)
  for(let j=0;j<145;j++){
    const x=r()*988+6
    bloom(c,x,j%2?15:605,11+r()*44,'#2e225a',.24,.72)
  }
  // Soot dragged in by fingers, darkest by the staples and open corners.
  for(let j=0;j<470;j++){
    const x=[14,490,511,986][j%4],y=r()*612+6
    bloom(c,x+21*(r()-.5),y,4+34*r()**2,'#101923',.12,.39+r()*1.4)
  }
  c.save()
  c.beginPath();c.rect(0,0,1000,632);c.clip()
  c.translate(482,321);c.scale(1,.695)
  const lamp=c.createRadialGradient(0,0,38,0,0,668)
  for(const [u,a] of [[0,.025],[.31,.221],[.61,.383],[.8,.418],[1,.748]]){
    lamp.addColorStop(u,'rgba(7,19,32,'+a+')')
  }
  c.fillStyle=lamp;c.fillRect(-500,-500,1050,1000);c.restore()
  c.globalAlpha=.11;scratch(c,7700,1000,620)
  c.restore()
  c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.056
  c.fillStyle=c.createPattern(noise(489),'repeat')!;c.fillRect(0,0,w,h);c.restore()
}
