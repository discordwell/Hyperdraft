import {T,Node,group,rot,box,oval,rod,ring,iron,brass,light,spark,random,bloom,haze,masonry,paper} from './iron'
import {stone,slate,city,mist,beam,chain,rail,lancet} from './places'
import {figure} from './cast'
import {rank} from './world'
import {render,grade,airPrint,sky} from './camera'
const sides=[-1,1]
function arcade(p:Node,w:number,n:number){
  box(p,stone,0,-.56,0,w,1.07,1.12)
  for(const y of [-.04,-.143,-.917])box(p,slate,0,y,0,w+.1,.054,1.286)
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    lancet(p,x,-1,.592,w/n*.756,.773)
    if(i%5===1)for(let j=-1;j<=1;j++)box(p,spark,x+j*.074,-.53,.629,.026,.152,.025)
  }
}
function steps(t:Node,n:number,rise:number,length:number,width:number){
  for(let j=0;j<n;j++){
    box(t,stone,-length*j,(j+.95)*rise-.261,0,length+.004,.509,width)
    box(t,slate,-length*j,(j+.95)*rise-.026,0,length+.057,.041,width+.069)
  }
  rail(t,[-length*(n-1),n*rise+.531,width*.479],[0,.542,width*.479],Math.ceil(n/5),.561)
}
function intro(p:Node){
  const wall=group(p,4.194,1.61,-7.66)
  arcade(wall,12,19)
  rank(wall,4,2.68,0,0,1)
  for(const x of [-4,0,4])box(wall,stone,x,-3.4,0,1,5,1.107)
  mist(p,3,2.286,-6.89,14,6.17,'#608595',.26)
  const bridge=rot(group(p,2.94,-.405,-2),0,8,-1)
  arcade(bridge,21,23)
  for(let j=-3;j<=3;j++){
    const x=3.6*j
    box(bridge,stone,x,-3,0,.689,4.21,1.142)
    for(const k of sides)rod(bridge,slate,[x,-2.806,0],[x+1.73*k,-1.06,0],.244,.187,6)
  }
  rank(bridge,11,1.238,0,0,.873,true)
  rail(bridge,[-7,.493,.589],[7,.493,.589],21,.515)
  for(let i=-9;i<=9;i++){
    const x=i*1.164
    rod(bridge,iron,[x,-1.119,.541],[x,-.17,.565],.064)
    box(bridge,iron,x,-1.082,.533,.178,.117,.166)
    if(i%2===0)for(let j=0;j<4;j++)box(bridge,j%3?spark:'!ffad5d',x-.167+j*.102,-.81,.626,.061,.162,.025)
    for(const y of [-.219,-.303])box(bridge,iron,x,y,.63,1.097,.044,.114)
  }
  const slope=rot(group(p,.03,-.426,-1.323),0,22,0)
  steps(slope,43,.114,.182,1.217)
  const high=rot(group(slope,-3.612,2.843,.583),0,0,-32.6)
  const a=figure('scuff','grind')
  a.scale.multiplyScalar(.949);a.position.y=.037;high.add(a)
  for(let j=0;j<45;j++){
    const x=(j%2?-.268:.251)
    rod(high,j%2?spark:light,[x,.034,.051],[x-.16-.013*j,.018+Math.sin(j)*.074,.035],.007,.001,4)
  }
  steps(rot(group(p,7.9,-3.55,-.196),0,-10,0),37,.082,.18,2)
  mist(p,2,-1.97,-.07,21,4.14,'#698694',.29)
  mist(p,1,.91,-2.77,25,4.77,'#6e9fa4',.34)
  chain(p,[5.1,6,1.8],[7,-3,1.8],22,.161,.6)
}
function lift(p:Node){
  const r=random(991)
  const t=rot(group(p,0,1.97,0),0,16,4)
  box(t,stone,0,-.271,0,7.343,.539,5.136)
  for(let i=-5;i<=5;i++){
    box(t,slate,i*.667,-.044,0,.666,.094,5.21,.012)
    box(t,stone,i*.667,-.47,2.41,.653,.437+r()*.189,.613,.029)
    box(t,iron,i*.667,-.263,2.681,.52,.241,.128)
    for(const s of sides)oval(t,brass,i*.667+.199*s,-.286,2.754,.038)
    if(i%2===0)for(const s of sides)for(let j=0;j<3;j++)box(t,spark,i*.667+s*.196+j*.044,-.476,2.741,.027,.064,.037)
    if(i%2===0)rod(t,iron,[i*.667,-.521,2.237],[i*.667,-.521,-2.25],.121)
  }
  for(const x of [-3.22,3.22])for(const z of [-2.17,2.17]){
    const a=group(t,x,0,z)
    box(a,iron,0,.162,0,.475,.362,.492,.041)
    ring(a,brass,0,.349,0,.252,.06)
    chain(a,[0,.573,0],[-.106*x,8.241,0],24,.122)
  }
  steps(group(t,.32,.002,.162),16,.094,.221,1.622)
  rail(t,[.296,.62,.917],[2.326,.62,.917],4,.619)
  const ledge=group(t,-1.71,1.345,-1.493)
  arcade(ledge,3.758,8)
  rank(ledge,2,2.113,-.042,.017,.831)
  const a=figure('scuff','roll')
  a.scale.multiplyScalar(.91);a.position.set(2.173,.008,2.236);t.add(a)
  for(let j=0;j<79;j++){
    const x=r()*6.39-3.18,k=r()**3*.135+.014
    rot(box(t,j%3?stone:slate,x,-.747-r()*2.148,r()*4-2,k,k*.7,k*1.65),r()*46,r()*41,r()*58)
  }
  for(const s of sides){
    const a=figure('attendant')
    a.position.set(s*3.9,-2.442,1.472);a.rotation.y=s>0?-.347:.351
    if(s<0)a.scale.x*=-1
    p.add(a)
  }
  box(p,'w33394a',0,-2.63,1,18,.41,7)
  rail(p,[-8,-1.556,.392],[8,-1.556,.392],18,.935)
  for(const side of sides){
    // Lamps in the ventilation slots at the edge of the pit.
    const pier=group(p,side*6.437,-2.41,-1.37)
    for(let j=0;j<3;j++){
      const t=group(pier,side*j*.892,0,-j*.42)
      box(t,stone,0,1.016,0,.882,3.49,.781)
      for(let i=0;i<6;i++)box(t,slate,0,.25+i*.49,0,.912,.095,.892)
      for(let i=0;i<3;i++){
        const y=.464+i*.487
        const slit=lancet(t,0,y,.446,.548,.57)
        for(let k=-1;k<=1;k++)box(slit,k%2?spark:'!ffaf5d',k*.132,.141,.029,.065,.228,.022)
      }
    }
  }
  mist(p,0,-.996,-1,18.836,4.256,'#98bddc',.52)
  beam(p,-5,-1.838,-2.39,-63,13,.78)
  beam(p,5.68,-1.583,-2.268,58,13,.79)
}
export function scene(c:CanvasRenderingContext2D,lifting:boolean){
  const {width:w,height:h}=c.canvas
  const distant=new T.Scene(),fg=new T.Scene()
  const cam=new T.PerspectiveCamera(36,w/h,.06,120)
  cam.position.set(0,lifting?-.91:1.514,14.7)
  cam.lookAt(0,lifting?1.53:1.789,0)
  sky(distant,w,h,1)
  masonry.value=1
  const district=group(distant,0,0,-3)
  district.scale.set(1.462,1.641,1.3);city(district)
  haze('546f87',.026)
  mist(distant,0,2.435,-6.97,30,9.51,'#aecae3',.203)
  render(c,distant,cam)
  if(lifting)lift(fg);else intro(fg)
  airPrint(c,lifting?0:1)
  masonry.value=0
  bloom(c,w*.465,h*.311,w*.113,'#e1f4ff',.19,.35)
  const shot=paper(w,h)
  render(shot,fg,cam)
  // Copper salts on the masonry and wet paving below the bridge deck.
  // Leave the sky and the light between the buildings untouched.
  const wet=shot.getImageData(0,0,w,h),d=wet.data
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4
    if(!d[i+3])continue
    const u=x/h,v=y/h
    const t=lifting?(v-.912)*74:(v-.71)*15
    const stain=Math.min(1,Math.max(0,t))*(.68+.18*Math.cos(19*u+v*4)+.15*Math.sin(27*u+54*v)+.14*Math.sin(67*u+30*v))
    const k=stain*Math.min(1,d[i+1]/41)
    d[i]-=k*(lifting?46:34);d[i+1]+=k*(lifting?37:31);d[i+2]+=k*(lifting?32:24)
  }
  shot.putImageData(wet,0,0)
  c.drawImage(shot.canvas,0,0)
  grade(c)
}
