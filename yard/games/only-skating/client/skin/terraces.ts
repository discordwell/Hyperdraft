import type * as T from 'three';
import { SET, countryOf, type FightPlace } from '../shape.tsx';
import { P, random } from './palette.ts';
import { GOES_ON } from './spot.ts';
import { box, cord, egg, group, plate, rod, type Pt } from './materials.ts';

// Coordinates are fractions of the stage, not the surrounding UI. At the
// contact plane (z = 2.6) one viewport height measures 2.4 world units.
export const levels = [
  [[.165,.613],[.46,.738],[.638,.683],[.86,.728]],
  [[.165,.639],[.549,.74],[.85,.654]],
  [[.165,.625],[.435,.721],[.63,.654],[.861,.735]],
  [[.157,.56],[.603,.726],[.38,.524],[.817,.54]]
] as const;

// The playing surface spans two picture heights at rest. Only its width
// changes with the camera. Bring the apron ahead of the near end of the wet
// floor, and keep all the contact edges at local z=0, even on the raised row.
export function fightTerraces(root:T.Group, at:FightPlace) {
  const p=group(root,0,0,3.2);
  p.scale.setScalar(.0018);
  const {hero,floor,perches}=SET[at], place=countryOf(at);
  const x=(u:number)=>2000*(u-.5), y=(v:number)=>500-1000*v;
  const top=y(hero.y), walk=y(floor), bend=x(.31);
  const stair=place==='holy-ground', trench=place==='no-mans-land', drain=place==='undercity';
  const stone=stair?P.slate:trench?P.mud:drain?P.stone:P.dome;
  const r=random(836);

  // A raised landing behind a continuous lower tread. The back edge of
  // each narrow nosing meets the walking line, its face falls below it.
  function tread(left:number,right:number,h:number,raised=false) {
    const w=right-left, mid=(left+right)/2, z=raised?-18:0;
    const at=h*(1-z/1000);
    box(p,stone,mid,at-205,z-8,w,398,12);
    box(p,stair||trench?P.nickel:drain?P.moss:P.chalk,mid,at-5,z+4,w,10,8);
    box(p,P.deep,mid,at-16,z+2,w,11,6);
    box(p,P.iron,mid,at-25,z+1,w,7,5);
    if(stair) {
      for(let u=left+29;u<right-10;u+=97) {
        box(p,P.deep,u,at-88,z-1,2,119,3);
        egg(p,P.bronze,u+7,at-35,z,2);
      }
    } else if(trench) {
      for(let u=left+18;u<right-16;u+=39)
        box(p,r()<.5?P.stone:P.mud,u,at-35,z,44,22+r()*18,14,2,r()*.3-.15);
    } else if(drain) {
      // Slabs over the channel, slime over their edge in runs, and a grating now and then with nothing good under it.
      for(let u=left+40,i=0;u<right-20;u+=88,i++) {
        box(p,P.deep,u-44,at-70,z-1,3,150,3);
        if(i%4===2) for(let k=0;k<7;k++) box(p,k%2?P.iron:P.scrap,u-30+k*10,at-34,z+4,5,44,4);
        for(let k=0;k<3;k++) { const x=u-36+r()*72, d=14+r()*46; rod(p,P.moss,[x,at-4,z+7],[x+r()*3,at-d,z+6],3.4+r()*2.4,1.2); egg(p,P.moss,x,at-d,z+6,2.6,4.4); }
      }
    } else {
      for(let u=left+11;u<right;u+=23) box(p,P.tile,u,at-21,z+5,21,18,5,1);
    }
  }
  for(const perch of perches) tread(x(perch.x-.113),x(perch.x+.113),y(perch.y),true);
  tread(x(.38),x(GOES_ON.to),walk);

  // A worn flat over the round rail or coping. The near edge is at SET,
  // the far edge projects slightly higher, so a wheel can sit on the top
  // face even when the layout rounds the figure's feet to a whole pixel.
  const start=x(-.04);
  if(!trench&&!drain) box(p,stair?P.pewter:P.chalk,(start+bend)/2,top-2,-11,bend-start,4,22);
  if(stair) {
    // The last post stands on the landing. The rail breaks over the
    // flight and meets a short return on the lower steps.
    tread(-1060,bend,walk+33);
    for(let i=0;i<6;i++) tread(bend+23*i,bend+23*i+24,walk+27-5.4*i);
    for(let u=bend-28;u>-1030;u-=176) {
      rod(p,P.iron,[u,walk+33,0],[u,top-9,0],6);
      rod(p,P.bronze,[u,top-39,0],[u,top-29,0],9);
      box(p,P.iron,u,walk+35,1,33,10,16);
    }
    const bar:Pt[]=[[start,top-9,0],[bend,top-9,0],[bend+154,walk+48,0]];
    cord(p,P.iron,bar,9,false);
    cord(p,P.pewter,bar.map(([u,h])=>[u,h+6.5,4]),2.5,false);
    rod(p,P.iron,[bend+142,walk,0],[bend+142,walk+49,0],6);
  } else if(drain) {
    // The main she rides: a cast-iron pipe as thick as she is, worn bright along its crown, flanged and bolted, broken
    // off short with what it carries still coming out of it.
    const R=62, axis=top-R;
    tread(-1060,bend+40,walk+8);
    rod(p,P.iron,[start,axis,-R],[bend,axis,-R],R,R,28);
    rod(p,P.pewter,[start,top-7.5,-R+4],[bend,top-7.5,-R+4],8);
    for(let u=bend-6,i=0;u>-1040;u-=212,i++) {
      for(const d of i?[-9,9]:[0]) rod(p,P.scrap,[u+d-6,axis,-R],[u+d+6,axis,-R],R+11,R+11,28);
      for(let k=0;k<9;k++) { const a=Math.PI*(.08+k*.105); egg(p,P.bronze,u+(i?16:8),axis+(R+3)*Math.cos(a),-R+(R+3)*Math.sin(a),4.6); }
      box(p,P.stone,u-106,walk+19,-R,46,Math.max(8,axis-R-walk+12),70,3);
    }
    rod(p,P.fissure,[bend,axis,-R],[bend+7,axis,-R],R-9,R-9,28);
    for(let i=0;i<9;i++) { const z=-R+(i-4)*11, d=60+r()*(top-walk-60); cord(p,i%3?P.moss:P.sulphur,[[bend-4,axis-R*.62,z],[bend+13+r()*10,axis-R*.86,z],[bend+15+r()*12,axis-R-d*.4,z]],5+r()*6); }
  } else if(trench) {
    // Ramp ending in a sheared slab. Two broken courses with steel
    // bar ends hanging into the gap above the crater.
    plate(p,P.mud,[[start,top],[bend,top],[bend+61,top-44],[bend+35,top-69],
      [bend+105,top-110],[bend+77,top-165],[bend+139,-595],[start,-595]],-18,18,0);
    const lip:Pt[]=[[start,top-6,2],[bend,top-6,2]];
    cord(p,P.pewter,lip,6,false);
    cord(p,P.iron,lip.map(([u,h])=>[u,h-13,2]),8,false);
    rod(p,P.shadow,[start,top-49,1],[bend+45,top-49,1],3);
    cord(p,P.deep,[[bend-15,top,2],[bend-89,top-72,2],[bend-76,top-91,2],[bend-152,top-161,2]],3);
    for(let i=0;i<6;i++) {
      const u=bend+i*12,h=top-24-17*i, end=u+80+64*r();
      rod(p,P.scrap,[u-21,h,2],[end,h-24,3],3.6);
      rod(p,P.bronze,[end,h-24,3],[end+22,h-29-r()*76,3],2);
    }
  } else {
    // Return the tiled wall into the bowl. The cap follows the complete
    // transition, with a long straight run for both trucks before it turns.
    const radius=152, centre=top-9-radius;
    const arc:Pt[]=[[start,top-9,0]];
    box(p,P.dome,(start+bend)/2,top-261,-15,bend-start,498,24);
    for(let i=0;i<=20;i++){
      const a=i*Math.PI/40, u=bend+radius*Math.sin(a), h=centre+radius*Math.cos(a);
      arc.push([u,h,0]);
      box(p,P.dome,u-50,h-253,-15,103,499,24);
    }
    cord(p,P.chalk,arc,9,false);
    cord(p,P.silver,arc.map(([u,h])=>[u,h+6,4]),3,false);
    for(let j=0;j<3;j++)for(let i=-30;i<=9-j;i++) {
      const d=radius-22*(j+1), a=Math.max(0,i)*22/d;
      const u=bend+Math.min(0,i)*22+Math.sin(a)*d;
      box(p,(i+j)%8?P.tile:P.dome,u,centre+d*Math.cos(a),0,21,21,9,1,-a);
    }
  }
  return p;
}

export function terraces(root:T.Group, act:number) {
  const p=group(root,0,0,2.6);
  p.scale.setScalar(.0024);
  const r=random(836);
  const [skate, ...enemies]=levels[act-1]!;
  const y=500-1000*skate[1];
  function step(left:number,right:number,top:number,c:number,edge:number) {
    const w=right-left,x=(left+right)/2;
    box(p,c,x,top-263,-64,w,514,123);
    box(p,edge,x,top-5,-55,w,10,113,1.6);
    box(p,P.shadow,x,top-16,-34,w,9,68);
    box(p,P.iron,x,top-24,-40,w,6,82);
    for(let i=left+26;i<right-10;i+=99){
      box(p,P.deep,i,top-68,-3,2,77,4);
      egg(p,P.bronze,i+7,top-35,-1,2);
    }
  }
  if(act===1) {
    // The handrail starts on the landing and descends with the stair.
    for(let i=0;i<9;i++) step(-1360+i*130,-1230+i*130,y-119,P.stone,P.steel);
    for(let j=0;j<6;j++) step(-190+j*27,-162+j*27,y-130-14*j,P.stone,P.nickel);
    for(let i=-1410;i<-292;i+=208){
      rod(p,P.iron,[i,y-124,0],[i,y-9,0],7);
      rod(p,P.bronze,[i,y-41,0],[i,y-28,0],10);
      box(p,P.iron,i,y-118,0,36,12,27);
    }
    const bend:Pt=[-352,y-9,0];
    rod(p,P.iron,[-1480,y-9,0],bend,9);
    rod(p,P.iron,bend,[-52,y-172,0],9);
    rod(p,P.pewter,[-1420,y-1,4],[-351,y-2,4],2.7);
    rod(p,P.steel,[-351,y-2,4],[-51,y-165,4],2.7);
  } else if(act===2) {
    plate(p,P.mud,[[-1450,y],[-424,y],[-351,y-48],[-376,y-66],[-291,y-117],[-322,y-158],[-247,-653],[-1450,-653]],-80,80,1);
    box(p,P.pewter,-937,y-6,-40,1025,12,80);
    box(p,P.iron,-937,y-20,-32,1025,15,64);
    for(let j=0;j<7;j++){
      const x=-445+j*12,h=y-27-14*j;
      rod(p,P.scrap,[x-30,h,1],[x+97+r()*76,h-24,2],3.6);
      rod(p,P.bronze,[x+82,h-19,2],[x+118,h-r()*99,3],2.2);
    }
    cord(p,P.deep,[[-417,y,2],[-503,y-52,2],[-498,y-75,2],[-569,y-134,2]],3);
  } else {
    // Quarter pipe. The quadrant drops down into the unlit bowl.
    const q=(i:number):Pt=>[-524+235*Math.sin(i*Math.PI/40),y-240+240*Math.cos(i*Math.PI/40),0];
    const arc:Pt[]=[[-1500,y,0]];
    for(let i=0;i<=20;i++) {
      const [x,h]=q(i);
      arc.push([x,h,0]);
      box(p,P.dome,x-51,h-257,-56,105,502,106);
    }
    box(p,P.dome,-1018,y-264,-56,986,520,106);
    cord(p,P.chalk,arc,9,false);
    cord(p,P.silver,arc.map(([x,h])=>[x,h+5,4]),3,false);
    for(let j=0;j<3;j++)for(let i=0;i<=47;i++) {
      const a=Math.max(0,i-30)*.082;
      const d=219-j*22;
      const x=-524+Math.min(0,i-30)*22+Math.sin(a)*d;
      box(p,(i+j)%8?P.tile:P.dome,x,y-240+d*Math.cos(a),-2,21,21,12,1,-a);
    }
  }
  const cuts=act===1 ? [-276,112,489,1490] : act===2 ? [-120,456,1490] : [-272,75,514,1490];
  enemies.forEach((seat,i)=>{
    const left=cuts[i]!, right=cuts[i+1]!, top=500-seat[1]*1000;
    step(left,right,top,act===1?P.slate:act===2?P.mud:P.dome,act===3?P.chalk:P.nickel);
    if(act===3) for(let x=left+11;x<right;x+=23) box(p,P.tile,x,top-21,2,21,18,5,1);
    if(act===2) for(let x=left;x<right-35;x+=41) box(p,P.stone,x+22,top-31,0,44,28+r()*21,14,2,r()*.45-.19);
  });
}
