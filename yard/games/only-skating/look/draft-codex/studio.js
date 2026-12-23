import * as T from 'three'
import {scuff,velvet} from './riders.js'
import {foe} from './foes.js'

export function canvas(w,h){
 const c=document.createElement('canvas'); c.width=w;c.height=h
 return c.getContext('2d')
}
let gl
export function render(scene,camera,w,h){
 gl??=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
 gl.setSize(w,h,false)
 gl.render(scene,camera)
 const ctx=canvas(w,h)
 ctx.drawImage(gl.domElement,0,0)
 return ctx.canvas
}
export function makeFigure(parent,id,pose='idle',debt=0){
 if(id==='player')return scuff(parent,pose,debt)
 if(id==='villain')return velvet(parent,pose==='seated')
 return foe(parent,id,pose)
}
// Project onto a transparent film. Fit the entire turn of a weapon before placing
// the film, so a point above the head needn't cost the character a head of scale.
export function photograph(build,size=600,turn=0,tilt=.068){
 const scene=new T.Scene()
 const q=build(scene)
 q.rotation.y+=turn
 scene.rotation.x=tilt
 scene.updateMatrixWorld()
 const b=new T.Box3().setFromObject(scene,true)
 const v=b.getSize(new T.Vector3())
 const pad=.012*v.y
 const camera=new T.OrthographicCamera(b.min.x-pad,b.max.x+pad,b.max.y+pad,b.min.y-pad,.01,50)
 camera.position.z=12
 const w=Math.ceil(size*(v.x+2*pad)/(v.y+2*pad))
 const film=render(scene,camera,w,size)
 return {film,w,h:size,anchor:(pad-b.min.x)/(v.x+2*pad),height:v.y}
}
export function photo(id,pose,size,debt=0,turn=0,tilt){
 return photograph(g=>makeFigure(g,id,pose,debt),size,turn,tilt)
}
export function place(ctx,p,x,feet,height,center=false){
 const w=p.w*height/p.h
 ctx.drawImage(p.film,x-(center?.5:p.anchor)*w,feet-height*.988,w,height)
}
export function solo(ctx,id,pose){
 const {width:w,height:h}=ctx.canvas
 const p=photo(id,pose,h)
 place(ctx,p,w*.5,h*.95,Math.min(.9*h,w*.935*p.h/p.w),true)
}
