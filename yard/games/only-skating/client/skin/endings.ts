import * as T from 'three';
import type { Stage } from './stage.ts';
import { P, random } from './palette.ts';
import { box, canvas, egg, group, mesh, rgb, rod, v as point } from './materials.ts';
import { ground, poolOfLight, underSheet } from './pictures.ts';
import { bendLeg, contact, joint, player, reach, stand, wallShadow } from './blocking.ts';
import { symbols } from './signs.ts';
import { surface } from './collection.ts';

// Look down across the unmarked flat in front of the stair. The last
// reflection spreads over the white concrete and dies away in the bowl.
function apron(s:Stage,low:boolean) {
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{low:{value:low}},
    vertexShader:`
      varying vec2 p;
      void main(){
        p=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 p;
      uniform bool low;
      void main(){
        vec2 q=p-vec2(.32,low?-.51:-1.02);
        q.y-=q.x*.032;
        float rise=q.y+q.x*q.x*.037;
        vec2 c=q/vec2(low?4.1:3.45,low?1.47:1.03);
        float white=exp(-dot(c,c));
        float shine=exp(-dot(q*vec2(.32,2.4),q*vec2(.32,2.4)));
        vec3 col=vec3(.02,.019,.046)+vec3(.84,.86,.937)*white;
        col+=vec3(.055,.031,.097)*shine;
        float end=low?1.52:1.25;
        float cover=(1.-smoothstep(end-.62,end,rise))*smoothstep(-4.54,-3.5,-abs(p.x));
        if(!low) cover*=1.-smoothstep(1.86,2.84,abs(p.x))*smoothstep(-1.52,-.78,p.y);
        gl_FragColor=vec4(col,cover);
      }`
  });
  mesh(s.actors,mat,new T.PlaneGeometry(9,5),0,0,-4);
}

function steps(s:Stage) {
  const p=group(s.actors,-2.78,.428,-1.85);
  const rail=surface(1778,false,'rail');
  const tread=new T.MeshBasicMaterial({color:rgb(0xc5c9e2)});
  for(let i=0;i<7;i++) {
    const x=i*.144,y=-i*.147;
    mesh(p,new T.MeshBasicMaterial({color:rgb(0x39394c+i*0x07070a)}),
      new T.PlaneGeometry(3,.15),x-1.5,y-.075,0);
    box(p,tread,x-1.5,y-.016,.024,3,.032,.03);
    if(i===0 || i===6) rod(p,rail,[x,y,.06],[x,y+.56,.06],.024);
  }
  rod(p,rail,[-2.3,.56,.06],[0,.56,.06],.036);
  rod(p,rail,[0,.56,.06],[.94,-.4,.06],.036);
  poolOfLight(p,0x0a0a18,-1.94,-.39,.13,5.2,3.45,.98,true);
}

// On the stair, behind her, Wheels is still. On the near bank Scuff
// has dropped to her knees and Velvet is asking for a hand.
export function down(s:Stage) {
  ground(s,'bg.park.last');
  s.sea.setViewOffset(s.w,s.h,0,-111,s.w,s.h);
  apron(s,true);
  steps(s);
  const w=stand(s,'wheels',-3.15,.428,-1.1,1.58,'idle',.16);
  joint(w,'cart').visible=false;
  joint(w,'crown').rotation.x=.36;
  reach(w,-1,[-17,52,0],[-9,35,9]);
  const scuff=player(s,'hero',-.5,-.124,0,2.79,'land',-.13,false);
  joint(scuff,'board').visible=false;
  bendLeg(scuff,-1,[-7,5,14],[-10,11,-7]).rotation.x=1.24;
  bendLeg(scuff,1,[9,5,8],[7,10,-14]).rotation.x=1.27;
  joint(scuff,'crown').rotation.set(.47,.12,.32);
  reach(scuff,1,[21,44,7],[24,33,15]);
  joint(scuff,'fist1').rotation.z=-.36;
  reach(scuff,-1,[-13,36,18],[3,25,24]);
  joint(scuff,'fist-1').rotation.z=.79;
  contact(s,-.84,-.193,-1,2.43);

  const v=player(s,'velvet',.91,-2.143,1.4,4.12,'idle');
  const head=joint(v,'crown');
  // The same blunt bob and fringe, now paper white. Retain the dark
  // under-eye lines, cheekbones and lashes of the face she sold with.
  head.traverse(o=>{
    if(!(o instanceof T.Mesh)) return;
    const dye=o.geometry.getAttribute('pigment');
    const colour=new T.Color();
    for(let i=0;i<dye.count;i++)
      if(colour.fromBufferAttribute(dye,i).getHex(T.LinearSRGBColorSpace)===P.hair)
        dye.setXYZ(i,.99,.99,1);
  });
  head.rotation.set(-.16,-.63,.09);
  v.rotation.set(-.83,0,Math.PI/2);
  reach(v,-1,[-15,61,4],[-8,48,14]);
  joint(v,'fist-1').rotation.z=.49;
  reach(v,1,[14,61,4],[11,66,20]);
  joint(v,'fist1').rotation.z=2.47;
  bendLeg(v,-1,[-9,34,1],[-13,12,0]).rotation.y=-.48;
  bendLeg(v,1,[6,34,9],[7,14,0]).rotation.y=.41;
  const board=joint(v,'board');
  const deck=group(s.actors,-.47,-.91,3);
  deck.add(board);
  board.scale.setScalar(.0414);
  board.position.set(0,0,0);
  board.rotation.set(.13,.06,0);
  const bounds=new T.Box3().setFromObject(deck,true);
  const y=-1.35;
  deck.position.y+=y-bounds.min.y;
  poolOfLight(s.actors,0x151329,deck.position.x,y+.02,2.1,3.78,.427,.65,true);
  for(const x of [deck.position.x-.91,deck.position.x+.91]) {
    contact(s,x,y,2.3,.78);
    poolOfLight(s.actors,0x090916,x,y,2.36,.41,.057,1,true);
  }
  poolOfLight(s.actors,P.violet,deck.position.x,y+.1,1.8,3.52,.45,.31);
  poolOfLight(s.actors,0x18142a,.92,-.33,-1.76,5.58,1.36,.86,true);
  wallShadow(s,v,.921,-.139,-1.54,1,0,false,.61);
  for(const a of [w,scuff,v]) underSheet(a);
}

// As the four cuts close, only smoke and an unlit impression of each
// sign remain. A few flecks of the last lip are still lifting off Hands.
function closing(s:Stage) {
  const {root}=ground(s,'bg.park.last');
  root.traverse(o=>{
    if(o instanceof T.Mesh && o.material.defines?.['CONCRETE']) o.material.defines['CLOSING']=1;
  });
  const r=random(170);
  for(const kind of ['spin','grind','flip','hands'] as const) {
    const cut=joint(root,'sign:'+kind);
    const c=canvas(384,384);
    c.translate(192,192);
    c.scale(10,10);
    const path=new Path2D(symbols[kind]);
    c.fillStyle='#11121c';
    c.fill(path);
    c.strokeStyle='#64647d';
    c.lineWidth=.55;
    c.stroke(path);
    for(let i=0;i<330;i++){
      const x=r()*28-14,y=r()*28-14;
      if(!c.isPointInPath(path,192+10*x,192+10*y)) continue;
      c.clearRect(x,y,r()*.89,r()*1.31);
    }
    const mark=cut.children[0] as T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;
    mark.material.map=new T.CanvasTexture(c.canvas);
    const pt=cut.getWorldPosition(new T.Vector3());
    pt.multiplyScalar(5/(5-pt.z));
    for(let j=0;j<40;j++){
      const h=r()**2*.52;
      const x=pt.x+(r()-.5)*.32+Math.sin(14*h)*.051-h*.14;
      const f=kind==='hands'&&j%4===0?P.violet:P.fissure;
      egg(s.actors,f,x,pt.y+.12+h,-3,.003+r()*.009,.009+r()*.016,.005,-.24);
    }
  }
}

export function free(s:Stage) {
  closing(s);
  apron(s,false);
  const scuff=s.place('hero',-.78,-1.34,1.63,'grind',.64,0,true,['spin','grind','flip','hands']);
  scuff.position.z=1.2;
  joint(scuff,'crown').rotation.set(-.58,.69,.14);
  contact(s,-.76,-1.34,.42,1.63);
  // Release the hanging pose at the collar. Tuck one leg, drive the
  // other through the nose and bank the board across the open centre.
  const v=player(s,'velvet',.23,.23,.86,2.29,'hang');
  const head=joint(v,'crown');
  head.rotation.set(.21,1.27,-.21);
  for(const cloth of head.parent!.children) {
    if(!(cloth instanceof T.Mesh)) continue;
    const pos=cloth.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      const t=Math.max(0,-pos.getY(i)/31);
      pos.setX(i,pos.getX(i)-31*t*t);
      pos.setY(i,pos.getY(i)+8*t*t);
    }
    cloth.geometry.computeVertexNormals();
  }
  const deck=joint(v,'board');
  deck.position.set(4,17,0);
  deck.rotation.set(-.05,.12,.24,'ZYX');
  deck.updateMatrix();
  const ankle=(x:number)=>point([x,5,0]).applyMatrix4(deck.matrix).toArray();
  bendLeg(v,-1,[-6,33,13],ankle(-17)).rotation.set(0,.67,.24,'ZXY');
  bendLeg(v,1,[17,44,6],ankle(20)).rotation.set(0,.97,.24,'ZXY');
  reach(v,-1,[-27,72,-2],[-44,78,2]);
  joint(v,'fist-1').rotation.z=-2.07;
  reach(v,1,[18,53,19],[30,29,9]);
  joint(v,'fist1').rotation.z=.2;
  // Turn the actual silhouette across the concrete. No horns, weapons
  // or enlargement survive the bargain.
  const shade=wallShadow(s,v,0,0,-2.06,1,0,false,.7);
  shade.rotation.z=-1.83;
  shade.position.set(1.45,-.714,0);
  poolOfLight(s.actors,P.fill,1.67,-.64,-2.9,3.37,1.62,.36);
  poolOfLight(s.actors,P.arc,.2,1.16,-5,5.31,3.6,.49);
  poolOfLight(s.actors,P.violet,.24,.41,-1.54,2.64,.74,.24);
  for(const a of [scuff,v]) underSheet(a);
}
