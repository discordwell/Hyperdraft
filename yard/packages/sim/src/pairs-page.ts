import type { CaseSeen, Thing } from "./pairs-play.ts";
import type { CensusResult } from "./pairs.ts";

export type PageOf = { readonly game: string; readonly commit: string; readonly things: readonly Thing[]; readonly cases: readonly CaseSeen[]; readonly result: CensusResult; readonly seconds: number; readonly workers: number };

export function page(o: PageOf): string {
  return JSON.stringify(o.result, null, 1);
}
