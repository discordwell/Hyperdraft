// What pointing at those behind the doors says (doors.tsx draws them).

import { type Fight, type Waits, comesNow } from "./beam.ts";
import { KINDS } from "./foes.ts";

const low = (name: string): string => `${name.charAt(0).toLowerCase()}${name.slice(1)}`;
const at = (one: Waits): string => (one.side === 0 ? "his end" : "her end");
/** What pointing at it says. */
export function saysOf(f: Fight): { readonly title: string; readonly line: string } {
  const [one, ...rest] = f.waits, names = rest.map((w) => low(KINDS[w.id]!.name));
  const after = names.length === 0 ? "" : ` After that ${names.length === 1 ? "comes" : "come"} ${names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`}.`;
  return { title: KINDS[one!.id]!.name, line: `Still behind the door. ${comesNow(f) ? "Comes out as this turn ends, and gets on at" : "When one of them goes home, the next one gets on at"} ${at(one!)}${comesNow(f) ? "" : " as the turn ends"}.${after}` };
}
