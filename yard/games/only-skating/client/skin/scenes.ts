import { group, egg, rod, box, loft, cord, ring, weather, crack, type Pt } from './materials.ts';
import { crater, bunker, dome, fire, road, journey, pumpRoom } from './craters.ts';
import { lastPage } from './workshop.ts';
import { threshold, names, exhibits, pool, session, lastPark } from './gallery.ts';
import { down, rolling, free, air, kiss } from './endings.ts';
import { pilot, disembark } from './flight.ts';
import { chain } from './monuments.ts';
import * as T from 'three';
import { sign } from './signs.ts';
import type { Stage } from './stage.ts';
import { P, random } from './palette.ts';
import { ground, poolOfLight } from './pictures.ts';
import { oldestRail, payWagon, rail } from './world.ts';
import { fetchPainted, pane } from './painted.ts';
import { player, stand, joint, contact, wallShadow, wall, hover, ledge, rope, reach, bendLeg, sitDown } from './blocking.ts';

// Gather the long skirts on the tail of the board. Work in stance space,
// after the turn at the waist, so no part of the hem hangs through the deck.
function gatherCoat(a:T.Group,seat:number) {
  const body=joint(a,'crown').parent!;
  body.updateMatrix();
  const inverse=body.matrix.clone().invert(), v=new T.Vector3();
  for(const cloth of body.children) {
    if(!(cloth instanceof T.Mesh)) continue;
    const pos=cloth.geometry.getAttribute('position');
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(body.matrix);
      const drop=seat+4-v.y;
      if(drop<=0) continue;
      v.x-=.32*drop;
      v.y=seat-.34+4.34*Math.exp(-drop*.59)+.099*drop+.44*Math.cos(v.z*1.46);
      pos.setXYZ(i,...v.applyMatrix4(inverse).toArray());
    }
    cloth.geometry.computeVertexNormals();
  }
}

function stash(s:Stage) {
  const city=ground(s,'home');
  city.root.getObjectByName('oldest-rail')!.visible=false;
  const p=s.actors;
  wall(p,3.08,1.19,-3.6,5.52,5.24);
  poolOfLight(p,P.fill,2.14,.88,-3.36,6.6,5,.42);
  const y=-.39;
  const rail=oldestRail(p,1060);
  rail.position.set(-.61,y,-1.27);
  rail.scale.set(.009,.0086,.009);
  for(const u of [-.469,-.29,-.096,.151,.445]) contact(s,u*9.54-.61,y-1.04,-1.46,1.32);

  const velvet=player(s,'velvet',2.19,-1.33,-1.27,3.12,'sit',0,true);
  const deck=joint(velvet,'board');
  const seat=37.55;
  deck.position.set(12,seat,0);
  deck.rotation.set(0,0,0);
  gatherCoat(velvet,seat);
  for(const d of [-1,1]){
    const foot=bendLeg(velvet,d,[16+5*d,58-2*d,-d*7],[24+d*6,seat+4.9,-d*4]);
    foot.rotation.set(0,1.49+d*.15,0);
  }
  reach(velvet,-1,[0,54,12],[16,61,10]);
  reach(velvet,1,[16,60,-5],[25,54,0]);
  joint(velvet,'fist1').rotation.z=.31;
  hover(velvet,y+.008,.063);
  wallShadow(s,velvet,3.42,.674,-3.13,1.32,.19);
  poolOfLight(p,P.violet,1.83,y+.13,-1.92,3.16,.68,.61);
  const wheels=stand(s,'wheels',-2.42,-1.26,1,2.26);
  joint(wheels,'crown').rotation.x=-.13;
  const scuff=stand(s,'hero',-.86,-1.29,2,1.98,'idle',.07);
  joint(scuff,'crown').rotation.x=-.27;
}

// These keys name the run's full-bleed pictures. The shell supplies the
// current pair of lines separately, including the closing beats at a seam.
// `-any`: the same place for a run that was dealt another boss, without him (bible/story.ts `his`).
export const runScenes:Record<string,(s:Stage)=>void>={
  'a1-home':stash,
  'a1-late':gate, 'a1-close':through, 'a1-close-any':s=>through(s,false),
  'a2-open':crater, 'a2-home':bunker, 'a2-mid':fire, 'a2-late':road, 'a2-close':journey,
  'a2-mid-any':s=>fire(s,false), 'a2-close-any':s=>journey(s,false),
  'a3-open':threshold, 'a3-home':names, 'a3-mid':exhibits, 'a3-late':pool, 'a3-close':session,
  'a4-rest':pumpRoom, 'a4-open':lastPark, 'a4-down':down, 'a4-down-2':rolling, 'a4-free':free, 'a4-free-2':air, 'a4-free-3':kiss, 'a4-free-4':pilot, 'a4-free-5':disembark, 'a4-page':lastPage,
};

// The opening's second picture: a square of the street goes up on four chains with her wheels on it. The street it was torn
// from is under it, with a hole of its shape, so that nobody takes it for a stage. Both are seen from a little above and
// turned a little, and the people on them stand upright.
const LEAN=.4, TURN=.3;
const TORN={x:-.98,w:4.4,d:1.9,top:.74,street:-1.6};
/** A floor seen so, its middle at `top`: what is put in it lies along it. */
function floor(p:T.Object3D,top:number) {
  const g=group(p,TORN.x,top,0);
  g.rotation.set(LEAN,TURN,0);
  return g;
}
/** Where on the picture the point `u` along and `z` in front of the middle of such a floor is. */
function onFloor(top:number,u:number,z:number):Pt {
  const near=z*Math.cos(TURN)-u*Math.sin(TURN);
  return [TORN.x+u*Math.cos(TURN)+z*Math.sin(TURN),top-near*Math.sin(LEAN),near*Math.cos(LEAN)];
}

/** Paving from u0 to u1 and z0 to z1. Its joints and its painted line are the same all over the street, so the square is seen to fit its hole. */
function paving(g:T.Object3D,u0:number,u1:number,z0:number,z1:number) {
  const W=.733, D=.633;
  for(let j=Math.floor(z0/D-.5);(j+.5)*D<z1;j++) for(let i=Math.floor(u0/W);i*W<u1;i++) {
    const r=random(i*571+j*7919+40013);
    const a=Math.max(u0,i*W), b=Math.min(u1,i*W+W), c=Math.max(z0,(j+.5)*D), d=Math.min(z1,(j+1.5)*D);
    // Nothing is laid far behind, nor below the picture.
    const [x,y,near]=onFloor(TORN.street,(a+b)/2,(c+d)/2);
    if(b-a<.05 || d-c<.05 || near<-1.75 || y<-3 || Math.abs(x)>5.2) continue;
    const stone=box(g,[P.slate,P.stone,P.steps,P.slate,P.stone][Math.floor(r()*5)]!,(a+b)/2,-.05+r()*.02,(c+d)/2,b-a-.03,.1,d-c-.03,.014);
    stone.rotation.set((r()-.5)*.025,0,(r()-.5)*.025);
    box(g,P.shadow,(a+b)/2,-.08,(c+d)/2,b-a,.1,d-c);
  }
  for(let i=Math.floor(u0/1.1);i*1.1<u1;i++) {
    const a=Math.max(u0,i*1.1+.2), b=Math.min(u1,i*1.1+.84), m=(a+b)/2;
    if(b-a>.08 && z0<.5 && z1>.5 && Math.abs(m)<5.5) box(g,P.aged,m,.014,.5,b-a,.014,.1);
  }
}

/** What somebody standing on such a floor takes of its light. */
function shade(floor:T.Object3D,u:number,z:number,w:number,d:number) {
  const g=group(floor,u,.035,z);
  g.rotation.set(-Math.PI/2,0,-TURN);
  poolOfLight(g,0x05070c,0,0,0,w,d,.94,true);
}

/** An iron pipe through `pts`, broken off at the last of them. */
function brokenPipe(p:T.Object3D,pts:Pt[],r:number) {
  for(let i=1;i<pts.length;i++) rod(p,P.steel,pts[i-1]!,pts[i]!,r);
  for(const at of pts.slice(1,-1)) egg(p,P.steel,...at,r*1.16);
  const [a,b]=[new T.Vector3(...pts.at(-2)!),new T.Vector3(...pts.at(-1)!)], way=b.clone().sub(a).normalize();
  const mouth=group(p,...b.toArray());
  mouth.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),way);
  rod(mouth,P.fissure,[0,.05,0],[0,-.012,0],r*.86);
  for(let i=0;i<9;i++) {
    const t=i*Math.PI*2/9, c=Math.cos(t)*r*.93, d=Math.sin(t)*r*.93;
    rod(mouth,i%3?P.steel:P.nickel,[c,.04,d],[c*1.06,-.02-.07*Math.abs(Math.sin(i*2.7)),d*1.06],r*.34,.012,5);
  }
  const collar=group(p,...a.clone().lerp(b,.3).toArray());
  collar.quaternion.copy(mouth.quaternion);
  rod(collar,P.iron,[0,.05,0],[0,-.05,0],r*1.42);
  for(let i=0;i<6;i++) egg(collar,P.nickel,Math.cos(i*1.05)*r*1.3,-.06,Math.sin(i*1.05)*r*1.3,r*.17);
}

/** The street, and the hole in it: earth to be seen in its two far sides, the other end of the pipe, and the dark. */
function tornStreet(p:T.Object3D) {
  const {w,d,street}=TORN, g=floor(p,street), r=random(1187), e=w/2, f=d/2;
  const laid=group(g);
  paving(laid,-e-5,-e,-4,5); paving(laid,e,e+5,-4,5); paving(laid,-e,e,-4,-f); paving(laid,-e,e,f,5);
  weather(laid,2,-60);
  const earth=(q:T.Object3D,long:number)=>{
    box(q,P.bark,0,-.8,-.1,long,1.4,.2);
    for(let i=0;i<long*34;i++) egg(q,[P.bark,P.stain,P.scar,P.bark,P.hide,P.bark,P.stone][i%7]!,(r()-.5)*long*.98,-.12-r()*.74,.01,.02+r()**2*.09,.02+r()**2*.06,.05,r());
    // Earth, and no mud of the street on it.
    weather(q,2,-120);
  };
  earth(group(g,0,0,-f),w);
  const side=group(g,e,0,0); side.rotation.y=-Math.PI/2;
  earth(side,d);
  brokenPipe(g,[[e,-.34,-.2],[e-.5,-.34,-.2],[e-1.15,-.37,-.18]],.13);
  // Its lip crumbles.
  for(let i=0;i<64;i++) {
    const t=r()*2-1, k=.03+r()*.05;
    const [u,z]=([[t*e,-f+k],[t*e,f-k],[-e+k,t*f],[e-k,t*f]] as const)[i%4]!;
    box(g,i%3?P.slate:P.stain,u,.01-r()*.06,z,.06+r()*.15,.08,.06+r()*.1,.01).rotation.y=r()*3;
  }
}

/** The square itself, its earth and its broken pipe under it, and the four chains it hangs by. */
function tornSquare(p:T.Object3D) {
  const {w,d,top}=TORN, g=floor(p,top), r=random(733), e=w/2, f=d/2;
  const laid=group(g);
  paving(laid,-e,e,-f,f);
  weather(laid,2,-60);
  const under=group(g);
  box(under,P.stone,0,-.17,0,w-.06,.16,d-.05,.02);
  loft(under,P.bark,[[-1.1,.4,.26,-.1],[-.96,.9,.44,-.05],[-.72,1.5,.66],[-.48,1.88,.8],[-.22,e-.07,f-.06]],.55,.035,.05,64);
  for(let i=0;i<620;i++) {
    const t=r()*Math.PI*1.25, k=r(), y=-.27-.72*k;
    egg(under,[P.bark,P.stain,P.scar,P.bark,P.hide,P.bark,P.stone][i%7]!,Math.cos(t)*(e-.09-1.35*k*k),y,Math.sin(t)*(f-.07-.5*k*k),.025+r()**2*.12,.02+r()**2*.09,.05,r()*2);
  }
  // Roots and bent iron, torn off with it.
  for(let i=0;i<15;i++) {
    const u=(r()-.5)*3.6, y=-.55-.4*(1-Math.abs(u)/2), z=.46+r()*.2, n=.22+r()*.4;
    cord(under,i%3?P.bark:P.hide,[[u,y+.1,z],[u+.05,y-n*.4,z+.04],[u-.08+r()*.18,y-n,z]],.013+r()*.012);
  }
  for(const o of [-1,1]) for(let i=0;i<4;i++) {
    const z=-.6+i*.42;
    cord(under,P.scrap,[[o*(e-.1),-.17,z],[o*(e+.14),-.19,z],[o*(e+.22+r()*.1),-.3-r()*.16,z]],.02);
  }
  weather(under,2.4,-120);
  brokenPipe(under,[[.1,-.6,.6],[-.92,-.6,.62],[-.96,-1.46,.62]],.14);
  // Four chains, taut: the front ones pass before everything on it.
  for(const [u,z,k] of [[-1,.74,.105],[1,.74,.096],[-1,-.74,.096],[1,-.74,.085]] as const) {
    const [x,y,near]=onFloor(top,u*(e-.2),z);
    box(g,P.iron,u*(e-.2),.035,z,.3,.05,.28,.01);
    chain(p,x,y+.27,near,Math.ceil((2.7-y)/(2.11*k)),k);
    ring(p,P.brass,x,y+.13,near,.13,.032);
  }
  return g;
}

/**
 * Lord Alabaster as he stands before it: his own body, drawn by itself in the opening's light (`cuts/`), the little carved
 * hand on its rod held out to her. Another drawing of him changes this and nothing else of the picture.
 */
const LORD={
  url:Object.values(import.meta.glob<string>('../../../../../art-runs/yard-only-skating/final/vigil/cuts/lord.opening-drawn.webp',{query:'?url',import:'default',eager:true}))[0]!,
  wide:1264/1100,
} as const;
/** What the second picture needs fetched before it is drawn. */
export const fetchLift=():Promise<void>=>fetchPainted(LORD.url);
function lordBefore(s:Stage) {
  const h=4, x=2.12, y=-2.24;
  for(const [u,v] of [[-.18,.1],[.44,.02]] as const) contact(s,x+u,y+v,1.9,1.05);
  pane(s.actors,LORD.url,h*LORD.wide,h,[x,y+h/2,2.4],{value:0});
}

export function lift(s:Stage) {
  ground(s,'procession');
  const p=s.actors, {top,street}=TORN, r=random(94);
  tornStreet(p);
  const up=tornSquare(p);
  // The air between the two, and the dark in the hole.
  poolOfLight(p,P.fill,-1.2,-.62,-2.4,8.4,1.7,.5);
  const [x,y,z]=onFloor(street,0,.35);
  const dark=group(p,x,y-.06,z);
  dark.rotation.z=Math.sin(TURN)*Math.sin(LEAN)/Math.cos(TURN);
  poolOfLight(dark,0x030408,0,0,0,5,.86,.96,true);
  poolOfLight(dark,0x030408,0,.02,.1,4.4,.7,.9,true);
  for(let i=0;i<46;i++) {
    const u=(r()-.5)*3.9;
    egg(p,i%3?P.bark:P.scrap,TORN.x+u,-.5-r()*1.1+u*.1,.8,.012+r()**3*.05,.012+r()**3*.045,.02,r());
  }
  // The lamps of the street on the earth under it.
  poolOfLight(p,0xb9824f,TORN.x+.1,-.24,1.9,4.2,1.1,.17);
  shade(up,-.98,.3,1.8,.6);
  const [a,b,c]=onFloor(top,-.98,.3);
  hover(player(s,'hero',a,b,c,1.68,'idle',.16),b,0);
  // One of his men has begun to clear up after it.
  contact(s,-3.72,-1.98,1.5,1.2);
  player(s,'attendant',-3.72,-2,1.6,1.42,'idle',.18,true);
  // His velvet rope, along the far side already.
  const along=group(p,...onFloor(top,-1.7,-.8)), end=onFloor(top,1.7,-.8);
  along.matrixAutoUpdate=false;
  along.updateMatrix();
  const n=3.4;
  along.matrix.multiply(new T.Matrix4().set((end[0]-along.position.x)/n,0,0,0, (end[1]-along.position.y)/n,1,0,0, (end[2]-along.position.z)/n,0,1,0, 0,0,0,1));
  rope(along,0,0,0,n,.5,4);
  poolOfLight(p,P.blush,-2.1,1.5,-1.8,3.4,2.2,.36);
  lordBefore(s);
}

function gateway(s:Stage) {
  const p=s.actors,g=group(p,0,0,-3.9);
  for(const d of [-1,1]) {
    const x=3.93*d;
    box(g,P.stone,x,0,0,1.4,6,1);
    for(let i=0;i<5;i++) box(g,P.iron,x-.6+.31*i,0,.51,.18,6,.22);
    for(let j=-2;j<4;j++) box(g,P.slate,x,.98*j,.26,1.55,.147,1,.02);
    for(let j=0;j<4;j++){
      const z=j*.15;
      cord(g,j===2?P.nickel:P.iron,[[x,-2,z],[x,.16,z],[x*.74,1.86,z],[0,2.85,z]],[.59,.34,.18,.12][j]!);
    }
    for(let j=0;j<3;j++) box(g,P.iron,x,-.8-j*.186,.44,1.6+j*.24,.195,.86);
    box(g,P.iron,x,1.62,.67,.22,.72,.2);
    box(g,P.wick,x,1.62,.82,.081,.49,.11);
    poolOfLight(p,P.wick,x,1.62,-2.66,1.06,1.19,.42);
  }
  weather(g,3.7,-32);
  for(let i=0;i<4;i++) ledge(p,0,-.95-i*.215,-2.5+i*.4,10,.25);
}

function grimshaw(s:Stage,x:number,y:number,z:number,h:number,seated=false) {
  const a=player(s,'grimshaw',x,y,z,h,'idle',.13);
  joint(a,'weapon').visible=false;
  const cap=group(joint(a,'crown'));
  loft(cap,P.fern,[[2,9,10],[7,10,11],[10,14,14],[14,11,12],[15,6,7]],.8);
  loft(cap,P.brass,[[4,10,11],[6,11,12]]);
  egg(cap,P.tyre,0,2.5,9,11,1.1,8);
  weather(cap,26);
  reach(a,1,[23,55,8],[16,47,17]);
  if(seated) {
    sitDown(a,h);
    reach(a,-1,[-21,54,12],[-22,43,24]);
    joint(a,'crown').rotation.x=.45;
  } else reach(a,-1,[-28,75,5],[-44,93,14]);
}

function gate(s:Stage) {
  ground(s,'art/holy-ground');
  gateway(s);
  const p=s.actors;
  for(const d of [-1,1]) stand(s,'knight',d*3.68,-.94,-1.28,2.36,'idle',d*.18,d<0,d<0?3:1);
  const wagon=payWagon(p);
  wagon.position.set(-.32,-1.17,.17);
  wagon.scale.setScalar(.01235);
  wagon.rotation.set(.067,.32,-.008);
  const cannon=joint(wagon,'cannon');
  crack(cannon,[[-152,1,16],[-140,3,14],[-131,-3,14],[-120,2,14],[-106,-2,16],[-87,1,18],[-61,-1,20],[-41,4,44],[-21,1,52]],1.3);
  sign(cannon,'spin',33).position.set(-2,0,53);
  poolOfLight(cannon,P.violet,-27,0,55,162,66,.49);
  poolOfLight(wagon,P.violet,0,105,71,218,67,.39);
  grimshaw(s,-.21,1.1,.63,1.13);
  poolOfLight(p,P.blush,-.47,1.87,-1.68,2.04,1.41,.36);
  contact(s,-.36,-1.16,-.42,4.6);
  const v=stand(s,'velvet',1.36,-1.02,.61,1.5,'roll',2.83,true);
  hover(v,-1.02,.033);
  poolOfLight(p,P.violet,1.34,-.91,.54,1.63,.37,.4);
  for(let i=0;i<11;i++) {
    const troop=player(s,'levy',-4.07+i*.81,-1.7,1.96,1.06,'idle',2.94+.08*Math.sin(i*4),false,i);
    joint(troop,'weapon').rotation.z=.31;
  }
  stand(s,'wheels',-2.13,-2.33,3.5,2.25,'idle',2.91,true);
  stand(s,'hero',2.5,-2.1,3.3,1.9,'idle',.12,true);
}

function through(s:Stage,his=true) {
  ground(s,'bg.front.trench');
  gateway(s);
  const p=s.actors;
  const bridge=group(p,.1,.33,-6);
  for(let j=0;j<6;j++){
    const x=.15+j*.69;
    if(j===2||j===3) continue;
    const slab=group(bridge,x,.23+j*.079,0);
    slab.rotation.z=j===1?-.32:j===4?.47:.12;
    box(slab,P.stone,0,0,0,.8,.14,.46);
    box(slab,P.iron,0,-.086,.025,.82,.047,.48);
    rail(slab,[-.39,.205,.1],[.39,.205,.1],.14,.014,4);
    if(j===0||j===5) box(bridge,P.iron,x,-.14,.04,.26,1.12,.34);
    for(let i=0;i<5;i++) rod(slab,P.nickel,[.29-.11*i,-.04,0],[.41-.12*i,-.22-.05*i,.1],.011);
  }
  weather(bridge,1.42);
  // His dome, small and lit on the horizon, its foot in the haze.
  poolOfLight(p,P.fill,-1.2,.2,-5.9,2.6,1.4,.62);
  dome(p,-1.2,-.04,-5.6,1.1);
  for(const [x,w] of [[-1.55,1.5],[-.85,1.5],[-1.2,2.3]] as const) poolOfLight(p,0x2c3547,x,-.07,-5.3,w,.42,.95,true);
  for(let i=0;i<3;i++) {
    const x=-1.09+.46*i;
    egg(p,P.wick,x,-.36,-5,.038,.049);
    poolOfLight(p,P.wick,x,-.36,-4.7,.46,.29,.49);
    for(let j=0;j<7;j++)
      poolOfLight(p,P.steel,x-.023*j*j,-.31+j*.115,-4.83,.29+j*.086,.52,.26);
  }
  if(his) {
    const wagon=payWagon(p);
    wagon.position.set(-1.9,-.38,-.33);
    wagon.rotation.set(0,.28,1.43);
    wagon.scale.setScalar(.0109);
    grimshaw(s,-2.72,.63,1.04,1.27,true);
  }
  const w=stand(s,'wheels',1.75,-1.17,.18,1.52,'idle',3.3);
  w.scale.x*=.94;
  stand(s,'hero',.42,-.96,-.72,1.24,'roll',3.45);
  for(let i=0;i<4;i++) player(s,'levy',-4.1+i*.65,-2.1,2.66,1.33,'march',2.75,false,i);
  poolOfLight(p,P.ion,.24,.22,-4,4.74,2.83,.239);
}
