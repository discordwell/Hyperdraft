import type { Group } from 'three';
import { join } from './limbs.ts';
import { both, box, cord, egg, group, loft, plate, ring, rod, v, type Pt } from './materials.ts';
import { P } from './palette.ts';
import type { Move, Steps } from './poses.ts';
import { wheel } from './props.ts';

// The Walking Cathedral. An old wheel in its own pointed niche, votive
// lamps on the sill, two banks of organ pipes climbing behind the eaves.
function chapel(house:Group) {
  loft(house,P.iron,[[-7,16,9],[-3,25,15],[1,27,16],[5,26,16]],.45);
  for(const y of [-2,3,34]) box(house,P.bronze,0,y,0,54,2,33,.61);
  plate(house,P.stone,[[-22,4],[-22,33],[0,58],[22,33],[22,4]],-14,28,.65);
  plate(house,P.deep,[[-13,6],[-13,29],[0,45],[13,29],[13,6]],14.5,1);
  for (const s of both) {
    const half=group(house); half.scale.x=s;
    plate(half,P.blue,[[-.1,56],[25,34],[26,38],[0,63]],-17,34,.41);
    rod(half,P.nickel,[0,62,17],[26,38,17],1.5);
    for(let j=0;j<5;j++) rod(half,P.iron,[0,62,13-j*6],[25,39,13-j*6],1.18);
    for(const x of [13,15]) {
      rod(half,P.rubbed,[x,5,16],[x,29,16],1.24);
      cord(half,P.brass,[[x,29,16],[x-3,36,16],[0,33+x,16]],1.12);
    }
    box(half,P.iron,20,18,14,7,29,7,.81);
    for (const y of [7,27,32]) box(half,P.bronze,20,y,14,9,2.2,9,.6);
    rod(half,P.steel,[20,32,14],[20,49,14],4.6,.31,5);
    for(let j=0;j<4;j++) {
      const pipe=group(half,25+j*2.2,0,-10+j*5.8);
      const y=59-2*j*j;
      rod(pipe,P.nickel,[0,3,0],[0,y,0],2.43);
      for(const h of [7,16,y-1]) rod(pipe,P.brass,[0,h-1,0],[0,h,0],2.75);
      box(pipe,P.deep,0,y-5,2,3,3.2,.91);
    }
    for(let i=0;i<3;i++) {
      const x=4+i*3.3,y=i%2?11:13;
      rod(half,P.linen,[x,6,17],[x,y,17],1.03);
      egg(half,P.wick,x,y+1.1,17,.61,1.65,.61);
    }
    cord(half,P.tyre,[[14,1,16],[22,-8,17],[28,-1,11],[25,10,4]],1.41);
    for(let i=0;i<5;i++) egg(half,P.brass,3+5*i,.6,16,.73);
  }
  wheel(house,0,25,18,8.9,P.bone);
  ring(house,P.brass,0,25,17,10.55,.79);
  rod(house,P.iron,[0,55,0],[0,71,0],3.61,.23);
  ring(house,P.bronze,0,62,0,2.55,.74,true);
}

/** How far it tips back as it lifts a leg, radians. */
const TIPS=.09;

export function shrine(base:Group,rank:number) {
  const house=group(base), joints=[house];
  chapel(house);
  const legs=both.flatMap(s=>both.map(d=>{
    const upper=group(base), piston=group(base), foot=group(base);
    joints.push(upper,piston,foot);
    box(upper,P.iron,0,9,0,9,22,10,1.3);
    for(const y of [3,14]) box(upper,P.nickel,0,y,0,10,3,11,.64);
    rod(piston,P.steel,[0,0,-6],[0,0,6],6.8);
    rod(piston,P.bronze,[0,0,6],[0,0,7],4.7);
    rod(piston,P.iron,[0,0,7],[0,0,8],2.7,2.7,6);
    for(const f of both) {
      rod(piston,P.iron,[f*2.56,0,0],[f*2.56,12,0],2.72);
      rod(piston,P.brass,[f*2.56,10,0],[f*2.56,12,0],3.04);
      rod(piston,P.silver,[f*2.56,12,0],[f*2.56,20,0],1.57);
    }
    loft(foot,P.iron,[[0,8,8],[2,8,8],[6,6,7],[9,4,4]],.48);
    for(const f of both) box(foot,P.nickel,f*4,2.5,6,6.4,5,8,.85);
    foot.position.set(s*19-d*6,0,d*11);
    foot.rotation.y=-.42+s*.17;
    return {s,d,foot,upper,piston};
  }));
  const stands=legs.map(({foot})=>foot.position.clone());
  function pose(move:Move,t:number,a=+(move==='attack'),h=+(move==='hit'),_trick:unknown=null,steps:Steps|null=null) {
    const sway=Math.sin(t*1.34+rank), down=move==='defeat';
    // A stride: it tips back over its hind legs, puts the fore pair out, first the near one and then the far, and comes down on them faster than it went up; the hind pair follows.
    const u=steps?steps.at%1:0, on=steps?.by??0, up=u<.62 ? Math.sin(u/.62*Math.PI/2) : 1-((u-.62)/.38)**2, turn=steps&&Math.floor(steps.at)%2 ? -1 : 1;
    const tips=on*up*TIPS, rocks=steps?.rocks??0;
    legs.forEach(({s,d,foot},i)=>{ const fore=s<0, lift=on*(fore ? up*(d===turn ? 13 : 8) : Math.max(0,Math.sin((u-.5)*2*Math.PI))*2*(u>.5 ? 1 : 0)); foot.position.copy(stands[i]!); foot.position.y+=lift; if(fore) foot.position.x-=on*up*5; });
    house.position.set(-19*a+14*h+1.14*sway,down?16:35-6*a-4*h+.82*sway,0);
    house.rotation.set(0,-.24+.11*Math.sin(rank*2.41),down?-.34:.024*sway+.28*a-.21*h-tips+rocks,'ZXY');
    house.updateMatrix();
    for(const {s,d,foot,upper,piston} of legs) {
      const hip=v([s*14,-3,d*9]).applyMatrix4(house.matrix).toArray();
      const ankle:Pt=[foot.position.x,7+foot.position.y,foot.position.z];
      const knee:Pt=[(ankle[0]+hip[0])/2+s*(down?19:9+3*a+3*h),down?10:19+2*d*sway-2*a-h,d*14];
      join(upper,hip,knee); join(piston,knee,ankle);
    }
  }
  return {joints,pose};
}
