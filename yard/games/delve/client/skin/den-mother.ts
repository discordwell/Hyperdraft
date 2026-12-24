// The Den Mother (2026-12-24, as asked: "Den Mother against the wolf"). She was a wolf with a collar. She stands before her
// den, low in front and high behind: a ruff round her neck, her tail carried over her back, old scars on her flank. Her
// hackles rise while she will snap back at what hits her (../foe-looks.ts `bristles`).

import { INK as I } from "../skin.tsx";
import { about, legAt, shut, type Body } from "./joints.ts";

export const denMother: Body = (m, s) => {
  // `flat`: how far she is down on the ground, her legs out from under her.
  const b = m.add.bind(m), ready = s.doing === "bristles", low = s.down ? 7 : s.low, flat = Math.max(0, Math.min(1, (low-4)/3)), hip = 14-low*.6-flat*3, stride = s.down ? 84 : s.stride;
  // Haunches: the highest of her, and what throws her forward.
  for (const z of [0, 7]) legAt(m, s, z ? "far hind" : "hind", 21,hip, (z ? .7+.3*flat : 1)*-stride, (up) => {
    b(I.furDeep, 17,hip-6,z-1, 8,10,5, "hide", z ? -3 : 1); b(I.furDeep, 20,2+up,z, 4,hip-5-up,4, "hide", z ? -4 : -1); b(I.ash, 17,up,z-.6, 7,2.6,5, "hide", z ? -3 : 0);
  });
  about(m, 21,hip, s.tilt*(ready ? .3 : .8)-13*(1-flat), () => {
    b(I.furDeep, 4,hip-5,0, 20,12,10, "hide"); b(I.ash, 5,hip-6.4,.6, 17,2.4,8.6, "hide", -2); b(I.furDeep, 14,hip+5,.6, 11,4,9, "hide", 1);
    // Old scars on her flank.
    for (const [x, y] of [[9,hip],[12,hip+1.4],[15,hip+.6]] as const) b(I.ash, x,y,-.6, 1,4.6,.8);
    // Her front legs are set wide, and dig in.
    for (const z of [-1, 8]) legAt(m, s, z < 0 ? "front" : "far front", 4,hip-3, (z < 0 ? 1 : -.7-.3*flat)*stride+12*(1-flat), (up) => { b(I.furDeep, 1,hip-13+up,z, 6,11-up,4.4, "hide", z < 0 ? 0 : -4); b(I.ash, -3,hip-15+up,z-.6, 9,3,5.4, "hide", z < 0 ? 0 : -3); for (const x of [-3,-.4,2.2]) b(I.rime, x-1,hip-15+up,z-1, 1.6,1.8,1); });
    // The ruff: long fur round her neck, in tufts that stand out over one another.
    b(I.mane, -1,hip-6,-.6, 9,18,11.4, "hide");
    for (const [y, long, z] of [[8,4,2],[3,6,-.4],[-3,7,-1.6],[-8,6,-.6]] as const) { b(I.ash, -4-(y < 0 ? 1 : 0),hip+y,z, 5,long,12-z*2, "hide", y%2 ? 1 : 0); b(I.mane, 2,hip+y-1.6,z-1, 4,long-1,2, "hide", 1); }
    // Her hackles, from her brow to her tail. As she bristles they stand up apart, in points that lean back.
    for (let i = 0; i < 6; i++) { const x = i*3.7, y = hip+6+(i < 2 ? 4 : 0);
      if (!ready) { const up = 4-Math.abs(i-1.4)*.9; b(I.mane, x,y,2.6, 3.8,up,5, "hide", i%2); b(I.ash, x+.8,y+up,3.2, 2.2,1.6,3.6, "hide"); continue; }
      const up = [7,11,13,11,9,7][i]!; about(m, x+1.5,y, i*7-4, () => { b(I.mane, x-.4,y-1,1.8, 3.4,up*.4+1,6, "hide", i%2); b(I.mane, x+.2,y+up*.4,2.6, 2.4,up*.35,4, "hide", 1); b(I.ash, x+.6,y+up*.75,3.4, 1.8,up*.4,2.6, "hide"); });
    }
    // Her tail: a sickle of fur, carried up over her back, and along the ground behind her once she is down.
    about(m, 24,hip+5, ready ? 16 : 6-s.tilt*.4+84*flat, () => {
      for (const [x, y, w, h, d, fur, light, out, on] of [[23,1,5,6,4,I.furDeep,0,0,0],[25,5,6,7,5.4,I.furDeep,1,-1,0],[24.4,11,7.4,6,6.6,I.furDeep,0,-1,0],[21.6,15.6,7.6,5,7,I.ash,-1,2,1],[17,17.6,6.4,4.4,6,I.ash,0,7,3],[13.6,17,4.4,3.4,4.4,I.ash,1,11,7]] as const) b(fur, x+out*flat,hip+y+on*flat,4.6-d/2, w,h,d, "hide", light);
    });
    m.joint(-12+s.reach,hip-3+s.rise-(ready ? 2 : 0),-.4, () => about(m, 10,4, s.nod+(ready ? 6 : 0), () => {
      const jaw = Math.max(s.jaw, ready ? 6 : 0);
      b(I.furDeep, 0,1,-1, 12,10,12, "hide");
      for (const x of [1.6,8]) { if (x > 2 && s.doing === "ear") { b(I.furDeep, x+2,8,2, 5,2.4,4, "hide"); continue; } b(I.furDeep, x,10,1, 4,x < 2 ? 6 : 3.4,4, "hide"); b(I.copper, x+.8,10.4,.2, 2,x < 2 ? 3.6 : 1.8,1); }
      b(I.ash, -6,2,-.4, 9,5,7, "hide"); b(I.coal, -7,5,-1, 3,2.6,5); b(I.mane, -3,6.6,0, 5,1.4,6, "hide");
      b(I.mane, 0,8,-1, 11,2,2.4, "hide", -1);
      for (const x of [1.4,7]) { b(I.key, x,5.6,-1, 3.4,2.4,1.4); if (!shut(s)) b(I.gold, x,5.8,-1.8, 2,2,1, "glass"); }
      // A scar over the eye on our side.
      b(I.ash, 5.4,3,-1, 1.2,8,1);
      b(I.coal, -5,1-jaw*.5,0, 13,1.4+jaw*.5,6.4); about(m, 8,1, jaw*3.4, () => { b(I.ash, -4,-2,-.2, 13,2.6,6.8, "hide", -1); for (const x of [-3.6,-1,2]) b(I.rime, x,.4,-.8, 1.6,2.6,1.4); });
      for (const [x, long] of [[-5,4.4],[-2,2.6],[1,3]] as const) b(I.rime, x,2.4-long,-1.2, 1.8,long,1.4);
    }));
  });
};
