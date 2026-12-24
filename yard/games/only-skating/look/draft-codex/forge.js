// Bell Brass. The studio is a cracked strip of brass under cold windows.
// Material colour and lighting here are in display space, including the fog.
import * as T from 'three'
export const palette={
 coal:0x252833, seam:0x111720, black:0x27232e, leather:0x58444a, cloth:0x425363,
 iron:0x4e5b61, steel:0x81939a, silver:0xb6c6c8, bone:0xe3dcc1, paper:0xfff7db,
 brass:0xb6a34a, coat:0x188597, deck:0xb9c7ba, edge:0xffeb83, yellow:0xffd92e, enamel:0x27767a, rust:0x995747,
 scar:0x97424e, skin:0xd79e80, crack:0x9b52ff, white:0xf4ffff
}
export const light={rim:0xbbe7fc, key:0xf7f4db, accent:0xe9cb4d, float:0}
export const fog=[0x929fab,0xaaa79e,0xb0c2cf]
const surfaces=new Map(), V=a=>new T.Vector3(...a)
const vec=n=>new T.Color(palette[n]??n).convertLinearToSRGB()
export function surface(c,m=.15,finish=0){
 if(c.isMaterial)return c
 const key=c+':'+m+':'+finish
 if(!surfaces.has(key))surfaces.set(key,new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{finish:{value:finish},base:{value:vec(c)},metal:{value:m},rim:{value:vec(light.rim)},key:{value:vec(light.key)},bounce:{value:vec(light.accent)}},
 vertexShader:`
 varying vec3 n,p;
 void main(){
 vec4 q=modelViewMatrix*vec4(position,1.);
 n=normalMatrix*normal;p=q.xyz;
 gl_Position=projectionMatrix*q;
 }`,
 fragmentShader:`
 uniform vec3 base,rim,key,bounce;
 uniform float metal,finish;
 varying vec3 n,p;
 float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 float noise(vec3 p){
 vec3 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
 vec2 e=vec2(1,0);
 return mix(mix(mix(hash(a),hash(a+e.xyy),b.x),mix(hash(a+e.yxy),hash(a+e.xxy),b.x),b.y),
 mix(mix(hash(a+e.yyx),hash(a+e.xyx),b.x),mix(hash(a+e.yxx),hash(a+e.xxx),b.x),b.y),b.z);
 }
 void main(){
 if(metal<0.){gl_FragColor=vec4(base,1.);return;}
 // Oxide settles in broad, contiguous patches. Only a few cut edges shine.
 vec3 q=p*vec3(5.,4.,6.);
 float stain=.57*noise(q)+.30*noise(q*3.74)+.13*noise(q*11.4);
 float pit=noise(q*14.1);
 float dirt=smoothstep(.43,.72,stain+.052*pit);
 float scratch=smoothstep(.69,.81,noise(q*vec3(1.,21.,1.)+q.x*4.))*smoothstep(.42,.75,stain);
 vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
 N=normalize(N+.037*vec3(pit-.5,stain-.4,0.));
 float top=dot(N,normalize(vec3(-.84,.63,.05)));
 float cut=smoothstep(.12,.72,top);
 float rimlight=pow(max(0.,dot(N,normalize(vec3(.84,.36,-.27)))),3.);
 float ground=max(0.,dot(N,normalize(vec3(-.29,-.87,-.23))));
 vec3 r=reflect(vec3(0,0,-1),N);
 float window=smoothstep(.72,.91,r.y-.39*r.x)*smoothstep(-.18,.23,N.y);
 float blade=smoothstep(.9,.98,dot(r,normalize(vec3(-.76,.45,.42))));
 float shine=window*.32+blade*.5;
 vec3 tarnish=mix(base,vec3(.35,.155,.071),metal*.72*smoothstep(.56,.75,stain));
 vec3 diffuse=vec3(.33,.39,.48)+.103*top+key*.68*cut+bounce*.31*ground;
 vec3 rgb=tarnish*diffuse;
 rgb+=metal*(shine*rim+.25*scratch);
 rgb*=1.09-.59*dirt-.28*smoothstep(.73,.89,pit)-.085*noise(q*2.);
 rgb+=rim*rimlight*(.59+.26*metal);
 rgb+=key*(.1+.25*metal)*pow(max(top,0.),8.);
 rgb+=bounce*.25*pow(ground,8.);
 // Dull bronze reflected off one wall, cold metal off the opposite bay.
 float sweep=smoothstep(.23,.72,dot(N,vec3(.77,-.89,.17)));
 float cold=smoothstep(.12,.69,dot(N,vec3(-.61,.54,.25)));
 rgb+=vec3(.145,.114,-.012)*sweep*(1.-.38*dirt);
 rgb+=vec3(-.012,.029,.087)*cold*(1.-.56*shine);
 rgb+=vec3(.021,.028,.035);
 rgb=mix(vec3(dot(rgb,vec3(.2126,.7152,.0722))),rgb,1.137);

 // Wet graphite holds a neutral sky in its highlights. The dark casting
 // carries the colour of the nave, with oxide at the edge of each pit.
 if(finish==1.){
   vec3 casting=mix(base,vec3(.37,.185,.105),smoothstep(.54,.76,stain)*.79);
   rgb=casting*(.46+.55*cut+.26*ground)*(.99-.61*dirt);
   rgb+=vec3(.82,.83,.78)*(.04+shine*.88+.26*scratch+.53*rimlight);
   rgb+=vec3(.25,.25,.21)*pow(max(top,0.),7.);
   rgb+=vec3(.16,.135,.09)*pow(ground,6.);
   rgb-=vec3(.1)*smoothstep(.72,.93,pit);
 }
 // Deep dyes keep their own local colour even in the brass bounce.
 if(finish==2.){
   rgb=base*(.51+.64*cut+.29*ground+.15*top)*(1.09-.51*dirt-.16*pit);
   rgb+=rim*(.022+.35*rimlight+.13*shine)+.126*bounce*pow(ground,5.);
 }
 // Diffusion through skin softens the transition between light and shadow.
 if(finish==3.){
   rgb=base*(.67+.285*top+.092*ground+.093*cut)*vec3(1.,.953,.945);
   rgb+=rim*(.013+.235*rimlight);
 }
 // Soft, warm highlights on hair.
 if(finish==4.){
   rgb=base*(.58+.55*cut+.19*ground)*(.92+.16*stain);
   rgb+=vec3(.55,.38,.43)*(.03+shine*.31+.39*rimlight+.39*pow(max(top,0.),6.));
 }
 // Black velvet reflects the window across the pile. Where the elbow
 // has rubbed the nap flat, a tighter highlight follows the bent sleeve.
 if(finish==5.){
   vec3 reflected=vec3(.91,.96,1.);
   float worn=metal;
   float grazing=.18*rimlight+.115*pow(max(top,0.),5.);
   float polished=pow(max(dot(N,normalize(vec3(-.55,.62,.59))),0.),16.);
   rgb=base*(.66+.42*cut+.18*ground)*(.84+.21*stain+.13*pit);
   rgb+=reflected*(.009+grazing+shine*.18+worn*(.05+.63*shine+.24*polished));
 }
 gl_FragColor=vec4(rgb,1.);
 }`
 }))
 return surfaces.get(key)
}
export const velvetCloth=(c,wear=0)=>surface(c,wear,5)
export const casting=c=>surface(c,.83,1), dye=c=>surface(c,.1,2),
 flesh=c=>surface(c,.09,3), nap=c=>surface(c,.11,4)
export const metal=c=>surface(c,.93), lit=c=>surface(c,-1)
export function put(parent,node,x=0,y=0,z=0){
 parent.add(node);node.position.set(x,y,z);return node
}
export function group(g,...a){return put(g,new T.Group(),...a)}
export function mesh(g,c,geo,...a){return put(g,new T.Mesh(geo,surface(c)),...a)}
const cube=new T.BoxGeometry(), sph=new T.SphereGeometry(1,22,14)
export function box(g,c,x,y,z,w,h,d,r=0){
 const q=mesh(g,c,cube,x,y,z);q.scale.set(w,h,d);q.rotation.z=r;return q
}
export function ball(g,c,x,y,z,w,h=w,d=w,r=0){
 const q=mesh(g,c,sph,x,y,z);q.scale.set(w,h,d);q.rotation.z=r;return q
}
// Ring loft. Each row specifies height, half width, depth, centre offsets.
// The exponent flattens the front and sides of plate, cloth and shoes.
export function loft(g,c,rows,k=.75,count=24){
 const f=t=>Math.sign(t)*Math.pow(Math.abs(t),k)
 const a=[],idx=[]
 function ring([y,w,d=w,x=0,z=0]){
  for(let j=0;j<count;j++){
   let t=j*2*Math.PI/count
   a.push(x+w*f(Math.sin(t)),y,z+d*f(Math.cos(t)))
  }
 }
 for(let i=0;i<rows.length;i++){
  ring(rows[i])
  if(i)for(let j=0;j<count;j++){
   let x=(i-1)*count+j,y=(i-1)*count+(j+1)%count
   idx.push(x,y,x+count,x+count,y,y+count)
  }
 }
 let end=(rows.length-1)*count
 for(let j=2;j<count;j++)idx.push(0,j,j-1,end,end+j-1,end+j)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.setIndex(idx)
 geo.computeVertexNormals()
 return mesh(g,c,geo)
}
export function rod(g,c,a,b,w,t=w,sides=16){
 const d=V(b).sub(V(a)), q=mesh(g,c,new T.CylinderGeometry(t,w,d.length(),sides),...V(a).lerp(V(b),.5).toArray())
 q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 return q
}
export function wire(g,c,p,w=.015){
 return mesh(g,c,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(V)),4*p.length,w,8))
}
export function disc(g,c,x,y,z,r,d=.02){return rod(g,c,[x,y,z-d/2],[x,y,z+d/2],r,r,32)}
export function hoop(g,c,x,y,z,r,t=.014){return mesh(g,c,new T.TorusGeometry(r,t,9,40),x,y,z)}
export function plate(g,c,p,z=0,d=.04,e=.008){
 const shape=new T.Shape(p.map(a=>new T.Vector2(...a)))
 return mesh(g,c,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:e,bevelSize:e,bevelSegments:2}),0,0,z-d/2)
}
export function mix(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
export function stud(g,x,y,z,r=.025){disc(g,'seam',x,y,z,r*1.3);ball(g,metal('brass'),x,y,z+.01,r,r,r*.76)}
export function cloth(g,c,a,b,r,s=r*.7){
 rod(g,c,a,b,r,s)
 for(let i=0;i<4;i++){
  let k=.38+i*.153
  const v=mix(a,b,k-.095);v[0]+=.064*r*Math.cos(i*2)
  rod(g,c,v,mix(a,b,k),r+(s-r)*k,(r+(s-r)*k)*(1.08+.08*Math.sin(i*4)),10)
 }
 ball(g,c,...a,r)
}
export const signs=[-1,1]
export function boot(g,x,y,z,s,dark='coal'){
 const q=group(g,x,y,z);q.rotation.y=s
 loft(q,'seam',[[0,.149,.255,0,.071],[.025,.16,.27,0,.071],[.089,.16,.27,0,.071]],.45)
 loft(q,dark,[[.08,.16,.264,0,.07],[.12,.16,.27,0,.07],[.181,.14,.25,0,.06],[.24,.13,.13],[.36,.14,.143]],.5)
 for(let i=0;i<3;i++)box(q,metal('iron'),0,.19+i*.048,.172-i*.023,.208,.024,.02)
 return q
}
export function rand(seed=1){return ()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296}

// Open palm with separate knuckles and hooked distal joints, local fingers down.
export function palm(g,c,x,y,z,size=1,curl=.03,fan=1){
 const q=group(g,x,y,z)
 q.scale.setScalar(size)
 loft(q,c,[[-.038,.07,.033],[-.012,.077,.042],[.051,.06,.037],[.08,.038,.031]],.59,12)
 for(let i=0;i<4;i++){
  let d=(i-1.5),x=d*.036,t=1-Math.abs(i-1)*.117
  let a=[x,-.026,.007],b=[x+d*.017*fan,-.102*t,.016+curl*.61],e=[x+d*.031*fan,-.154*t+curl*.52,.014+curl]
  rod(q,c,a,b,.019,.016,7);rod(q,c,b,e,.016,.011,7)
  ball(q,c,...b,.017,.017,.017)
  rod(q,c,[x*.65,.041,.028],[x,-.038,.036],.005,.009)
 }
 rod(q,c,[.05,.034,0],[.095,-.011,.027],.029,.022,8)
 rod(q,c,[.095,-.011,.027],[.124,-.049,.05],.021,.013,8)
 return q
}
