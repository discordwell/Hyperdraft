import * as T from 'three';
import { batches } from './batches.ts';
import { dress } from './costume.ts';
import { horn } from './heads.ts';
import { darkGlass } from './gods.ts';
import { both, cord, egg, group, loft, mesh, plate, rgb, rod, v, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import { bent, blend, treads, type Move, type Steps } from './poses.ts';

const up=new T.Vector3(0,1,0);
function span(joint:T.Group,from:Pt,to:Pt) {
  joint.position.set(...from);
  const along=v(to).sub(v(from));
  joint.scale.y=along.length()/20;
  joint.quaternion.setFromUnitVectors(up,along.normalize());
}

// One layer of cloth from the open front round the hip to a centre
// vent at the back. The leading knee pushes the left edge aside.
// Each row runs from the turned front edge to the back seam.
function coatTails(p:T.Group) {
  const cloth=darkGlass(1.24,true);
  cloth.side=T.DoubleSide;
  const facing=new T.MeshBasicMaterial({color:rgb(P.violet).multiplyScalar(.37)});
  for(const side of both) {
    const left=side<0;
    const rows:Pt[][]=[
      [[0,0,7],[.3,0,7.5],[3,0,7.3],[7,0,4],[9.5,0,2],[9.5,0,-2],[7,0,-4],[4,0,-6],[0,0,-6.5]],
      [[.3,-6,8],[.6,-6,8.5],[4,-6,8.1],[9,-6,6],[12,-6,2],[12,-6,-2],[9,-6,-6],[5,-6,-7.6],[0,-6,-8.2]],
      [[left?5:2.5,-16,8.4],[left?5.5:3,-16,9],[left?9:7,-16,8.5],[13,-16,6.4],[14,-16,2],
        [14.7,-16,-3],[13,-16,-7.6],[6,-16,-9],[0,-16,-9.7]],
      [[left?12:6.5,-27,7],[left?12.5:7,-27,7.6],[left?14:10,-27,8],[16,-27,5.8],[17,-27,1],
        [18,-27,-4],[16,-27,-8],[9,-27,-11],[0,-27,-10]],
      [[left?19:12,left?-35:-43,5],[left?19.5:12.5,left?-35:-43,5.6],[left?20:16,left?-36:-42,6.1],
        [21,-39,4],[22,-40,-1],[22.4,-40,-5],[20,-40.5,-8],[15,-40,-12],[left?11:6,-39,-11]]
    ];
    const positions:number[]=[], triangles:number[]=[], n=rows[0]!.length;
    rows.forEach((row,j)=>row.forEach(([x,y,z],i)=>{
      positions.push(side*x,y,z);
      if(i && j) {
        const k=j*n+i;
        triangles.push(k-n-1,k-1,k-n,k-n,k-1,k);
      }
    }));
    if(left) triangles.reverse();
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(triangles);
    geo.computeVertexNormals();
    mesh(p,cloth,geo);
    // Narrow satin facing picks out the open edge above the leg.
    const seam:Pt[]=rows.map(row=>{
      const [x,y,z]=row[1]!;
      return [side*x,y,z+.12];
    });
    const [x,y,z]=rows[rows.length-1]![2]!;
    seam.push([side*x,y,z+.12]);
    cord(p,facing,seam,.105,false);
  }
}

// Velvet's shadow retains the fitted coat and swept fringe. The
// narrow legs spread into the same pool, separately, below the hem.
export function receiver(key:string) {
  const root=new T.Group(), base=group(root,0,-.5,0);
  root.name=key;
  base.scale.setScalar(1/138);
  const dark=darkGlass(1.24,true), body=group(base), coat=group(body);
  dress(coat,'velvet',P.velvet,'receiver');
  coat.traverse(o=>{ if(o instanceof T.Mesh) o.material=dark; });
  coat.scale.set(1.04,1.21,1.03);
  const tails=group(body);
  coatTails(tails);
  rod(body,dark,[0,33,0],[0,48,1],3.9,2.61);
  const head=group(body,0,47,2);
  head.name='crown';
  loft(head,dark,[[-8,1.16,1.48,0,4.14],[-7,2.36,2.92,0,2.85],[-5.3,4.08,5.15,0,.68],
    [-3,5.33,5.89],[-1,6.18,6.4],[2,6.21,6.32],[5,6.12,6.19],[8.7,1,1]],.98);
  loft(head,dark,[[-4,5,3,0,-3],[-1,6.9,5.2,0,-2],[5,7,6,-.3,-1],[9,4,4,-1],[10,1,1,-1]],.93,.03,.64);
  for(let j=0;j<4;j++){
    loft(head,dark,[[-1+j*.8,.15,.18,-5.6-j*.29,4.7-j*.8],[2+j*.71,1,.72,-4-j*.42,5.3-j*.56],
      [3.8+j*.81,2.2,1.02,-1.34-j*.54,6.1-j*.61],[6.4+j*.64,2.6,1.52,1.2-j*.55,4.8-j*.64],
      [9.2+j*.16,1.41,1.32,1.55-j*.23,1.52-j*.41]],.92);
  }
  head.scale.setScalar(1.082);
  const horns=group(head);
  horns.name='horns';
  for(const side of both) {
    egg(head,P.violet,side*2.6,-.59,5.93,.77,.89,.71);
    horn(horns,side,dark,dark);
  }
  const pool=group(base);
  pool.name='shadow';
  egg(pool,dark,0,.3,0,37,2.7,16);
  const r=random(620);
  for(let j=0;j<18;j++){
    egg(pool,dark,r()*69-35,.1,r()*34-17,r()*18+2,r()*1.32+.43,4);
  }
  const legs=both.map(side=>{
    const leg=group(pool);
    leg.matrixAutoUpdate=false;
    loft(leg,dark,[[0,18,10],[1,14,9],[3,9,7],[7,5,4.3],[13,3.5,3.8],
      [21,4.2,4.7,-side,.6],[28,3.8,4.2,-side,1],[39,4.7,4.8],[55,5.4,5.1]],.88,.036);
    return leg;
  });
  const blade=group(base);
  blade.name='hooked-blade';
  rod(blade,dark,[0,-12,0],[0,20,0],1.52);
  // A forward point with a short returning hook under the cutting edge.
  plate(blade,dark,[[-2,9],[-5,10],[-1,15],[0,33],[-3,45],[-9,50],[-15,49],[-18,42],
    [-18,54],[-12,60],[-4,61],[6,69],[6,50],[4,34],[2,15],[5,10]],-1.4,2.8,.38);
  cord(blade,P.violet,[[2,14,2],[4,34,2],[6,50,2],[6,68,2],[-4,60,2],[-12,59,2],[-17,54,2],[-18,43,2]],.43,false);
  blade.scale.set(1.17,.925,1);
  const arms=both.map(side=>{
    const sleeve=group(base), fore=group(base), hand=group(base);
    for(const piece of [sleeve,fore])
      loft(piece,dark,[[-1.6,1.72,1.76],[0,3.89,3.84],[6,3.61,3.42],[17,2.56,2.7],[20,3.4,3.49]],.85,.04);
    egg(hand,dark,0,0,0,3.54,4.42,2.52);
    if(side<0){
      for(let i=0;i<4;i++) rod(hand,dark,[-3,i*1.6-2,2],[2.2,i*1.6-2,2],.92);
    } else {
      // The open hand, turned down at the collar it would grasp.
      for(let i=-2;i<2;i++){
        const x=i*1.64+.81, tip:Pt=[x*1.96,-14+Math.abs(i)*1.85,4];
        rod(hand,dark,[x,-2,0],[x*1.9,-9,1],.94,.72);
        rod(hand,dark,[x*1.9,-9,1],tip,.76,.45);
      }
      rod(hand,dark,[-2,1,1],[-6,-3,4],1.4,1.03);
      rod(hand,dark,[-6,-3,4],[-7,-6,5],1.03,.77);
    }
    return {side,sleeve,fore,hand};
  });
  const flakes=group(base);
  for(let i=0;i<77;i++){
    const y=r()*122, x=(r()-.5)*(26+y*.66);
    rod(flakes,dark,[x,y,0],[x+6*r(),y+11*r(),1],.57+r()*2.6,.01,5);
  }
  const joints=[body,head,tails,...legs,blade,flakes,...arms.flatMap(({sleeve,fore,hand})=>[sleeve,fore,hand])];
  function pose(move:Move,t:number,a=+(move==='attack'),h=+(move==='hit'),_trick:unknown=null,steps:Steps|null=null){
    const k=move==='recover'?.31:bent(a), gone=move==='defeat', drift=.68*Math.sin(t*1.6);
    for(const j of joints) j.visible=!gone;
    flakes.visible=gone;
    flakes.rotation.z=-.085*Math.sin(t);
    pool.scale.x=gone?1.28:1;
    body.position.set(-4-17*k+11*h,57+drift-5*k-3*h,0);
    body.rotation.set(.09,-.22,.04+.43*k-.48*h,'ZXY');
    head.rotation.set(.02+.24*k-.29*h,-.23,-.05-.22*k+.27*h);
    // The hanging cloth follows the turn more slowly than the torso.
    tails.rotation.z=-.21*k+.24*h;
    tails.position.x=1.05*k-1.2*h;
    body.updateMatrix();
    // Shear from each fixed pool of ink to the moving hip. The
    // inside edges of both shins stay clear of one another.
    legs.forEach((leg,i)=>{
      const side=both[i]!, ankle:Pt=[side*16-3,0,0];
      if(steps) treads(steps,side,ankle);
      const [foot,lift]=ankle, hip=body.position.x+side*6;
      leg.matrix.set(1,(hip-foot)/55,0,foot, 0,(body.position.y-lift)/55,0,lift, 0,0,1,side-1, 0,0,0,1);
      leg.matrixWorldNeedsUpdate=true;
    });
    const back=Math.max(0,-a), on=Math.max(0,k);
    const reach=(rest:Pt,strike:Pt,recoil:Pt,drawn:Pt)=>blend(blend(back>0 ? blend(rest,drawn,back) : rest,strike,on),recoil,h);
    blade.position.set(...reach([-32,53,11],[-70,72,13],[-4,64,17],[2,99,12]));
    blade.rotation.z=1.92-.41*on-1.75*back-.73*h;
    for(const {side,sleeve,fore,hand} of arms) {
      const shoulder=v([side*10.7,29,0]).applyMatrix4(body.matrix).toArray();
      const elbow=side<0?reach([-20,71,4],[-46,68,7],[12,66,5],[-2,84,4]):reach([20,64,0],[1,69,-5],[49,68,-4],[24,72,4]);
      const wrist:Pt=side<0?blade.position.toArray():reach([32,67,7],[22,78,-2],[66,83,1],[4,72,14]);
      span(sleeve,shoulder,elbow);
      span(fore,elbow,wrist);
      hand.position.set(...wrist);
      hand.rotation.z=side<0?blade.rotation.z:.49+.73*on+1.64*h;
    }
  }
  const animate=(t:number,a:number,h:number)=>pose('idle',t,a,h);
  animate(0,0,0);
  batches(base,joints,true);
  return {root,animate,pose};
}
