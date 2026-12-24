import type * as T from 'three';
import { P, random } from './palette.ts';
import { both, box, cord, egg, group, loft, plate, ring, rod } from './materials.ts';
import { hanging } from './armour.ts';

export function chain(p:T.Object3D,x:number,y:number,z:number,n:number,r:number) {
  for(let j=0;j<n;j++){
    const link=ring(p,j%6?P.iron:P.bronze,x,y+j*2.11*r,z,r,.29*r);
    link.scale.y=1.41; link.rotation.y=j%2?.21:1.26;
  }
}

// Bell-helmed sentinels carved from the piers. The long sword held at
// rest and the vertical tassets repeat the lines of the organ pipes.
export function sentinels(p:T.Group,beyond:boolean) {
  for(const d of both){
    const g=group(p,d*(beyond?485:586),beyond?-87:-47,0);
    g.scale.setScalar(beyond?1.19:1);
    const s=group(g,0,0,0);
    s.rotation.y=-d*.47;
    box(g,P.deep,0,1,0,197,149,129,3);
    for(const y of [42,61,84]) box(g,P.stone,0,y,0,224,12,163,2);
    // Exposed faces have worn through to a lighter ash stone. The recessed
    // collar and the joints are blackened all the way up to the bell.
    loft(s,P.chalk,[[86,82,66],[176,58,58],[238,54,40],[322,93,65],[348,64,42]],.7,.032);
    loft(s,P.linen,[[338,57,49],[350,62,54],[356,45,42],[408,36,39],[431,25,30],[438,2,2]],.82);
    for(const y of [344,353,403]) rod(s,y===353?P.deep:P.pewter,[0,y,0],[0,y+4,0],y>380?40:61);
    for(let i=-4;i<=4;i++){
      const a=i*.3;
      rod(s,P.chalk,[43*Math.sin(a),357,42*Math.cos(a)],[36*Math.sin(a),404,39*Math.cos(a)],2,1);
    }
    for(const a of both) {
      for(let i=0;i<4;i++){
        const h=250+i*20;
        rod(s,P.slate,[0,h,53],[a*(47+i*9),h+17,34],6.5,10,6);
        box(s,P.iron,a*(15+12*i),175,53-i*5,9,167-6*i,11,1,.06*a);
      }
      plate(s,P.chalk,[[68*a,346],[94*a,331],[106*a,263],[74*a,281]],-19,64,3);
      rod(s,P.chalk,[a*85,309,15],[a*78,232,55],24,18,7);
      rod(s,P.linen,[a*78,232,55],[a*11,262,88],22,16,7);
      box(s,P.iron,13*a,262,87,33,37,38,5);
      for(let j=0;j<4;j++)box(s,P.linen,12*a,249+j*9,106,23,6,9,1);
    }
    box(s,P.brass,0,224,91,134,12,24,2);
    rod(s,P.iron,[0,189,91],[0,296,91],9);
    plate(s,P.steel,[[-19,217],[0,85],[19,217]],83,14,1);
    rod(s,P.iron,[0,100,99],[0,220,99],1,4);
    for(let i=0;i<9;i++){
      const x=d*(111+i*27),h=312+(i%5)*52;
      rod(g,P.iron,[x,-120,-84],[x,h,-84],12);
      rod(g,P.bronze,[x,h-21,-84],[x,h-13,-84],14);
      box(g,P.deep,x,h-65,-73,11,41,2);
    }
    for(let j=0;j<3;j++){
      const x=-d*118-j*d*15;
      cord(g,P.stone,[[d*51,201,-102],[x,329,-102],[x-d*86,386+j*19,-102],[x-d*289,590+j*22,-102]],17-j*3);
    }
    const flag=group(g,d*-153,363,-14);
    rod(flag,P.bronze,[-47,1,0],[47,1,0],4);
    hanging(flag,P.dusk,34,0,-208,beyond?18:5,beyond?71:29,.83,-36*d);
    chain(g,-d*206,276,11,19,9);
    for(const k of both)rod(g,P.bronze,[-206*d,276,11],[-206*d+k*26,216,11],2);
    loft(group(g,-206*d,180,11),P.scrap,[[0,9,9],[19,28,28],[33,31,31],[36,12,12],[49,8,8]]);
    for(let i=-2;i<=2;i++)box(g,P.wick,-206*d+i*7,206,39,3,9,4);
  }
}

export function batteries(p:T.Group,beyond:boolean) {
  const r=random(963);
  for(const sign of both) {
    const g=group(p,sign*(beyond?664:733),sign>0?25:67,9);
    g.name='future:tracked-battery';
    g.scale.setScalar(beyond?1.22:1);
    box(g,P.shadow,0,11,77,318,72,58,24);
    for(let j=-4;j<=4;j++){
      const x=j*33;
      rod(g,P.iron,[x,10,91],[x,10,111],16);
      ring(g,P.steel,x,10,112,12,3.5);
    }
    for(let j=-7;j<=7;j++)box(g,P.scrap,j*19,44,90,14,7,53);
    for(const d of both){
      cord(g,P.deep,[[d*72,115,84],[d*135,72,98],[d*156,67,92],[d*142,22,87]],5);
      rod(g,P.ion,[d*72,115,82],[d*72,115,93],5);
      rod(g,P.ion,[d*133,71,95],[d*136,68,98],6);
      box(g,P.steel,d*143,17,109,5,22,5);
    }
    box(g,P.deep,0,58,0,254,167,153);
    for(let i=0;i<3;i++){
      const tube=group(g,sign*(i*74-88),113+i*19,i*49-41);
      tube.rotation.z=-sign*(.24+i*.069+sign*.06);
      const reach=258+i*42;
      rod(tube,P.iron,[0,0,0],[-sign*reach,0,0],24,14,12);
      for(const a of [28,42,56,70,84,98,112,279,reach-22,reach-13,reach]){
        rod(tube,a===279?P.bronze:P.steel,[-sign*a,0,0],[-sign*(a+8),0,0],a<140?33:20);
      }
      box(tube,P.stone,0,0,0,107,98,81,6);
      for(let j=0;j<4;j++)box(tube,P.deep,25-j*14,0,41,9,62,9,1);
      if(beyond && i===1 && sign<0) for(let j=0;j<43;j++) {
        rod(tube,j%7?P.flare:P.ice,[-sign*(reach+9),0,0],[-sign*(reach+12+r()**3*127),r()*50-25,0],2,.04);
      }
    }
    for(let i=0;i<4;i++) {
      const x=sign*(98+i*34);
      rod(g,P.iron,[x,-11,-115],[x,326+r()*143,-115],11,5);
      cord(g,P.shadow,[[x,368,-115],[x+sign*36,276,-115],[x+sign*161,246,-115],[x+sign*393,374,-115]],2);
    }
  }
}
