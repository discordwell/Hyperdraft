import * as T from 'three';
import { cornerOf, meshesOf, settle } from '../../../../packages/shell/src/cinema/figure/read.ts';
import type { Stage } from './stage.ts';
import type { Move } from './poses.ts';
import { P, random } from './palette.ts';
import { group, box, egg, rod, cord, ring, weather, type Pt } from './materials.ts';
import { poolOfLight } from './pictures.ts';
import { join } from './limbs.ts';
import { limbs } from './limber.ts';
import { byHimself } from './sitter.ts';

// The bottom unit of the five-unit frame belongs to the dialogue. Put the
// contact shadows in the same depth layer as the cast, above the masonry.
export function contact(s:Stage,x:number,y:number,z:number,w:number) {
  poolOfLight(s.actors,0x070910,x,y,z,w,.14*w,.98,true);
  poolOfLight(s.actors,0x0a1017,x-.08*w,y-.035*w,z,1.55*w,.28*w,.74,true);
}

export function player(s:Stage,id:string,x:number,y:number,z:number,h:number,move:Move='idle',yaw=0,mirror=false,rank=0) {
  const a=s.place(id,x,y,h,move,.7+rank*.32,rank,h>=1.1);
  a.position.z=z;
  a.rotation.y=yaw;
  if(mirror) a.scale.x*=-1;
  return a;
}

export function stand(s:Stage,id:string,x:number,y:number,z:number,h:number,move:Move='idle',yaw=0,mirror=false,rank=0) {
  const a=player(s,id,x,y,z,h,move,yaw,mirror,rank);
  contact(s,x,y,z-h*.26,h*(id==='brute'||id==='cook'?1.2:.82));
  if(id==='wheels') contact(s,x+(mirror?1:-1)*.65*h*Math.cos(yaw),y,z-h*.26,h*.56);
  return a;
}

/** A joint of one of them, to be put where a scene wants it. One who moves by himself (sitter.ts) has the bones of his file: what that has not is nothing that is seen. */
export const joint=(a:T.Group,name:string)=>(a.getObjectByName(name) ?? (byHimself(a) ? new T.Group().add(new T.Group()).children[0] : undefined)) as T.Group;

export function reach(a:T.Group,d:number,elbow:Pt,grip:Pt) {
  if(byHimself(a)) return limbs(a).reach(d,elbow,grip);
  const sleeve=joint(a,'sleeve'+d);
  join(sleeve,sleeve.position.toArray(),elbow);
  join(joint(a,'fore'+d),elbow,grip);
  joint(a,'fist'+d).position.set(...grip);
}

export function bendLeg(a:T.Group,d:number,knee:Pt,ankle:Pt) {
  const leg=joint(a,'leg'+d);
  join(leg,leg.position.toArray(),knee);
  join(joint(a,'shin'+d),knee,ankle);
  const foot=joint(a,'shoe'+d);
  foot.position.set(...ankle);
  return foot;
}

function lowestOf(a:T.Group): number {
  const at=new T.Vector3();
  settle(a);
  return meshesOf(a).filter(mesh=>mesh.visible).reduce((low,mesh)=>{
    for(let i=0;i<mesh.geometry.getAttribute('position').count;i++) low=Math.min(low,cornerOf(mesh,i,at).y);
    return low;
  },Infinity);
}

// Keep both axles level and measure from the actual tyres, also when the
// board is re-seated or viewed from the far side of the figure.
export function hover(a:T.Group,top:number,gap:number) {
  // The board of one who moves by himself is on the same skin as he is: its tyres are the lowest of him.
  if(byHimself(a)) { a.position.y+=top+gap-lowestOf(a); return; }
  const board=joint(a,'board');
  board.updateWorldMatrix(true,true);
  a.position.y+=top+gap-new T.Box3().setFromObject(board,true).min.y;
}

export function wallShadow(s:Stage,a:T.Group,x:number,y:number,z:number,k:number,shear:number,horns=false,opacity=.91) {
  a.updateWorldMatrix(true,true);
  const shade=group(s.actors);
  const ink=new T.MeshBasicMaterial({color:0x030208,side:T.DoubleSide,transparent:true,opacity,
    depthFunc:T.LessDepth,forceSinglePass:true});
  const project=new T.Matrix4().set(k,shear,0,x-k*a.position.x-shear*a.position.y,
    0,k,0,y-k*a.position.y, 0,0,0,z, 0,0,0,1);
  a.traverseVisible(o=>{
    if(!(o instanceof T.Mesh)) return;
    // One with bones throws the shadow of how they have him.
    const bent=o instanceof T.SkinnedMesh ? new T.BufferGeometry().setIndex(o.geometry.index) : null;
    bent?.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:o.geometry.getAttribute('position').count},(_,i)=>cornerOf(o,i,new T.Vector3()).toArray()).flat(),3));
    const patch=new T.Mesh(bent ?? o.geometry,ink);
    patch.matrixAutoUpdate=false;
    patch.matrix.multiplyMatrices(project,bent ? new T.Matrix4() : o.matrixWorld);
    shade.add(patch);
  });
  if(horns) {
    const c=joint(a,'crown').getWorldPosition(new T.Vector3()).applyMatrix4(project);
    const black=new T.MeshBasicMaterial({color:0x07060c});
    for(const d of [-1,1]) {
      const h=group(shade,c.x,c.y,c.z+.005);
      h.scale.setScalar(k*a.scale.y*.085);
      rod(h,black,[.38*d,.53,0],[1.12*d,1.14,0],.35,.276);
      rod(h,black,[1.1*d,1.09,0],[1.39*d,1.86,0],.28,.17);
      rod(h,black,[1.39*d,1.83,0],[1.23*d,2.64,0],.17,.004);
    }
  }
  return shade;
}

// Ashlar retaining wall, panel joints, old water courses and ties.
export function wall(p:T.Object3D,x:number,y:number,z:number,w:number,h:number) {
  const g=group(p,x,y,z), r=random(697);
  box(g,P.dusk,0,0,-.32,w,h,.5);
  for(let j=0;j<6;j++) {
    const height=h/6, yy=(j-2.5)*height;
    for(let i=0;i<4;i++) {
      if(j%2 && i===3) continue;
      const width=w/(j%2?3:4), xx=-w/2+width*(i+.5);
      if(xx>w*.5+width*.45) break;
      box(g,j%3===i?P.stone:P.steps,xx,yy,-.09,width-.013,height-.012,.17,.016);
      for(const d of [-1,1]) {
        const u=xx+d*(width/2-.09);
        egg(g,P.shadow,u,yy+.29*height,0,.026,.026,.012);
        rod(g,P.stone,[u,yy+.29*height,0],[u+.014,yy-r()*.43,0],.014,.001);
      }
    }
  }
  for(const d of [-1,1]) {
    const u=d*w*.5;
    box(g,P.iron,u,0,.06,.21,h,.23);
    for(let i=-1;i<2;i++) box(g,P.nickel,u+i*.069,0,.19,.031,h,.04);
    for(let j=-2;j<=2;j++) box(g,P.slate,u,j*1.21,.21,.31,.095,.071);
  }
  weather(g,h,-36);
  return g;
}

export function ledge(p:T.Object3D,x:number,y:number,z:number,w:number,h:number) {
  const g=group(p,x,y,z);
  box(g,P.stone,0,-h*.5,-.24,w,h,.45,.022);
  box(g,P.iron,0,-.061,0,w+.04,.093,.15,.014);
  box(g,P.edge,0,-.009,.04,w+.06,.019,.095);
  box(g,P.shadow,0,.012,-.04,w,.029,.24);
  const n=Math.ceil(w/.77);
  for(let i=0;i<n;i++) {
    const u=w*((i+.5)/n-.5);
    box(g,P.slate,u,-h*.5-.054,0,w/n-.02,h-.129,.042,.012);
    for(const d of [-1,1]) egg(g,P.nickel,u+d*(w/n*.5-.07),-.057,.076,.017);
  }
  weather(g,1.3,-51);
  return g;
}

export function rope(p:T.Object3D,x:number,y:number,z:number,w:number,h:number,n:number) {
  const g=group(p,x,y,z);
  for(let i=0;i<=n;i++) {
    const u=w*i/n;
    rod(g,P.bronze,[u,0,0],[u,h,0],h*.038,h*.027);
    rod(g,P.brass,[u,0,0],[u,h*.09,0],h*.16,h*.078);
    egg(g,P.brass,u,h,0,h*.074);
    ring(g,P.brass,u,h*.89,0,h*.065,.009,true);
    if(!i) continue;
    const sag:Pt[]=[[u-w/n,h*.9,0],[u-w*.5/n,h*.39,0],[u,h*.9,0]];
    cord(g,P.velvet,sag,h*.052);
    cord(g,P.rubbed,sag.map(([a,b,c])=>[a,b+h*.041,c+.016]),h*.012);
  }
  weather(g,h);
  return g;
}

// Lower the uniform onto a step or a track. The torso and coat keep
// their original cut, the folded legs drop over the edge of the seat.
export function sitDown(a:T.Group,h:number) {
  a.position.y-=.425*h;
  for(const d of [-1,1]) {
    const knee:Pt=[d*8-10,44,19], heel:Pt=[d*11-9,22+d*3,21];
    if(byHimself(a)) { limbs(a).bendLeg(-d,knee,heel); continue; }
    const leg=joint(a,'leg'+d);
    join(leg,leg.position.toArray(),knee);
    join(joint(a,'shin'+d),knee,heel);
    joint(a,'shoe'+d).position.set(...heel);
  }
}

export function emptySack(p:T.Object3D,x:number,y:number,z:number,w:number) {
  const bag=group(p,x,y,z);
  bag.scale.set(w,w,w);
  egg(bag,P.khaki,0,.067,0,.49,.083,.26);
  for(let i=0;i<5;i++) egg(bag,i%2?P.ochre:P.linen,.1,.065+i*.019,.14,.27,.024,.11,i*.059);
  ring(bag,P.aged,-.36,.086,.167,.13,.03).scale.y=.43;
  egg(bag,P.deep,-.36,.086,.165,.125,.044,.01);
  weather(bag,1);
}
