// Where a blow lands (2026-12-23, as asked: "A blow has a WIND-UP, a CONTACT and a CONSEQUENCE, in picture and in sound").
// Four dots stood for the contact of every blow, of 3 or of 80. Now a star opens on the frame it lands, and what it is
// struck from flies the way the blow goes and falls to the ground: fur, stone, shell or cloth in the thing's own inks,
// more of it and further for a heavier blow. Drawn from the stage's own clock, over everybody, and gone in half a second.

import { INK as I } from "../skin.tsx";
import { chance, chip, type View } from "./pieces.ts";

export type Contact = {
  readonly x: number;
  readonly y: number;
  /** The ground what flies comes down on. */
  readonly floor: number;
  /** Which way the blow goes, 1 to the right. */
  readonly way: 1 | -1;
  /** What flies, most of it the first. */
  readonly inks: readonly string[];
  /** How hard, 0 to 1. */
  readonly much: number;
  readonly t0: number;
  readonly seed: number;
  /** Blocks of Guard: larger, and off both ways. */
  readonly blocks?: true;
};
/** From the contact to the last of it. */
export const CONTACT = { ms: 520, star: 120 } as const;
/** How hard a blow of `amount` is. */
export const hardOf = (amount: number): number => .25+.75*Math.min(1, amount/20);

export function contactOn(v: View, o: Contact) {
  const s = (v.t-o.t0)/1000, cell = v.k*v.unit;
  if (s < 0) return;
  if (s*1000 < CONTACT.star) {
    // The star: long along the blow, short across it, and gone from its middle out.
    const u = (s*1000+24)/(CONTACT.star+24), far = (5+11*o.much)*(1-(1-u)**3), hollow = far*u*.8;
    for (const [dx, dy, reach] of [[1,0,1.25],[-1,0,.6],[0,1,.8],[0,-1,1],[.72,.6,.62],[.72,-.6,.75],[-.6,.6,.4],[-.6,-.6,.5]] as const)
      for (let r = hollow; r < far*reach; r += 1) chip(v, r < far*.55 ? I.rime : I.lamp, [o.x+dx*o.way*r*cell, o.y+dy*r*cell], r < far*.5 ? 3 : 2, 1-u*.5);
  }
  const many = Math.round((o.blocks ? 14 : 6)+16*o.much), g = 240;
  for (let i = 0; i < many; i++) {
    const a = chance(o.seed, i), b = chance(o.seed, i+40), c = chance(o.seed, i+80);
    const out = (o.blocks && i%6 === 0 ? -.5 : 1)*o.way*(16+128*a*(.4+.6*o.much)), rise = 14+76*b*(.5+.5*o.much), up0 = (o.floor-o.y)/cell+(c-.5)*8;
    const lands = (rise+Math.sqrt(rise*rise+2*g*Math.max(0, up0)))/g, on = Math.min(s, lands), up = Math.max(0, up0+rise*on-g*on*on/2);
    const fade = 1-Math.max(0, (s*1000-CONTACT.ms*.62)/(CONTACT.ms*.38));
    chip(v, o.inks[i%3 === 2 ? Math.min(1+i%2, o.inks.length-1) : 0]!, [o.x+out*on*cell, o.floor-up*cell], (o.blocks ? 2 : 0)+(c > .72 && o.much > .4 ? 3 : c > .3 ? 2 : 1), fade);
  }
}
