import * as T from 'three';
import { P, random } from './palette.ts';
import { cord, egg, group, loft, plate, rod, type Pt } from './materials.ts';
import type { TrickMark } from './ui.ts';
import { batches } from './batches.ts';

export function talon(p: T.Group, points: Pt[], radius: number) {
  const cords: Pt[] = [];
  for (let i = 0; i<points.length-1; i++) {
    const a = points[i]!, b = points[i+1]!;
    const w = radius*(1-i*.121);
    const at = (k: number): Pt => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];
    const nail = i === points.length-2;
    if (nail) {
      const c = at(.54); c[1] += .054; c[2] += .054;
      rod(p, P.horn, a, c, w*1.05, w*.55, 5);
      rod(p, P.nickel, c, b, w*.55, .001, 5);
      rod(p, P.pewter, [c[0], c[1]+w*.27, c[2]+w*.35], b, w*.19, .001, 4);
      break;
    }
    const waist = at(.62);
    rod(p, P.purple, a, waist, w, w*.51, 7);
    rod(p, P.purple, waist, b, w*.51, w*.87, 7);
    egg(p, P.vein, ...b, w*1.08, w*1.27, w);
    rod(p, P.horn, at(.89), at(.98), w*1.09, w*1.17, 7);
    cords.push([a[0], a[1], a[2]+w*.97], [waist[0], waist[1], waist[2]+w*.63]);
  }
  cord(p, P.bruise, cords, radius*.114);
}

// The violet is only reflected at grazing angles. The Receiver has
// just one lit edge, shared by its coat, horns, fingers and weapon.
export function darkGlass(lip:number, single=false,fade=0) {
  const material=new T.ShaderMaterial({
    uniforms:{ lip:{value:lip}, single:{value:+single}, fade:{value:fade} },
    transparent:fade!==0,
    vertexShader:`
      varying vec3 vN;
      varying float height;
      #include <skinning_pars_vertex>
      void main(){
        vec3 transformed=position, objectNormal=normal;
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <skinning_vertex>
        vN=normalMatrix*objectNormal; height=position.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); }`,
    fragmentShader:`
      varying vec3 vN;
      varying float height;
      uniform float lip,single,fade;
      void main(){
        vec3 n=normalize(vN);
        float side=mix(.24+.76*abs(n.y*.56+n.x*.82),smoothstep(.0,.8,n.x),single);
        float l=lip*side*pow(1.-abs(n.z),2.4);
        gl_FragColor=vec4(vec3(.014,.011,.026)+vec3(.052,.047,.078)*max(0.,dot(n,vec3(-.4,.7,.26)))+
          vec3(.706,.463,1.)*l,1.-smoothstep(.18,.96,height*fade));
      }`
  });
  material.userData['rigid']=!fade;
  return material;
}

// A finger runs straight from joint to joint. The outside edge
// catches the light, with a sliver at the very end of each nail.
function finger(p:T.Group, black:T.Material, points:Pt[], width:number) {
  const v=(point:Pt)=>new T.Vector3(...point);
  for(let i=1;i<points.length;i++){
    const a=points[i-1]!, b=points[i]!, w=width*(1-.128*(i-1));
    const last=i===points.length-1;
    rod(p,black,a,b,w,w*(last?.54:.83),9);
    if(!last) egg(p,black,...b,w*.94,w*.96,w*.94);
    else {
      const tip=v(b).lerp(v(a),.39);
      const end:Pt=[b[0],b[1],b[2]+.49*w];
      tip.z+=.67*w;
      rod(p,P.violet,tip.toArray(),end,.149*w,.035*w,4);
    }
  }
}

// Origin at the torn page for a closed grip, at the palm for a reach.
export function longHand(parent:T.Group,side:number,lip=1,open=false) {
  const g=group(parent);
  g.name='hand';
  g.scale.x=-side;
  const black=darkGlass(lip,true);
  if(open) {
    const arm=group(g);
    arm.rotation.z=-Math.PI/2;
    loft(arm,darkGlass(lip,true,-.597),[[-1.72,.174,.131,-.24,-.9],[-1.15,.129,.124,-.12,-.37],
      [-.53,.105,.122,.09,-.16],[-.36,.121,.113,.061,-.04],[-.22,.215,.11,.031],
      [.09,.294,.13],[.22,.28,.08]],.73);
    for(let i=0;i<4;i++){
      const y=.224-i*.149, length=[.92,1,.89,.73][i]!;
      finger(g,black,[[.15,y,.014],[.46*length,y*1.49,.04],[.75*length,y*1.79+.03,.07],
        [.986*length,y*2+.08,.13],[1.129*length,y*2.19+.18,.23]],.064);
    }
    finger(g,black,[[-.27,.074,.03],[-.052,.347,.1],[.224,.55,.14],[.39,.563,.19]],.091);
    return g;
  }
  // A narrow wrist disappears behind the packet. The thumb bears its
  // weight underneath, the long fingers come over the near face.
  loft(g,darkGlass(lip,true,1.23),[[-.29,.107,.076,-.504,.117],[-.175,.16,.115,-.577,.093],[-.04,.135,.127,-.65,-.028],
    [.062,.084,.102,-.73,-.181],[.295,.093,.095,-.867,-.58],
    [.542,.1,.099,-.958,-.95],[.95,.147,.138,-1.01,-1.62]],.73);
  finger(g,black,[[-.62,-.149,.076],[-.47,-.355,.034],[-.206,-.405,.132],
    [.06,-.379,.245],[.19,-.295,.289]],.066);
  // Separate silhouettes at the ends and a clear patch for the warning.
  const fingers:Pt[][]=[
    [[-.675,-.072,-.036],[-.575,.175,.137],[-.4,.304,.283],[-.194,.312,.33],[-.104,.242,.364]],
    [[-.647,-.134,.03],[-.526,.015,.264],[-.369,.152,.363],[-.274,.195,.39],[-.204,.166,.416]],
    [[-.604,-.184,.04],[-.494,-.161,.31],[-.325,-.04,.378],[-.183,-.011,.41],[-.111,-.033,.418]],
    [[-.567,-.246,.013],[-.411,-.288,.267],[-.243,-.234,.373],[-.115,-.156,.398],[-.046,-.157,.413]]
  ];
  fingers.forEach((joints,i)=>finger(g,black,joints,i===3?.046:.053));
  return g;
}

export function godShape(kind:TrickMark, intensity=1) {
  const g=new T.Group();
  g.name='god:'+kind;
  const black=darkGlass(.81*intensity), r=random(887);
  if(kind==='spin') {
    // Long staggered cutting edges, hanging by narrow tangs.
    for(let j=-5;j<=5;j++) {
      const h=82-5*Math.abs(j)+r()*43, y=54+r()*46;
      const blade=group(g,j*6.5,y,j%3*6);
      blade.name='edge';
      blade.rotation.z=j*.024-.075;
      rod(blade,black,[0,27,-2],[0,-21,0],.6,1.86);
      plate(blade,black,[[-1,0],[4,-7],[4,-h*.82],[-7,-h-49],[-2,-h*.84],[-3,-h*.65],[-3,-10]],-3,4,.73);
      rod(blade,P.violet,[4,-h*.82,1.62],[-7,-h-49,1.62],.58,.018);
      rod(blade,P.violet,[4,-h*.82,1.62],[4,-11,1.62],.42,.001);
    }
  } else if(kind==='grind') {
    loft(g,black,[[-66,65,33],[-34,76,45],[13,69,46],[41,52,27],[63,22,23]],.58,.13,7);
    for(let i=0;i<32;i++) {
      const a=2.4*i, d=Math.sqrt(i/32), y=55*d*Math.cos(a)-8;
      const crust=group(g,(69-y*.19)*d*Math.sin(a),y,52-d*d*25);
      crust.name='crust';
      crust.rotation.set(.33*Math.cos(a),.72*Math.sin(a),r()-.5);
      crust.scale.setScalar(.51+r()*.68);
      plate(crust,black,[[-21,-11],[-18,8],[-10,17],[10,16],[14,12],[17,13],[23,1],[19,-5],[20,-14],
        [7,-18],[3,-14],[2,-17],[-11,-19]],-12,20,2.4);
      rod(crust,P.violet,[-18,8,10.3],[-10,17,10.3],.09,.55);
      rod(crust,P.violet,[-10,17,10.3],[10,16,10.3],.55,.05);
    }
  } else if(kind==='flip') {
    // Broken crescents sliding past one another, pupils looking every way.
    for(let j=0;j<13;j++){
      const a=j*2.4,d=Math.sqrt(j/13);
      const eye=group(g,72*d*Math.cos(a),96*d*Math.sin(a),-j*7);
      eye.name='eye';
      eye.rotation.z=a+.6;
      eye.scale.setScalar(1.26-d*.6);
      egg(eye,black,-7,0,0,44,17,9);
      for(const k of [-1,1]) {
        cord(eye,black,[[-58,18*k,-4],[-27,9*k,5],[1,12*k,6],[21,2*k,5],[32,-16*k,0]],3);
        egg(eye,P.violet,k*5,0,9,9,2.42,2,k*.21);
      }
      egg(eye,P.fissure,r()*7-4,0,10,2.14,4.43,2);
    }
  } else {
    // Open palms, staggered into depth. Leave the middle of the
    // actual offer clear for the two wrists bringing the pages forward.
    const reaches=intensity<1 ? [
      [-65,57,27,.15],[57,54,28,-.18],[-8,63,19,.035],
      [35,-61,24,.11],[-47,-66,28,-.18]
    ] as const : [
      [-37,63,34,.29],[40,36,33,-.312],[-37,9,35,-.21],
      [40,-21,36,.35],[-34,-64,33,.13]
    ] as const;
    for(const [i,[x,y,size,turn]] of reaches.entries()){
      const reach=group(g,x,y,-i*13);
      reach.rotation.z=turn;
      reach.scale.setScalar(size);
      longHand(reach,Math.sign(x),intensity<1?1.53*intensity:2.05,true);
      const shard=group(reach,-Math.sign(x)*.395,.134,.33);
      shard.rotation.z=.28-i*.167;
      plate(shard,black,[[-.12,.02],[-.028,.214],[.115,.04],[.044,-.164]],0,.077,.017);
      rod(shard,P.violet,[-.028,.205,.11],[.115,.04,.11],.012,.002);
    }
  }
  if(intensity<1) {
    const dim=new T.MeshBasicMaterial({color:new T.Color(P.violet).convertLinearToSRGB().multiplyScalar(intensity)});
    g.traverse(o=>{
      if(o instanceof T.Mesh && o.material.uniforms?.['lit']?.value) o.material=dim;
    });
  }
  batches(g);
  return g;
}
