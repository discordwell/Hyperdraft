import {T,Node,rot,group,paper,noise,bloom,haze,decal,masonry,random} from './iron'
import {figure,Role} from './cast'
import {rank,front,dome,home,oldestRail} from './world'
import {holy,clouds} from './places'
const gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
gl.setClearColor(0,0)
const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide})
export function sky(scene:T.Scene,w:number,h:number,act:number){
  const texture=new T.CanvasTexture(clouds(w,h,act).canvas)
  texture.colorSpace=T.SRGBColorSpace
  scene.background=texture
}
export function render(c:CanvasRenderingContext2D,p:T.Scene,cam:T.Camera,mask=false){
  const {width:w,height:h}=c.canvas
  if(w!==gl.domElement.width||h!==gl.domElement.height)gl.setSize(w,h)
  p.overrideMaterial=mask?white:null
  gl.render(p,cam)
  c.drawImage(gl.domElement,0,0)
  if(p.background instanceof T.Texture)p.background.dispose()
  p.traverse(a=>{
    if(a instanceof T.Mesh){
      a.geometry.dispose()
      if(a.material instanceof T.MeshBasicMaterial){
        a.material.map?.dispose();a.material.dispose()
      }
    }
  })
}
// Print a dark slate toe without lifting the foreground silhouettes or the UI.
// The shoulder opens again for the small, very hot cores of the lights.
export function airPrint(c:CanvasRenderingContext2D,act=1,dusk=0){
  const {width:w,height:h}=c.canvas
  const img=c.getImageData(0,0,w,h),d=img.data
  const curve=Array.from({length:256},(_,i)=>
    i<46?25+i*.63:i<94?54+(i-46)*.257:i*.706+Math.max(0,i-182)*.79)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,v=(d[i]+d[i+1]*2+d[i+2])>>2
    const cloudCut=act===2&&dusk?
      Math.min(18,Math.max(0,v-92)*.49)*Math.max(0,1-2.57*y/h):0
    const shoulder=act===1||act===4?Math.max(0,v-125)*.39:0
    const toe=Math.min(1,Math.max(0,(68-v)/15))*(act===4?4:act===1?1:-2)
    const k=curve[v]-cloudCut-shoulder-Math.min(dusk,Math.max(0,(curve[v]-46)*.75))+toe
    const blue=act===2?.44:1
    const band=Math.sin(Math.PI*Math.min(1,y/h*(act===2?2.36:1.98)))
    const scatter=act===2?1.52:act===1?(dusk?1.319:1.228):act===0?.781:.94
    const steel=act===3?0:band**3*Math.max(0,Math.sin(12*x/w+4*y/h))**(act===2?2:3)*scatter
    const sat=act===2?.75:act===3?.502:.72
    d[i]=k+(d[i]-v)*sat-5*blue-steel*12
    d[i+1]=k+(d[i+1]-v)*sat+1
    d[i+2]=k+(d[i+2]-v)*sat+8*blue+steel*25
  }
  c.putImageData(img,0,0)
}
export function grade(c:CanvasRenderingContext2D,cut=false){
  const {width:w,height:h}=c.canvas
  c.save()
  if(!cut){
    const b=paper(w/4,h/4)
    b.filter='brightness(.56) contrast(770%) blur(3px)'
    b.drawImage(c.canvas,0,0,w/4,h/4)
    c.globalCompositeOperation='screen';c.globalAlpha=.18;c.drawImage(b.canvas,0,0,w,h)
    c.globalAlpha=1;c.globalCompositeOperation='source-over'
    const v=c.createRadialGradient(w*.5,h*.412,h*.16,w*.5,h*.412,w*.627)
    v.addColorStop(0,'#08152100');v.addColorStop(.64,'#0c1a291e');v.addColorStop(1,'#16293b80')
    c.fillStyle=v;c.fillRect(0,0,w,h)
  }
  c.globalCompositeOperation='overlay';c.globalAlpha=.071
  if(!cut){c.fillStyle=c.createPattern(noise(423),'repeat')!;c.fillRect(0,0,w,h)}
  c.restore()
}
export function actor(c:CanvasRenderingContext2D,id:Role,pose:string){
  haze('839ec8',0)
  const a=figure(id,pose),s=new T.Scene()
  s.add(a)
  const angle:Partial<Record<Role,number>>={levy:-43,attendant:-52,alabaster:-24,greedyguts:-59,bailiff:-38,unbending:-28,scuff:49}
  const skateView:Record<string,number>={roll:22,grind:27,defeat:35,land:26,grab:32}
  const turn=pose==='attack'?angle[id]:id==='scuff'?skateView[pose]:id==='wheels'?-34:
    id==='greedyguts'?(pose==='idle'?-52:-28):id==='bailiff'?-23:0
  a.rotation.y=-(turn||0)*Math.PI/180
  const b=new T.Box3().setFromObject(a,true),v=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3())
  const h=Math.max(v.y/.86,v.x/.702)
  const cam=new T.OrthographicCamera(-h*.375,h*.375,h*.5,-h*.5,.01,70)
  cam.position.set(mid.x,b.min.y+h*.425,9);cam.lookAt(mid.x,b.min.y+h*.425,0)
  render(c,s,cam)
}
export function camera(w:number,h:number,height=6.05,feet=.598){
  const z=height*1.54,cam=new T.PerspectiveCamera(35.97,w/h,.04,128)
  cam.position.set(0,1.12,z);cam.lookAt(0,height*(feet-.5),0);return cam
}
export function shadow(p:Node,x:number,y:number,z:number,s=1){
  const c=paper(256,128)
  bloom(c,128,64,128,'#010512',.76,.46)
  bloom(c,128,64,98,'#000107',1,.28)
  rot(decal(p,c,x,y+.006,z,s*1.58,s*.87),-90)
}
export const lineup:Record<number,Array<[Role,number]>>={
  1:[['scuff',-.294],['levy',.115],['levy',.357]],
  2:[['scuff',-.34],['greedyguts',.022],['greedyguts',.346]],
  3:[['scuff',-.304],['attendant',.078],['alabaster',.343]],
  4:[['scuff',-.243],['velvet',0],['wheels',.231]]
}
export function stage(c:CanvasRenderingContext2D,act:number,empty:boolean,mask:boolean){
  const {width:w,height:h}=c.canvas,ht=[0,6.05,7.62,7.09,5.36][act],cam=camera(w,h,ht,act===4?.692:.598)
  const bg=new T.Scene(),men=new T.Scene()
  const spread=(h===1440?1.6:w/h)*ht
  if(!empty){
    for(const [i,[id,x]] of lineup[act].entries()){
      const a=figure(id,act===4&&i<2?'sit':i===2&&act===1?'rank':i===2&&act===2?'hook':i===1&&act===2?'cleaver':'idle',i===2?1:0)
      a.position.x=x*spread;men.add(a)
      if(id==='wheels')a.rotation.y=.276
      if(id==='greedyguts')a.rotation.y=-.414
      const wide=id==='greedyguts'
      shadow(bg,a.position.x,0,.02,wide?1.94:1)
      if(id==='wheels')shadow(bg,a.position.x+.862,0,-.03,1)
      for(const k of [-1,1])shadow(bg,a.position.x+k*(wide?.73:.267),0,.045,wide?.81:.36)
    }
  }
  if(mask){
    c.fillStyle='#000';c.fillRect(0,0,w,h)
  }else{
    sky(bg,w,h,act)
    masonry.value=1
    ;[holy,front,dome,home][act-1](bg)
    render(c,bg,cam)
    masonry.value=0
    // Depth of field at the landing. Keep the distant light diffuse.
    const far=paper(w,h)
    far.filter='blur('+(h*(act===2?.00163:act===1?.00056:.00112))+'px)'
    far.drawImage(c.canvas,0,0)
    c.drawImage(far.canvas,0,0)
    airPrint(c,act,empty?0:act===2?19:act===4?8:h===1440?6:10)
    if(act===1&&!empty){
      const wall=new T.Scene()
      // The wall is in front of the search cones and the blowing incense.
      rank(group(wall,1.31,0,0),3,3.369,-12.484,1.787,.944)
      haze('678fac',.036)
      render(c,wall,cam)
      haze('526f87',.037)
    }
    if(!empty)backlight(c,act,spread/ht)
    if(act===4){
      const bar=new T.Scene()
      oldestRail(bar,!empty);render(c,bar,cam)
    }
  }
  if(!empty){
    if(mask)render(c,men,cam,true)
    else lightCast(c,men,cam,act===4?.692:.598)
  }
  if(!mask){
    if(act<3)rain(c,act)
    grade(c)
  }
}

// Wind-driven rain on the stage. The HUD is composited last.
function rain(c:CanvasRenderingContext2D,act:number){
  const {width:w,height:h}=c.canvas,r=random(1967)
  c.save()
  c.scale(h,h);c.strokeStyle='#bbdffc'
  for(let j=0;j<850;j++){
    const x=r()*w/h,y=r(),l=.003+r()**3*.032
    c.lineWidth=.00035+l*.015
    c.globalAlpha=(act===1?.17:.105)*r()
    c.beginPath();c.moveTo(x,y);c.lineTo(x-.26*l,y+l);c.stroke()
  }
  c.restore()
}

// Behind the players, searchlights catch drifting spray and reflect off
// the wet landing. The light falls across the full depth of the playing lane.
function backlight(c:CanvasRenderingContext2D,act:number,span:number){
  const {width:w,height:h}=c.canvas
  c.save()
  c.translate(w/2,0);c.scale(h,h)
  c.globalCompositeOperation='screen'
  for(const [id,x] of lineup[act]){
    const wide=id==='greedyguts',home=act===4
    const ground=home?.692:.598
    const top=id==='scuff'?(home?.482:.35):home?.35:act===1?.287:act===3?.222:.217
    const r=wide?.286:id==='levy'?.225:id==='wheels'?.257:id==='scuff'?(home?.222:.173):.192
    const cx=x*span+(id==='wheels'?.066:wide?-.021:id==='levy'?-.029:0)
    c.save()
    c.translate(cx,(ground+top)*.5)
    c.transform(1,0,id==='levy'?.21:-.14,(ground-top)*.89/r,0,0)
    c.globalAlpha=id==='velvet'?.82:wide&&x<.25?.931:1
    const g=c.createRadialGradient(0,0,0,0,0,r)
    const col=wide?(x>0.25?'#cdeffb':'#bddeea'):act===2?'#aacedd':home?(id==='scuff'?'#bfdfef':'#a4c5d7'):
      id==='levy'&&x>.2?'#b1d4f5':'#91badd'
    g.addColorStop(0,col+'ad');g.addColorStop(.42,col+'94')
    g.addColorStop(.66,col+(id==='levy'||wide?'55':'3c'));g.addColorStop(.9,col+'08');g.addColorStop(1,col+'00')
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
    c.restore()
    if(id==='levy'&&x>.25){
      // Spray caught in the second lamp above the right-hand rail.
      c.save()
      c.translate(cx-.078,.358);c.rotate(.3)
      bloom(c,0,0,.24,'#b9dcf6',.48,.506)
      c.restore()
    }
    if(wide){
      // The flares reflect in pools on the churned ground behind the brutes.
      bloom(c,cx+(x>.25?.084:.036),.54,.272,'#bed5e1',x>.25?.417:.19,.52)
    }
    if(home&&id==='scuff')bloom(c,cx+.025,ground+.006,.226,'#b7e3eb',.52,.177)
    bloom(c,cx,ground-.024,r*1.18,'#acdaf5',.37,.224)
  }
  c.restore()
}

function lightCast(c:CanvasRenderingContext2D,scene:T.Scene,cam:T.Camera,feet:number){
  const {width:w,height:h}=c.canvas,actors=paper(w,h)
  render(actors,scene,cam)
  // Project the silhouettes from the soles down the landing. The close
  // light catches the low fog, so the shadows lose definition quickly.
  const plane=paper(w,h)
  plane.drawImage(actors.canvas,0,0)
  plane.globalCompositeOperation='source-in'
  plane.fillStyle='#111322'
  plane.fillRect(0,0,w,h)
  c.save()
  const y=h*feet
  c.globalAlpha=.5
  c.filter='blur('+(h*.0027)+'px)'
  c.transform(1,0,-.156,-.175,.156*y,1.175*y)
  c.drawImage(plane.canvas,0,0)
  c.restore()
  // Narrow black contact at the soles and wheels, under the oblique shadow.
  c.save()
  c.globalAlpha=.48
  c.filter='blur('+(h*.0026)+'px)'
  c.transform(1,0,0,-.39,0,y*1.39+h*.002)
  c.drawImage(plane.canvas,0,y-h*.031,w,h*.072,0,y-h*.031,w,h*.072)
  c.restore()
  c.save();c.filter="brightness(.89)";c.drawImage(actors.canvas,0,0);c.restore()
}
