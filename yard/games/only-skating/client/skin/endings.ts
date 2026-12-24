import * as T from 'three';
import type { Sitter } from './sitter.ts';
import type { Stage } from './stage.ts';
import { standBack } from './stage.ts';
import { P, random } from './palette.ts';
import { box, canvas, egg, group, mesh, rgb, rod, v as point, type Pt } from './materials.ts';
import { ground, poolOfLight, underSheet } from './pictures.ts';
import { bendLeg, contact, hover, joint, player, reach, stand, wallShadow } from './blocking.ts';
import { deck as boardOfHers } from './things.ts';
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

// The same blunt bob and fringe, now paper white. Retain the dark
// under-eye lines, cheekbones and lashes of the face she sold with.
function whiten(head:T.Object3D) {
  head.traverse(o=>{
    if(!(o instanceof T.Mesh)) return;
    const dye=o.geometry.getAttribute('pigment');
    const colour=new T.Color();
    for(let i=0;i<dye.count;i++)
      if(colour.fromBufferAttribute(dye,i).getHex(T.LinearSRGBColorSpace)===P.hair)
        dye.setXYZ(i,.99,.99,1);
  });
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
  const v=player(s,'velvet',1.12,floor,1,3.05,'roll');
  whiten(joint(v,'crown'));
  // The worn-out board off the pump room's wall, in place of the one that never touched the ground.
  const hers=joint(v,'board'), wood=boardOfHers(hers.parent!,hers.position.toArray(),[0,0,0]);
  wood.rotation.copy(hers.rotation);
  hers.name='cracked';
  hers.visible=false;
  wood.name='board';
  joint(v,'crown').rotation.set(.3,.34,-.1);
  v.rotation.z=-.07;
  reach(v,-1,[-26,62,6],[-44,55,14]);
  joint(v,'fist-1').rotation.z=-1.5;
  reach(v,1,[24,64,4],[43,68,10]);
  joint(v,'fist1').rotation.z=1.6;
  hover(v,floor,.004);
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
  joint(scuff,'crown').rotation.set(.47,.12,.32);
  reach(scuff,1,[21,40,8],[24,25,16]);
  joint(scuff,'fist1').rotation.z=-.36;
  reach(scuff,-1,[-13,36,18],[3,25,24]);
  joint(scuff,'fist-1').rotation.z=.79;
  contact(s,-.84,-.593,-1,2.43);

  const v=player(s,'velvet',.91,-2.6,1.4,4.12,'idle');
  const head=joint(v,'crown');
  whiten(head);
  head.rotation.set(-.16,-.63,.09);
  v.rotation.set(-.83,0,Math.PI/2);
  reach(v,-1,[-15,61,4],[-8,48,14]);
  joint(v,'fist-1').rotation.z=.49;
  // Scuff has her by this hand.
  embrace(v,1,[.24,-.5,1.1],[.42,.02,.85],-.2);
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

function changedScuff(s:Stage,x:number,y:number,h:number) {
  const a=s.place('hero',x,y,h,'roll',.54,0,true,['spin','grind','flip','hands']);
  underSheet(a);
  return a;
}

// The two wheel tracks braid through the spin. After the turn they
// straighten into a single cut of light under the rear truck.
function wake(s:Stage,deck:T.Group) {
  const heel=deck.localToWorld(point([-22,-8,6]));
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

  // Coming out of the turn, trailing hand under the heel edge. The knees
  // fold in opposite directions over the trucks, coat still flying left.
  const v=player(s,'velvet',1.17,.08,.62,2.38,'hang');
  const head=joint(v,'crown'),body=head.parent!;
  body.position.set(-4,44,0);
  body.rotation.set(.33,.18,-.91,'ZXY');
  body.updateMatrix();
  for(const d of [-1,1]) {
    joint(v,'sleeve'+d).position.set(7.82*d,24,0).applyMatrix4(body.matrix);
    joint(v,'leg'+d).position.set(6*d,0,0).applyMatrix4(body.matrix);
  }
  head.rotation.set(-.17,.93,.63);
  head.position.set(0,36,4);
  const board=joint(v,'board');
  board.position.set(5,18,0);
  board.rotation.set(-.27,-.22,.44,'ZYX');
  board.updateMatrix();
  const onDeck=(x:number,y:number,z:number)=>point([x,y,z]).applyMatrix4(board.matrix).toArray();
  bendLeg(v,-1,[1,34,16],onDeck(-17,5,0)).rotation.set(0,.47,.44,'ZXY');
  bendLeg(v,1,[29,52,12],onDeck(21,5,0)).rotation.set(0,1.05,.44,'ZXY');
  reach(v,-1,[4,43,19],onDeck(-7,4,11));
  joint(v,'fist-1').rotation.z=-.17;
  reach(v,1,[40,54,2],[57,67,-3]);
  joint(v,'fist1').rotation.z=2.06;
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
  scuff.scale.setScalar(8.2);
  v.scale.setScalar(8.34);
  underSheet(scuff);
  underSheet(v);
  scuff.rotation.y=.72;
  v.rotation.y=-1.39;
  profile(she,1.14,.354,-.06);
  const light=joint(scuff,'change:flip');
  light.scale.y=.08;
  light.position.z=-.54;
  light.position.y=-.45;
  profile(other,-1.2,-.245,.06);
  // Her arms go round Velvet: one hand at the back of her head, one at her waist. They are long arms, so they are told short ways.
  embrace(scuff,1,[-.2,-1,-.62],[-.2,-.6,-.6],.4);
  embrace(v,-1,[.15,-1.63,-.71],[-1.06,-.38,-.63],-1.83);
  embrace(scuff,-1,[-.9,-1.6,.4],[-.3,-1.3,.2],.3);
  embrace(v,1,[1.1,-1.3,1.5],[-.62,-.34,.96],-2.1);
  joint(scuff,'fist-1').rotateY(.72);
  for(const a of [scuff,v]) a.position.x+=.32;
}
