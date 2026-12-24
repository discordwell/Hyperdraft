import type { Group } from 'three';
import { both, egg, group, rod, type Pt } from './materials.ts';
import { P, random } from './palette.ts';
import type { Move } from './poses.ts';

// Rows of small burrowing things. A ridged shell rides above a dark belly.
// The two planes of hooked legs frame the mouth, down among the chips.
function grub(g:Group, pale:boolean) {
  const shell=pale?P.aged:P.pewter;
  egg(g,P.shadow,0,8,0,13,6,7);
  for(let i=0;i<4;i++) {
    const x=10-i*5, y=10-Math.abs(i-2)*1.5;
    egg(g,shell,x,y,0,6,6.5,8,.26-.12*i);
    for(const d of both) {
      const knee:Pt=[x-2,9,10*d];
      const foot:Pt=[x-6,1,12*d];
      rod(g,P.ash,[x,6,d*5],knee,1.36,1.14,6);
      rod(g,P.aged,knee,foot,1.17,.47,6);
      rod(g,P.deep,foot,[x-9,0,d*13],.72,.08,6);
    }
  }
  egg(g,P.chalk,-10,8,0,6,6,7,-.32);
  egg(g,P.tyre,-14,5,0,4,4,5);
  for(const s of both) {
    egg(g,P.deep,-12,9,s*5.4,2.32,1.86,1.43);
    egg(g,P.edge,-13,9.6,s*6.37,.72);
    rod(g,P.linen,[-12,6,s*5],[-18,3,s*6],1.69,1.13,6);
    rod(g,P.wax,[-18,3,s*6],[-19,0,s*2],1.21,.09,6);
  }
}

export function heap(base:Group,rank:number,mother:boolean) {
  const r=random(217+rank*319);
  base.scale.x=mother?.81:.72;
  const rows=mother?[6,5,5,4,4,3,2]:[5,4,4,3,2];
  const waves=rows.map((count,i)=>{
    const row=group(base);
    const step=mother?23:26;
    const y=i*(mother?13:11.8);
    for(let j=0;j<count;j++) {
      const x=(j-(count-1)/2)*step+(i?Math.sin(i*1.8)*3:0);
      const bug=group(row,x+4*r(),i?r()*4:0,7*i+6*r());
      bug.rotation.y=.18+r()*.93;
      bug.rotation.z=i?(r()-.46)*.66:0;
      bug.scale.setScalar(.8+.44*r());
      grub(bug,r()>.46);
    }
    if(i>0) {
      // Smaller stragglers tumble down the face of the bank.
      for(let j=0;j<count-1;j++) {
        const bug=group(row,(j-(count-2)/2)*step,-4+r()*5,7*i+17);
        bug.rotation.set(0,.43+r(),r()*.84-.42);
        bug.scale.setScalar(.48+r()*.27);
        grub(bug,true);
      }
    }
    return {row,y};
  });
  if(mother) {
    // Broad overlapping scutes follow the same curve as the little shells.
    // Leave the distended belly visible between the mites climbing over it.
    const top=waves[waves.length-1]!.row;
    const back=group(top,0,1,36);
    back.rotation.z=.17;
    egg(back,P.ash,0,1,0,35,21,17);
    for(let i=0;i<5;i++) {
      const x=13*i-26, y=6-.012*x*x;
      egg(back,i%2?P.aged:P.pewter,x,y,2,13,20,18,-.024*x);
      for(let j=0;j<3;j++) {
        const spot:Pt=[x+2-j*2,y+7-j*5,19];
        egg(back,P.ash,...spot,1.94,2.61,1.12);
        egg(back,P.shadow,spot[0],spot[1],20,.93,1.56,.49);
      }
    }
    for(let j=0;j<3;j++) {
      const larva=group(top,(j-1)*23,-4+15*Math.sin(j*2),54);
      larva.scale.setScalar(.74);
      larva.rotation.set(.32,1.29,.37*(j-1));
      grub(larva,true);
    }
  }
  function pose(move:Move,t:number,a=+(move==='attack'),h=+(move==='hit')) {
    const down=move==='defeat';
    waves.forEach(({row,y},i)=>{
      const f=i/(waves.length-1), wave=Math.sin(t*4.7+i*2.3+rank);
      row.position.set((mother?-17:15)+wave*2.4-a*(19+44*f)+h*(11+28*f),
        y*(down?.26:1-.16*a-.09*h)+f*wave*3+(down&&i?3:0),0);
      row.rotation.z=f*(wave*.054+.18*a-.31*h);
      row.scale.set(down?1.08:1+.18*a-.17*h,down?.52:1+f*.06*wave,1);
    });
  }
  return {joints:waves.map(w=>w.row),pose};
}
