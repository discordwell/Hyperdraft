import type * as T from 'three';
import { P, random } from './palette.ts';
import { box, cord, egg, group, plate, rod, type Pt } from './materials.ts';

// Coordinates are fractions of the stage, not the surrounding UI. At the
// contact plane (z = 2.6) one viewport height measures 2.4 world units.
export const levels = [
  [[.165,.613],[.46,.738],[.638,.683],[.86,.728]],
  [[.165,.639],[.549,.74],[.85,.654]],
  [[.165,.625],[.435,.721],[.63,.654],[.861,.735]],
  [[.157,.56],[.603,.726],[.38,.524],[.817,.54]]
] as const;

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
