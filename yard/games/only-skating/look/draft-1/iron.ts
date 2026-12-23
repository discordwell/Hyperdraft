import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export type Node = T.Object3D
export type V = [number, number, number]
export type Paint = string | T.Material
export const D=Math.PI/180, tau=Math.PI*2
export function random(seed:number) {
  return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
}
export function paper(w:number,h:number) {
  const el=document.createElement('canvas');el.width=w;el.height=h
  return el.getContext('2d')!
}
export function noise(w:number,seed=71){
  const c=paper(w,w), data=c.createImageData(w,w),r=random(seed)
  for(let i=0;i<data.data.length;i+=4){
    const v=r()*255
    data.data.set([v,v,v,255],i)
  }
  c.putImageData(data,0,0)
  return c.canvas
}
export function grit(){
  const c=paper(512,512),r=random(37592)
  // Red holds broad water damage, green the directional cuts, blue pitting.
  for(const k of [5,11,27,58,133]){
    c.globalAlpha=k===5?1:.33
    c.drawImage(noise(k,k),0,0,512,512)
  }
  const img=c.getImageData(0,0,512,512)
  for(let i=0;i<img.data.length;i+=4){
    img.data[i+1]=128
    img.data[i+2]=r()<.023?0:r()<.012?255:128
  }
  c.putImageData(img,0,0);c.globalAlpha=1
  for(let i=0;i<970;i++){
    const x=r()*512,y=r()*512,n=4+r()**4*125,a=r()*2.47+.2
    const p=new Path2D()
    p.moveTo(x,y);p.lineTo(x+Math.cos(a)*n,y+Math.sin(a)*n)
    c.strokeStyle=i%3?'#800080':'#80ff80';c.lineWidth=.3+r()**4*1.9;c.stroke(p)
  }
  const m=new T.CanvasTexture(c.canvas)
  m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4
  return m
}
const wear=grit()
export const air={value:new T.Vector4(.41,.54,.71,.052)}
export const haze=(col:string,density:number)=>{
  const a=new T.Color(col).convertLinearToSRGB();air.value.set(a.r,a.g,a.b,density)
}
export const masonry={value:0}
const paints=new Map<string,T.ShaderMaterial>()
// First character selects the surface response. The shader works in display space
// so the distant air, glints and dyes can be art directed together.
export function paint(m:Paint):T.Material {
  if(typeof m!=='string')return m
  if(paints.has(m))return paints.get(m)!
  const kind=m[0], tint=new T.Color('#'+m.slice(1)).convertLinearToSRGB()
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide, uniforms:{masonry,skin:{value:kind==='f'?1:0},parka:{value:kind==='p'?1:0},stone:{value:kind==='a'?1:0},velour:{value:kind==='v'?1:0},dye:{value:tint},metal:{value:kind==='m'?1:kind==='w'?.5:kind==='s'||kind==='f'||kind==='h'?.08:.18},
      shine:{value:kind==='!'?1:kind==='+'?.65:0},floorMat:{value:kind==='w'?1:0}, air,wear:{value:wear}},
    vertexShader:`
    varying vec3 p,n,local;varying vec2 st;
    void main(){
      local=position;st=uv;
      p=(modelMatrix*vec4(position,1.)).xyz;
      n=normalize(transpose(mat3(viewMatrix))*normalMatrix*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
    varying vec3 p,n,local;varying vec2 st;
    uniform vec3 dye;uniform float skin,parka,masonry,stone,velour;uniform float metal,shine,floorMat;uniform vec4 air;uniform sampler2D wear;
    void main(){
      vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
      vec3 V=normalize(cameraPosition-p);
      vec2 tc=p.xy+vec2(p.z*.64,p.z*-.81);
      if(floorMat>0.)tc=p.xz*vec2(.28,.34);
      vec3 cuts=texture2D(wear,tc*.74).rgb-.5;
      float a=texture2D(wear,tc*.36).r-.5;
      float stain=texture2D(wear,tc*vec2(.88,.162)).r-.5;
      float pits=cuts.b-.002;
      float scratch=cuts.g-.002;
      // Cloth has ridges along the cut and compression wrinkles across the grain.
      float cloth=step(.15,metal)*(1.-step(.23,metal))*(1.-masonry);
      float grain=local.x*42.+local.z*27.+local.y*8.+a*9.;
      float tuck=local.y*53.+local.x*24.+local.z*17.+stain*9.;
      float furrow=pow(.5+.5*sin(grain),5.);
      float crease=pow(.5+.5*sin(tuck),9.);
      vec3 wrinkle=vec3(cos(grain)*furrow,cos(tuck)*crease,0.);
      N=normalize(N+vec3(cuts.r,stain,pits)*(.11+.13*metal)+wrinkle*cloth*.41);
      vec3 L=normalize(vec3(-.49,.86,-.83));
      float key=max(0.,dot(N,L)), sky=max(0.,N.y);
      float front=max(0.,dot(N,normalize(vec3(.67,.71,.44))));
      float edge=pow(1.-abs(clamp(dot(N,V),-1.,1.)),3.);
      // A tangential surface catches the overhead lamp only if it faces it.
      float rim=edge*smoothstep(.025,.59,key)*smoothstep(-.23,.16,N.y);
      float spec=pow(max(dot(N,normalize(L+V)),0.),48.);
      float streak=smoothstep(.055,.22,-stain-.28*cuts.r);
      float scuff=clamp(.98+a*.68+cuts.r*.45+stain*.44-streak*.31-cloth*(.32*furrow+.159*crease),.26,1.19);
      // Wax survives on the ridges, coal dust settles in the puckers.
      float grime=smoothstep(-.22,.13,stain*.68+cuts.r*.84+.24*a);
      scuff*=1.-parka*(.29*furrow+.25*crease+.18*(1.-grime));
      vec3 ice=vec3(.64,.837,1.);
      float mud=1.-smoothstep(.085,.69,p.y+stain*1.4+cuts.r*.41);
      vec3 col=dye*(.37+front*.55+sky*.135+key*.24)*scuff;
      col=mix(col,col*.38+vec3(.031,.024,.014),mud*.88);
      col+=vec3(.037,.076,.124)+ice*(key*key*.89+rim*1.39+spec*(.43+metal*.7));
      col+=vec3(.24,.64,1.)*metal*(pow(max(dot(N,normalize(vec3(.58,.57,.57))),0.),23.)*.62+sky*.135);
      // A broad, colder reflection of the sky on upper-facing metal.
      float reflectance=pow(max(0.,dot(N,normalize(vec3(-.74,.57,.35)))),2.);
      col+=vec3(-.009,.047,.109)*(metal*.95+.05)*(reflectance+.56*sky);
      col+=vec3(-.026,.014,.096)*key*(1.-step(.5,shine));
      col+=metal*(scratch*.26+pits*.3)+scratch*.083;
      col+=vec3(.38,.056,.125)*velour*(edge*.86+pow(front,5.)*.33+sky*.14);
      if(skin>0.){
        float cheek=max(dot(N,normalize(vec3(-.4,.68,.83))),0.);
        col=dye*(.48+front*.26+cheek*.32+sky*.08+cuts.r*.19)
          +ice*(.057+key*key*.59+rim*.81+spec*.39);
      }
      if(masonry+stone>0.){
        float patina=clamp(.91+stain+cuts.r*.38,.44,1.25);
        col=vec3(.058,.092,.131)+dye*(.28+front*.39+sky*.14)*patina;
        col+=ice*(.08*sky+.077*key+spec*.103+edge*.052);
        col+=vec3(.055,.07,.074)*pow(max(0.,dot(N,normalize(L+V))),8.);
        // Side light picks out arrises and stone drapery in front of the wall.
        float crosslight=pow(max(0.,dot(N,normalize(vec3(.93,.32,.22)))),4.);
        col+=ice*crosslight*.135*patina;
      
      }
      if(floorMat>0.){
        float water=smoothstep(.019,.065,a+.21*cuts.r-.13*stain);
        float sheen=pow(.5+.5*cos(p.x*3.32+.46*sin(p.x*2.61)+p.z*.26+cuts.r*1.78+a*1.67),6.);
        float ripple=texture2D(wear,tc*vec2(.3,3.4)).r;
        float pool=(.076+.28*sheen)*water*(.65+ripple);
        col=dye*(.66+.57*stain+cuts.r*.47)+ice*(.051+pool+.067*sheen+scratch*.22);
        col+=ice*.089*exp(-abs(p.z)*1.73);
        if(dye.g>dye.b)col+=vec3(.014,.029,.046)*ripple;
        if(dye.g>dye.b && dye.r>.31 && dye.b<.335){
          float timber=texture2D(wear,p.xz*vec2(.071,1.7)).r;
          col+=vec3(.055,.049,.034)+(timber-.5)*.28;
        }
        if(N.y<.96)col*=.32;
      }
      col=mix(col,dye,shine);
      float d=max(0.,-p.z-.25)*air.a;
      float fog=1.-exp(-d*d);
      vec3 mist=air.rgb*(1.+.18*a-.18*smoothstep(3.,13.,p.y));
      col=mix(col,mist,fog*(1.-.64*shine));
      gl_FragColor=vec4(col,1.);
    }`})
  paints.set(m,mat);return mat
}
export function at<TN extends Node>(parent:Node,item:TN,x=0,y=0,z=0){
  parent.add(item);item.position.set(x,y,z);return item
}
export function group(p:Node,x=0,y=0,z=0){return at(p,new T.Group(),x,y,z)}
export function rot<TN extends Node>(p:TN,x=0,y=0,z=0){p.rotation.set(x*D,y*D,z*D,'ZXY');return p}
export function mesh(p:Node,g:T.BufferGeometry,m:Paint,x=0,y=0,z=0){
  return at(p,new T.Mesh(g,paint(m)),x,y,z)
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10)
export function box(p:Node,m:Paint,x:number,y:number,z:number,w:number,h:number,d:number,b=0){
  const a=mesh(p,b?new RoundedBoxGeometry(w,h,d,1,b):cube,m,x,y,z)
  if(!b)a.scale.set(w,h,d)
  return a
}
export function oval(p:Node,m:Paint,x:number,y:number,z:number,w:number,h=w,d=w){
  const a=mesh(p,sphere,m,x,y,z);a.scale.set(w,h,d);return a
}
export function cyl(p:Node,m:Paint,x:number,y:number,z:number,r:number,h:number,top=r,n=14){
  return mesh(p,new T.CylinderGeometry(top,r,h,n),m,x,y,z)
}
export function ring(p:Node,m:Paint,x:number,y:number,z:number,r:number,t:number,n=24){
  return mesh(p,new T.TorusGeometry(r,t,6,n),m,x,y,z)
}
export const vec=(v:V)=>new T.Vector3(...v)
export function rod(p:Node,m:Paint,start:V,end:V,r:number,tip=r,n=9){
  const v=vec(start),u=vec(end),a=cyl(p,m,...v.clone().lerp(u,.5).toArray(),r,v.distanceTo(u),tip,n)
  a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return a
}
export function wire(p:Node,m:Paint,pts:V[],r:number,n=20){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(vec)),n,r,6,false),m)
}
export function plate(p:Node,m:Paint,xy:number[][],z=0,d=.018,b=.001){
  const s=new T.Shape(xy.map(([x,y])=>new T.Vector2(x,y)))
  return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:!!b,bevelThickness:b,bevelSize:b,bevelSegments:1}),m,0,0,z-d/2)
}
// Horizontal sections with independently offset centers for jaws, folded cloth, boots and flared armour.
export function form(p:Node,m:Paint,sections:number[][],sides=16,power=.84,pleats=0){
  const xyz:number[]=[],idx:number[]=[],uv:number[]=[]
  const f=(x:number)=>Math.sign(x)*Math.pow(Math.abs(x),power)
  sections.forEach(([y,rx,rz=rx,z=0,x=0],j)=>{
    for(let i=0;i<sides;i++){
      const a=tau*i/sides,k=1+pleats*(i%2-.5)
      xyz.push(x+f(Math.sin(a))*rx*k,y,z+f(Math.cos(a))*rz*k);uv.push(i/sides,j/sections.length)
      const q=j*sides+i,u=j*sides+(i+1)%sides
      if(j)idx.push(q-sides,u-sides,q,q,u-sides,u)
      if(i>0&&i<sides-1){if(j===0)idx.push(0,u,q);if(j===sections.length-1)idx.push(j*sides,q,u)}
    }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  return mesh(p,g,m)
}
export const iron='m414348', steel='m959fa3',coal='#23252a',brass='m887653',canvas='#9d9788',bone='#e7e1c8',black='#0c0a10',light='!eaf7ff',spark='!edb966'
export function decal(p:Node,ctx:CanvasRenderingContext2D,x:number,y:number,z:number,w:number,h:number,add=false){
  const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}),x,y,z)
}
export function bloom(c:CanvasRenderingContext2D,x:number,y:number,r:number,col:string,a=1,flat=1){
  c.save();c.translate(x,y);c.scale(1,flat)
  const g=c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,col);g.addColorStop(.4,col+'6a');g.addColorStop(1,col+'00')
  c.globalAlpha*=a;c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
