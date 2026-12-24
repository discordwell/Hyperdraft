import * as T from 'three';
import { hanging } from './armour.ts';
import { dress } from './costume.ts';
import { human } from './heads.ts';
import { both, box, cord, egg, group, loft, plate, ring, rod, type Pt } from './materials.ts';
import { P } from './palette.ts';
import { whistle } from './props.ts';

// A wheel lock with a heavy jacket, an exposed hammer and a short, bored muzzle.
// The grip, not the barrel, runs up the hand's local y axis.
export function officer(coat: T.Group, head: T.Group, pistol: T.Group, marshal: boolean, fit: number) {
  dress(coat, 'provost', P.velvet, 'provost');
  loft(coat, P.silk, [[-1,11,10],[4,10,9]], .69);
  box(coat,P.bronze,0,1.5,10,6,4,.9,.38);
  box(coat,P.tyre,0,1.5,10.6,4,2,.5);
  for (const s of both) {
    plate(coat,P.silk,[[s*3,12],[s*14,27],[s*9,32],[s*6,29]],9.8,1,.32);
    rod(coat,P.nickel,[s*3,12,11],[s*14,27,11],.21);
    box(coat,P.silk,s*11,27,2,10,2.7,10,.9,s*-.18);
  }
  whistle(coat).scale.setScalar(1.64);
  if (marshal) {
    const cape = group(coat,0,30,-6);
    cape.name='mantle';
    hanging(cape,P.dusk,16,0,-70,-4,3,1.75,18);
    hanging(cape,P.slate,15,-2,-65,-2,2,1.75,19);
    loft(coat,P.dusk,[[23,19,10],[28,17,10],[32,7,7],[34,8,7]],.84,.04);
    for (const s of both) for (let i=0;i<3;i++)
      box(coat,P.brass,s*12,27-i*1.5,9,6,.79,1,.26,s*-.15);
  }
  human(head,'officer', !marshal);
  const cap=group(head);
  cap.rotation.z=.07+fit*.18;
  loft(cap,P.silk,[[2,8.4,8.6,0,-.5],[6,8.6,9],[10,12,12,0,1],[12,11,11,0,1],[13,7,8]],.88);
  loft(cap,P.tyre,[[2,8.6,8.9,0,-.5],[6,9,9.5]],.91);
  loft(cap,P.brass,[[4,8.95,9.4],[5.2,9.1,9.6]],.91);
  const peak=group(cap,0,2.5,8);
  peak.rotation.x=.16;
  egg(peak,P.nickel,0,-.35,0,8.7,.72,7.2);
  egg(peak,P.tyre,0,.1,0,8.9,.78,7.5);
  wheelLock(pistol);
}

export function wheelLock(pistol:T.Group) {
  plate(pistol,P.bark,[[-5,5],[-2,-8],[4,-8],[1,6]],-2.4,4.8,.56);
  ring(pistol,P.brass,-6.7,1.5,0,3.1,.65);
  rod(pistol,P.iron,[-5,4,0],[-6,1,0],.75);
  box(pistol,P.iron,-8.5,6.4,0,24,6.1,5.1,.84);
  box(pistol,P.nickel,-8.6,9.4,0,23,1.1,5,.23);
  box(pistol,P.deep,2,10,0,2.5,5,3,.46,-.52);
  box(pistol,P.bronze,-19,10.5,0,2,2.5,1.7,.31);
  rod(pistol,P.steel,[-18,6.6,0],[-25,6.6,0],1.9);
  rod(pistol,P.iron,[-23,6.6,0],[-26,6.6,0],2.7);
  rod(pistol,P.tyre,[-26,6.6,0],[-26.3,6.6,0],1.58);
  rod(pistol,P.bronze,[-1,5.7,0],[-10,5.7,0],4.1);
  for (const y of [4,7]) box(pistol,P.tomb,-5.5,y,3.65,6.6,1,1,.45);
  box(pistol,P.ion,-14,7,2.65,4,.72,.42);
}

export function handBell(parent: T.Group, x: number, y: number, z: number, scale=1) {
  const bell=group(parent,x,y,z);
  bell.scale.setScalar(scale);
  rod(bell,P.bark,[0,0,0],[0,-6,0],1.28,.86);
  loft(bell,P.brass,[[-13,5.1,5.1],[-12,5,5],[-10,3.6,3.6],[-6,2.8,2.8],[-5,1,1]]);
  ring(bell,P.bronze,0,-12,0,4.81,.5,true);
  egg(bell,P.deep,0,-13,0,4.48,.44,4.48);
  egg(bell,P.brass,0,-13.6,0,1.24);
  return bell;
}

export function sister(coat: T.Group, head: T.Group, sword: T.Group, shield: T.Group) {
  // Close black lames over the habit. The white folds continue down past the chin.
  loft(coat,P.tyre,[[-38,19,14,0,-3],[-33,18,14,0,-3],[-7,13,10],[6,9,7],[21,13,9],[27,11,8],[32,6,6]],.9,.056,1);
  hanging(coat,P.shadow,6,3,-36,10,1,1.62);
  for(let i=0;i<5;i++) {
    const y=i*5, r=10+i*.94;
    loft(coat,P.silk,[[y-1,r,8],[y+1,r+.7,9],[y+7,r-.7,9]],.74);
    loft(coat,P.nickel,[[y-1,r+.1,8.2],[y-.37,r+.51,8.6]],.74);
  }
  loft(coat,P.wax,[[21,8,8],[26,14,10],[29,9,8],[35,7,7]],.84,.036);
  handBell(coat,-4,2,13,1.16).rotation.z=-.26;
  human(head,'sister');
  loft(head,P.linen,[[-14,10,6,0,-2],[-4,9,6,0,-2],[8,9,8],[13,6,7]],.85,.04);
  for(const s of both) {
    const half=group(head); half.scale.x=s;
    loft(half,P.wax,[[-13,3,7,8],[-7,2.8,6,7.6,1],[5,2.4,7,7,1],[9,4,6,5]],.87,.032);
    // The double fold of the stiff cornette catches light on the turned-back edges.
    plate(half,P.wax,[[0,5],[8,3],[15,9],[20,21],[7,17],[0,14]],-.5,8,.32);
    plate(half,P.bone,[[7,4],[14,10],[20,21],[10,13]],7.8,.63);
    rod(half,P.wax,[0,14,8],[20,21,8],.54,.31);
  }
  loft(head,P.wax,[[3,8,8.5],[7,10,9],[14,8,8],[15,6,7]],.8,.013);
  // An unbroken steel blade, with a long bright bevel and swept quillons.
  rod(sword,P.hide,[0,-9,0],[0,9,0],1.46);
  egg(sword,P.brass,0,-10,0,2.5,3,2.5);
  plate(sword,P.bronze,[[-11,12],[-10,8],[0,6],[10,8],[11,12],[8,10],[-8,10]],-1.65,3.3);
  plate(sword,P.steel,[[-3.4,9],[-2.6,48],[0,61],[2.6,48],[3.4,9]],-1,2);
  plate(sword,P.silver,[[-3.4,9],[-2.6,48],[0,61],[0,9]],1,.38);
  rod(sword,P.wax,[-3.25,9,1.47],[-2.55,48,1.47],.39,.24);
  rod(sword,P.iron,[.4,11,1.36],[.24,49,1.36],.51,.19);
  const door=group(shield,1,0,5);
  door.rotation.y=-.59;
  plate(door,P.iron,[[-14,-28],[-14,19],[-11,24],[-6,28],[0,30],[6,28],[11,24],[14,19],[14,-28]],0,3.3,.7);
  for(const s of both) {
    const half=group(door); half.scale.x=s;
    plate(half,P.dusk,[[.6,-25],[11,-25],[11,18],[7,23],[.6,26]],3.45,.61);
    cord(half,P.brass,[[13,-27,4],[13,18,4],[10,23,4],[6,26,4],[0,29,4]],.84,false);
    for (const x of [1,7]) rod(half,P.steel,[x,-25,4],[x,26-x*.62,4],.58);
  }
  for (const y of [-18,14]) {
    box(door,P.nickel,7,y,4.7,16,3.6,1.3,.42);
    rod(door,P.bronze,[14,y-3,4],[14,y+3,4],1.37);
    for(const x of [1,6,11]) egg(door,P.brass,x,y,5.52,.71);
  }
  ring(door,P.brass,-6,1,5.64,2.9,.74);
  egg(door,P.bronze,-6,4,5.64,1.53);
}

// A cowl open at the front. The huntsman's own face stays clear of its rim.
export function hood(head:T.Group, dye:number, priest:boolean) {
  loft(head,dye,[[-13,13,9,0,-4],[-4,10,7,0,-3],[6,10,9,0,-2],[11,8,8,0,-2],[16,3,4,1,-6],[17,1,2,1,-8]],.92,.069,1.2);
  if(priest) {
    egg(head,P.tyre,0,0,2,8.1,10.6,6.4);
    rod(head,P.iron,[0,0,7],[0,0,9],4.31);
    ring(head,P.brass,0,0,9,3.81,.71);
    egg(head,P.deep,0,0,9.1,3.24,3.24,1);
    egg(head,P.ion,0,0,10,1.67,1.67,.52);
  } else human(head,'hunter',true);
  for(const s of both) {
    loft(head,dye,[[-12,4,9,s*9,0],[-4,3.8,8,s*8,1],[4,3.6,8,s*7,2],[10,4.6,8,s*4,2],[14,2,5,0,1]],.88,.046,1);
    cord(head,priest?P.ash:P.khaki,[[s*10,-11,8],[s*7,-4,9],[s*6,4,10],[s*3,8,10],[0,10,10]],.69);
  }
}

export function wright(coat:T.Group, head:T.Group, cutters:T.Group, censer:T.Group) {
  hood(head,P.stone,true);
  loft(coat,P.stone,[[-41,22,16],[-36,21,15],[-6,13,11],[3,12,9],[20,15,11],[27,14,11],[32,8,8]],.91,.062,2.4);
  hanging(coat,P.asphalt,7,25,-39,12,2.7,1.59);
  loft(coat,P.iron,[[21,16,12],[27,14,12],[30,8,9]],.81);
  box(coat,P.deep,0,14,12,12,22,5,2);
  for (let i=0;i<5;i++) rod(coat,P.nickel,[-5,7+i*3,14],[5,7+i*3,14],1);
  for(const s of both) {
    cord(coat,P.tyre,[[s*4,29,7],[s*10,20,13],[s*10,8,15],[s*6,2,11]],1.44);
    for (const y of [7,10,13]) ring(coat,P.brass,s*10,y,14.85,1.51,.41,true);
    // Bolt cutters, open jaws above a compound pivot and long rubber grips below.
    const side=group(cutters); side.scale.x=s; side.name='jaw';
    rod(side,P.steel,[5,-17,0],[2,23,0],1.37);
    rod(side,P.tyre,[5,-18,0],[4.07,-5,0],2.06);
    rod(side,P.brass,[5,-18,0],[5,-16,0],2.27);
    // The blade turns on its own pin, for the arms are together before its edges are.
    const blade=group(side,3,24,0); blade.name='blade';
    plate(blade,P.iron,[[-3,-4],[2,0],[7,10],[4,19],[0,19],[2,11],[-3,5]],-1.7,3.4,.38);
    plate(blade,P.edge,[[-3,5],[2,11],[0,19],[-1.18,18],[-.7,12],[-3,8]],1.8,.4);
    rod(side,P.bronze,[3,24,2],[3,24,3.4],2.65);
    egg(side,P.steel,3,24,3.5,1.35);
  }
  box(cutters,P.nickel,0,28,0,12,3,5,.7);
  rod(cutters,P.brass,[0,28,2],[0,28,4],2.8);
  for(let i=0;i<12;i++) {
    const link=ring(censer,P.brass,0,-2*i,0,1.12,.38);
    link.scale.y=1.38;
    link.rotation.y=i%2?1.17:0;
  }
  for(const s of both) rod(censer,P.bronze,[0,-23,0],[s*5,-31,0],.6);
  const cup=group(censer,0,-32,0);
  loft(cup,P.bronze,[[-8,1,1],[-6,4,4],[-2,6,6],[1,6,6],[5,2,2],[6,1,1]]);
  for(const y of [-3,1]) ring(cup,P.brass,0,y,0,5.82,.81,true);
  for(let i=-2;i<=2;i++) {
    const z=5.68*Math.cos(i*.53),x=5.68*Math.sin(i*.53);
    box(cup,P.deep,x,-1,z,1.64,2.74,1).rotation.y=.53*i;
    egg(cup,P.wick,x,-1,z+.45,.48,1.1,.57);
  }
  // Translucent curls trail up from the vents, with the heaviest soot at the lip.
  for(let i=0;i<3;i++) {
    const smoke=new T.MeshBasicMaterial({color:P.silver,transparent:true,opacity:.28-.052*i,depthWrite:false});
    const plume:Pt[]=[];
    for(let j=0;j<10;j++) plume.push([3+i*.68+j*.31+2*Math.sin(i+j*.94),2+j*2.31,i+.8*Math.cos(j)]);
    cord(cup,smoke,plume,.79+i*.59);
  }
}
