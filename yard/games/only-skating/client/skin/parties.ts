import * as T from 'three';
import { gauntlet, harness, sabaton } from './armour.ts';
import { batches } from './batches.ts';
import { skeletalLimb } from './bones.ts';
import { changes } from './changes.ts';
import { bought, huntsman, privateer } from './front.ts';
import { boot, hand, join, limb } from './limbs.ts';
import { seer } from './masks.ts';
import { both, box, finish, group, loft, v, weather, type Pt } from './materials.ts';
import { officer, sister, wright } from './orders.ts';
import { P, type Step } from './palette.ts';
import { bent, blend, treads, type Does, type Move, type Steps } from './poses.ts';
import { board, pipe } from './props.ts';
import { shrine } from './shrine.ts';

const cloth = {
  provost:P.velvet, marshal:P.velvet, sister:P.silk, wright:P.stone, bought:P.slate,
  privateer:P.blue, huntsman:P.fern, seer:P.dusk,
};
type Person = keyof typeof cloth;
type Party = Person | 'shrine_walker';
export function isParty(name:string): name is Party {
  return Object.hasOwn(cloth,name) || name==='shrine_walker';
}

export function partyRig(key:string, id:Party, rank:number, step:Step) {
  const root=new T.Group(), base=group(root);
  root.name=key;
  const {joints,pose}=id==='shrine_walker' ? shrine(base,rank) : person(base,id,rank);
  const animate=(t:number,a:number,h:number)=>pose('idle',t,a,h);
  animate(0,0,0);
  weather(base);
  if(step==='beyond') finish(root,0,step);
  batches(base,joints,true);
  // Portrait heights, like the Theatre's, include the whole resting silhouette.
  const rest=new T.Box3().setFromObject(base,true);
  const scale=1/(rest.max.y-rest.min.y);
  base.scale.multiplyScalar(scale);
  base.position.y=-.5-scale*rest.min.y;
  return {root,pose,animate};
}

// Each hand target is a grip in the picture plane and an angle in radians.
// Both hands of the hunter follow points on one gun, even through recoil.
type Stance = [near:Pt, far:Pt];
function stance(id:Person, k:number, h:number, breath:number, fit:number): Stance {
  switch(id) {
    case 'marshal':
    case 'provost':
      return [[-21-31*k+24*h,57+13*k+14*h,-.68+.73*k-1.05*h+fit*.14],
        [14-16*k+23*h,43+22*k+13*h,-.18-.91*h]];
    case 'sister':
      return [[-21-24*k+12*h,45+8*k+3*h,.3+1.25*k-.29*h],[13-19*k-2*h,45+10*k-3*h,.03+.24*k-.12*h]];
    case 'wright':
      return [[-21-23*k+11*h,53+2*k+5*h,.14+1.36*k-.23*h],
        [16-15*k+4*h,56+8*k+13*h,.065+.08*breath+.65*k-.26*h-.11*fit]];
    case 'bought':
      return [[-26-25*k+14*h,58+12*k+19*h,-.83-.53*k-.94*h],[23-38*k+19*h,64-8*k+2*h,.63-1.7*k+.55*h]];
    case 'privateer':
      return [[-21-25*k+22*h,47+6*k+16*h,.51+1.21*k-1.19*h],[17-4*k+19*h,69-2*k-12*h,-.12+.24*breath-.67*k-.81*h]];
    case 'huntsman': {
      const angle=.75+.87*k-.48*h;
      const x=-1-19*k+17*h,y=54+14*k-7*h;
      return [[x-24*Math.sin(angle),y+24*Math.cos(angle),angle],[x,y,angle]];
    }
    case 'seer':
      return [[-21-15*k+21*h,58-2*k-3*h,.28+1.18*k-.6*h],[12-21*k+16*h,50+9*k+22*h,-.21-.95*h]];
  }
}

// What each draws back for the blow: what is in the near hand over the shoulder or behind the hip, the other out before it.
const drawn:Partial<Record<Person,Stance>>={
  marshal:[[-2,74,-1.2],[2,52,.4]], provost:[[-2,72,-1.2],[2,52,.4]],
  sister:[[-3,76,-.78],[-8,52,.3]], wright:[[-2,78,-.7],[-10,60,.4]],
  bought:[[2,56,-1.9],[34,86,-.5]],
  seer:[[2,76,-.6],[-14,56,.2]],
};

// What an officer's two hands do that is no blow (poses.ts `Does`); a whistle he holds where his mouth is.
const does:Readonly<Record<Does['what'],Stance>>={
  aims:[[-53,70,.09],[17,50,-.5]], whistles:[[-19,46,.98],[0,0,0]], orders:[[-24,64,-1.24],[50,84,0]],
};
// The kick of his pistol: his arm up and back, in the same three.
const KICKS:Pt=[12,13,-.66];
// How much lower and further on he has what he takes hold of her wheels with than what he strikes her with, in the same three.
const LOW:Pt=[-7,-6,.3];
// How he stands over whom his blow has ended: his head down to them, and an officer his pistol.
const OVER={head:.42,pistol:[-38,52,.62] as Pt} as const;

function person(base:T.Group,id:Person,rank:number) {
  const nun=id==='sister', priest=id==='wright', skater=id==='bought',
    thin=id==='seer', hunter=id==='huntsman', chief=id==='marshal';
  const fit=Math.sin(rank*2.41);
  const pistol=chief||id==='provost';
  // Leave a strip of light between adjacent robes and their raised tools.
  if(priest) base.scale.x=.86;
  const body=group(base), coat=group(body), head=group(body), weapon=group(base), other=group(base);
  head.name='crown';
  switch(id) {
    case 'marshal':
    case 'provost': officer(coat,head,weapon,chief,fit); break;
    case 'wright': wright(coat,head,weapon,other); break;
    case 'sister': sister(coat,head,weapon,other); break;
    case 'huntsman': huntsman(coat,head,weapon); break;
    case 'privateer': privateer(coat,head,weapon,other,fit); break;
    case 'bought': bought(coat,head); break;
    case 'seer': seer(coat,head,weapon); break;
  }
  coat.scale.x=(skater?.84:1)*(1+.07*fit);
  const cape=coat.getObjectByName('mantle'), string=coat.getObjectByName('string');
  const deck=skater ? board(base) : null;
  const joints:T.Object3D[]=[body,coat,head,weapon,other];
  const jaws=priest ? weapon.children.filter(part=>part.name==='jaw') : [];
  const blades=jaws.flatMap(jaw=>jaw.children.filter(part=>part.name==='blade'));
  joints.push(...jaws,...blades);
  weapon.name='weapon';
  // The grip of it runs up through his hand, and its mouth ends it where he strikes with it too.
  if(pistol) {
    const muzzle=group(weapon,-27,6.6,0); muzzle.name='muzzle';
    // What is no joint is made one with what it hangs on, and an empty mark was gone with that: the flash hung before his hips.
    joints.push(muzzle);
    // His whistle, in his hand for as long as it is at his mouth, from the lips to the palm.
    const held=pipe(group(other,0,3,0)); held.scale.setScalar(1.7); held.rotation.x=-1.1;
  }
  if(string) joints.push(string);
  if(cape) joints.push(cape);
  if(deck) joints.push(deck);
  const sides=both.map(s=>{
    const r=thin?3.23:skater?3.98:4.58;
    const dye=cloth[id];
    function part(arm:boolean, lower:boolean) {
      if(nun) {
        const g=harness(base,arm,lower);
        g.scale.x=g.scale.z=.63;
        return g;
      }
      if(priest && lower) return skeletalLimb(base,arm,lower,false);
      const g=limb(base,arm?dye:lower&&!skater?P.boot:P.asphalt,r*(arm?.93:1)*(lower?.89:1),arm,lower);
      if(priest && arm) loft(g,P.stone,[[0,6,6],[12,7,7],[22,9,9]],.86,.071,2);
      if(skater && !arm && lower) box(g,P.rubber,0,2,4,8,8,4,1.41);
      return g;
    }
    const leg=part(false,false), shin=part(false,true), sleeve=part(true,false), fore=part(true,true);
    const fist=group(base), shoe=group(base);
    if(nun) {
      gauntlet(fist); fist.scale.setScalar(.79);
      sabaton(shoe); shoe.scale.setScalar(.74);
    } else {
      hand(fist,priest?P.brass:skater?P.skin:thin?P.linen:P.boot,skater||thin&&s>0,priest?1.55:thin?.91:1.15);
      boot(shoe,skater,priest,skater);
      shoe.scale.set(thin?.72:.91,1,thin?.76:.9);
    }
    joints.push(leg,shin,sleeve,fore,fist,shoe);
    shoe.name='shoe'+s;
    return {s,leg,shin,sleeve,fore,fist,shoe};
  });
  const debt=skater?changes(base,head,sides,['flip','hands']):undefined;
  if(debt) joints.push(...debt.joints);

  function pose(move:Move,t:number,a=+(move==='attack'),h=+(move==='hit'),_trick:unknown=null,steps:Steps|null=null) {
    const down=move==='defeat', k=move==='recover'?.22:bent(a);
    const act=steps?.does, acts=(what:Does['what'])=>act?.what===what ? act.by : 0;
    const aims=acts('aims'), whistles=acts('whistles'), orders=acts('orders'), kicks=act?.kicks??0;
    const breath=Math.sin(t*1.96+fit);
    const hover=skater?Math.sin(t*2.4)*2.3:0;
    const hips=thin?57:hunter?54:skater?60:chief?53:49;
    const bank=down?(priest?.55:.88):(priest?.18:skater?.13:.04)+.34*k-(nun||priest?.36:.53)*h
      -.05*aims-.13*aims*kicks+whistles*(.46*kicks-.17)-.06*orders;
    const yaw=thin?-.26:priest?-.35:hunter?-.33:-.48;
    const recoil=nun||priest?2:10;
    const pelvis=down?(priest?34:29):hips-7*k-6*h+.47*breath+hover;
    body.position.set(down?-1:-12*k+recoil*h+3*aims*kicks-6*whistles*kicks,pelvis,0);
    body.rotation.set(.06,yaw+.12*fit,bank,'ZXY');
    body.updateMatrix();
    const point=(x:number,y:number,z:number):Pt=>v([x,y,z]).applyMatrix4(body.matrix).toArray();
    coat.scale.y=down?.57:1-(priest?.22:.087)*k-(priest?.18:.091)*h;
    if(cape) {
      cape.rotation.z=down?-.53:-.1+.16*k+.37*h+.04*breath;
      cape.scale.y=down?.78:1-.18*h;
    }
    if(string) string.rotation.z=-bank+.19*breath;
    head.scale.setScalar((thin?.85:skater?.91:.83)*(1-.048*fit));
    head.position.set(0,down?30:thin?42:38,priest?6:3);
    head.rotation.set((down?.64:.065)+.038*breath-.24*h,-.15+fit*.21+1.25*orders-.5*aims,-bank*.57+.087*fit);
    if(deck) {
      // The skateboard keeps its own contact. Both shoes hang clear of the grip.
      deck.scale.setScalar(.94);
      const tilt=-.22*k+.29*h;
      const axle=22*Math.abs(Math.sin(tilt))+4.57*Math.cos(tilt);
      deck.position.set(-10*k+6*h,.94*(axle+3.47),0);
      deck.rotation.set(0,-.16,tilt);
    }
    const resting=():Stance=>stance(id,0,h,breath,fit);
    const [near,far]:Stance=down ? [
      [-32,priest?15:12,pistol?.16:Math.PI/2],
      [hunter?-8:9,nun?30:priest?19:12,nun?0:priest?-Math.PI/2:Math.PI/2]
    ] : act ? resting().map((rest,i)=>blend(rest,does[act.what][i]!,act.by)) as Stance : a<0 && drawn[id] ? resting().map((rest,i)=>blend(rest,drawn[id]![i]!,-a)) as Stance : stance(id,k,h,breath,fit);
    if(aims) {
      near[2]+=((act?.dips??0)-does.aims[0][2])*aims;
      near.forEach((n,i)=>{ near[i]=n+KICKS[i]!*aims*kicks; });
    }
    const over=steps?.over??0;
    if(over>0) {
      head.rotation.x+=OVER.head*over;
      if(pistol) blend([near[0],near[1],near[2]],OVER.pistol,over).forEach((n,i)=>{ near[i]=n; });
    }
    // At her wheels he goes in lower and further than for a blow.
    if(steps?.opens!==undefined && k>0) near.forEach((n,i)=>{ near[i]=n+LOW[i]!*k; });
    // The far hand to his mouth, wherever that is by now.
    if(whistles) {
      head.updateMatrix();
      const mouth=v([-1,-5.5,14]).applyMatrix4(head.matrix).applyMatrix4(body.matrix);
      far[0]+=mouth.x*whistles; far[1]+=mouth.y*whistles;
    }
    if(pistol) other.visible=whistles>.4;
    // Its jaws open about their pin, and its blades go to until their points meet.
    const opens=steps?.opens??0;
    for(const blade of blades) blade.rotation.z=.155*Math.max(0,-opens);
    for(const jaw of jaws) { const open=-jaw.scale.x*.42*Math.max(0,opens); jaw.rotation.z=open; jaw.position.set(28*Math.sin(open),28-28*Math.cos(open),0); }
    for(const {s,leg,shin,sleeve,fore,fist,shoe} of sides) {
      const hip=point(s*5.7,0,0);
      const width=thin?8:skater?13:11;
      const lift=skater?(down?11:18+hover+7*k+9*h+s*(4-5*k)):0;
      const ankle:Pt=[s*(width+6*k)-(skater?10*k-6*h:0),(nun?5.106:4.1)+lift,-s*3];
      const lifts=steps && !deck ? treads(steps,s,ankle) : null;
      const knee=blend(hip,ankle,.51);
      if(lifts) { knee[0]+=lifts[0]; knee[1]+=lifts[1]; }
      knee[0]-=(thin?1:5)+7*k+(skater?7:0);
      knee[2]+=skater?8:4;
      if(down && s>0) {knee[0]-=13; knee[1]=skater?18:7;}
      join(leg,hip,knee); join(shin,knee,ankle);
      shoe.position.set(...ankle);
      shoe.rotation.set(0,skater?.33+s*.43:-.81+s*.29,skater?.29*s-.22*k:0);
      const shoulder=point(s*(thin?8.5:11),24,0);
      const [x,y,angle]=s<0?near:far;
      const target:Pt=[x,y+.69*breath+hover,hunter?17:s<0?10:16];
      const gear=s<0?weapon:other;
      gear.position.set(...target);
      // What he aims lies as he aims it, whichever of his kind he is.
      gear.rotation.z=angle+(down||hunter?0:(.11*fit+.018*breath)*(s<0?1-aims:1));
      if(hunter && s<0) gear.translateY(-17);
      const elbow=blend(shoulder,target,.5);
      elbow[0]+=s*4+(hunter?6:1);
      elbow[1]-=hunter||thin?8:5;
      elbow[2]+=s>0?5:-2;
      // An arm bent up to his mouth has its elbow out beside him and down.
      if(whistles && s>0) { elbow[0]+=9*whistles; elbow[1]-=11*whistles; elbow[2]+=5*whistles; }
      join(sleeve,shoulder,elbow); join(fore,elbow,target);
      fist.position.set(...target); fist.position.z+=1.25;
      fist.rotation.z=gear.rotation.z;
    }
    debt?.update();
  }
  return {joints,pose};
}
