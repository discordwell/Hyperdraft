import { INK as I, RUN } from "../skin.tsx";
import { fir, groundAt, heights, house, lampPost, land, sky } from "./land.ts";
import { noise, type Raster } from "./voxels.ts";

// The map is an excavated block of land above the reservoir. Keep the
// shaft near the page's established centre line and step out the front
// corner so both the face and the return are visible beside the nodes.
function shelf(r: Raster, home: boolean) {
  const front = home ? -7 : -4;
  for (let i=-8;i<8;i++) for (let j=front;j<4;j++) {
    const x=i*12, z=j*12;
    const edge = Math.abs(i+.5);
    if (!home && (edge>7 || edge>4 && (j<front+(edge-4) || j>6-edge))) continue;
    const pit = !home && i>=0 && i<3 && j<=-2;
    for (let k=0;k<(home?2:9);k++) {
      if (pit || (k>0 && j>front+3 && edge<6)) continue;
      const y=-12*(k+1), seed=noise(i,j,k);
      const band = Math.min(2, Math.floor(k/3));
      const material=k===0 ? (seed%4 ? I.hill : I.slate) : RUN.shut[band]!;
      r.box(x,y,z,12,12,12,material,k?"bed":"rock",-(seed%3),seed);
      if (k && seed%7===1) {
        for (let n=0;n<3;n++)
          r.box(x+2+n*3,y+2+2*n,z-1,3,2,2,[I.crown,I.bluesilver,I.lakeIron][band]!,"steel");
      }
    }
  }
  if (home) return;
  for (let i=0;i<8;i++) {
    const y=-12*(i+1);
    for (const a of [0,33]) r.box(a,y,-44,3,12,24,I.oak,"grain",-1);
    r.box(0,y,-44,36,2,24,I.wood,"grain");
    r.box(0,y,-18,36,12,6,I.deep,"bed",-3);
    for (const a of [8,17]) r.box(a,y,-44,2,12,2,I.brass,"grain");
    for (let j=0;j<3;j++) r.box(8,y+2+j*4,-45,11,2,2,I.ash,"grain");
    if (i%2===0) r.box(26,y+6,-42,2,4,3,I.lamp,"glass");
  }
}

export function section(home: boolean) {
  const foot=home ? 32 : 88;
  const r=land(288,162,foot);
  // Keep the sky clear above the ridge where the map or rest label sits.
  const distant=land(r.w,r.h);
  sky(distant,true);
  heights(distant,true);
  for (let i=0;i<r.pixels.length;i++) r.pixels[i]=distant.pixels[i]!;
  for (let a=-12;a<r.w+12;a+=12) {
    const {x,z}=groundAt(r,a,-foot,3);
    r.box(x,-10,z,16,10,40,I.lake,"glass",-4,a);
  }
  r.layer();
  const posts = home ? [[-54,-31],[36,-31]] as const : [[-48,-36],[55,-30]] as const;
  for (const [x,z] of posts) r.lamp(x,12,z,32);
  shelf(r,home);
  if (home) {
    for (let i=-1;i<=0;i++) for (let j=-6;j<0;j++)
      r.box(i*12-8,0,j*12-8,12,1,12,I.stone,"rock",-1,i+j);
    house(r,-51,0,-9,4);
  } else {
    house(r,-40,0,-16,2);
    for (let a=0;a<4;a++) r.box(38+a*9,0,7,9,6+a*4,12,I.slate,"rock",0,a);
  }
  for (const side of [-1,1]) for (let i=0;i<3;i++) {
    const x = side*(64+6*i), z=22-14*i;
    fir(r,x,0,z,home ? 4-i : 2, i, -1);
  }
  for (const [x,z] of posts) lampPost(r,x,0,z,home ? 2 : 1);
  return r.contact();
}
