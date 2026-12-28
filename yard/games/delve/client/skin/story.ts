// The three mornings and evenings in the valley and the three act endings.
// These are the six panel keys in art/tables.ts. Keep the same view of the
// hill as the tree comes down, the door goes up and the Tor moves.
import { GROUND, INK as I } from "../skin.tsx";
import { modelOf } from "./cast.ts";
import { fir, groundAt, heights, house, lampPost, land, pillar, sky } from "./land.ts";
import { villager } from "./portraits.ts";
import { cached, noise, type Raster } from "./voxels.ts";

function valley(id: string) {
  const night = id === "intro_night", dusk = id === "intro_dusk";
  const last = id === "the_last_block", rubble = id === "rubble";
  const r = land(240,135);
  sky(r,!night);
  if (dusk) r.fill(0,0,r.w,r.h,I.tile);
  heights(r,!night && !dusk);
  const shade = night ? -5 : dusk ? -3 : -1;
  if (dusk || night) r.lamp(-42,13,23,39);
  if (rubble) r.lamp(24,18,48,37);
  for (let i=-11;i<=10;i++) for (let j=-2;j<=9;j++) {
    const x=12*i, z=12*(j+Math.floor(i/2)), seed=noise(i,j);
    // Leave a square well through the summit.
    const well=x>=0 && x<36 && z>=60 && z<96;
    if (rubble && well) {
      r.box(x,-24,z,12,12,12,I.coal);
      continue;
    }
    const hill = last || rubble ? 0 : Math.max(0, 4-Math.floor(Math.hypot(x-12,z-72)/18));
    for (let k=0;k<=hill;k++) {
      const stone = k<hill ? I.granite : seed%5 ? I.hill : I.stone;
      r.box(x,12*(k-1),z,12,12,12,well && hill && k===hill ? I.basalt : stone,"rock",shade-seed%2,seed+k);
    }
  }
  for (const a of [5,222,238]) {
    const {x,z}=groundAt(r,a,32,1);
    fir(r,x,0,z,4,a,shade);
  }
  return r;
}

function opening(r: Raster, id: string) {
  const day=id==="intro_meadow", night=id==="intro_night";
  if (day) fir(r,-112,0,60,5,1);
  else {
    r.box(-126,0,60,9,6,9,I.bark,"grain");
    r.box(-66,0,-22,32,8,8,I.oak,"grain");
    house(r,-94,0,28,2);
    lampPost(r,-42,0,23);
  }
  modelOf("hero",day ? "empty" : "idle").place(r,-89,0,4,true);
  if (night) {
    modelOf("tor","attack").place(r,43,24,63);
    modelOf("stowe","idle").place(r,4,42,70);
    modelOf("wolf","idle").place(r,-27,18,35);
    modelOf("wolf","attack").place(r,9,3,12);
  } else modelOf("tor","idle").place(r,5,46,72);
}

function summit(r: Raster) {
  for (let i=0;i<15;i++) {
    const x=36+12*(i%4), z=46+12*Math.floor(i/4);
    r.box(x,0,z,11,8+i%3,11,i%3 ? I.granite : I.stone,"rock",0,i);
    if (i%4===1) r.box(x,10,z,9,9,9,I.slate,"bed");
  }
  modelOf("hero","idle").place(r,-50,0,58,true);
  villager("surveyor",true).place(r,-13,10,27);
  lampPost(r,5,0,47);
}

function roof(r: Raster) {
  house(r,-61,0,42,3);
  modelOf("hero","idle").place(r,-33,54,51,true);
  for (const [i,who] of ["smith","surveyor","trader"].entries())
    villager(who,true).place(r,-68+i*40,10,25,i===0);
}

// The stair descends from the lake into the King's Country. The two leaves
// stand open on their hinges, with the farther landing visible beyond.
function door() {
  const r = land(240,135);
  r.fill(0,0,r.w,r.h,GROUND.hall.sky);
  for (let i=-6;i<=6;i++) {
    const {x,z}=groundAt(r,120+i*18,53,1);
    pillar(r,x,0,z,96);
    r.box(x,0,z-3,12,6,3,I.rootsMetal,"steel");
  }
  r.layer();
  for (let a=-15;a<260;a+=12) {
    const {x,z}=groundAt(r,a,35,1);
    r.box(x-32,-36,z-92,24,12,176,I.lake,"glass",-3,a);
  }
  r.layer();
  for (const x of [-108,0]) {
    r.lamp(x+6,25,29,42);
    pillar(r,x,0,40,78);
    for (let k=0;k<6;k++)
      r.box(x+(x<0?-6:12),12*k,6,6,12,40,I.oak,"grain",-1,k);
    lampPost(r,x+6,0,29,2);
  }
  for (let i=0;i<10;i++) {
    const x=-108+12*i;
    r.box(x,72,40,12,13,18,I.ice,"rock",-3,i);
    r.box(x,0,35,12,5,24,I.tile,"bed");
    for (let j=1;j<=9;j++) r.box(x,4-2*j,51+8*j,12,3,8,I.tile,"bed",-j);
  }
  for (let i=0;i<9;i++) r.box(-96,-3*i,28-i*7,96,5,7,I.slate,"bed",-2,i);
  modelOf("hero","idle").place(r,-68,-4,17,true);
  return r;
}

export const panel = cached(6, id => {
  if (id === "the_door") return door().contact();
  const r=valley(id);
  if (id==="rubble") summit(r);
  else if (id==="the_last_block") roof(r);
  else opening(r,id);
  return r.contact();
});
