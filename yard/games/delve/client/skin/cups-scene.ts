// The tinker's cups once she has bet (2026-12-24; ../place-times.ts has its times): the stone goes under one of them, they go
// round each other, and hers is lifted. Drawn over the place's painting (wayside.ts), in its own texels, which has neither
// cup nor stone meanwhile.

import { DUG, type Cups } from "../place-times.ts";
import type { Stamp } from "./batch.ts";
import type { Rooms } from "./bunkhouse.ts";
import { surface } from "./paint.ts";
import { CUP_FOOT, cupAlone, cupSpots } from "./wayside.ts";

const clamp = (u: number) => Math.min(1, Math.max(0, u));
const both = (u: number) => u*u*(3-2*u);
const part = (t: number, from: number, to: number) => clamp((t-from)/(to-from));

/** How high a cup comes up for the stone to go under it, and how high as it is lifted off it; how far one goes round before the other, and the other behind it, in units. */
const TIPS = 6, LIFTS = 11, ROUND = 3.6;
/** How a cup stands: its place from hers (0) to the other's (1), how far before it, how high over the rug, and whether it is turned up, by how much of its height it shows as it turns. */
type Stands = { readonly at: number; readonly c: number; readonly b: number; readonly up: boolean; readonly high: number };

export class CupsScene {
  private readonly spots: ReturnType<typeof cupSpots>;
  readonly does: Cups;

  constructor(does: Cups, w: number, h: number, rooms: Rooms) {
    this.does = does;
    this.spots = cupSpots(w, h, rooms);
  }

  /** Whether there is anything left to draw at `t`, ms at Normal from the press. */
  over(t: number) { return t >= DUG[this.does].laid; }

  draw(stamp: Stamp, t: number) {
    const { does, spots } = this, { hides, lifts, ends } = DUG[does], mine = this.stands(0, t), others = this.stands(1, t), under = does === "found" ? mine : others;
    // The stone is seen until the cup is over it, and again as that cup is lifted.
    const off = does === "found" ? lifts : DUG.missed.other, goes = both(part(t, hides[0]+60, hides[1]-90)), rolls = both(part(t, off+60, does === "found" ? ends : DUG.missed.turns));
    const inside = spots.inside(under.at), to = spots.under[does === "found" ? 0 : 1]!;
    const stone = t < hides[1]-40 ? { a: spots.out.a+(inside.a-spots.out.a)*goes, c: spots.out.c+(inside.c-spots.out.c)*goes } : t >= off ? { a: inside.a+(to.a-inside.a)*rolls, c: inside.c+(to.c-inside.c)*rolls } : null;
    const things: { readonly c: number; readonly draws: () => void }[] = [mine, others].map((s) => ({ c: s.c, draws: () => this.put(stamp, `${s.up ? "up" : "cup"} ${spots.unit} ${Math.round(s.at)}`, spots.cup(s.at, s.c, s.b), s.high) }));
    if (stone !== null) things.push({ c: spots.inside(0).c-stone.c-.5, draws: () => this.put(stamp, `stone ${spots.unit} ${Math.round(under.at)}`, spots.stone(stone), 1) });
    // What stands farther back is drawn first.
    for (const { draws } of things.sort((a, b) => a.c-b.c)) draws();
  }

  /** The cup that is hers in the end (0), or the other. */
  private stands(which: 0 | 1, t: number): Stands {
    const { does } = this, { hides, swaps, swap, lifts, ends, laid } = DUG[does];
    const n = swaps.filter((from) => t >= from).length, u = n === 0 ? 0 : both(part(t, swaps[n-1]!, swaps[n-1]!+swap)), left = (swaps.length-n) % 2 === 0;
    // Three times round, so each ends where the other began; the one that goes from the left goes before the other.
    const at = (left ? 1-u : u), mine = n === 0 ? 1 : at, place = which === 0 ? mine : 1-mine, round = n === 0 ? 0 : ROUND*Math.sin(Math.PI*u)*((which === 0) === left ? -1 : 1);
    const hid = (does === "found") === (which === 0) ? Math.sin(Math.PI*part(t, hides[0], hides[1])) : 0;
    const from = which === 0 ? { at: lifts, up: ends, laid: does === "found" ? laid : DUG.missed.turns } : does === "missed" ? { at: DUG.missed.other, up: DUG.missed.turns, laid } : null;
    if (from === null || t < from.at) return { at: place, c: round, b: TIPS*hid, up: false, high: 1 };
    // Up off the rug, over in the air, and down on its back a little behind where it stood.
    const rises = 1-(1-part(t, from.at, from.up))**2, falls = part(t, from.up, from.laid)**2;
    return { at: place, c: -this.spots.up*falls, b: LIFTS*(rises-falls), up: t >= from.up, high: 1-.6*Math.max(0, 1-Math.abs(t-from.up)/60) };
  }

  /** One of them, its foot's middle there. */
  private put(stamp: Stamp, key: string, at: { readonly x: number; readonly y: number }, high: number) {
    const image = surface(cupAlone(key)), h = Math.round(image.height*high);
    stamp(image, Math.round(at.x-image.width/2), Math.round(at.y+Math.ceil(CUP_FOOT*this.spots.unit)-h), image.width, h);
  }
}
