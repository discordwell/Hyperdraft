import * as T from "three"

// Section, centreline and fin drawings use the same units, in profile, with +z towards the viewer.
export type Point = [number, number, number?]
export type Ring = [number, number, number, number?] // x, y, half height, half depth
export const {sin,cos,PI} = Math
export const ink = "302038", milk = "fff9de", citron = "f4f477", lagoon = "3cdcb2", petal = "ff5b99"
const vertex = `
  varying vec3 vNormal;
  varying vec2 st;
  void main(){
    vNormal=normalMatrix*normal;
    st=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
// Swatches in display space. Side light splits into a cool lip, a wash of cream, and a coloured return.
const fragment = `
  varying vec3 vNormal;
  varying vec2 st;
  uniform vec3 dye, trim;
  uniform float printKind, shock;
  const vec3 ivory=vec3(1.,.98,.85);
  const vec3 wine=vec3(.18,.105,.214);
  void main(){
    vec3 n=normalize(vNormal);
    float lit=dot(n,vec3(-.54,.73,.42));
    float side=dot(n,vec3(.94,.23,.25));
    float front=abs(n.z);
    vec3 base=dye;
    float p=st.x;
    if(printKind==1.) { // grouper saddles
      float stripe=sin(29.*p+2.4*n.y+1.2*n.x);
      base=mix(dye,trim,smoothstep(.34,.45,stripe)*smoothstep(-.43,.54,n.y));
    }
    if(printKind==2.) base=mix(base,trim,1.-smoothstep(.045,.08,abs(n.y-.09*sin(7.*p))));
    if(printKind==3.) base=mix(base,trim,smoothstep(.33,.37,n.y+.24*cos(13.*p)));
    if(printKind==4.) base=mix(base,trim,smoothstep(.61,.68,n.x*.33+n.y));
    if(printKind==5.) base=mix(base,trim,1.-smoothstep(.04,.08,abs(n.y+.29)));
    if(printKind>0.) base=mix(base,ivory,smoothstep(.28,.35,-n.y)*.83);
    if(printKind==6.) base=mix(dye,ivory,smoothstep(.09,.36,n.y+.09*sin(8.*p))*.86);
    vec3 shade=mix(wine,base,.56);
    vec3 c=mix(shade,base,.24+.6*smoothstep(-.12,.03,lit)+.16*lit);
    c=mix(c,ivory,.32*smoothstep(.42,1.,lit));
    c=mix(c,vec3(.54,1.,.92),.34*smoothstep(.68,.93,side));
    c+=vec3(.29,.14,.21)*smoothstep(.42,.88,-n.y);
    float rim=1.-smoothstep(.14,.48,front);
    c=mix(c,mix(vec3(1.,.73,.88),vec3(.87,1.,.75),n.y*.5+.5),rim*.74);
    float gloss=dot(n,normalize(vec3(-.45,.58,.68)));
    c=mix(c,ivory,.58*smoothstep(.962,.985,gloss));
    c=mix(c,wine,.82*(1.-smoothstep(.06,.16,front)));
    if(printKind==-2.){
      c=mix(wine,c,.45+.55*st.y);
      c=mix(c,vec3(.69,1.,.88),.27*smoothstep(.47,1.,st.y));
      c+=.061*smoothstep(.8,1.,sin(41.*st.x+21.*st.y));
    }
    if(printKind==-1.) c=base;
    c=mix(vec3(dot(c,vec3(.32,.52,.16))),c,.89);
    gl_FragColor=vec4(mix(c,vec3(1.,.95,.83),shock),1.);
  }`
const rgb=(hex:string)=>new T.Vector3(...[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255))
export function joint(g:T.Object3D,x=0,y=0,z=0) {
  const j = new T.Group()
  j.position.set(x,y,z)
  g.add(j)
  return j
}
export class Drawing {
  body=new T.Group()
  shock={value:0}
  paints=new Map<string,T.ShaderMaterial>()
  bones: Array<(time:number, attack:number, hit:number, down:number)=>void>=[]
  paint(hex:string,kind=0,trim=milk) {
    if(hex.startsWith("!")) {kind=-1;hex=hex.slice(1)}
    const key=[hex,kind,trim].join("/")
    let mat=this.paints.get(key)
    if(!mat){
      mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
        uniforms:{dye:{value:rgb(hex)},printKind:{value:kind},trim:{value:rgb(trim)},shock:this.shock}})
      this.paints.set(key,mat)
    }
    return mat
  }
  shape(parent:T.Object3D,geo:T.BufferGeometry,color:string,kind=0,trim=milk) {
    const mesh=new T.Mesh(geo,this.paint(color,kind,trim))
    parent.add(mesh)
    return mesh
  }
  oval(parent:T.Object3D,c:string,x:number,y:number,z:number,rx:number,ry=rx,rz=rx,turn=0) {
    const small=rx<4,detail=rx<13||c.startsWith("!")
    const o=this.shape(parent,new T.SphereGeometry(1,small?9:detail?18:28,small?6:detail?12:20),c)
    o.scale.set(rx,ry,rz)
    o.rotation.z=turn
    o.position.set(x,y,z)
    return o
  }
  // Loft smooth elliptical sections with changing girth, including the caudal peduncle.
  hull(parent:T.Object3D,c:string,rs:Ring[],kind=0,trim=milk) {
    const spine=new T.CatmullRomCurve3(rs.map(([x,y,r])=>new T.Vector3(x,y,r)),false,"catmullrom",.41)
    const depth=new T.CatmullRomCurve3(rs.map(([x,,r,d])=>new T.Vector3(x,d??r*.71,0)),false,"catmullrom",.41)
    const count=(rs.length-1)*7, sides=30, pos:number[]=[], uv:number[]=[], indices:number[]=[]
    for(let i=0;i<=count;i++){
      const t=i/count,{x,y,z:r}=spine.getPoint(t), d=depth.getPoint(t).y
      for(let j=0;j<sides;j++){
        const a=j*2*PI/sides
        pos.push(x,y+cos(a)*Math.max(.01,r),sin(a)*Math.max(.01,d))
        uv.push(t,j/sides)
        if(i>0){
          const l=i*sides+j,k=i*sides+(j+1)%sides
          indices.push(l-sides,k-sides,l,k-sides,k,l)
        }
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute("position",new T.Float32BufferAttribute(pos,3))
    geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return this.shape(parent,geo,c,kind,trim)
  }
  fin(parent:T.Object3D,c:string,pts:Point[],z=0,thick=1,round=.6) {
    const s=new T.Shape()
    s.moveTo(pts[0]![0],pts[0]![1])
    for(const [x,y] of pts.slice(1)) s.lineTo(x,y)
    s.closePath()
    const geo=new T.ExtrudeGeometry(s,{depth:thick,bevelThickness:round,bevelSize:round,bevelSegments:3})
    geo.computeBoundingBox()
    const b=geo.boundingBox!,p=geo.getAttribute("position"),uv=geo.getAttribute("uv")
    for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-b.min.x)/(b.max.x-b.min.x),(p.getY(i)-b.min.y)/(b.max.y-b.min.y))
    const f=this.shape(parent,geo,c,-2)
    f.position.z=z-thick/2
    return f
  }
  cord(parent:T.Object3D,c:string,pts:Point[],r:number,end=.08,bulge=1) {
    const path=new T.CatmullRomCurve3(pts.map(([x,y,z=0])=>new T.Vector3(x,y,z)))
    const steps=pts.length*(r<2?3:6), sides=r<2?7:14
    const geo=new T.TubeGeometry(path,steps,1,sides,false)
    const p=geo.getAttribute("position"), v=new T.Vector3()
    for(let i=0;i<=steps;i++){
      const t=i/steps, center=path.getPointAt(t)
      const radius=end+(r-end)*Math.pow(1-t,bulge)
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j
        v.fromBufferAttribute(p,k).sub(center).multiplyScalar(radius).add(center)
        p.setXYZ(k,v.x,v.y,v.z)
      }
    }
    this.shape(parent,geo,c)
    return path
  }
  eye(parent:T.Object3D,x:number,y:number,z:number,r:number,dir:number,iris=citron,slit=false,tilt=0,blind=false) {
    const g=joint(parent,x,y,z)
    const ring=(col:string,xx:number,yy:number,zz:number,w:number,h:number,d:number)=>
      this.oval(g,col,xx*r,yy*r,zz*r,w*r,h*r,d*r)
    ring(ink,0,0,0,1.1,1.03,.6)
    ring("!"+milk,0,0,.26,.96,.9,.49)
    ring(iris,dir*.15,-.015,.45,.78,.77,.42)
    ring("!"+(blind?"abafbe":"29182e"),dir*.24,0,.72,slit?.69:.56,slit?.26:.59,.22)
    ring("!fffef2",dir*.35,.18,.95,.14,.14,.05)
    ring("!fffef2",dir*-.09,.42,.91,.065,.065,.05)
    if(tilt!==0){
      const brow=joint(g,0,.73*r,.96*r)
      this.oval(brow,"!"+ink,0,0,0,1.13*r,.2*r,.1*r,-dir*tilt)
    }
    this.bones.push((_,a,h,d)=>{g.scale.y=1-h*(slit?.29:.42)-d*(slit?.48:.6)-a*.17;g.rotation.z=-dir*(tilt*.15+a*.16)})
    return g
  }
  flutter(j:T.Object3D,phase:number,range:number,strike:number) {
    this.bones.push((t,a,h,d)=>{
      j.rotation.z=sin(t*2.3+phase)*range+strike*(a-.54*h)+d*(phase%2?-.34:.36)
      j.rotation.y=cos(t*1.8+phase)*range*.6+.12*h
    })
  }
}
