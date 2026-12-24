import * as T from 'three';
import { P, random } from './palette.ts';
import { both, box, cord, egg, group, loft, ring, rod, weather, finish, buildAt, v, type Pt } from './materials.ts';
import { player, joint, reach, wall } from './blocking.ts';
import { board, wheel } from './props.ts';
import { ground, poolOfLight } from './pictures.ts';
import { nibs, nibsDoor } from './craters.ts';
import { limbs } from './limber.ts';
import { batches } from './batches.ts';
import { chain } from './monuments.ts';
import type { Stage } from './stage.ts';
import { standBack } from './stage.ts';
import { booklet } from './zine.ts';

// A trouble light on a hook. The guard casts a small cage across the bulb.
// One source of warmth in the cold light coming in at the shop door.
function lamp(p:T.Group) {
  rod(p,P.shadow,[0,.49,0],[0,2.5,0],.036);
  loft(p,P.iron,[[.18,.299,.299],[.259,.292,.292],[.39,.15,.15],[.57,.135,.135]],.91,.063);
  for(const y of [.21,.28,.433,.501]) ring(p,P.bronze,0,y,0,y<.29?.285:.139,.018,true);
  egg(p,P.wick,0,-.052,0,.148,.282,.148);
  egg(p,P.ice,-.009,.018,.063,.111,.224,.095);
  for(let j=0;j<9;j++){
    const a=j*.698, x=Math.cos(a),z=Math.sin(a);
    cord(p,P.iron,[[.297*x,.211,.297*z],[.262*x,-.164,.262*z],[.213*x,-.338,.213*z],[0,-.396,0]],.016);
  }
  ring(p,P.bronze,0,-.16,0,.269,.016,true);
  weather(p,1,-50);
  poolOfLight(p,P.wick,0,0,-.08,2.76,2.32,.37);
  poolOfLight(p,P.wick,0,-.054,.28,1.18,1.13,.39);
}

function racks(p:T.Group) {
  const r=random(146);
  wall(p,0,.64,-1,10.1,6.29);
  for(const d of both) {
    const x=d*3.31;
    for(let j=0;j<3;j++){
      box(p,P.slate,x+d*j*.16,0,-.65,.13,6,.29);
      for(let k=-1;k<=1;k++)box(p,P.nickel,x+d*j*.16,k*1.67-.23,-.5,.13,.082,.064);
    }
  }
  for(let j=0;j<3;j++){
    const y=j*1.22-.29;
    box(p,P.hide,0,y,-.536,10,.142,.31);
    box(p,P.iron,0,y+.07,-.38,10,.052,.31);
    for(let i=-9;i<=9;i++){
      const u=i*.52;
      egg(p,P.steel,u,y,-.36,.042);
      if(j!==1) rod(p,P.bronze,[u,y,-.4],[u,y+.15,.43],.027);
    }
  }
  buildAt('stage',()=>{
    for(let i=-8;i<=8;i++) {
      const b=board(p);
      b.position.set(.574*i,1.11+r()*.24,0);
      b.scale.setScalar(.034+r()*.004);
      b.rotation.set(0,-1.1+.69*Math.cos(i*1.85),1.57+(r()-.5)*.11,'YXZ');
    }
    for(let i=-1;i<=1;i++){
      const b=board(p);
      b.position.set(3.23*i,-.92,.27);
      b.scale.setScalar(.042);
      b.rotation.x=-.83;
    }
  });
  for(const x of [-3.862,3.71]){
    chain(p,x,-.89,.739,20,.109);
    chain(p,x+.278,-1.38,.864,24,.077);
  }
  weather(p,3,-45);
  finish(p,.769,'asked',true);
  batches(p);
}

// Loose urethane wheels and a worn T-tool among the bench irons.
function bench(p:T.Group) {
  for(let j=-5;j<=5;j++) {
    const y=j*.489;
    box(p,j%2?P.deep:P.shadow,0,y,0,10,.486,.25,.018);
    for(const d of both){
      box(p,P.iron,d*4.16,y,.154,.23,.506,.072);
      egg(p,P.nickel,d*4.16,y,.19,.048,.05,.022);
    }
  }
  weather(p,3,-43);
}

export function shop(s:Stage) {
  const p=s.actors;
  racks(group(p,0,0,-4.5));
  poolOfLight(p,0x020614,.2,.36,-3,13,7.8,.78,true);
  poolOfLight(p,P.fill,-2.17,1.58,-2,4.37,4.96,.39);
  poolOfLight(p,P.vigil,1.45,.64,-2,5.03,4.21,.26);
  const bulb=group(p,2.01,1.83,1.12);
  lamp(bulb);

  const w=player(s,'wheels',.19,-3.62,-.19,6.16,'idle',-.26);
  joint(w,'cart').visible=false;
  joint(w,'crown').rotation.set(.39,-.22,.02);
  const scuff=player(s,'hero',-3.42,-2.79,-.31,4.88,'roll',.04);
  joint(scuff,'crown').rotation.set(.46,.36,.1);
  reach(scuff,-1,[-15,50,14],[-8,38,24]);
  joint(scuff,'fist-1').rotation.z=.43;
  reach(scuff,1,[22,52,7],[24,30,13]);
  joint(scuff,'fist1').rotation.z=.54;
  const work=group(p,0,-3.99,.943);
  bench(work);
  box(work,P.nickel,0,2.598,0,9,.074,.27);
  box(work,P.steel,0,2.47,0,9,.11,.28);
  const pile=group(p,3.29,-1.19,.4);
  for(let i=0;i<4;i++){
    const b=board(pile);
    b.rotation.set(.29,-.49+.16*i,.03*i);
    b.position.y=i*.312;
    b.scale.setScalar(.029);
  }
  for(let j=0;j<3;j++) wheel(pile,-.77+j*.43,-.047,1,.182,P.aged);
  weather(pile,1.56,-48);
  // Fingers fold around the two fore edges. Target the book in stage
  // coordinates, then solve both sleeves on the existing rig.
  const book=booklet(p,'pool',3.8);
  book.position.set(.19,-.817,1.43);
  book.rotation.set(-.156,.05,-.032);
  for(const d of both) {
    const elbow:Pt=[30*d,50,8];
    const at=book.localToWorld(v([750*d,d===1?268:155,72]));
    reach(w,d,elbow,joint(w,'stance').worldToLocal(at).toArray());
    joint(w,'fist'+d).rotation.set(.24,.11,-d*1.45);
  }
  poolOfLight(p,P.fill,.61,-.64,1.21,6.63,2.28,.19);
}

export function mapSpread(s:Stage) {
  const p=s.actors;
  bench(group(p,0,0,-1.4));
  const book=booklet(p,'road',8.13);
  book.position.set(.08,.072,-.11);
  book.rotation.z=.014;
  const bulb=group(p,-4.29,1.83,1.46);
  bulb.rotation.z=-.37;
  lamp(bulb);
  const tools=group(p,4.19,-.375,.3);
  rod(tools,P.teal,[0,-1.81,0],[0,.439,0],.058);
  for(let j=0;j<4;j++)ring(tools,P.steel,0,.4-j*.06,0,.056,.013,true);
  rod(tools,P.aged,[0,.439,0],[0,.59,0],.059,.014);
  rod(tools,P.iron,[0,.59,0],[0,.666,0],.014,.002);
  tools.rotation.z=.142;
  weather(tools,2,-90);
  poolOfLight(p,P.ion,.27,1.67,.21,9,6,.084);
}

/** The zine's last page (story a4-page): Scuff has drawn it and holds it out, and Nibs leans in over the edge, his door with him. */
export function lastPage(s:Stage) {
  ground(s,'bg.park.last');
  standBack(s,1.4,.1);
  const p=s.actors;
  poolOfLight(p,0x020614,0,.1,-3,13,8.4,.72,true);
  poolOfLight(p,P.fill,1.9,1.4,-2.4,6.2,4.6,.42);
  const n=nibs(s,2.95,-2.7,-1.1,5.9,-.2), his=limbs(n);
  his.turn('chest',.12,0,.16);
  his.turn('crown',.16,.1,.05);
  reach(n,-1,[-32,34,24],[-48,20,46]);
  nibsDoor(p,4.3,1.1,-2.4,2.2);
  const scuff=player(s,'hero',-3.4,-2.75,-.9,5.1,'idle',.42);
  joint(scuff,'crown').rotation.set(.3,.36,.12);
  reach(scuff,1,[24,51,9],[30,36,24]);
  const book=booklet(p,'last',6);
  book.position.set(-.3,-.63,1.1);
  book.rotation.set(-.36,.02,-.03);
  poolOfLight(p,P.fill,-.2,-.3,1.7,7.4,3.4,.16);
}
