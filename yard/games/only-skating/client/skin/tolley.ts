import type { Group } from 'three';
import { both, box, cord, egg, group, loft, plate, ring, rod } from './materials.ts';
import { human } from './heads.ts';
import { whistle } from './props.ts';
import { wheelLock } from './orders.ts';
import { P } from './palette.ts';

// The Levy's worn olive wool under a short, square-cut storm cape.
// The same three lengths of chain fasten cap, cape and belt.
export function tolley(coat:Group,head:Group,pistol:Group,sword:Group) {
  human(head,'sergeant',true);
  for(const d of both) {
    rod(head,P.ash,[d*6.1,3,3],[d*6.14,-3,2],1.09,.51);
    rod(head,P.hide,[d*1.42,-3,6.11],[d*3.1,-5.43,4.96],.16,.09);
    rod(head,P.ash,[d*.92,1.04,6.56],[d*4.8,1.72,4.66],.46,.36);
    egg(head,P.boot,d*1.8,-3.95,6.05,2.39,.83,1.08,-.19*d);
    for(let j=0;j<5;j++) rod(head,j%2?P.ash:P.aged,
      [d*(.1+j*.65),-3.56,7.09-j*.17],[d*(1.31+j*.76),-4.21-j*.38,6.91-.34*j],.27,.09);
  }
  const cap=group(head,0,.16,0);
  cap.rotation.z=-.075;
  loft(cap,P.fern,[[2,8.3,8.6],[6,9,9.1],[9.2,12.7,13,0,1],[10.4,12,12,0,1],[10.6,6,6]],.74,.026);
  loft(cap,P.tyre,[[2,8.66,9],[6.3,9.5,10]],.84);
  loft(cap,P.brass,[[5.66,9.51,10],[6.51,9.73,10.19]],.84);
  egg(cap,P.shadow,0,2.11,8,9.3,.86,8.6).rotation.x=-.024;
  cord(cap,P.bronze,[[-8,4,6],[-5,3.3,9],[0,3,10],[5,3.3,9],[8,4,6]],.42);
  for(const d of both) egg(cap,P.brass,d*8,4,6,1);
  for(let i=-1;i<=1;i++) ring(cap,P.aged,i*1.43,7,10.7,1.12,.36).scale.x=.64;

  // A beaten, single-piece cuirass. The cape falls behind the elbows,
  // leaving the whistle and the brass chain clear of both weapon hands.
  loft(coat,P.iron,[[1,13,10],[7,14,11],[19,17,13],[24,17,12],[28,10,8]],.79);
  loft(coat,P.nickel,[[4,13.9,11.1],[5.4,14.7,11.45]],.8);
  loft(coat,P.fern,[[24,18,12],[29,13,10],[29.5,8.5,8],[31.2,8,7.4]],.76,.028);
  loft(coat,P.khaki,[[30,8.46,8],[31,8.51,7.9]]);
  loft(coat,P.fern,[[-10,24,9,0,-12],[13,25,11,0,-9],[25,23,10,0,-2],[29,17,9]],.69,.068,1.4);
  for(const d of both) {
    const side=group(coat);
    side.scale.x=d;
    loft(side,P.fern,[[15,6,12,18],[24,7.4,14,16],[29,7.5,11,13],[31,4,8,10]],.69,.039,1);
    plate(side,P.fern,[[4,29],[11,15],[25,14],[22,25],[14,30]],11,2,.53);
    cord(side,P.khaki,[[4,29,13.2],[12,16,14],[24.9,14.4,13.3]],.76);
    egg(side,P.brass,11,23,14,2.23,2.23,.86);
    egg(side,P.tomb,11,23,14.71,1.19,1.19,.39);
    for(let i=0;i<4;i++) egg(side,P.bronze,10,7+2.9*i,10.9,.64);
  }
  for(let j=-8;j<=8;j++) {
    const t=j/8;
    ring(coat,j%2?P.aged:P.brass,t*11,15.3+6.3*t*t,14.23,1.22,.4).rotation.y=j%2?.89:0;
  }
  const cordon=group(coat,-2,0,1.9);
  whistle(cordon).scale.setScalar(1.47);
  wheelLock(pistol);

  // Forged backsword with a clipped point, a bright cutting bevel and
  // a dark groove running from the ricasso almost to the point.
  rod(sword,P.hide,[0,-8,0],[0,9,0],1.55);
  egg(sword,P.brass,0,-8,0,2.67,2.51,2.44);
  plate(sword,P.bronze,[[-10,10],[-9,6],[-3,5],[4,5],[10,7],[10,9],[3,8],[-7,8]],-1.7,3.4,.4);
  plate(sword,P.steel,[[-4,8],[-4,43],[1.9,53],[3.6,42],[3.6,8]],-1,2,.45);
  plate(sword,P.wax,[[-4.35,8],[-4.35,43],[1.9,53],[-2,42],[-2,8]],1.53,.24,.1);
  box(sword,P.dusk,1.21,25,1.56,1.28,33,.29,.14);
  for(let j=0;j<3;j++) box(sword,P.ion,1.21,11+j*2,1.74,.83,1.12,.27);
  box(sword,P.iron,0,7,2,7,6,1.4,.61);
  ring(sword,P.brass,0,7,2.91,2,.6);
}
