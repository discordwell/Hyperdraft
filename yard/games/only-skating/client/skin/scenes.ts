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
import { P } from './palette.ts';
import { ground, poolOfLight } from './pictures.ts';
import { oldestRail, payWagon, rail } from './world.ts';
import { player, stand, joint, contact, wallShadow, wall, hover, ledge, rope, reach, bendLeg, sitDown, emptySack } from './blocking.ts';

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

// The opening's second picture: the ground goes up with her on it, and he stands in front, as tall as he is.
export function lift(s:Stage) {
  ground(s,'procession');
  const p=s.actors;
  // The pit below, the exposed joists overhead and two ranks of hangers
  // describe the footprint of the square as it clears the surrounding roofs.
  const pit=group(p,0,-1.59,-3);
  box(pit,P.deep,.66,0,0,6.4,.68,.3);
  for(let i=0;i<27;i++) box(pit,P.iron,i*.245-2.5,.16,.09,.13,.38,.19);
  box(pit,0x080911,.65,-.17,.21,6.41,.97,.06);
  weather(pit,2);
  ledge(p,.64,-1.21,-3.1,6.84,.21);
  ledge(p,0,-2.14,.31,10,.56);
  ledge(p,-3.8,-1.12,-.5,2.9,1.7);
  ledge(p,4.4,-1.12,-.5,1.24,1.7);
  const block=ledge(p,.69,-.24,-.48,6.17,.56);
  for(let i=0;i<17;i++) {
    const x=i*.368-2.94, y=-.83-.12*Math.cos(i*4.35);
    rod(block,P.scrap,[x,-.47,0],[x-.046,y,0],.023);
    if(i%4===0) rod(block,P.bark,[x,-.5,0],[x+.21,y-.21,0],.05);
  }
  box(block,P.slate,0,.231,-1,6.12,.69,.026).rotation.x=-.73;
  ledge(p,1.44,.23,-1.55,4.54,.41);
  for(let i=0;i<5;i++) {
    const x=.4+i*.7;
    stand(s,'knight',x,.247,-1.04,.92,'idle',.23,false,i+1);
  }
  for(const [x,y,z,r] of [[-2.12,-.48,-.28,.11],[3.51,-.48,-.24,.103],[-1.72,.16,-2,.066],[3.37,.16,-2,.061]] as const) {
    chain(p,x,y,z,25,r);
    ring(p,P.brass,x,y,z,.18,.04);
    egg(p,P.iron,x,y,z,.084);
  }
  const lord=stand(s,'lord',2.3,-2.16,2.1,4.05,'idle',-.2);
  reach(lord,-1,[-31,67,12],[-57,72,19]);
  joint(lord,'fist-1').rotation.z=-1.15;
  poolOfLight(p,P.fill,2.05,1.72,-3.6,3.2,2.6,1);
  poolOfLight(p,P.fill,1.5,.3,-3.6,3.4,2.4,.6);
  rope(p,.05,-.218,.15,2.98,.72,2);
  stand(s,'attendant',-.42,-.213,.13,1.75,'idle',.18);
  const scuff=player(s,'hero',-2.06,-.44,.9,1.86,'pop',.16);
  scuff.rotation.z=.06;
  poolOfLight(p,P.blush,-2.1,.51,-1.8,3.6,2.72,.41);
  poolOfLight(p,P.fill,.28,-1.04,-2.1,6.99,.71,.33);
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
  const w=stand(s,'wheels',1.16,-1.17,.18,1.52,'idle',3.3);
  w.scale.x*=.94;
  stand(s,'hero',-.2,-.96,-.72,1.24,'roll',3.45);
  stand(s,'sergeant',2.55,-1.3,1.4,1.92,'march',-.14);
  for(let i=0;i<3;i++) emptySack(p,3.24+i*.26,-1.42-.17*i,1.72,1.17);
  for(let i=0;i<4;i++) player(s,'levy',-4.1+i*.65,-2.1,2.66,1.33,'march',2.75,false,i);
  poolOfLight(p,P.ion,.24,.22,-4,4.74,2.83,.239);
}
