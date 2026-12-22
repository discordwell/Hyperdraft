// What a driver does, in a player's words: a sentence for each thing its data says, with the numbers it has now.

import type { Gun, Kind } from "./state.ts";

export type DriverWords = {
  ahead(reach: number, hit: number): string;
  back(reach: number, hit: number, brakes: boolean): string;
  sides(reach: number, hit: number): string;
  oneSide(reach: number, hit: number): string;
  everyOther(): string;
  stands(reach: number, hit: number): string;
  touch(hit: number): string;
  follows(hit: number): string;
  drops(hit: number): string;
  cover(): string;
  straight(): string;
  heavy(): string;
  left(): string;
  lanes(): string;
  on(hit: number): string;
  blows(reach: number, hit: number): string;
  takes(hit: number): string;
  plows(hit: number): string;
  copies(most: number): string;
};

export function tellOf(k: Kind, hits: (u: Pick<Gun, "hit">) => number, say: DriverWords): string[] {
  const words: string[] = [];
  const both = k.guns.some((u) => u.side === "port") && k.guns.some((u) => u.side === "starboard");
  if (k.plow) words.push(say.plows(hits({ hit: k.plow })));
  for (const u of k.plow ? [] : k.guns) {
    const hit = hits(u);
    const reach = u.reach ?? 0;
    if (u.side === "bow") words.push(say.ahead(reach, hit));
    else if (u.side === "stern") words.push(say.back(reach, hit, k.brakes === true));
    else if (u.side === "round") words.push(say.stands(reach, hit));
    else if (u.side === "touch") words.push(k.wish === "follow" ? say.follows(hit) : k.wish === "on" ? say.on(hit) : k.takes ? say.takes(hit) : say.touch(hit));
    else if (!both || u.side === "port") words.push(k.swaps ? say.oneSide(reach, hit) : say.sides(reach, hit));
  }
  if (k.wish === "copy") words.push(say.copies(k.run[1]));
  if (k.blows) words.push(say.blows(k.blows.reach, hits(k.blows)));
  if (k.shuts) words.push(say.everyOther());
  if (k.mines !== undefined) words.push(say.drops(hits({ hit: k.mines })));
  if (k.cover) words.push(say.cover());
  if (k.turn === 0 && !k.lanes) words.push(say.straight());
  if (k.chain !== undefined) words.push(say.heavy());
  if (k.load) words.push(say.left());
  if (k.lanes) words.push(say.lanes());
  return words;
}
