// How the Foreman goes on his two cut stones (../gaits.ts `HAULS`), in to his place and home from a blow: a few steps with his
// block up before him, the block down where it will stand, and both stones up to it at once, on its haft.

import { stepsAt, type Gait, type Haul } from "../gaits.ts";
import { STILL, type Going } from "./foes.ts";

/** His steps on the way to where he sets it down: his stones are up to his knees, and he does not bend for them. */
const TREADS: Pick<Gait, "lands" | "stays" | "swings" | "lifts"> = { lands: { near: 0, far: .5 }, stays: .6, swings: 30, lifts: 4 };
/** How far he carries the block off the ground; how far he leans as he walks, over it as it comes down, and back as he lands; how high both stones come off, how far they swing, and how far he goes down as they land. */
const HIS = { carries: 7, leans: 7, over: 25, back: 5, hop: 6, swing: 20, sinks: 5 } as const;

const smooth = (u: number): number => u*u*(3-2*u);
const part = (t: number, from: number, to: number): number => Math.max(0, Math.min(1, (t-from)/(to-from)));

/** Where he is `t` ms in, on his way from `off` cells beyond his place (under 0: before it, home from a blow), and how he holds himself there. */
export function haulsAt(h: Haul, t: number, off: number): { readonly x: number; readonly body: Going } {
  const way = Math.sign(off) || 1, last = way*Math.min(h.long, Math.abs(off));
  const goes = part(t, 0, h.stops), sets = part(t, h.stops, h.down), flies = part(t, h.off, h.lands), lies = part(t, h.lands, h.ms);
  const x = t < h.off ? last+(off-last)*(1-goes)**1.2 : last*(1-(smooth(flies)+flies)/2);
  // Home he goes backward, and each step with him.
  const strides = h.steps/2, at = way > 0 ? strides*goes : strides*(1-goes), feet = stepsAt(TREADS as Gait, at, 1-.3*sets);
  const both = -way*HIS.swing*Math.sin(2*Math.PI*Math.min(1, flies*.75))*(1-lies), held = flies === 0 ? 1 : Math.max(0, 1-flies*5);
  const leg = (step: { readonly turn: number; readonly up: number } | undefined) => ({ turn: (step?.turn ?? 0)*held+both*(1-held), up: (step?.up ?? 0)*held+2*Math.sin(Math.PI*flies) });
  const bows = way > 0 ? HIS.over : HIS.leans+4;
  return {
    x,
    body: {
      ...STILL,
      legs: { near: leg(feet.near), far: leg(feet.far) },
      up: HIS.hop*Math.sin(Math.PI*flies)-(goes < 1 ? 1.4*(1+Math.cos(4*Math.PI*(at-.1)))/2 : 0),
      low: lies === 0 ? 0 : HIS.sinks*(1-smooth(lies)),
      tilt: flies === 0 ? -(HIS.leans+(bows-HIS.leans)*smooth(sets)) : lies === 0 ? -bows*(1-smooth(flies)) : way*-HIS.back*Math.sin(Math.PI*lies),
      nod: -6*(1-flies),
      // Carried, it is further and further out before him; once it is down it stays where it is, and he comes up to it.
      sets: { ahead: t < h.down ? last*smooth(part(t, 0, h.down)) : x, up: HIS.carries*(1-sets**2.4), much: 1 },
    },
  };
}
