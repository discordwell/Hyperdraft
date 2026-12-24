import {T,rot,box,random,paper,bloom,tau,masonry} from './iron'
import {figure} from './cast'
import {render,grade,shadow,sky,airPrint} from './camera'
import {city,rail,beam,mist} from './places'
import {front,dome} from './world'

export const tricks=['kickflip','fifty_fifty','melon','seven_twenty','three_sixty']
const shots=new Map<number,HTMLCanvasElement>()
export function illustration(i:number){
  if(shots.has(i))return shots.get(i)!
  const c=paper(512,384)
  const r=random(155+i),act=[1,1,2,3,1][i]
  const bg=new T.Scene(),hero=new T.Scene()
  sky(bg,512,384,act)
  masonry.value=1
  const cam=new T.PerspectiveCamera(39,4/3,.04,100)
  const center=[.81,.731,.726,.837,.91][i],range=[2.74,2.59,2.61,2.91,2.89][i]
  cam.position.set([.54,-.74,.31,.15,-.31][i],[.44,.15,1.162,1.12,.153][i],range)
  cam.lookAt(0,center,0)
  cam.rotateZ([.175,-.243,-.19,.006,.24][i])
  if(act===1){
    city(bg)
    for(let j=0;j<22;j++)box(bg,j%2?'#393e4a':'#303a49',-1.77+j*.187,-.49-j*.131,-.86,.194,2.1,2.1,.012)
    rail(bg,[-2,.98,-.962],[1.72,-1.36,-.962],7)
    beam(bg,2.34,.94,-4,68,8)
    if(i===1)rail(bg,[-3,.031,0],[3,.031,0],7,.952)
  }
  if(act===2){
    front(bg)
    for(let j=0;j<42;j++){
      const x=r()*4-2
      rot(box(bg,'#51493c',x,-.189+x*.081,-.331,.35,.3+r()*.293,.537),r()*35,r()*30,r()*28)
    }
  }
  if(act===3){
    dome(bg)
    shadow(bg,0,.005,.06)
  }
  mist(bg,0,1,-2.3,8.63,4.71,'#c0e0ff',.4)
  const a=figure('scuff',['flip','grind','grab','spin','pop'][i])
  if(i===3)a.position.y=-.096
  if(i===4)a.rotation.y=-.42
  hero.add(a)
  render(c,bg,cam)
  masonry.value=0
  airPrint(c,act)
  const f=paper(512,384);f.filter='blur(1.25px)';f.drawImage(c.canvas,0,0);c.drawImage(f.canvas,0,0)
  c.save()
  c.translate(256,192);c.rotate([-.21,.26,.18,0,-.19][i])
  for(let k=0;k<43;k++){
    c.fillStyle=k%4?'#d2efff69':'#fcdf98c4'
    c.fillRect(-275+r()*210,r()*371-167,9+r()**3*131,r()*1.46)
  }
  c.restore()
  render(c,hero,cam)
  c.save()
  c.globalCompositeOperation='screen'
  if(i===1){
    for(let j=0;j<95;j++){
      const x=j%2?234:344,y=j%2?342:315
      c.beginPath();c.moveTo(x,y);c.lineTo(x-r()*178,y-76*r()+35)
      c.strokeStyle=j%2?'#ffbd57':'#fff1bf';c.globalAlpha=r();c.lineWidth=r()*2;c.stroke()
    }
  }
  if(i===3||i===4){
    for(let k=0;k<(i===3?2:1);k++){
      c.save();c.translate(256,179+k*62);c.rotate(-.161)
      for(let j=0;j<24;j++){
        c.beginPath();c.ellipse(0,r()*11,177+r()*43,35+r()*13,0,-.73,Math.PI+1.132)
        c.lineWidth=r()*3;c.strokeStyle=j===0?'#fff7d9':j%4?'#ade2fc3e':'#dee7f572';c.stroke()
      }
      c.restore()
    }
    if(i===3)for(const x of [212,234,286,307]){
      bloom(c,x,337,61,'#f9f5cb',.9,.1)
      for(let j=0;j<3;j++){
        c.strokeStyle='#f6eed3cc';c.beginPath();c.ellipse(x,337+(x%2)*8,5+j*4,2+j*1.65,0,0,tau);c.stroke()
      }
    }
  }
  c.restore();grade(c);shots.set(i,c.canvas)
  return c.canvas
}
