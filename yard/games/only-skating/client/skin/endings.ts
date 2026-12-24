import * as T from 'three';
import { byHimself, type Sitter } from './sitter.ts';
import type { Stage } from './stage.ts';
import { standBack } from './stage.ts';
import { settle } from '../../../../packages/shell/src/cinema/figure/read.ts';
import { P, random } from './palette.ts';
import { box, canvas, egg, group, mesh, rgb, rod, v as point, type Pt } from './materials.ts';
import { ground, poolOfLight, underSheet } from './pictures.ts';
import { bendLeg, contact, hover, joint, player, reach, stand, wallShadow } from './blocking.ts';
import { deck as boardOfHers } from './things.ts';
import { limbs } from './limber.ts';
import { besideHer, boardOf, byHer, offHerBoard, putsMouth, shifts, whiten } from './velvet.ts';
import { symbols } from './flat.ts';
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
  mesh(s.actors,mat,new T.PlaneGeometry(9,7),0,0,-4);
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

// She rolls across the open flat, bent over the board with both arms out
// for balance, and Scuff coasts beside her with a hand ready at her back.
export function rolling(s:Stage) {
  ground(s,'bg.park.last');
  apron(s,false);
  steps(s);
  const w=stand(s,'wheels',-3.15,.428,-1.1,1.58,'idle',.16);
  joint(w,'cart').visible=false;
  joint(w,'crown').rotation.x=.3;
  const floor=-1.36;
  // She goes the way Scuff goes, on the worn-out board off the pump room's wall in place of the one that never touched the ground.
  const v=player(s,'velvet',1.12,floor,1,3.05,'idle',0,true);
  whiten(v);
  offHerBoard(v);
  const by=limbs(v);
  shifts(v,'hips',[1,-5,0]);
  by.turn('body',.1,0,.42);
  by.turn('crown',.2,.1,-.2);
  by.reach(-1,[-30,60,4],[-42,54,10]);
  by.reach(1,[14,72,-2],[28,80,4]);
  by.bendLeg(-1,[-14,40,8],[-13,18,0]);
  by.bendLeg(1,[12,37,6],[14,18,-3]);
  boardOfHers(besideHer(v),[1,10,0],[0,0,0]);
  contact(s,1.12,floor+.09,.4,2.5);
  const scuff=player(s,'hero',-1.12,floor+.13,.4,2.62,'roll');
  joint(scuff,'crown').rotation.set(.05,.7,.04);
  reach(scuff,1,[22,56,8],[38,54,12]);
  hover(scuff,floor+.13,.004);
  contact(s,-1.12,floor+.2,-.2,2.2);
  poolOfLight(s.actors,P.fill,.7,-.5,-2.7,4.2,1.8,.34);
  for(const a of [w,scuff,v]) underSheet(a);
}

// On the stair, behind her, Wheels is still. On the near bank Scuff
// has dropped to her knees and Velvet is asking for a hand.
export function down(s:Stage) {
  ground(s,'bg.park.last');
  s.sea.setViewOffset(s.w,s.h,0,-111,s.w,s.h);
  standBack(s,1.26,.4);
  apron(s,true);
  steps(s);
  const w=stand(s,'wheels',-3.15,.428,-1.1,1.58,'idle',.16);
  joint(w,'cart').visible=false;
  joint(w,'crown').rotation.x=.36;
  reach(w,-1,[-17,52,0],[-9,35,9]);
  const scuff=player(s,'hero',-.5,-.524,0,2.79,'land',-.13,false);
  joint(scuff,'board').visible=false;
  bendLeg(scuff,-1,[-7,5,14],[-10,11,-7]).rotation.x=1.24;
  bendLeg(scuff,1,[9,5,8],[7,10,-14]).rotation.x=1.27;
  joint(scuff,'crown').rotation.set(.8,-.2,.16);
  reach(scuff,-1,[-13,36,18],[3,25,24]);
  joint(scuff,'fist-1').rotation.z=.79;
  contact(s,-.84,-.593,-1,2.43);

  const v=player(s,'velvet',.91,-2.6,1.4,4.12,'idle');
  whiten(v);
  const deck=boardOf(v);
  v.rotation.set(-.83,0,Math.PI/2);
  // Scuff has her by this hand.
  embrace(v,1,[.24,-.5,1.1],[.3,.1,1.2],-.2);
  settle(v);
  const held=joint(v,'fist1').getWorldPosition(new T.Vector3());
  embrace(scuff,1,[.74,.54,1.3],[held.x-.1,held.y+.02,held.z+.08],2.2);
  const y=-1.35;
  s.actors.add(deck);
  deck.position.set(-.47,y,3);
  deck.rotation.y=.06;
  poolOfLight(s.actors,0x151329,deck.position.x,y+.02,2.1,3.78,.427,.65,true);
  for(const x of [deck.position.x-.91,deck.position.x+.91]) {
    contact(s,x,y,2.3,.78);
    poolOfLight(s.actors,0x090916,x,y,2.36,.41,.057,1,true);
  }
  poolOfLight(s.actors,P.violet,deck.position.x,y+.1,1.8,3.52,.45,.31);
  poolOfLight(s.actors,0x18142a,.92,-.79,-1.76,5.58,1.36,.86,true);
  wallShadow(s,v,.921,-.6,-1.54,1,0,false,.61);
  // The floor is dark under the whole length of her: she lies on it.
  contact(s,1.1,-.86,-.4,3.6);
  for(const a of [w,scuff,v]) underSheet(a);
}

// As the four cuts close, only smoke and an unlit impression of each
// sign remain. A few flecks of the last lip are still lifting off Hands.
function closing(s:Stage,spent=false) {
  const {root}=ground(s,'bg.park.last');
  root.traverse(o=>{
    if(o instanceof T.Mesh && o.material.defines?.['CONCRETE']) o.material.defines['CLOSING']=1;
  });
  const r=random(170);
  for(const kind of ['spin','grind','flip','hands'] as const) {
    const cut=joint(root,'sign:'+kind);
    if(spent) { cut.visible=false; continue; }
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

/** Folds her over her board, up under her: `deep` 0 as she stands on it, 1 with her knees at her chest. */
function tucked(v:T.Group,deep:number) {
  shifts(v,'hips',[0,-12*deep,-2*deep]);
  shifts(v,'board',[0,12*deep,0]);
  const by=limbs(v), sole=18+12*deep, knee=38+7*deep, out=6+15*deep;
  by.bendLeg(-1,[-out,knee,14*deep],[-10,sole,0]);
  by.bendLeg(1,[4+out,knee,12*deep],[13,sole,-3]);
}

export function free(s:Stage) {
  closing(s);
  apron(s,false);
  const scuff=s.place('hero',-.78,-1.34,1.63,'grind',.64,0,true,['spin','grind','flip','hands']);
  scuff.position.z=1.2;
  joint(scuff,'crown').rotation.set(-.58,.69,.14);
  contact(s,-.76,-1.34,.42,1.63);
  // Up over her, folded on her board, one arm thrown up and the other out along it.
  const v=player(s,'velvet',1.05,-.5,.86,2.36,'idle');
  tucked(v,.5);
  const by=limbs(v);
  by.turn('body',.06,0,-.22);
  by.turn('crown',.24,.1,.16);
  by.reach(-1,[-24,84,2],[-36,98,6]);
  by.reach(1,[24,70,4],[40,66,10]);
  v.rotation.z=.2;
  // Her shadow lies on the concrete as large as she is. No horns, weapons
  // or enlargement survive the bargain.
  const floor=group(s.actors,2.2,-.98,0), shade=wallShadow(s,v,0,0,-2.06,1,0,false,.7);
  floor.scale.y=.42;
  floor.add(shade);
  shade.rotation.z=-1.83;
  shade.position.set(-.39,1.19,0);
  poolOfLight(s.actors,P.fill,1.67,-.64,-2.9,3.37,1.62,.36);
  poolOfLight(s.actors,P.arc,.2,1.16,-5,5.31,3.6,.49);
  poolOfLight(s.actors,P.violet,.24,.41,-1.54,2.64,.74,.24);
  for(const a of [scuff,v]) underSheet(a);
}

function changedScuff(s:Stage,x:number,y:number,h:number) {
  const a=s.place('hero',x,y,h,'roll',.54,0,true,['spin','grind','flip','hands']);
  underSheet(a);
  return a;
}

// The two wheel tracks braid through the spin. After the turn they
// straighten into a single cut of light under the rear truck.
function wake(s:Stage,deck:T.Group) {
  const heel=deck.getWorldPosition(new T.Vector3()).add(point([-.62,-.38,.1]));
  const route=new T.CatmullRomCurve3([
    [-4.7,.32,-1],[-3.42,1.48,-1],[-2.34,1.72,-1],[-1.83,1.19,-1],
    [-2.42,.7,-1],[-3.09,1.12,-1],[-2.45,1.57,-1],[-1.23,1.02,-1],
    [-.35,.26,-1],[heel.x-.36,heel.y-.16,-.48],heel.toArray()
  ].map(p=>new T.Vector3(...p)));
  const r=random(773);
  for(const d of [-1,1]) {
    const path=new T.CatmullRomCurve3(Array.from({length:131},(_,i)=>{
      const t=i/130, a=route.getPoint(t), dir=route.getTangent(t);
      const k=d*(1-t)*(.055+.18*Math.sin(13*t));
      return a.add(new T.Vector3(-dir.y*k,dir.x*k,0));
    }));
    for(const width of [.008,.038,.14]) {
      const m=new T.ShaderMaterial({
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        uniforms:{power:{value:width<.01?.85:width<.1?.23:.05}},
        vertexShader:`
          varying float travel;
          void main(){
            travel=uv.x;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader:`
          varying float travel;
          uniform float power;
          void main(){
            gl_FragColor=vec4(mix(vec3(.53,.31,1.),vec3(.91,.87,1.),travel),
              power*(.08+.92*travel));
          }`
      });
      mesh(s.actors,m,new T.TubeGeometry(path,220,width,7));
    }
    for(let i=0;i<125;i++) {
      const t=r(),a=path.getPoint(t),dir=path.getTangent(t);
      a.y+=(r()-.5)*.38*r();
      a.x+=(r()-.5)*.16;
      const b=a.clone().addScaledVector(dir,.008+r()**4*.11);
      rod(s.actors,i%4?P.violet:P.arc,a.toArray(),b.toArray(),.002+.005*r(),.001,4);
    }
  }
  poolOfLight(s.actors,P.arc,heel.x,heel.y,heel.z+.02,.85,.41,.77);
  for(let j=0;j<72;j++) {
    const t=r(),a=heel.clone().add(point([-t*.85,t*(r()-.61)*.39,r()*.09]));
    rod(s.actors,j%2?P.ice:P.violet,a.toArray(),[a.x-.18*r(),a.y-.024,a.z],.003+r()*.008,.001);
  }
}

export function air(s:Stage) {
  closing(s,true);
  apron(s,false);
  const scuff=changedScuff(s,-.63,-1.27,1.93);
  scuff.position.z=1.56;
  hover(scuff,-1.27,0);
  const gaze=joint(scuff,'crown');
  gaze.quaternion.copy(gaze.parent!.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(new T.Quaternion().setFromEuler(new T.Euler(0,1.16,.44,'ZYX')));
  contact(s,-.64,-1.27,.93,1.84);

  // Coming out of the turn the way Scuff goes, her back hand at the tail of the board and her coat still where she came from.
  const v=player(s,'velvet',1.8,-.46,.62,2.56,'idle',0,true);
  tucked(v,1);
  const by=limbs(v);
  by.turn('body',.3,0,-.34);
  by.turn('crown',.1,.1,.4);
  by.reach(1,[24,46,10],[20,30,8]);
  by.reach(-1,[-22,74,0],[-36,80,4]);
  v.rotation.z=.42;
  settle(v);
  const board=joint(v,'board');
  underSheet(v);
  wake(s,board);
  poolOfLight(s.actors,P.fill,1.86,1.39,-1.8,4.34,3.07,.51);
  poolOfLight(s.actors,P.violet,1.16,.48,-1.88,3.44,1.53,.42);
  poolOfLight(s.actors,0x212135,1.58,-1.11,-1.04,2.48,.32,.64,true);
}

// Locate the lips in the actual heads, independently of the bank of the
// bodies. Slightly different turns put one nose just past the other.
function profile(who:Sitter,yaw:number,tilt:number,z:number) {
  const a=who.root, head=joint(a,'crown'), face=who.on('crown');
  const parent=head.parent!.getWorldQuaternion(new T.Quaternion());
  head.quaternion.copy(parent.invert()).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,yaw,tilt,'ZYX'))).multiply(face.quaternion.clone().invert());
  who.settle();
  a.position.add(new T.Vector3(0,.67,z).sub(face.localToWorld(point([0,-4.93,6.25]))));
}

function embrace(a:T.Group,d:number,elbow:Pt,palm:Pt,angle:number) {
  if(byHimself(a)) return reach(a,d,byHer(a,elbow),byHer(a,palm));
  const stance=joint(a,'stance');
  const local=(p:Pt)=>stance.worldToLocal(point(p)).toArray();
  reach(a,d,local(elbow),local(palm));
  joint(a,'fist'+d).quaternion.copy(stance.getWorldQuaternion(new T.Quaternion()).invert())
    .multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),angle));
}

export function kiss(s:Stage) {
  closing(s,true);
  s.sea.setViewOffset(s.w,s.h,0,-115,s.w,s.h);
  poolOfLight(s.actors,P.fill,.06,.86,-4,7.3,5.24,.72);
  poolOfLight(s.actors,P.arc,0,.78,-3.9,3.79,3.41,.74);
  poolOfLight(s.actors,P.ice,0,.65,-3.8,2.54,1.38,.68);
  const she=s.sits('hero',0,true,['spin','grind','flip','hands'],true);
  she.pose('roll',.54);
  const other=s.sits('velvet',0,true,[],true), scuff=she.root, v=other.root;
  other.pose('idle',0);
  scuff.scale.setScalar(8.2);
  v.scale.setScalar(8.34);
  underSheet(scuff);
  scuff.rotation.y=.72;
  profile(she,1.14,.354,-.06);
  const light=joint(scuff,'change:flip');
  light.scale.y=.08;
  light.position.z=-.54;
  light.position.y=-.45;
  offHerBoard(v);
  limbs(v).turn('body',0,-.5,-.06);
  putsMouth(v,[.09,.62,.06],-1.25,.2);
  // Her arms go round Velvet: one hand at the back of her head, one at her waist. They are long arms, so they are told short ways.
  embrace(scuff,1,[-.2,-1,-.62],[-.2,-.6,-.6],.4);
  embrace(v,-1,[.15,-1.63,-.71],[-1.06,-.38,-.63],-1.83);
  embrace(scuff,-1,[-.9,-1.6,.4],[-.3,-1.3,.2],.3);
  embrace(v,1,[1.1,-1.3,1.5],[-.62,-.34,.96],-2.1);
  joint(scuff,'fist-1').rotateY(.72);
  for(const a of [scuff,v]) a.position.x+=.32;
}
