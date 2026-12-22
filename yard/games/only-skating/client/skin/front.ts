import type { Group } from 'three';
import { hanging } from './armour.ts';
import { dress } from './costume.ts';
import { human } from './heads.ts';
import { both, box, cord, egg, group, loft, plate, ring, rod, type Pt } from './materials.ts';
import { hood } from './orders.ts';
import { P } from './palette.ts';
import { rifle, wheel } from './props.ts';

export function huntsman(coat:Group, head:Group, gun:Group) {
  hood(head,P.fern,false);
  rifle(gun,true);
  loft(coat,P.drab,[[-15,15,10],[-4,12,9],[8,10,8],[22,13,10],[30,9,8],[35,5,6]],.86,.047,3);
  hanging(coat,P.fern,14,26,-32,-8,5,1.34,9);
  loft(coat,P.fern,[[16,16,10],[20,18,12],[26,17,11],[31,10,8]],.97,.064,4);
  for(let i=0;i<15;i++) {
    const t=i*.21, x=17*Math.cos(t), z=11*Math.sin(t);
    loft(coat,i%3?P.drab:P.khaki,[[17-5*Math.sin(t)+2*Math.sin(i*7),.26,.48,x,z+1],[23,2.6,2.71,x,z],[27,2.3,2.56,x*.8,z*.81]],.88,.075);
  }
  loft(coat,P.boot,[[-1,13,10],[3,12,10]],.79);
  // A single loop of old wheels. Each has its own bearing and a slightly
  // different cant, so the pale tyres stay separate against the dark skirt.
  const string=group(coat,4,1,12);
  string.name='string';
  const line:Pt[]=[[-11,0,0],[-10,-10,1],[-5,-18,2],[3,-21,2],[11,-16,1],[13,-7,0],[9,0,-6]];
  cord(string,P.brass,line,.73);
  for(let i=1;i<line.length-1;i++) {
    const hub=wheel(string,...line[i]!,3.94,i%2?P.wax:P.linen);
    hub.rotation.y=.29+Math.sin(4*i)*.42;
  }
}

export function privateer(coat:Group, head:Group, blade:Group, paper:Group, fit:number) {
  dress(coat,'privateer',P.blue,'privateer');
  loft(coat,P.bark,[[-4,12,11],[0,11,11],[4,10,10]],.81,.038);
  for(const s of both) {
    cord(coat,P.bronze,[[s*5,29,9],[s*11,25,10],[s*8,22,11],[s*11,21,11],[s*2,9,10]],.74,false);
    egg(coat,P.linen,s*10,26,8,5.5,3,4);
  }
  loft(coat,P.linen,[[20,2,3,0,9],[26,7,6,0,6],[31,7,7]],.85,.068);
  human(head,'privateer');
  const hat=group(head);
  hat.rotation.z=-.13+fit*.19;
  loft(hat,P.boot,[[3,10,10],[6,9,9],[13,7,8],[14,5,5]],.82,.05);
  loft(hat,P.ochre,[[5,10,10],[8,9,10]],.88,.02);
  egg(hat,P.hide,0,3,0,15,1.29,14);
  plate(hat,P.boot,[[-15,8],[-6,5],[5,4],[16,11],[12,4],[6,2],[-12,3]],6,4,.41);
  ring(head,P.brass,7,-4,1,2.9,.52);
  // A sabre curves back along its spine. The guard encloses the fist.
  rod(blade,P.boot,[0,-7,0],[0,8,0],1.42);
  cord(blade,P.brass,[[1,-7,0],[-6,-6,0],[-8,1,0],[-7,6,0],[-3,7,0],[6,7,0]],1.19);
  egg(blade,P.bronze,0,7,0,7.35,2.54,4.33);
  plate(blade,P.nickel,[[-3,8],[-4,29],[-2,39],[3,48],[12,55],[7,42],[5,31],[3,8]],-1,2);
  plate(blade,P.edge,[[-3,8],[-4,29],[-2,39],[3,48],[12,55],[2,38],[0,29],[0,8]],1.1,.38);
  // A folded licence printed with a double ink stamp. No ribbons or seals.
  plate(paper,P.wax,[[-7,1],[-7,25],[5,26],[10,21],[10,2],[0,0]],0,.47);
  plate(paper,P.linen,[[5,26],[10,21],[5,21]],.51,.28);
  for(let i=0;i<5;i++) box(paper,P.tomb,0,22-i*2.47,.64,i===0?8:i===4?5:11,i? .63:1.3,.25);
  for(const r of [2.46,3.64]) ring(paper,P.iron,4,6,.76,r,.42);
  box(paper,P.iron,4,6,.91,8,1.54,.29,0,.31);
}

export function bought(coat:Group, head:Group) {
  human(head,'bought');
  loft(head,P.slate,[[2,8.5,8.8],[6,8.7,9],[11,6,6,2,-2],[13,2,3,3,-3]],.96,.046);
  loft(head,P.rubber,[[2,8.88,8.97],[5,9.1,9.4]],.97,.013);
  loft(coat,P.slate,[[-8,14,10],[-4,15,11],[4,12,9],[18,14,10],[25,14,9],[32,6,7]],.9,.065,2.41);
  egg(coat,P.rubber,0,26,-6,16,9,9);
  loft(coat,P.rubber,[[-6,15,11],[-2,14,11]],.9,.046);
  for(const s of both) {
    cord(coat,P.linen,[[s*6,28,6],[s*4,24,10],[s*4,17-s,11]],.51);
    box(coat,P.blue,5*s,3,10,10,7,2,1,.15*s);
    egg(coat,P.nickel,5*s,5,11,.69);
  }
}
