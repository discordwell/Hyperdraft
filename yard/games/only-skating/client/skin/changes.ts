import * as T from 'three';
import { TessellateModifier } from 'three/examples/jsm/modifiers/TessellateModifier.js';
import { both, egg, fineCloth, group, mesh, rgb, rod, type Pt, type XY } from './materials.ts';
import { crackUniforms, CRACKED, limbCracks, STONE } from './cracks.ts';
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
    if(kind==='spin') crackedArm(mount(change,near.fist),mount(change,near.fore),mount(change,near.sleeve));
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

// The cracks of the god of spins on the figure drawn in code, up from the back of the hand to the shoulder: a sleeve of
// them round each piece of her arm.
function crackedArm(fist:T.Group, fore:T.Group, sleeve:T.Group) {
  const cracks=limbCracks(52);
  function round(on:T.Group, from:number, foot:number, head:number, r:number, flat=1) {
    const pipe=new T.CylinderGeometry(r,r,head-foot,20,6,true).translate(0,(foot+head)/2,0), at=pipe.getAttribute('position');
    pipe.setAttribute('limb',new T.BufferAttribute(Float32Array.from({length:at.count*3},(_,i)=>i%3===0 ? from-at.getY(i/3) : i%3===1 ? at.getX((i-1)/3) : at.getZ((i-2)/3)),3));
    mesh(on,cracks,pipe).scale.z=flat;
  }
  round(fist,8,-3.4,3.6,3.2,.84);
  round(fore,32,0,20,3.8);
  round(sleeve,52,0,20,4.1);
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
  const face=new Float32Array(pos.count), laid=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), y=pos.getY(i), depth=radius(x,y)+pos.getZ(i)-thickness;
    laid.set([x,y],i*2);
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
  geo.setAttribute('laid',new T.BufferAttribute(laid,2));
  geo.normalizeNormals();
  const surface=new T.ShaderMaterial({
    uniforms:{ ...crackUniforms(true), knee:{value:knee} },
    vertexShader:`
      attribute float face;
      attribute vec2 laid;
      varying float facing;
      varying vec3 n, site;
      varying vec2 at;
      void main(){
        n=normalMatrix*normal;
        site=position;
        at=laid;
        facing=face;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 n, site;
      varying vec2 at;
      varying float facing;
      uniform bool knee;
      ${CRACKED}
      void main(){
        float light=dot(normalize(n),vec3(-.23,.89,.39));
        float shade=.31+.225*light;
        shade*=.61+.39*smoothstep(2.3,5.2,site.z);
        if(facing<.1) shade=.143+.048*light;
        else if(facing<.95) shade=.228+.155*light;
        vec3 stone=vec3(.946,.97,1.)*shade;
        // Its islands are as large on her knee as at her elbow.
        vec2 where=${STONE}*(knee ? at*vec2(1.6,1.3)+vec2(3.,22.) : at+vec2(12.,52.));
        float point=.5*max(length(dFdx(where)),length(dFdy(where)));
        // Out towards the broken rim they run dark.
        float much=(.5+.5*sin(where.x*.62+where.y*.35))*(1.-smoothstep(4.,10.,length(at*vec2(1.3,.9)+vec2(0.,2.))));
        vec4 c=cracked(where,point,.5+.5*much);
        gl_FragColor=vec4(mix(stone,c.rgb,c.a*step(.1,facing)),1.);
      }`
  });
  mesh(shell,surface,geo);
}
