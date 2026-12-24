import type { Group } from 'three';
import { hanging } from './armour.ts';
import { both, cord, egg, group, loft, plate, ring, rod } from './materials.ts';
import { P } from './palette.ts';

// Whoever of the Deep End wears a mask and has no body out of a file yet.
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
