// The Ravine Climber (2026-12-24, as asked: "Ravine Climber hangs on the wall it climbs, if its rule and its place allow
// it"). In the Works it stands on the blocks as the others do and has no wall behind it, so it brings its climb with it:
// long and thin, up on the points of its feet, both arms over its head and an iron hook on each.

import { INK as I } from "../skin.tsx";
import { about, over, shut, type Body } from "./joints.ts";

export const climber: Body = (m, s) => {
  const hip = Math.max(2, (s.down ? 2 : 13)-s.low), neck = hip+22, b = m.add.bind(m), grabs = s.doing === "grab", lies = over(s), hit = Math.max(0, Math.min(1, -s.tilt/12));
  [2, 8].forEach((x, i) => about(m, x+1.5,hip, (i ? -s.stride : s.stride)+(i ? -10 : 8), () => {
    b(I.furPale, x,hip*.45,1+i*4, 3.4,hip*.6,4, "hide", -i); b(I.slate, x+.6,2,2+i*4, 2.4,hip*.5,3, "hide"); b(I.iron, x-3,0,1+i*4, 6,2.4,4, "steel");
  }));
  about(m, 7,hip, s.tilt, () => {
    // Plates down its back, each under the last.
    for (let i = 0; i < 5; i++) { b(I.furPale, 3+i*.8,hip-2+i*4.8,0, 9+i*.2,5.6,9, "hide", i%2 ? -2 : 0); b(I.slate, 11+i*.7,hip+i*5,1, 4,3.4,6, "leaf"); }
    b(I.furPale, -1,neck-3,-1, 19,6,11, "hide", 1);
    // Small hands before its chest.
    for (const [x, y] of [[-1,neck-13],[0,neck-17]] as const) b(I.slate, x-3,y,-2, 7,2,3, "hide");
    m.joint(-5+s.reach,neck-8+s.rise,-5, () => about(m, 6,3, s.nod-s.tilt*.6, () => {
      b(I.deep, 0,0,0, 11,8,9, "hide"); b(I.deep, 2,8,1, 8,2,7, "hide", 1);
      for (const x of [1,6]) { if (shut(s)) b(I.key, x,5,-1, 3,1,1); else b(I.gold, x,4,-1, 3,3,1, "glass"); b(I.jade, x+.5,-3,-1, 2,4,2); }
    }));
    const arm = (x: number, z: number, up: number, near: boolean) => about(m, x+1.5,neck+1, up, () => {
      b(I.furPale, x,neck-11,z, 4,12,4.6, "hide", near ? 0 : -3); b(I.slate, x-.6,neck-13,z-.4, 5.2,4,5.6, "hide");
      about(m, x+2,neck-11, near ? (grabs ? 64 : 10)*(hit-1) : 14, () => {
        b(I.furPale, x+.4,neck-22,z+.4, 3.2,11,3.6, "hide", near ? 0 : -3);
        // The hook: a shank, and its point back towards her.
        b(I.iron, x-.6,neck-28,z, 4,7,4, "steel"); b(I.iron, x-.6,neck-31,z, 11,4,4, "steel"); b(I.rime, x+8,neck-28,z+.4, 3,6,3, "steel");
      });
    });
    arm(15,5, 172-hit*20+14*lies, false);
    // The near one comes for her. As it is out to grab her it is straight up and over its own head, the hook hanging there: it clears the back of one that stands in front (2026-12-22).
    arm(1,-1, (grabs ? 196 : 168)*(1-hit)+(70+s.arm)*hit+14*lies, true);
  });
};
