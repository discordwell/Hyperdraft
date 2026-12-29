// Before which painted landing a fight stands: the house changes as one climbs. The first floors are low over the street in the morning, the last
// ones have nothing but sky beyond the rail, and where they are all of one mind the whole floor's windows stand open. Floor 13 is the lift's own:
// what it hangs from is on the wall. Until 2026-12-29 its fight stood on the landing of floors 5 to 8, seen four times before it. Pure.

import { TO_AN_ACT } from "../content/says.ts";

/** The pictures by their keys, the last floor each stands on, and which stands in where it is not painted yet. A new one is cut in with `python3 games/put-it-down/art/take_in.py SHEET.png bg.fight.low --whole`. */
const STAIRS = [{ key: "bg/fight/low", to: 4 }, { key: "bg/fight", to: 8 }, { key: "bg/fight/high", to: 13 }, { key: "bg/fight/siesta", to: 20, or: "bg/fight/high" }, { key: "bg/fight/wash", to: Infinity, or: "bg/fight/high" }] as const;
/** Where they are all of one mind, and where an act's last fight is: from the first floor on, and from the second act on, where the stairs of that floor stand in, asleep or washed as they are. */
const WHOLE = [{ key: "bg/fight/whole" }, { key: "bg/fight/hot" }] as const, LAST = [{ key: "bg/fight/lift", or: "bg/fight" }, { key: "bg/fight/corner", or: "bg/fight/high" }] as const;

/** The picture's key. `kind`: what the stop is on the map. `painted`: whether a picture is there; the first act's middle one stands in for one that is not and names no other. */
export function landingOf(at: { readonly floor: number; readonly kind: string | undefined }, painted: (key: string) => boolean): string {
  type Hung = { readonly key: string; readonly or?: string };
  const act = at.floor > TO_AN_ACT ? 1 : 0, stairs: Hung = STAIRS.find((x) => at.floor <= x.to)!, one: Hung = at.kind === "boss" ? LAST[act] : at.kind === "hard" ? WHOLE[act] : stairs;
  return [one.key, one.or, stairs.key, stairs.or].find((key) => key !== undefined && painted(key)) ?? STAIRS[1].key;
}

/** The red door at the left, which every landing has at the same place: the middle of its frame and its leaf, and how wide the note on it is, in shares of the picture's width; and the least it is, in px. */
const DOOR = { x: 121 / 1920, note: 78 / 1920, least: 66 } as const;
/** How high somebody is who stands on the landing, and what he says over his head at the most (board.tsx `saysOf`); each more who stands beside him may have to say it over the other. */
const HEAD = 176, SAID = 108, MORE = 60;
/**
 * Where the note of the man underneath hangs, in the landing's own px. `under`: where what hangs under the bar leaves off, for the next one behind the doors may be told there. `stand`:
 * how many stand on the floor at his end, before the door: it is `seen` as long as none of their numbers can come over it.
 */
export function noteAt(at: { readonly floor: number; readonly wide: number; readonly under: number; readonly q: number; readonly stand: number }, broad: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly seen: boolean } {
  const w = Math.max(DOOR.least, at.wide * DOOR.note), h = w / broad;
  return { x: at.wide * DOOR.x - w / 2, y: at.under, w, h, seen: at.stand === 0 || at.under + h <= at.floor - HEAD - SAID * at.q - MORE * at.q * (at.stand - 1) };
}
