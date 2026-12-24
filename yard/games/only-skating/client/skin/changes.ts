import * as T from 'three';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { both, egg, fineCloth, group, mesh, rgb, rod, type Pt, type XY } from './materials.ts';
import { darkGlass } from './gods.ts';
import { P } from './palette.ts';
import type { TrickMark } from './ui.ts';

type Side = { s:number; sleeve:T.Group; fore:T.Group; shin:T.Group; fist:T.Group };

// Keep the two patches of plaster and the two sets of fingers together
// for inspection. Their mounts follow the corresponding joints in base space.
export function changes(base:T.Group, head:T.Group, sides:Side[], gifts:readonly TrickMark[]) {
  const close=fineCloth();
  const follow: (()=>void)[]=[];
  function mount(parent:T.Group, joint:T.Group, outward=false) {
    const g=group(parent);
    follow.push(()=>{
      g.position.copy(joint.position);
      g.scale.copy(joint.scale);
      g.quaternion.copy(joint.quaternion);
      if(outward) {
        // Keep the outside seam facing out when the elbow folds back.
        const front=new T.Vector3(0,0,1).applyQuaternion(joint.quaternion.clone().invert());
        g.rotateY(Math.atan2(front.x,front.z));
      }
    });
    return g;
  }
  for(const kind of new Set(gifts)){
    const change=group(kind==='flip'?head:base);
    change.name='change:'+kind;
    const near=sides.find(a=>a.s<0)!, far=sides.find(a=>a.s>0)!;
    if(kind==='spin') cut(group(mount(change,near.fore,true),0,8.8,3.48));
    if(kind==='grind'){
      plaster(group(mount(change,far.sleeve),0,18.1,1.02),false);
      plaster(group(mount(change,far.shin,true),0,.6,1.02),true);
    }
    if(kind==='flip') for(const s of both) {
      const pupil=group(change,s*2.68,.03,5.73);
      pupil.rotation.y=.34*s;
      const radius=close ? 2.68 : 4.37;
      eyeLight(pupil,radius);
      egg(pupil,P.violet,.45,-.07,.76,.97,.81,.52);
    }
    if(kind==='hands') for(const {fist,s} of sides) {
      const hand=mount(change,fist), black=darkGlass(1.14,true);
      for(let i=0;i<4;i++) {
        const x=i*1.42-2.16, short=Math.abs(i-1);
        const glove:Pt=[x*1.47,-6.83+short,1.13];
        const joint:Pt=[x*1.96-s,-10.55+short,2.38];
        const tip:Pt=[x*2.18-s*4.1,-16.1+short*1.48,3.1];
        const w=close ? .72 : .84;
        rod(hand,black,glove,joint,w*1.14,w);
        rod(hand,black,joint,tip,w,w*.79);
        egg(hand,black,...tip,w*.8);
        if(close) {
          // Light along one edge, ending on the round fingertip.
          const edge:Pt=[joint[0]+w*.7,joint[1],joint[2]+w*.68];
          rod(hand,P.violet,edge,[tip[0]+w*.55,tip[1],tip[2]+w*.52],.106,.078,5);
        }
        egg(hand,P.violet,...joint,w*1.18);
        egg(hand,P.fissure,joint[0],joint[1],joint[2]+w*.68,w*.76);
      }
    }
  }
  return { joints:base.children.filter(g=>g.name.startsWith('change:')).flatMap(g=>g.children), update:()=>follow.forEach(f=>f()) };
}

// Colour across the cut in one pass, so the light falling on the sleeve
// never washes across the black slit. Both ends dwindle to a point.
export function cut(p:T.Group) {
  const light=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{ violet:{value:rgb(P.violet)}, ink:{value:rgb(P.fissure)}, closeUp:{value:fineCloth()} },
    vertexShader:`
      varying vec2 local;
      void main(){
        local=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 violet, ink;
      uniform bool closeUp;
      varying vec2 local;
      void main(){
        float y=local.y;
        float centre=.48*y+.36*smoothstep(-.31,-.19,y)-.33*smoothstep(-.05,.12,y);
        float x=abs(2.53*local.x-centre-.055*sin(17.*y));
        float taper=1.-smoothstep(.27,.86,abs(y));
        float slit=taper*((closeUp ? .40 : .52)+.07*sin(9.*y));
        float lip=slit+(closeUp ? .26 : .52)*taper;
        float edge=smoothstep(slit-.065,slit+.065,x);
        float bloom=1.-smoothstep(lip,2.48,x);
        float glow=(closeUp ? .39 : .94)*bloom*(1.-smoothstep(.47,.97,abs(y)));
        float line=(1.-smoothstep(lip,lip+.15,x))*smoothstep(.0,.18,taper);
        vec3 lit=mix(violet*vec3(.82,.65,1.),violet,line);
        gl_FragColor=vec4(mix(ink*.47,lit,edge),max(line,glow)*(1.-smoothstep(.85,1.,length(local))));
      }`
  });
  const patch=mesh(p,light,new T.SphereGeometry(1,20,14));
  patch.scale.set(2.53,9.5,.68);
  patch.rotation.z=-.11;
}

// The eye light faces the viewer as the head turns.
export function eyeLight(p:T.Group, radius:number) {
  const light=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{ violet:{value:rgb(P.violet)}, power:{value:fineCloth() ? .64 : 1} },
    vertexShader:`
      varying vec3 n;
      void main(){
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 violet;
      uniform float power;
      varying vec3 n;
      void main(){
        float r=length(normalize(n).xy);
        float core=1.-smoothstep(.08,.34,r);
        vec3 light=mix(violet*vec3(.88,.71,1.),violet*1.42,core);
        gl_FragColor=vec4(light,mix(power,1.,core)*(1.-smoothstep(.19,1.,r)));
      }`
  });
  mesh(p,light,new T.SphereGeometry(1,20,14),.37,-.07,.8).scale.setScalar(radius);
}

// The broken perimeter is drawn flat, then wrapped around the limb. The
// steep return at each chipped step gives the plaster a solid thickness.
export function plaster(g:T.Group, knee:boolean) {
  const close=fineCloth();
  const shell=group(g);
  if(knee) shell.scale.set(-1.13,-1.02,1);
  const rim:XY[]=knee ? [
    [-7.4,.4],[-6.1,.9],[-5.4,3.1],[-3.6,3.2],[-3.3,2.5],[-2.1,2.8],[-1.3,2],
    [.6,3.2],[1.2,4.6],[3.5,4.1],[3.8,3.1],[5.7,3.3],[5.2,1.6],[7.6,1.1],
    [7.3,-.6],[4.7,-1.1],[6.9,-2.2],[6.6,-4.6],[4.1,-4.2],[4.6,-6.8],[3,-7.5],
    [2.1,-7.3],[2.7,-9.1],[1.6,-8.9],[1.3,-9.9],[-1,-9.6],[-.5,-8.9],[-2.3,-8.7],[-2.6,-7.6],
    [-4,-7.4],[-3.4,-5.3],[-5.8,-5.6],[-6.2,-3.8],[-8.2,-3.4],[-7.6,-2.1],[-5.9,-1.6]
  ] : [
    [-7.5,.2],[-5.4,.4],[-5.3,2],[-4,3.6],[-2.1,3.3],[-1.8,2.5],[-.25,2.5],[.1,3.4],
    [.6,4.3],[3.7,3.6],[3.6,2.6],[5.5,2.2],[4.7,.4],[7.2,.7],[8.2,-1.6],
    [6.4,-2.3],[4.3,-2.1],[4.7,-4.2],[2.9,-4.8],[3.7,-6.9],[2.5,-6.6],
    [2.1,-8.3],[.3,-8.4],[.7,-10.8],[-1.7,-11.7],[-2.6,-10.1],[-3.1,-10.5],[-4.2,-9.9],
    [-3.6,-7.8],[-6.1,-7.3],[-6.6,-5.6],[-3.6,-5.4],[-3.5,-4.1],[-7.9,-3.1]
  ];
  const shape=new T.Shape(rim.map(([x,y])=>new T.Vector2(x,y)));
  const thickness=1.75, bend=5.2;
  const slab=new T.ExtrudeGeometry(shape,{depth:thickness,bevelSegments:1,bevelSize:.32,bevelThickness:.23});
  const geo=new TessellateModifier(close ? 1 : 1.75,9).modify(slab);
  slab.dispose();
  // Broad rises over the joint, shallower towards the broken end.
  function radius(x:number,y:number) {
    const rise=(a:number,b:number,w:number)=>Math.exp(-((x-a)**2+(y-b)**2)/w);
    const band=knee ? .96*Math.exp(-((y+3.35)**2)/6) : 0;
    return 4.56+band+1.55*rise(-4.8,.5,11)+1.32*rise(2.3,-.4,9)
      +1.05*rise(-1.1,-6.7,7)+.83*rise(5.4,-3.6,6);
  }
  const pos=geo.getAttribute('position'), normals=geo.getAttribute('normal');
  const face=new Float32Array(pos.count);
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), y=pos.getY(i), depth=radius(x,y)+pos.getZ(i)-thickness;
    const s=Math.sin(x/bend), c=Math.cos(x/bend);
    pos.setXYZ(i,s*depth,y,c*depth);
    // Give the face a continuous normal but preserve the sharp bevel
    // and the darker side walls where the shell has broken away.
    const z=normals.getZ(i);
    face[i]=z;
    const dx=(radius(x+.05,y)-radius(x-.05,y))*10;
    const dy=(radius(x,y+.05)-radius(x,y-.05))*10;
    const tangent=(normals.getX(i)-z*dx)*bend/depth;
    normals.setXYZ(i,c*tangent+s*z,normals.getY(i)-z*dy,c*z-s*tangent);
  }
  geo.setAttribute('face',new T.BufferAttribute(face,1));
  geo.normalizeNormals();
  const surface=new T.ShaderMaterial({
    uniforms:{
      violet:{value:rgb(P.violet)}, ink:{value:rgb(P.fissure)},
      width:{value:close ? .155 : .275}, shin:{value:knee}
    },
    vertexShader:`
      attribute float face;
      varying float facing;
      varying vec3 n, site;
      void main(){
        n=normalMatrix*normal;
        site=position;
        facing=face;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 n, site;
      varying float facing;
      uniform vec3 violet, ink;
      uniform float width;
      uniform bool shin;
      float seam(vec2 p,vec2 a,vec2 b){
        vec2 d=b-a;
        return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
      }
      // Fraction of a pixel covered by a thin line, including when the
      // dark centre and both violet edges land in the same pixel.
      float coverage(float d,float radius,float halfPixel){
        return max(0.,min(radius,d+halfPixel)-max(-radius,d-halfPixel))/(2.*halfPixel);
      }
      void main(){
        float light=dot(normalize(n),vec3(-.23,.89,.39));
        float shade=.31+.225*light;
        shade*=.61+.39*smoothstep(2.3,5.2,site.z);
        if(facing<.1) shade=.143+.048*light;
        else if(facing<.95) shade=.228+.155*light;
        vec3 stone=vec3(.946,.97,1.)*shade;
        // Project the fracture along the cast. Bend it with the knee.
        vec2 p=site.xy;
        if(shin) p=vec2(-p.x+.36*p.y+.3+.065*p.y*p.y,p.y-.32*p.x);
        p.x+=.12*sin(3.4*p.y+1.8*p.x);
        p.y+=.09*sin(4.5*p.x-1.6*p.y);
        float d=seam(p,vec2(.6,3.4),vec2(-.7,1.4));
        d=min(d,seam(p,vec2(-.7,1.4),vec2(.3,.4)));
        d=min(d,seam(p,vec2(.3,.4),vec2(2.3,-1.7)));
        d=min(d,seam(p,vec2(2.3,-1.7),vec2(.2,-2.7)));
        d=min(d,seam(p,vec2(.2,-2.7),vec2(.6,-4.3)));
        d=min(d,seam(p,vec2(.6,-4.3),vec2(-1.1,-6.7)));
        d=min(d,seam(p,vec2(-1.1,-6.7),vec2(-.7,-8.6)));
        d=min(d,1.4*seam(p,vec2(.3,.4),vec2(-2.,.68)));
        d=min(d,1.4*seam(p,vec2(-2.,.68),vec2(-3.,-.4)));
        d=min(d,1.4*seam(p,vec2(-3.,-.4),vec2(-4.8,.18)));
        d=min(d,1.6*seam(p,vec2(2.3,-1.7),vec2(3.8,-1.1)));
        d=min(d,1.6*seam(p,vec2(3.8,-1.1),vec2(4.8,-1.7)));
        float fault=seam(p,vec2(-.7,-8.6),vec2(.2,-10.8));
        fault=min(fault,seam(p,vec2(-.7,1.4),vec2(-2.8,1.95)));
        fault=min(fault,seam(p,vec2(-2.8,1.95),vec2(-4.4,3.7)));
        fault=min(fault,seam(p,vec2(2.3,-1.7),vec2(3.3,-3.9)));
        fault=min(fault,seam(p,vec2(3.3,-3.9),vec2(2.1,-7.7)));
        // The finer branches stay grey. The main break carries the light.
        stone*=.41+.59*smoothstep(.05,.25,fault);
        stone*=.37+.63*smoothstep(.225,.47,d);
        stone*=.84+.16*smoothstep(.46,.86,d);
        float halfPixel=clamp(.5*max(fwidth(site.x),fwidth(site.y)),.01,.42);
        float outer=coverage(d,width,halfPixel);
        float inner=coverage(d,width*.26,halfPixel);
        gl_FragColor=vec4(stone*(1.-outer)+ink*inner+violet*(outer-inner),1.);
      }`
  });
  mesh(shell,surface,geo);
}
