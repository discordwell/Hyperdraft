import { INK as I } from "../skin.tsx";
import { gate, groundAt, lampPost, land, pillar } from "./land.ts";
import { noise, type Raster } from "./voxels.ts";

// Both halls turn the same way as the court. The copy sits against
// quieter dressed stone. A wide landing runs out towards the viewer.
function vault(r: Raster, threshold: number, title: boolean) {
  r.fill(0,0,r.w,r.h,I.slateDeep);
  const span = Math.ceil(r.w/24)+5;
  for (let i=-span;i<=span;i++) {
    const x = i*12, back = Math.floor(i/2)+threshold;
    const focus = x+back*7.5 > 0;
    for (let k=0;k<=Math.ceil(r.h/12);k++) {
      const seed = noise(i,k,6);
      const ink = title && focus ? I.granite : I.slateDeep;
      r.box(x,k*12,back*12,12,12,12,ink,"bed",-(seed%2)-3,seed);
    }
    for (let j=back-1;j>=Math.floor(i/2)-2;j--) {
      const n = noise(i,j,3);
      const light = title ? (focus ? -2 : -8) : -5;
      r.box(x,-12,j*12,12,12,12, title && !focus ? I.slateDeep : j===back-1 ? I.granite : I.slate,"rock",light-n%2,n);
    }
  }
}

// Fractions of the title viewport. Keep the tool inside the two posts
// even at the narrowest design width (1024 by 768).
export const titleHero = { x: .73, y: .846, height: .47 };

export function entrance(w: number, h: number) {
  const r=land(w,h);
  const c = Math.round(w*titleHero.x);
  const marks = [Math.round(w*.49),Math.round(w*.949)].map(a=>groundAt(r,a,17,1));
  for (const {x,z} of marks) r.lamp(x,24,z,43);
  vault(r,16,true);
  const {x,z}=groundAt(r,c,74,1);
  gate(r,x,0,z,2);
  for (const a of [-68,56]) pillar(r,x+a,-16,z-5,112);
  for (const {x,z} of marks) lampPost(r,x,0,z,2);
  return r.contact();
}

export function chamber(w: number, h: number) {
  const r=land(w,h);
  const lamps=[9,w-9].map(u=>groundAt(r,u,50,1));
  for (const {x,z} of lamps) r.lamp(x,23,z,48);
  vault(r,10,false);
  for (const {x,z} of lamps) {
    pillar(r,x-13,0,z+7,h);
    r.box(x-7,0,z-6,13,10,13,I.stone,"rock",-1);
    lampPost(r,x,10,z,1);
  }
  return r.contact();
}
