// What a run shows beside its cards, for `pnpm yard pools --game make-them-work` (packages/count/src/walks.ts): the pieces he finds to wear, and
// whoever signed and may come along.

import type { Also, OwnPools } from "../../../packages/count/src/walks.ts";
import { GEAR, type GearAsk } from "../content/gear.ts";
import type { ChairsAsk } from "../fight/along.ts";
import { canCome } from "../fight/door.ts";
import { PEOPLE } from "../fight/people.ts";

const PERSON = "person", PIECE = "artifact";
const asked = (s: { readonly asks: readonly unknown[] }): GearAsk | ChairsAsk | undefined => s.asks[0] as GearAsk | ChairsAsk | undefined;

const also: Also = {
  pools: [{ what: PERSON, group: "", ids: Object.keys(PEOPLE).filter(canCome) }],
  laid(s) {
    const ask = asked(s);
    return ask?.ask === "chairs" && ask.from.length > 0 ? [{ what: PERSON, ids: ask.from }] : ask?.ask === "gear" && ask.found !== null && ask.found in GEAR ? [{ what: PIECE, ids: [ask.found] }] : [];
  },
  took(s, key) {
    const ask = asked(s);
    return ask?.ask === "gear" ? ask.found : key.startsWith("come:") ? key.slice("come:".length, key.lastIndexOf("@")) : null;
  },
};
export const pools: OwnPools = { also };
