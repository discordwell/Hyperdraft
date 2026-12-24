import {canvas,makeWorld,halo,oval,glint,type C,path,type Place} from "./tide.ts"
import * as T from "three"
import {animal} from "./cast.ts"
import type {Id,Pose} from "./names.ts"

export type Job={file:string,w:number,h:number,id?:Id,pose?:Pose}
declare global { const Pelagic:{picture:(job:Job)=>string,benchmark:(width:number,height:number)=>unknown} }
const gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
const white=new T.MeshBasicMaterial({color:0xffffff})
const distant=new T.MeshBasicMaterial({color:0x24213f})
export function dispose(s:T.Object3D){
  s.traverse(o=>{
    if(o instanceof T.Mesh || o instanceof T.Points){
      o.geometry.dispose()
      o.material.map?.dispose()
      o.material.uniforms?.page?.value.dispose()
      o.material.dispose()
    }
  })
}
type Spec=[Id,number,number,number,number,number?,boolean?,number?]
function arrange(ctx:CanvasRenderingContext2D,specs:Spec[],mask=false,pose:Pose="idle",edge=""){
  const s=new T.Scene(),{width:w,height:h}=ctx.canvas
  const cam=new T.OrthographicCamera(0,w,h,0,.1,12*w)
  cam.position.z=w*5
  for(const [id,x,y,bw,bh,a=0,late=false,mirror=1] of specs){
    const model=animal(id,late)
    model.pose(pose,pose==="recover"?.49:1)
    const pivot=new T.Group()
    pivot.add(model.root)
    pivot.rotation.z=a
    const box=new T.Box3().setFromObject(pivot,true)
    const size=box.getSize(new T.Vector3()),scale=Math.min(bw/size.x,bh/size.y)
    pivot.scale.set(scale*mirror,scale,scale)
    pivot.position.set(x,h-y,0).sub(box.getCenter(new T.Vector3()).multiply(pivot.scale))
    s.add(pivot)
  }
  if(mask)s.overrideMaterial=white
  else if(edge&&specs.length===1&&specs[0]![0]==="whale")s.overrideMaterial=distant
  gl.setSize(w,h,false)
  gl.render(s,cam)
  ctx.save()
  ctx.resetTransform()
  if(edge){
    const silhouette=canvas(w,h)
    silhouette.drawImage(gl.domElement,0,0)
    silhouette.globalCompositeOperation="source-in"
    silhouette.fillStyle=mask?"#fff":edge;silhouette.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)ctx.drawImage(silhouette.canvas,Math.cos(i*.7854)*h*.0035,(.32+Math.sin(i*.7854))*h*.0035)
  }
  ctx.drawImage(gl.domElement,0,0)
  ctx.restore()
  dispose(s)
}

import {table,layout,fighters} from "./table.ts"
import {bottle} from "./marks.ts"

function sea(c:C,p:Place,w:number,h:number){
  const s=new T.Scene(),model=makeWorld(p,false,w/h)
  const cam=new T.PerspectiveCamera(53.13,w/h,.05,250)
  cam.position.z=5;s.add(model.root)
  model.animate(1)
  gl.setSize(w,h,false);gl.render(s,cam)
  c.drawImage(gl.domElement,0,0);dispose(s)
}
const cache=new Map<string,HTMLCanvasElement>()
export function card(id:Id,late=false){
  const key=id+(late?"-late":"")
  const saved=cache.get(key)
  if(saved)return saved
  const c=canvas(640,480)
  const place=id==="agnes"?"sparks":id==="isopod"?"bottom":"blue"
  sea(c,place,640,480)
  if(id==="maren"){
    for(let i=0;i<8;i++) oval(c,176+Math.sin(i*7)*136,230+Math.cos(i)*126,96,80,"#442343da")
  }
  if(id==="isopod")halo(c,340,282,370,"#574977",.8)
  halo(c,340,212,300,"#fffacf",.25)
  const a=id==="whisk"?.26:id==="agnes"?-.2:id==="maren"?.19:-.13
  arrange(c,[[id,320,236,563,380,a,late]],false,id==="whisk"||id==="maren"?"attack":"idle")
  for(const [x,y] of [[90,97],[551,378],[497,76]] as const)glint(c,x,y,13,"#ffffce")
  cache.set(key,c.canvas);return c.canvas
}
export function picture(j:Job){
  const {w,h}=j,ctx=canvas(w,h)
  if(j.pose&&j.id){
    arrange(ctx,[[j.id,w*.5,h*.5,w*.88,h*.856]],false,j.pose)
  }else if(j.id)return card(j.id).toDataURL()
  else if(j.file==="relic.bottle")bottle(ctx,240,240,410)
  else if(j.file.startsWith("bg."))sea(ctx,j.file.split(".").at(-1) as Place,w,h)
  else if(j.file==="scenes/shelf"){
    sea(ctx,"shelf",w,h)
    halo(ctx,338,563,183,"#482547",.45,.09)
    // Vertical streaks of suspended life rise past a still, inverted body.
    for(let i=0;i<21;i++){
      const x=626+(i*387)%921,y=129+(i*179)%239
      path(ctx,"M"+x+" "+y+"v"+(i%5*12+12),"#f1ffde66",2)
      oval(ctx,x,y,2.4,4,"#f3fff0bb")
    }
    arrange(ctx,[["whale",1062,504,1010,680,.018]],false,"sink")
    arrange(ctx,[["maren",375,487,218,186],["bosun",144,462,194,151,.06],["whisk",218,546,112,63,-.02]],false,"idle","#31213a")
  }else if(j.file==="scenes/lights"){
    sea(ctx,"lights",w,h)
    arrange(ctx,[["maren",384,322,328,296,-.21],["bosun",168,434,230,112,-.26,true],["whisk",583,397,142,89,-.31],
      ["carmine",946,476,164,160,1.37],["squid",829,511,114,132,1.32],["squid",1018,403,110,92,1.22],["squid",866,356,102,107,1.24],["squid",907,578,87,110,1.36]])
  }
  if(j.file.startsWith("screens/")){
    const p=j.file.split("/").at(-1)!.split("-")[0] as Place,mask=j.file.includes("masks/")
    const {top,foot,scale}=layout(w,h)
    if(mask){ctx.fillStyle="#000";ctx.fillRect(0,0,w,h)}
    else {
      const fight=["blue","sparks","bottom"].includes(p)
      const world=canvas(w,fight?Math.round((foot-top)*scale):h)
      sea(world,p,w,world.canvas.height)
      ctx.drawImage(world.canvas,0,fight?Math.floor(top*scale):0)
    }
    table(ctx,p,id=>card(id,(p==="bottom"&&id==="maren")||((p==="bottom"||p==="sparks")&&id==="bosun")),(lots,edge)=>arrange(ctx,lots,mask,"idle",edge),mask)
  }
  return ctx.canvas.toDataURL()
}

// Exercise the live cinema draw path. The hand and plates are stationary siblings of this canvas.
import {world} from "../../../../../packages/shell/src/cinema/scene.tsx"
import {sparks} from "./theatre.ts"
export function benchmark(width:number,height:number){
  const surface=document.createElement("canvas")
  const {w,top,foot,scale}=layout(width,height)
  surface.style.cssText="width:"+w+"px;height:"+(foot-top)+"px;display:block"
  document.body.append(surface)
  const live=world(surface,sparks,"sparks")
  try{
    live.size(scale)
    const context=surface.getContext("webgl2")!,one=new Uint8Array(4)
    const roster=fighters("sparks",surface.width,surface.height).map(([id,x,y,bw,bh])=>{
      const model=animal(id),scale=5/surface.height
      dispose(model.root)
      return {id,x:(x-surface.width/2)*scale,y:(surface.height/2-y)*scale,height:Math.min(bh,bw/model.aspect)*scale}
    })
    const times=[]
    for(let i=-5;i<30;i++){
      const t=i/30,begin=performance.now(),attack=Math.max(0,1-Math.abs(12-i)/6)
      for(const {id,x,y,height} of roster){
        live.place(id,id==="maren"?"hero":id,x+(id==="agnes"?attack*.56:0),y,height,t,id==="agnes"?attack:0,id==="gulper"?Math.max(0,1-Math.abs(13-i)/4):0,0,1)
      }
      live.draw(t)
      context.readPixels(15,15,1,1,context.RGBA,context.UNSIGNED_BYTE,one)
      if(i>=0)times.push(performance.now()-begin)
    }
    times.sort((a,b)=>a-b)
    return {w:surface.width,h:surface.height,frames:times.length,mean:times.reduce((a,b)=>a+b)/times.length,median:(times[14]!+times[15]!)/2,p90:times[26]}
  }finally{ live.destroy();surface.remove() }
}
