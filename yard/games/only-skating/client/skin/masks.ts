import type { Group } from 'three';
import { hanging } from './armour.ts';
import { both, box, cord, egg, group, loft, plate, ring, rod } from './materials.ts';
import { handBell } from './orders.ts';
import { P } from './palette.ts';

// The Mummers wear old theatre flats cut down to faces. The expression is
// painted across the splinters, under a cap pulled down by the little bells.
export function mummer(coat:Group, head:Group, left:Group, right:Group, fit:number) {
  loft(coat,P.rubber,[[-7,13,9],[3,9,7],[19,12,8],[24,12,8],[28,4,5],[36,3,3]],.91,.046,3);
  for (const s of both) {
    const half=group(coat); half.scale.x=s;
    const dye=s<0?P.ochre:P.blue;
    plate(half,dye,[[0,-3],[10,-7],[13,24],[0,21]],6,2,.34);
    for(let i=0;i<3;i++) {
      const flap=group(half,3+i*4,0,8-i*3);
      flap.rotation.z=.14+i*.14;
      plate(flap,i%2?P.slate:dye,[[-3,2],[4,2],[4,-13],[1,-12],[0,-18-i*4]],0,1);
      handBell(flap,0,-17-i*4,0,.27);
    }
    const cap=group(head); cap.scale.x=s;
    const y=12+s*fit*3;
    loft(cap,dye,[[4,6,6,4],[9,7,6,6],[y+2,6,5,8],[y+4,3,3,10]],.96,.06);
    cord(cap,dye,[[9,y,0],[14,y,0],[17,y-5,1],[17,y-9,1]],2.5);
    handBell(cap,17,y-8,1,.54);
    // A short guard and a tapering double bevel give each knife an edge at play size.
    const blade=s<0?left:right;
    rod(blade,P.boot,[0,-7,0],[0,6,0],1.2);
    egg(blade,P.brass,0,-7,0,1.84);
    box(blade,P.brass,0,5,0,12,1.7,2,.61);
    plate(blade,P.nickel,[[-2.4,6],[-1.8,27],[0,39],[2.3,24],[2.6,6]],-.69,1.38);
    rod(blade,P.wax,[-2.32,6,1.13],[-1.64,27,1.13],.55,.29);
    plate(blade,P.edge,[[-2.4,6],[-1.8,27],[0,39],[0,6]],.73,.4);
  }
  loft(coat,P.boot,[[-1,11,10],[3,11,10]],.9);
  for(let j=0;j<15;j++) {
    const t=j*2*Math.PI/15;
    egg(coat,j%2?P.linen:P.bone,11*Math.sin(t),26-2*Math.cos(t),8*Math.cos(t),2.15,4.3,3,.4*Math.sin(t));
  }
  egg(head,P.hair,0,0,0,8.4,10,7);
  plate(head,P.wax,[[-9,6],[-5,9],[1,8],[7,10],[9,4],[7,-5],[4,-10],[1,-8],[-1,-11],[-4,-9],[-5,-6],[-8,-7]],3,4,.41);
  for(const s of both) {
    plate(head,s<0?P.ochre:P.slate,[[s*1,3],[s*5,8],[s*7,2],[s*4,-4]],7.46,.31);
    egg(head,P.tyre,s*4,1,8.1,2.61,1.59,.57,.33*s);
    egg(head,P.bone,s*4,1,8.6,.48);
  }
  plate(head,P.tyre,[[-6,-2],[-2,-4],[2,-4],[6,-2],[4,-5],[0,-7],[-4,-5]],7.58,.42);
  egg(head,P.bronze,0,-1,8.6,1.7,1.32,1.66);
}

// The critic is the Mummers' tallest: a mourner's coat, a stovepipe hat, a mask
// that is nearly all nose, and a pencil as long as he is wide awake.
export function critic(coat:Group, head:Group, pencil:Group, book:Group) {
  loft(coat,P.tyre,[[-10,12,9],[3,8,7],[15,8,7],[25,12,7],[31,6,5],[38,3,4]],.88,.035);
  for(const s of both) {
    const side=group(coat); side.scale.x=s;
    // Tails to the calf, lined in the troupe's yellow.
    plate(side,P.ochre,[[1,-6],[11,-4],[15,-41],[8,-46],[4,-30]],-7.5,.8,.2);
    plate(side,P.tyre,[[1,-4],[12,-2],[17,-42],[9,-48],[4,-30]],-8.6,.9,.3);
    plate(side,P.asphalt,[[0,9],[7,26],[12,28],[9,12],[2,2]],6.4,.9,.24);
    plate(side,P.linen,[[0,28],[5,35],[8,31],[3,25]],6.6,.8,.2);
  }
  plate(coat,P.linen,[[-4,27],[4,27],[2,8],[-2,8]],5.9,.6,.2);
  for(const s of both) plate(coat,P.ochre,[[0,27],[s*7,31],[s*7,23]],7.6,1,.24);
  for(let i=0;i<3;i++) egg(coat,P.brass,0,20-5*i,7.1,.82);
  egg(head,P.hair,0,0,-1,7.6,9.6,6.6);
  plate(head,P.wax,[[-7,8],[7,8],[7.4,0],[4,-6],[0,-8],[-4,-6],[-7.4,0]],3.4,3.4,.4);
  // The nose starts between the eyes and ends well into somebody else's business.
  cord(head,P.wax,[[0,3,7],[0,1,12],[0,-3,18],[0,-8,22]],2.2);
  egg(head,P.lip,0,-8.5,22.4,1.7,1.7,1.7);
  for(const s of both) {
    egg(head,P.tyre,s*3.7,3.4,7.4,2.5,1.5,.6,-.34*s);
    egg(head,P.bone,s*3.7,3.2,8,.5);
    rod(head,P.tyre,[s*1.4,7.2,7.6],[s*6.8,5.4,7.4],.62,.4);
  }
  rod(head,P.tyre,[-2.6,-5.4,7.4],[2.6,-5,7.4],.5);
  loft(head,P.tyre,[[8.4,12,12],[9.8,12.4,12.4]],.95);
  loft(head,P.tyre,[[9,7.6,7.6],[18,7.2,7.2],[30,8.4,8.4],[31,8.2,8.2]],.95,.02);
  loft(head,P.ochre,[[10,7.9,7.9],[13.4,7.8,7.8]],.95);
  plate(head,P.linen,[[5,12],[11,15],[9,20],[4,17]],6.2,.5,.12);
  // A pencil a yard and a half long, sharpened often and used on everybody.
  rod(pencil,P.sulphur,[0,-34,0],[0,34,0],2.6,2.6,6);
  rod(pencil,P.wax,[0,34,0],[0,43,0],2.6,.9,6);
  rod(pencil,P.tyre,[0,43,0],[0,47,0],.9,.1,6);
  rod(pencil,P.nickel,[0,-38,0],[0,-34,0],2.9);
  rod(pencil,P.lip,[0,-43,0],[0,-38,0],2.5);
  // The notebook, open at a page with nothing nice on it.
  const page=group(book,0,5,2); page.rotation.z=.18;
  box(page,P.boot,0,0,-1,16,20,1.6,.4);
  box(page,P.linen,0,0,.1,14,18,1.1,.3);
  for(let i=0;i<5;i++) rod(page,P.slate,[-5,6-3*i,.9],[i%2?2:5,6-3*i,.9],.34);
  cord(page,P.lip,[[-5,-6,1],[5,6,1]],.62,false);
}

export function seer(coat:Group, head:Group, glaive:Group) {
  loft(coat,P.dusk,[[-9,9,7],[4,7,6],[15,6.5,6],[25,10,6],[31,6,5],[40,3,4]],.89,.03);
  for(const s of both) {
    const fold=group(coat,s*5,0,-2);
    hanging(fold,P.blue,6,13,-45,-3,1,1.48,8+s*6);
    const side=group(coat); side.scale.x=s;
    plate(side,P.pewter,[[3,18],[6,33],[16,40],[10,21],[0,6]],5,1.7,.25);
    rod(side,P.brass,[0,6,7],[10,21,7],.53);
    cord(side,P.iron,[[6,30,4],[10,21,6],[7,1,6],[10,-15,6],[17,-32,1]],.72);
  }
  hanging(coat,P.stone,5,8,-30,6,1,.82,2);
  for (let i=0;i<4;i++) loft(coat,i===2?P.brass:P.iron,[[i*2,8,7],[i*2+1.5,8.3,7.4]],.83);
  // The bone face has no mouth. A long seam falls from the high sockets.
  loft(head,P.iron,[[-13,2,3],[-4,6,6],[10,7,7],[15,5,6],[18,2,3,0,-3]],.83);
  loft(head,P.wax,[[-16,.65,1.4,0,6],[-11,3.6,2.7,0,5],[-2,5.6,4,0,4],[9,7.4,4.4,0,4],[14,7,4,0,4],[16,3.4,3,0,4]],.76);
  rod(head,P.linen,[0,7,8.3],[0,-15,7.4],.62,.22);
  for(const s of both) {
    egg(head,P.tyre,s*3.51,9.65,8.3,2.62,1.26,.67,s*.27);
    egg(head,P.flare,s*3.51,9.6,8.91,.46,.31,.21);
    rod(head,P.brass,[s*7,8,5],[s*8,-7,4],.73,.28);
    ring(head,P.brass,s*8,-9,4,1.8,.38);
  }
  rod(glaive,P.iron,[0,-48,0],[0,27,0],1.38);
  rod(glaive,P.nickel,[0,-48,0],[0,-54,0],1.95,.11);
  for(const y of [-47,-31,-22,-6,5,16,19,22]) ring(glaive,P.brass,0,y,0,1.52,.47,true);
  plate(glaive,P.steel,[[-2,21],[-6,41],[-5,55],[3,76],[1,54],[4,43],[2,21]],-1,2);
  plate(glaive,P.edge,[[-2,21],[-6,41],[-5,55],[3,76],[-1,53],[-1,35]],1.06,.31);
  cord(glaive,P.wax,[[-2,21,1.29],[-6,41,1.29],[-5,55,1.29],[3,76,1.29]],.42,false);
  rod(glaive,P.brass,[1,22,1.37],[0,54,1.37],.67,.19);
}
